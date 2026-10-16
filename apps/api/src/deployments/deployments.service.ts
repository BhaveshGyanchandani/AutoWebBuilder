import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { Deployment } from '@website-platform/database';
import type { DeploymentProvider } from '@website-platform/deployment';
import { PrismaService } from '../prisma/prisma.service';
import { DEPLOYMENT_PROVIDER } from './deployment-providers';
import { DeploymentRunner } from './deployments.runner';

export interface DeploymentDto {
  id: string;
  websiteId: string;
  provider: string;
  status: string;
  url: string | null;
  repositoryUrl: string | null;
  errorMessage: string | null;
  createdAt: Date;
  finishedAt: Date | null;
}

const IN_PROGRESS = ['PENDING', 'VALIDATING', 'PREPARING', 'BUILDING', 'DEPLOYING'] as const;

export const toDeploymentDto = (d: Deployment): DeploymentDto => ({
  id: d.id,
  websiteId: d.websiteId,
  provider: d.provider,
  status: d.status,
  url: d.deploymentUrl,
  repositoryUrl: d.repositoryUrl,
  errorMessage: d.errorMessage,
  createdAt: d.createdAt,
  finishedAt: d.finishedAt,
});

@Injectable()
export class DeploymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly runner: DeploymentRunner,
    @Inject(DEPLOYMENT_PROVIDER) private readonly provider: DeploymentProvider,
  ) {}

  /** Creates the PENDING row and returns immediately; the job runs in the background. */
  async start(tenantId: string, websiteId: string): Promise<DeploymentDto> {
    const db = this.prisma.forTenant(tenantId);
    if (!(await db.website.findUnique({ where: { id: websiteId } }))) throw new NotFoundException('Website not found');

    const deployment = await db.$transaction(async (tx) => {
      // One deployment at a time per website; the row lock makes the check + insert race-free.
      await tx.$queryRaw`SELECT "id" FROM "websites" WHERE "id" = ${websiteId} AND "tenantId" = ${tenantId} FOR UPDATE`;
      const active = await tx.deployment.count({ where: { websiteId, status: { in: [...IN_PROGRESS] } } });
      if (active > 0) throw new ConflictException('A deployment is already in progress for this website');
      return tx.deployment.create({ data: { tenantId, websiteId, provider: this.provider.name } });
    });
    this.runner.schedule(tenantId, deployment.id);
    return toDeploymentDto(deployment);
  }

  async get(tenantId: string, id: string): Promise<DeploymentDto> {
    const d = await this.prisma.forTenant(tenantId).deployment.findUnique({ where: { id } });
    if (!d) throw new NotFoundException('Deployment not found');
    return toDeploymentDto(d);
  }

  async listForWebsite(tenantId: string, websiteId: string): Promise<DeploymentDto[]> {
    const rows = await this.prisma.forTenant(tenantId).deployment.findMany({
      where: { websiteId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return rows.map(toDeploymentDto);
  }
}
