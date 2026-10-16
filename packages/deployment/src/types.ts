// docs/DEPLOYMENT.md "Provider Abstraction". Nothing here is tied to a specific host (DECISIONS 008).

export interface DeploymentFile {
  /** Relative POSIX path, e.g. "index.html" or "about/index.html". */
  path: string;
  content: string;
}

export interface Project {
  id: string;
  name: string;
}

export type ProviderDeploymentState = 'QUEUED' | 'BUILDING' | 'READY' | 'ERROR' | 'CANCELED';

export interface ProviderDeployment {
  id: string;
  state: ProviderDeploymentState;
  /** Public URL once known. */
  url?: string;
  error?: string;
}

export interface CreateProjectInput {
  /** DNS-safe unique name (the subdomain label). */
  name: string;
}

export interface DeployInput {
  projectId: string;
  files: DeploymentFile[];
  /** Hostname that should point at this deployment once it is ready, e.g. "abc.yourplatform.app". */
  alias?: string;
}

export interface DeploymentProvider {
  readonly name: string;
  createProject(input: CreateProjectInput): Promise<Project>;
  deploy(input: DeployInput): Promise<ProviderDeployment>;
  getDeployment(id: string): Promise<ProviderDeployment>;
  deleteProject(id: string): Promise<void>;
}

export interface Repository {
  name: string;
  url: string;
}

/** Optional: give each customer site its own Git repository (DECISIONS 007). */
export interface RepositoryProvider {
  readonly name: string;
  ensureRepository(name: string): Promise<Repository>;
  pushFiles(repo: Repository, files: DeploymentFile[], message: string): Promise<void>;
}
