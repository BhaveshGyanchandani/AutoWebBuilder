import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type { CreateProjectInput, DeployInput, DeploymentProvider, Project, ProviderDeployment } from './types';

const SAFE_NAME = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;

export function safeRelativePath(p: string): string {
  const normal = path.posix.normalize(p.replace(/\\/g, '/'));
  if (!normal || normal.startsWith('/') || normal.startsWith('..') || normal.includes('\0')) {
    throw new Error(`Unsafe file path in deployment: ${p}`);
  }
  return normal;
}

/**
 * Development / self-hosted provider: writes each deployment to <root>/<project>/<id>/ and then
 * atomically flips <root>/<project>/current.json. A failed deploy therefore never disturbs the
 * previously live version (docs/DEPLOYMENT.md "Failure Handling").
 */
export class LocalDeploymentProvider implements DeploymentProvider {
  readonly name = 'local';
  constructor(
    private readonly root: string,
    /** Builds the public URL for a project, e.g. http://abc.localhost:4000/ */
    private readonly urlFor: (projectId: string) => string,
  ) {}

  async createProject({ name }: CreateProjectInput): Promise<Project> {
    if (!SAFE_NAME.test(name)) throw new Error('Invalid project name');
    await mkdir(path.join(this.root, name), { recursive: true });
    return { id: name, name };
  }

  async deploy({ projectId, files }: DeployInput): Promise<ProviderDeployment> {
    if (!SAFE_NAME.test(projectId)) throw new Error('Invalid project id');
    if (!files.some((f) => f.path === 'index.html')) throw new Error('Deployment has no index.html');

    const id = randomUUID();
    const dir = path.join(this.root, projectId, id);
    try {
      for (const f of files) {
        const target = path.join(dir, safeRelativePath(f.path));
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, f.content, 'utf8');
      }
      const pointer = path.join(this.root, projectId, 'current.json');
      await writeFile(`${pointer}.tmp`, JSON.stringify({ deploymentId: id }), 'utf8');
      await rename(`${pointer}.tmp`, pointer); // atomic switch-over
    } catch (e) {
      await rm(dir, { recursive: true, force: true });
      throw e;
    }
    return { id: `${projectId}:${id}`, state: 'READY', url: this.urlFor(projectId) };
  }

  async getDeployment(id: string): Promise<ProviderDeployment> {
    const [projectId = '', dep = ''] = id.split(':');
    try {
      await readFile(path.join(this.root, projectId, dep, 'index.html'));
      return { id, state: 'READY', url: this.urlFor(projectId) };
    } catch {
      return { id, state: 'ERROR', error: 'Deployment files not found' };
    }
  }

  async deleteProject(id: string): Promise<void> {
    if (!SAFE_NAME.test(id)) throw new Error('Invalid project id');
    await rm(path.join(this.root, id), { recursive: true, force: true });
  }

  /** Resolve a file of the project's current deployment, or null. Used by the API's static host. */
  async resolveFile(projectId: string, requestPath: string): Promise<string | null> {
    if (!SAFE_NAME.test(projectId)) return null;
    try {
      const cur = JSON.parse(await readFile(path.join(this.root, projectId, 'current.json'), 'utf8')) as { deploymentId: string };
      const base = path.join(this.root, projectId, cur.deploymentId);
      let rel = safeRelativePath(decodeURIComponent(requestPath).replace(/^\/+/, '') || 'index.html');
      if (rel.endsWith('/') || !path.posix.extname(rel)) rel = path.posix.join(rel, 'index.html');
      const file = path.join(base, rel);
      return file.startsWith(base + path.sep) ? file : null;
    } catch {
      return null;
    }
  }
}
