import type { DeploymentFile, Repository, RepositoryProvider } from './types';

interface Opts {
  token: string;
  /** User or organisation that will own the repositories. */
  owner: string;
  fetchImpl?: typeof fetch;
}

/**
 * GitHub repository provider (REST "contents" API; fine for the handful of small static files a
 * site consists of). Repositories are private. Written against the public API with a mocked-fetch
 * unit test; not yet exercised against a live account.
 */
export class GithubRepositoryProvider implements RepositoryProvider {
  readonly name = 'github';
  constructor(private readonly o: Opts) {}

  private async call(method: string, path: string, body?: unknown, allow404 = false): Promise<unknown> {
    const res = await (this.o.fetchImpl ?? fetch)(`https://api.github.com${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.o.token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
        'User-Agent': 'website-platform',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
    if (allow404 && res.status === 404) return null;
    if (!res.ok) throw new Error(`GitHub API ${method} ${path.split('?')[0]} failed (HTTP ${res.status})`);
    return res.status === 204 ? undefined : res.json();
  }

  async ensureRepository(name: string): Promise<Repository> {
    const existing = (await this.call('GET', `/repos/${this.o.owner}/${name}`, undefined, true)) as { html_url: string } | null;
    if (existing) return { name, url: existing.html_url };
    // /user/repos works for a personal owner; for an org owner GitHub needs /orgs/{org}/repos.
    const me = (await this.call('GET', '/user')) as { login: string };
    const path = me.login.toLowerCase() === this.o.owner.toLowerCase() ? '/user/repos' : `/orgs/${this.o.owner}/repos`;
    const created = (await this.call('POST', path, { name, private: true, auto_init: true, description: 'Generated website' })) as { html_url: string };
    return { name, url: created.html_url };
  }

  async pushFiles(repo: Repository, files: DeploymentFile[], message: string): Promise<void> {
    for (const f of files) {
      const url = `/repos/${this.o.owner}/${repo.name}/contents/${f.path.split('/').map(encodeURIComponent).join('/')}`;
      const current = (await this.call('GET', url, undefined, true)) as { sha?: string } | null;
      await this.call('PUT', url, {
        message,
        content: Buffer.from(f.content, 'utf8').toString('base64'),
        ...(current?.sha ? { sha: current.sha } : {}),
      });
    }
  }
}
