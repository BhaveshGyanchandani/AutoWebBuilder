export const REFRESH_COOKIE = 'refresh_token';
/** Cookie is only ever sent to the auth routes, never to the rest of the API. */
export const REFRESH_COOKIE_PATH = '/api/auth';

/** Subdomains / reserved names a tenant slug may never take (slug becomes `{slug}.platform.app`). */
export const RESERVED_SLUGS = new Set([
  'www', 'api', 'app', 'admin', 'platform', 'dashboard', 'mail', 'smtp', 'ftp', 'static',
  'assets', 'cdn', 'media', 'status', 'support', 'help', 'docs', 'blog', 'billing', 'auth',
  'login', 'register', 'signup', 'root', 'test', 'staging', 'dev',
]);
