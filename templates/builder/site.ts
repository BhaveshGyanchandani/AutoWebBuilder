/** The owner's extra pages and menu, read from what the builder saved. Browser-safe. */
import type { LayoutDocument } from './blocks';

export interface CustomPage {
  slug: string;
  title: string;
}
export interface MenuEntry {
  key: string;
  path: string;
  label: string;
  hidden: boolean;
  /** True for pages the owner added (and can delete). */
  custom: boolean;
}

const records = (v: unknown): Array<Record<string, unknown>> => (Array.isArray(v) ? v.filter((i): i is Record<string, unknown> => !!i && typeof i === 'object') : []);

export function customPages(saved: unknown): CustomPage[] {
  return records(saved)
    .filter((p) => typeof p.slug === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) && typeof p.title === 'string')
    .map((p) => ({ slug: p.slug as string, title: p.title as string }));
}

/** Saved order and names first; anything new is added at the end. Home can be renamed but not hidden. */
export function menuFor(nav: Array<[string, string, string]>, pages: CustomPage[], saved: unknown): MenuEntry[] {
  const known = new Map<string, MenuEntry>();
  for (const [key, path, label] of nav) known.set(path, { key, path, label, hidden: false, custom: false });
  for (const p of pages) known.set(`/${p.slug}/`, { key: p.slug, path: `/${p.slug}/`, label: p.title, hidden: false, custom: true });
  const menu: MenuEntry[] = [];
  for (const item of records(saved)) {
    const entry = known.get(String(item.path));
    if (!entry) continue;
    known.delete(entry.path);
    menu.push({ ...entry, label: typeof item.label === 'string' && item.label ? item.label : entry.label, hidden: entry.path !== '/' && item.hidden === true });
  }
  return [...menu, ...known.values()];
}

/** What a page the owner has just added starts with. */
export const starterPage = (title: string): LayoutDocument => ({
  content: [
    { type: 'Heading', props: { id: 'Heading-start', title, subtitle: '', size: 'large', align: 'center' } },
    { type: 'Text', props: { id: 'Text-start', text: 'Tell your customers about this page.', size: 'normal', align: 'center' } },
  ],
});
