// Shared by the website, the admin app and the build scripts: no browser- or Node-only code here.
import type { Brand, Product, Review, Site } from '../types.ts';

export type Kind = 'product' | 'brand' | 'review' | 'settings';
/** One row of the `docs` table */
export interface Doc { kind: Kind; id: string; data: object }

export const SETTINGS_ID = 'site';

export async function fetchDocs(url: string, key: string, ms = 2500): Promise<Doc[]> {
  const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/docs?select=kind,id,data&order=updated_at.desc&limit=1000`, { headers: { apikey: key }, signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(`docs request failed: ${res.status}`);
  return res.json();
}

const blank: Omit<Product, 'id' | 'slug' | 'name'> = {
  brand: '', category: 'general-hardware', subcategory: '', sku: null, description: '', images: [], price: null, offerPrice: null,
  availability: 'on-request', specifications: [], features: [], featured: false, bestSeller: false, newArrival: false, popularity: 0, addedAt: '', tags: [], demo: false,
};

/** Absolute URLs (uploaded photos) pass through; site paths get the base address. */
export const absolute = (base: string, url: string) => (/^(https?|data):/.test(url) ? url : base + url);

/** Saved records override the files bundled with the site. */
export function mergeDocs(base: { site: Site; products: Product[]; brands: Brand[] }, docs: Doc[]) {
  const of = <T,>(kind: Kind) => docs.filter((d) => d.kind === kind).map((d) => d.data as T);
  const saved = of<Product>('product').filter((p) => p.slug && p.name).map((p) => ({ ...blank, ...p }));
  const brands = new Map(base.brands.map((b) => [b.slug, b]));
  for (const b of of<Brand>('brand')) brands.set(b.slug, b);
  return {
    site: { ...base.site, ...(docs.find((d) => d.kind === 'settings')?.data as Partial<Site> | undefined) },
    // as soon as one real product exists, the sample products disappear
    products: saved.length ? saved.filter((p) => p.published !== false && p.images.length) : base.products,
    brands: [...brands.values()].filter((b) => !b.hidden),
    reviews: of<Review>('review').sort((a, b) => b.date.localeCompare(a.date)),
  };
}
