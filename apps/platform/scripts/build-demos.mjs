/**
 * Writes every design's demo shop into public/demos, so a deployment can show the designs
 * without the API. Same pages as apps/api/src/onboarding/demos.controller.ts.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { VERTICALS, buildSite, sampleSite } = createRequire(import.meta.url)('@website-platform/templates');
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'demos');
rmSync(out, { recursive: true, force: true });

let count = 0;
for (const id of VERTICALS.flatMap((v) => v.templates)) {
  const site = sampleSite(id);
  if (!site) continue;
  for (const file of buildSite(site, { mode: 'preview', basePath: `/demos/${id}` })) {
    const target = join(out, id, file.path);
    const content = file.path.endsWith('.html')
      ? String(file.content).replace('Preview: this site is not published yet', 'Demo shop with sample products · checkout is switched off')
      : file.content;
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  count += 1;
}
console.log(`Wrote ${count} demo shops to public/demos`);
