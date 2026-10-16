export * from './types';
export { LocalDeploymentProvider, safeRelativePath } from './local';
export { VercelDeploymentProvider } from './vercel';
export { GithubRepositoryProvider } from './github';

/**
 * Guard for docs/SECURITY.md "Deployment Security": generated sites carry public configuration
 * only. Throws if any secret value appears in any file about to be published.
 */
export function assertNoSecrets(files: Array<{ path: string; content: string }>, secrets: Array<string | undefined>): void {
  const needles = secrets.filter((s): s is string => !!s && s.length >= 8);
  for (const f of files) {
    for (const n of needles) {
      if (f.content.includes(n)) throw new Error(`Refusing to publish: ${f.path} contains a platform secret`);
    }
  }
}
