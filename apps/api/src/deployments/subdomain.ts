/** DNS label rules: lowercase letters, digits, hyphens; 1-63 chars; no leading/trailing hyphen. */
export const DNS_LABEL = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;

/**
 * Candidate subdomain labels in preference order (BUILD_PLAN Step 14: `{tenantSlug}.base`).
 * The tenant's first site gets the clean tenant slug; later sites get `{websiteSlug}-{tenantSlug}`.
 */
export function* subdomainCandidates(tenantSlug: string, websiteSlug: string): Generator<string> {
  const clip = (s: string) => s.slice(0, 63).replace(/-+$/, '');
  yield clip(tenantSlug);
  const combined = clip(`${websiteSlug}-${tenantSlug}`);
  yield combined;
  for (let i = 2; i < 1000; i++) yield clip(`${combined.slice(0, 58)}-${i}`);
}
