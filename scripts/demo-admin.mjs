#!/usr/bin/env node
/**
 * DEV ONLY. With the API running, gives the seeded platform admin one website per shop design, plus sample
 * products.   node scripts/demo-admin.mjs
 * The login is SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD from .env. Safe to run again.
 */
import { readFileSync } from 'node:fs';

const API = process.env.API_URL ?? 'http://localhost:4000';
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(API)) throw new Error('This script only runs against a local API.');

const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .map((l) => /^\s*([A-Z_]+)\s*=\s*"?(.*?)"?\s*$/.exec(l))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
);

async function call(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${API}/api${path}`, {
    method,
    headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${data?.message ?? ''}`);
  return data;
}

const { accessToken: token } = await call('/auth/login', { method: 'POST', body: { email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD } });

if ((await call('/products?pageSize=1', { token })).total === 0) {
  let n = 0;
  for (const [category, names] of Object.entries({ Bakery: ['Country Sourdough', 'Butter Croissant', 'Chocolate Cake'], Instruments: ['Acoustic Guitar', 'Stage Piano', 'Snare Drum'], Home: ['Ceramic Vase', 'Canvas Tote'] })) {
    const c = await call('/categories', { method: 'POST', token, body: { name: category } });
    for (const name of names) {
      n++;
      await call('/products', { method: 'POST', token, body: { name, sku: `ADM-${n}`, price: String(100 * n + 150), categoryId: c.id, status: 'ACTIVE', stock: 20, description: `A sample ${name.toLowerCase()} for previewing designs.` } });
    }
  }
}

const tree = await call('/catalog/tree');
const existing = await call('/websites', { token });
for (const branch of tree) {
  for (const t of branch.templates) {
    if (existing.some((s) => s.templateId === t.id)) continue;
    const site = await call('/websites', { method: 'POST', token, body: { templateId: t.id, companyName: t.name, businessType: branch.label } });
    await call('/ai/generate-content', { method: 'POST', token, body: { websiteId: site.id } });
    await call(`/websites/${site.id}`, { method: 'PATCH', token, body: { currency: 'INR' } });
    console.log(`added ${t.id} ${t.name}`);
  }
}
console.log(`admin websites: ${(await call('/websites', { token })).length}`);
