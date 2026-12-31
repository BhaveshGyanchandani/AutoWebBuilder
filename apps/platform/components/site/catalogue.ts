/** Every design on offer, from the same list the sign-up flow uses. Server side: client parts get it as props. */
import { TEMPLATE_DEFINITIONS } from '@website-platform/templates/dist/registry';
import { VERTICALS } from '@website-platform/templates/dist/verticals';
import { tierOf, type Tier } from '../../lib/tiers';

export interface Design { id: string; name: string; description: string; kind: string; tier: Tier; kindId: string; group: string; keywords: string }

export const DESIGNS: Design[] = VERTICALS.flatMap((v) =>
  v.templates.flatMap((id) =>
    TEMPLATE_DEFINITIONS.filter((t) => t.metadata.id === id).map((t) => ({
      id, name: t.metadata.name, description: t.metadata.description, kind: v.label, kindId: v.id, group: v.group, tier: tierOf(id),
      keywords: `${tierOf(id)} ${t.metadata.name} ${v.label} ${v.group} ${v.description} ${t.metadata.description}`.toLowerCase(),
    })),
  ),
);
const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '-');
export const GROUPS = [...new Set(DESIGNS.map((d) => d.group))].map((name) => ({ name, id: slug(name), count: DESIGNS.filter((d) => d.group === name).length }));
export const KIND_NAMES = [...new Set(DESIGNS.filter((d) => d.group !== 'Your own').map((d) => d.kind))];
export const DESIGN_COUNT = DESIGNS.length;
export const design = (id: string) => DESIGNS.find((d) => d.id === id)!;
