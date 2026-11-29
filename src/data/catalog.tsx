// The ONE place the app gets its data from: bundled JSON, overridden by saved records (see lib/docs.ts).
// applyDocs() runs before React renders, so pages can read `site` and the catalog synchronously.
import { createContext, useContext, type ReactNode } from 'react';
import productsJson from './products.json';
import categoriesJson from './categories.json';
import brandsJson from './brands.json';
import siteJson from './site.json';
import snapshot from './remote.json';
import type { Brand, Category, Product, Site } from '../types.ts';
import { allBrands } from '../lib/catalog.ts';
import { mergeDocs, type Doc } from '../lib/docs.ts';

export const bundled = { site: siteJson as Site, products: productsJson as Product[], brands: brandsJson as Brand[] };
export const categories = categoriesJson as Category[];

const build = ({ products, brands, reviews }: ReturnType<typeof mergeDocs>) => ({
  products,
  categories,
  brands: allBrands(brands, products),
  /** Brands managed in brands.json / the admin app (shown on the brand showcase) */
  showcaseBrands: brands,
  reviews,
  hasDemo: products.some((p) => p.demo),
});
const mapsFor = (s: Site) => s.mapsUrl ||
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name}, ${s.address.street}, ${s.address.city}, ${s.address.country}`)}`;

export const site: Site = { ...bundled.site };
export let mapsLink = mapsFor(site);
/** Online shop on (default), or business landing page only. Switched from the admin app. */
export const shopOn = () => site.ecommerce !== false;
const catalog = build(mergeDocs(bundled, []));

export function applyDocs(docs: Doc[]) {
  const merged = mergeDocs(bundled, docs);
  Object.assign(site, merged.site);
  Object.assign(catalog, build(merged));
  mapsLink = mapsFor(site);
}
applyDocs(snapshot as Doc[]); // saved at the last deploy, used if the database cannot be reached

const Ctx = createContext(catalog);
export const CatalogProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={catalog}>{children}</Ctx.Provider>;
export const useCatalog = () => useContext(Ctx);
