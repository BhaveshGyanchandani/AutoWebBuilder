import type {
  CreateProjectInput, DeployInput, DeploymentProvider, Project, ProviderDeployment, ProviderDeploymentState,
} from './types';

interface Opts {
  token: string;
  teamId?: string;
  fetchImpl?: typeof fetch;
}

const STATE: Record<string, ProviderDeploymentState> = {
  QUEUED: 'QUEUED', INITIALIZING: 'QUEUED', BUILDING: 'BUILDING', READY: 'READY', ERROR: 'ERROR', CANCELED: 'CANCELED',
};

/**
 * Vercel REST provider. Files are uploaded inline, so no Git integration or build step is needed
 * for these static sites. NOTE: written against Vercel's public API (v13 deployments, v10 projects);
 * it has unit tests with a mocked fetch but has not been exercised against a live account yet.
 * The token is only ever sent in the Authorization header and never logged or returned.
 */
export class VercelDeploymentProvider implements DeploymentProvider {
  readonly name = 'vercel';
  constructor(private readonly o: Opts) {}

  private async call<T>(method: string, pathAndQuery: string, body?: unknown): Promise<T> {
    const sep = pathAndQuery.includes('?') ? '&' : '?';
    const url = `https://api.vercel.com${pathAndQuery}${this.o.teamId ? `${sep}teamId=${encodeURIComponent(this.o.teamId)}` : ''}`;
    const res = await (this.o.fetchImpl ?? fetch)(url, {
      method,
      headers: { Authorization: `Bearer ${this.o.token}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) {
      let detail = '';
      try {
        detail = ((await res.json()) as { error?: { message?: string } }).error?.message ?? '';
      } catch { /* ignore */ }
      throw new Error(`Vercel API ${method} ${pathAndQuery.split('?')[0]} failed (HTTP ${res.status})${detail ? `: ${detail.slice(0, 200)}` : ''}`);
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  }

  async createProject({ name }: CreateProjectInput): Promise<Project> {
    try {
      const p = await this.call<{ id: string; name: string }>('POST', '/v10/projects', { name, framework: null });
      return { id: p.id, name: p.name };
    } catch (e) {
      // Already exists (redeploy): look it up instead.
      if (/HTTP 409/.test((e as Error).message)) {
        const p = await this.call<{ id: string; name: string }>('GET', `/v9/projects/${encodeURIComponent(name)}`);
        return { id: p.id, name: p.name };
      }
      throw e;
    }
  }

  async deploy({ projectId, files, alias }: DeployInput): Promise<ProviderDeployment> {
    const d = await this.call<{ id: string; url: string; readyState: string }>('POST', '/v13/deployments?skipAutoDetectionConfirmation=1', {
      name: projectId,
      project: projectId,
      target: 'production',
      projectSettings: { framework: null },
      files: files.map((f) => ({ file: f.path, data: Buffer.from(f.content, 'utf8').toString('base64'), encoding: 'base64' })),
    });
    if (alias) await this.call('POST', `/v2/deployments/${d.id}/aliases`, { alias });
    return { id: d.id, state: STATE[d.readyState] ?? 'QUEUED', url: alias ? `https://${alias}` : `https://${d.url}` };
  }

  async getDeployment(id: string): Promise<ProviderDeployment> {
    const d = await this.call<{ id: string; url: string; readyState: string; alias?: string[]; errorMessage?: string }>('GET', `/v13/deployments/${id}`);
    return {
      id: d.id,
      state: STATE[d.readyState] ?? 'QUEUED',
      url: d.alias?.[0] ? `https://${d.alias[0]}` : `https://${d.url}`,
      ...(d.errorMessage ? { error: d.errorMessage.slice(0, 300) } : {}),
    };
  }

  async deleteProject(id: string): Promise<void> {
    await this.call('DELETE', `/v9/projects/${encodeURIComponent(id)}`);
  }
}
