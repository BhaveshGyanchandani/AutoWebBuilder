import { RESERVED_SLUGS } from '../auth/auth.constants';

/** Lowercase, DNS-label-safe slug (letters, digits, single hyphens), max 40 chars. */
export function slugify(input: string): string {
  const base = input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '');
  const safe = base.length >= 2 ? base : 'site';
  return RESERVED_SLUGS.has(safe) ? `${safe}-site` : safe;
}

/** First of `base`, `base-2`, `base-3`... that is not in `taken`. */
export function pickFreeSlug(base: string, taken: Set<string>): string {
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
}
