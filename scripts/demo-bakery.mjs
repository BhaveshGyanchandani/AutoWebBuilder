#!/usr/bin/env node
/**
 * DEV ONLY. With the API running, creates a sample bakery: one account, sample products, and one
 * website per bakery template, each deployed locally.   node scripts/demo-bakery.mjs
 * Safe to run again (existing account, products and sites are reused and redeployed).
 */
const API = process.env.API_URL ?? 'http://localhost:4000';
// Throwaway test login for the local demo account.
export const DEMO_EMAIL = 'demo-bakery@example.com';
export const DEMO_PASSWORD = 'local-demo-bakery-only';

if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(API)) throw new Error('This script only runs against a local API.');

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

const login = { email: DEMO_EMAIL, password: DEMO_PASSWORD };
const session = await call('/auth/register', { method: 'POST', body: { ...login, businessName: 'Crumb and Co' } }).catch(() =>
  call('/auth/login', { method: 'POST', body: login }),
);
const token = session.accessToken;

const PRODUCTS = {
  Breads: [['Country Sourdough', 220], ['Seeded Rye', 240], ['Butter Brioche', 260, 220], ['Garlic Focaccia', 180]],
  Pastries: [['Butter Croissant', 120], ['Almond Croissant', 160], ['Cinnamon Roll', 140, 120], ['Fruit Danish', 150]],
  Cakes: [['Chocolate Truffle Cake', 950], ['Vanilla Berry Cake', 890, 790], ['Red Velvet Cupcake', 130], ['Blueberry Muffin', 110]],
  Treats: [['Choc Chip Cookies', 240], ['Glazed Doughnut', 90], ['Walnut Brownie', 140]],
};
if ((await call('/products?pageSize=1', { token })).total === 0) {
  let n = 0;
  for (const [category, items] of Object.entries(PRODUCTS)) {
    const c = await call('/categories', { method: 'POST', token, body: { name: category } });
    for (const [name, price, sale] of items) {
      await call('/products', {
        method: 'POST',
        token,
        body: {
          name, price, ...(sale ? { discountPrice: sale } : {}), sku: `CB-${100 + n++}`, categoryId: c.id, status: 'ACTIVE', stock: 25,
          description: `${name}, baked fresh this morning in small batches.`,
          attributes: { 'Shelf life': category === 'Cakes' ? '3 days' : '2 days', Allergens: 'Wheat, dairy' },
        },
      });
    }
  }
  console.log(`added ${n} products`);
}

const existing = await call('/websites', { token });
for (const [templateId, companyName] of [['bakery-01', 'Golden Crust'], ['bakery-02', 'Sugar Bloom'], ['bakery-03', 'Hearth and Rye']]) {
  let site = existing.find((s) => s.templateId === templateId);
  if (!site) {
    site = await call('/websites', { method: 'POST', token, body: { templateId, companyName, businessType: 'Bakery', whatTheySell: 'Breads, pastries and cakes' } });
    await call('/ai/generate-content', { method: 'POST', token, body: { websiteId: site.id } });
    await call(`/websites/${site.id}`, { method: 'PATCH', token, body: { currency: 'INR' } });
  }
  let dep = await call(`/websites/${site.id}/deploy`, { method: 'POST', token });
  for (let i = 0; i < 60 && !['LIVE', 'FAILED'].includes(dep.status); i++) {
    await new Promise((r) => setTimeout(r, 500));
    dep = await call(`/deployments/${dep.id}`, { token });
  }
  console.log(`${templateId}: ${dep.status} ${dep.url ?? dep.errorMessage}`);
}
console.log('Dashboard login: see DEMO_EMAIL / DEMO_PASSWORD at the top of scripts/demo-bakery.mjs');
