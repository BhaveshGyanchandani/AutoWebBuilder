import path from 'node:path';
import {
  GithubRepositoryProvider,
  LocalDeploymentProvider,
  VercelDeploymentProvider,
  type DeploymentProvider,
  type RepositoryProvider,
} from '@website-platform/deployment';
import { isConfigured, type AppConfig } from '../config/env';

export const DEPLOYMENT_PROVIDER = Symbol('DEPLOYMENT_PROVIDER');
export const REPOSITORY_PROVIDER = Symbol('REPOSITORY_PROVIDER');
export const LOCAL_PROVIDER = Symbol('LOCAL_PROVIDER');

export const deploymentsRoot = () => path.resolve(process.cwd(), '.deployments');

/** Public URL of a locally hosted site: http://{label}.{SUBDOMAIN_BASE}[:port]/ */
export function siteUrl(config: AppConfig, label: string): string {
  const api = new URL(config.API_URL);
  const base = config.SUBDOMAIN_BASE;
  const needsPort = base === 'localhost' || base.endsWith('.localhost');
  return `${api.protocol}//${label}.${base}${needsPort && api.port ? `:${api.port}` : ''}/`;
}

export function createLocalProvider(config: AppConfig): LocalDeploymentProvider {
  return new LocalDeploymentProvider(deploymentsRoot(), (label) => siteUrl(config, label));
}

export function createDeploymentProvider(config: AppConfig, local: LocalDeploymentProvider): DeploymentProvider {
  if (config.DEPLOY_PROVIDER === 'vercel') {
    if (!isConfigured(config.VERCEL_TOKEN)) {
      // Fails the deployment (visibly, with a clear message) rather than crashing the whole API.
      return new Proxy(local, {
        get: (_t, prop) =>
          prop === 'name'
            ? 'vercel'
            : async () => {
                throw new Error('DEPLOY_PROVIDER=vercel but VERCEL_TOKEN is not configured');
              },
      }) as unknown as DeploymentProvider;
    }
    return new VercelDeploymentProvider({ token: config.VERCEL_TOKEN, teamId: isConfigured(config.VERCEL_TEAM_ID) ? config.VERCEL_TEAM_ID : undefined });
  }
  return local;
}

export function createRepositoryProvider(config: AppConfig): RepositoryProvider | null {
  return isConfigured(config.GITHUB_TOKEN) && isConfigured(config.GITHUB_OWNER)
    ? new GithubRepositoryProvider({ token: config.GITHUB_TOKEN, owner: config.GITHUB_OWNER })
    : null;
}
