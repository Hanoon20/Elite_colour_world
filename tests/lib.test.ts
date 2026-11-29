import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inquiryMessage, productMessage, waLink, clampQty } from '../src/lib/whatsapp.ts';
import { filterProducts, searchProducts, sortProducts } from '../src/lib/catalog.ts';
import { badges, effectivePrice } from '../src/lib/format.ts';
import { mergeDocs } from '../src/lib/docs.ts';
import type { Product } from '../src/types.ts';

const load = (f: string) => JSON.parse(readFileSync(new URL(`../src/data/${f}.json`, import.meta.url), 'utf8'));
const products: Product[] = load('products'), categories = load('categories');
const base: Product = { ...products[0], name: 'Ronix Cordless Drill', sku: 'RX-001', price: 26500, offerPrice: null, demo: false };

test('product message follows the requested format', () => {
  assert.equal(productMessage(base, 1, 'https://x.test/products/a'),
    'Hello Elite Colour World,\n\nI would like to inquire about ordering the following product:\n\nProduct: Ronix Cordless Drill\nProduct Code: RX-001\nQuantity: 1\nPrice: Rs. 26,500\n\nProduct Link: https://x.test/products/a\n\nPlease confirm availability and delivery details.\n\nThank you.');
});
test('missing price and code are never invented', () => {
  const m = productMessage({ ...base, sku: null, price: null }, 3);
  assert.match(m, /Price: Please quote/); assert.doesNotMatch(m, /Product Code|Product Link|Rs\./);
});
test('demo prices are marked as sample', () => assert.match(productMessage(products[0], 1), /\(sample price\)/));
test('offer price wins only when lower', () => {
  assert.equal(effectivePrice({ ...base, offerPrice: 20000 }), 20000);
  assert.equal(effectivePrice({ ...base, offerPrice: 30000 }), 26500);
  assert.ok(!badges({ ...base, offerPrice: 30000 }).includes('Special offer'));
});
test('wa link and quantity', () => {
  const url = waLink('+94 77 151 9660', 'a & b\nc');
  assert.equal(url, 'https://wa.me/94771519660?text=a%20%26%20b%0Ac');
  assert.deepEqual([clampQty(0), clampQty(2.7), clampQty(NaN), clampQty(5000)], [1, 2, 1, 999]);
});
test('inquiry lists every item with quantity', () => {
  const m = inquiryMessage([{ product: products[0], qty: 2 }, { product: products[5], qty: 1 }], 'https://x.test', ' Kumar ', '');
  assert.match(m, /1\. Cordless Drill Driver[\s\S]*Quantity: 2[\s\S]*2\. Interior Emulsion Paint[\s\S]*Please quote/); assert.match(m, /Name: Kumar/);
});
test('search by name, code, brand, category and keyword', () => {
  const s = (q: string) => searchProducts(products, categories, q).map((p) => p.slug);
  assert.equal(s('cordless drill')[0], 'cordless-drill');
  assert.deepEqual(s('DEMO-002'), ['angle-grinder']);
  assert.deepEqual(s('demo002'), ['angle-grinder']);
  assert.ok(s('Demo Brand C').includes('cement-bag'));
  assert.ok(s('plumbing').includes('basin-mixer-tap'));
  assert.ok(s('spanner').includes('adjustable-wrench'));
  assert.deepEqual(s('zzzz'), []);
});
test('filters combine', () => {
  const r = filterProducts(products, { category: 'power-tools', min: 20000 });
  assert.deepEqual(r.map((p) => p.slug), ['cordless-drill']);
  assert.equal(filterProducts(products, { offers: true }).length, 4);
  assert.ok(filterProducts(products, { max: 1000 }).every((p) => effectivePrice(p)! <= 1000));
});
test('price sorting keeps unpriced items last', () => {
  for (const s of ['price-asc', 'price-desc'] as const) {
    const r = sortProducts(products, s).map(effectivePrice);
    const priced = r.filter((x) => x != null);
    assert.deepEqual(r.slice(0, priced.length), [...priced].sort((a, b) => (s === 'price-asc' ? a - b : b - a)));
  }
});

test('online shop is on by default and can be switched off by saved settings', () => {
  const bundled = { site: load('site'), products, brands: load('brands') };
  assert.equal(mergeDocs(bundled, []).site.ecommerce, true);
  assert.equal(mergeDocs(bundled, [{ kind: 'settings', id: 'site', data: { ecommerce: false } }]).site.ecommerce, false);
  assert.equal(mergeDocs(bundled, [{ kind: 'settings', id: 'site', data: { email: 'a@b.lk' } }]).site.ecommerce, true);
});
