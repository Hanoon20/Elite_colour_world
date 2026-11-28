import type { Brand, Category, Product } from '../types.ts';
import { effectivePrice, hasOffer } from './format.ts';

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();

/** Every word must match somewhere; name and code matches rank highest. */
export function searchProducts(products: Product[], categories: Category[], query: string): Product[] {
  const words = norm(query).split(' ').filter(Boolean);
  if (!words.length) return products;
  const scored = products.map((p) => {
    const c = categories.find((x) => x.slug === p.category);
    const fields: [string, number][] = [[p.name, 6], [p.sku ?? '', 6], [p.brand, 4], [c?.name ?? '', 3], [p.subcategory, 3], [p.tags.join(' '), 2], [c?.keywords.join(' ') ?? '', 1]];
    let score = 0;
    for (const w of words) {
      const best = Math.max(0, ...fields.map(([text, weight]) => {
        const t = norm(text);
        if (` ${t}`.includes(` ${w}`)) return weight;
        // codes typed without separators, e.g. "demo001"
        return w.length > 3 && t.replace(/ /g, '').includes(w) ? weight / 2 : 0;
      }));
      if (!best) return { p, score: 0 };
      score += best;
    }
    return { p, score };
  });
  return scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score || b.p.popularity - a.p.popularity).map((x) => x.p);
}

export interface Filters { category?: string; brand?: string; availability?: string; min?: number; max?: number; offers?: boolean }

export function filterProducts(products: Product[], f: Filters): Product[] {
  return products.filter((p) => {
    if (f.category && p.category !== f.category) return false;
    if (f.brand && brandSlug(p.brand) !== f.brand) return false;
    if (f.availability && p.availability !== f.availability) return false;
    if (f.offers && !hasOffer(p)) return false;
    if (f.min != null || f.max != null) {
      const price = effectivePrice(p);
      if (price == null || (f.min != null && price < f.min) || (f.max != null && price > f.max)) return false;
    }
    return true;
  });
}

export const sortOptions = [
  ['featured', 'Featured'], ['newest', 'Newest'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['popular', 'Popularity'],
] as const;
export type Sort = (typeof sortOptions)[number][0] | 'relevance';

export function sortProducts(products: Product[], sort: Sort): Product[] {
  if (sort === 'relevance') return products;
  const byPrice = (dir: 1 | -1) => (a: Product, b: Product) => {
    const x = effectivePrice(a), y = effectivePrice(b);
    if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1; // unpriced items last
    return (x - y) * dir;
  };
  const compare: Record<Exclude<Sort, 'relevance'>, (a: Product, b: Product) => number> = {
    featured: (a, b) => Number(b.featured) - Number(a.featured) || b.popularity - a.popularity,
    newest: (a, b) => b.addedAt.localeCompare(a.addedAt),
    'price-asc': byPrice(1), 'price-desc': byPrice(-1),
    popular: (a, b) => b.popularity - a.popularity,
  };
  return [...products].sort(compare[sort]);
}

export const brandSlug = (name: string) => norm(name).replace(/ /g, '-');

/** Showcase brands plus any brand that appears on a product. */
export function allBrands(listed: Brand[], products: Product[]): Brand[] {
  const map = new Map(listed.map((b) => [b.slug, b]));
  for (const p of products) if (!map.has(brandSlug(p.brand))) map.set(brandSlug(p.brand), { slug: brandSlug(p.brand), name: p.brand });
  return [...map.values()];
}
