import { Inject, Injectable, Logger } from '@nestjs/common';
import { Prisma, type Deployment, type DeploymentStatus } from '@website-platform/database';
import {
  assertNoSecrets,
  type DeploymentFile,
  type DeploymentProvider,
  type RepositoryProvider,
} from '@website-platform/deployment';
import { buildSite, hasTemplate } from '@website-platform/templates';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';
import { SiteSnapshotService } from '../sites/site-snapshot.service';
import { hasOutsidePicture, OUTSIDE_PICTURE } from '../common/pictures';
import { StorageService } from '../storage/storage.service';
import { DEPLOYMENT_PROVIDER, REPOSITORY_PROVIDER, siteUrl } from './deployment-providers';
import { DNS_LABEL, subdomainCandidates } from './subdomain';

export class DeploymentFailure extends Error {}

const POLL_MS = 1500;
const MAX_POLLS = 120;

/**
 * The asynchronous deployment job (docs/DEPLOYMENT.md):
 *   VALIDATING -> PREPARING -> BUILDING -> DEPLOYING -> LIVE | FAILED
 * Runs in-process after the HTTP request returns the deployment id. State lives in the database,
 * so a restart leaves any in-flight row recoverable via `failStale()`. For multi-instance
 * production, swap `schedule()` for a real queue (BullMQ, SQS); the job body doesn't change.
 */
@Injectable()
export class DeploymentRunner {
  private readonly logger = new Logger(DeploymentRunner.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly snapshots: SiteSnapshotService,
    private readonly storage: StorageService,
    @Inject(DEPLOYMENT_PROVIDER) private readonly provider: DeploymentProvider,
    @Inject(REPOSITORY_PROVIDER) private readonly repos: RepositoryProvider | null,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  /** Fire-and-forget; errors are recorded on the deployment, never thrown to the caller. */
  schedule(tenantId: string, deploymentId: string): void {
    setImmediate(() => {
      void this.run(tenantId, deploymentId).catch((e) => this.logger.error({ err: e, deploymentId }, 'deployment runner crashed'));
    });
  }

  /** Waits for a scheduled run (used by tests). */
  async run(tenantId: string, deploymentId: string): Promise<void> {
    const db = this.prisma.forTenant(tenantId);
    const set = (status: DeploymentStatus, extra: Prisma.DeploymentUpdateInput = {}) =>
      db.deployment.update({ where: { id: deploymentId }, data: { status, ...extra } });

    try {
      const dep = await db.deployment.findUniqueOrThrow({ where: { id: deploymentId } });

      // ---- VALIDATING ----
      await set('VALIDATING');
      const site = await this.snapshots.build(tenantId, dep.websiteId);
      const website = await db.website.findUniqueOrThrow({ where: { id: dep.websiteId }, include: { tenant: true } });
      if (website.status === 'ARCHIVED') throw new DeploymentFailure('Archived websites cannot be deployed');
      if (!hasTemplate(website.templateId)) throw new DeploymentFailure(`Template "${website.templateId}" is no longer available`);
      if (Object.keys(site.config.content).length === 0) {
        throw new DeploymentFailure('The website has no content yet. Generate or write content before deploying.');
      }

      if (hasOutsidePicture(site, this.storage.publicUrl('media/'))) throw new DeploymentFailure(OUTSIDE_PICTURE);

      // ---- PREPARING ----
      await set('PREPARING');
      const label = await this.allocateSubdomain(tenantId, website.id, website.tenant.slug, website.slug, website.subdomain);
      // One entry point for every template: design + System_design_and_optimization (CDN, caching, CSP, SEO, minify, ...).
      const files: DeploymentFile[] = buildSite(site, {
        mode: 'production',
        siteUrl: siteUrl(this.config, label),
        systemDesign: { cdn: { baseUrl: this.config.CDN_BASE_URL ?? null, imageTransform: this.config.IMAGE_TRANSFORM } },
      });
      assertNoSecrets(files, [
        this.config.JWT_ACCESS_SECRET, this.config.DATABASE_URL, this.config.AI_API_KEY, this.config.GITHUB_TOKEN,
        this.config.VERCEL_TOKEN, this.config.STORAGE_SECRET_ACCESS_KEY, this.config.STORAGE_ACCESS_KEY_ID,
      ]);
      let repositoryUrl: string | undefined;
      if (this.repos) {
        const repo = await this.repos.ensureRepository(label);
        await this.repos.pushFiles(repo, files, `Deploy ${new Date().toISOString()}`);
        repositoryUrl = repo.url;
        await set('PREPARING', { repositoryUrl });
      }

      // ---- BUILDING (static output: nothing to compile, but the provider may queue it) ----
      await set('BUILDING');
      const project = await this.provider.createProject({ name: label });

      // ---- DEPLOYING ----
      await set('DEPLOYING');
      const alias = this.config.DEPLOY_PROVIDER === 'local' ? undefined : `${label}.${this.config.SUBDOMAIN_BASE}`;
      let result = await this.provider.deploy({ projectId: project.id, files, alias });
      await set('DEPLOYING', { providerDeploymentId: result.id });

      for (let i = 0; result.state !== 'READY'; i++) {
        if (result.state === 'ERROR' || result.state === 'CANCELED') {
          throw new DeploymentFailure(result.error ?? `The provider reported ${result.state}`);
        }
        if (i >= MAX_POLLS) throw new DeploymentFailure('Timed out waiting for the provider');
        await new Promise((r) => setTimeout(r, POLL_MS));
        result = await this.provider.getDeployment(result.id);
      }

      // Only now, after the provider confirmed READY, do we claim success.
      const url = result.url ?? siteUrl(this.config, label);
      await db.$transaction(async (tx) => {
        await tx.deployment.update({ where: { id: deploymentId }, data: { status: 'LIVE', deploymentUrl: url, finishedAt: new Date(), errorMessage: null } });
        await tx.website.update({ where: { id: website.id }, data: { status: 'PUBLISHED' } });
      });
    } catch (e) {
      const message = e instanceof DeploymentFailure ? e.message : this.safeMessage(e);
      this.logger.warn({ deploymentId, err: e instanceof Error ? e.message : String(e) }, 'deployment failed');
      // The previous LIVE deployment is untouched: providers switch over only on success.
      await db.deployment.update({ where: { id: deploymentId }, data: { status: 'FAILED', errorMessage: message, finishedAt: new Date() } }).catch(() => undefined);
    }
  }

  /** Marks jobs interrupted by a restart as FAILED so users can retry (called on boot). */
  async failStale(): Promise<number> {
    const customers = await this.prisma.customerAccount.findMany({ select: { customerId: true } });
    const databases = [this.prisma, ...customers.map((c) => this.prisma.forTenant(c.customerId))];
    let total = 0;
    for (const db of databases) {
      const { count } = await db.deployment.updateMany({
        where: { status: { in: ['PENDING', 'VALIDATING', 'PREPARING', 'BUILDING', 'DEPLOYING'] }, createdAt: { lt: new Date(Date.now() - 60_000) } },
        data: { status: 'FAILED', errorMessage: 'Interrupted by a server restart. Please deploy again.', finishedAt: new Date() },
      });
      total += count;
    }
    return total;
  }

  // ---------- internals ----------

  /** Step 14: stable, unique `{label}.SUBDOMAIN_BASE` per website, allocated once at first deploy. */
  private async allocateSubdomain(tenantId: string, websiteId: string, tenantSlug: string, websiteSlug: string, existing: string | null): Promise<string> {
    if (existing) return existing;
    const db = this.prisma.forTenant(tenantId);
    for (const label of subdomainCandidates(tenantSlug, websiteSlug)) {
      if (!DNS_LABEL.test(label)) continue;
      try {
        // Claimed in the master directory first: it is what keeps subdomains unique across all customers.
        await this.prisma.siteDirectory.upsert({ where: { websiteId }, create: { websiteId, tenantId, subdomain: label }, update: { subdomain: label } });
        await db.website.update({ where: { id: websiteId }, data: { subdomain: label } });
        return label;
      } catch (e) {
        if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002')) throw e; // taken: try the next
      }
    }
    throw new DeploymentFailure('Could not allocate a subdomain');
  }

  /** Never surface raw internal/provider errors verbatim (they can contain URLs or fragments of requests). */
  private safeMessage(e: unknown): string {
    const msg = e instanceof Error ? e.message : '';
    return /^Pictures must be|^(Vercel|GitHub) API|^Refusing to publish|^DEPLOY_PROVIDER|not configured/.test(msg)
      ? msg.slice(0, 300)
      : 'Deployment failed due to an internal error. Please try again.';
  }
}

export type { Deployment };
