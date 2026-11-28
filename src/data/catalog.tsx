// The ONE place the app gets its data from.
// Next phase: replace the JSON imports below with a Supabase fetch inside CatalogProvider; no page needs to change.
import { createContext, useContext, type ReactNode } from 'react';
import productsJson from './products.json';
import categoriesJson from './categories.json';
import brandsJson from './brands.json';
import siteJson from './site.json';
import type { Brand, Category, Product, Site } from '../types.ts';
import { allBrands } from '../lib/catalog.ts';

export const site = siteJson as Site;

const products = productsJson as Product[];
const catalog = {
  products,
  categories: categoriesJson as Category[],
  brands: allBrands(brandsJson as Brand[], products),
  /** Named brands from brands.json (shown on the brand showcase) */
  showcaseBrands: brandsJson as Brand[],
  hasDemo: products.some((p) => p.demo),
};
const Ctx = createContext(catalog);
export const CatalogProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={catalog}>{children}</Ctx.Provider>;
export const useCatalog = () => useContext(Ctx);

export const mapsLink = site.mapsUrl ||
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name}, ${site.address.street}, ${site.address.city}, ${site.address.country}`)}`;
