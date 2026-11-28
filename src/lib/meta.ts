import { absolute } from './docs.ts';
// Page titles, descriptions and structured data. Used by the app AND by scripts/postbuild.ts.
import type { Category, Product, Site } from '../types.ts';
import { effectivePrice } from './format.ts';

export interface PageMeta { path: string; title: string; description: string; image?: string; noindex?: boolean; jsonLd?: object[] }

const crumbs = (base: string, items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: base + path })),
});

export const localBusiness = (s: Site, base: string) => ({
  '@context': 'https://schema.org', '@type': 'HardwareStore', name: s.name, url: base + '/', image: base + '/og-image.jpg', telephone: s.phone,
  address: { '@type': 'PostalAddress', streetAddress: s.address.street, addressLocality: s.address.city, addressCountry: s.address.countryCode },
  ...([s.facebook, s.instagram].some(Boolean) && { sameAs: [s.facebook, s.instagram].filter(Boolean) }),
});

export function staticMeta(s: Site, base: string): Record<string, PageMeta> {
  const page = (path: string, title: string, description: string, name?: string): PageMeta =>
    ({ path, title, description, jsonLd: name ? [crumbs(base, [['Home', '/'], [name, path]])] : [localBusiness(s, base)] });
  return {
    '/': page('/', `${s.name} | Hardware, Paints & Power Tools in Puttalam`, s.description),
    '/products': page('/products', `Hardware Products & Power Tools | ${s.name}, Puttalam`, 'Browse power tools, hand tools, paints, electrical, plumbing and building materials. Send your order inquiry on WhatsApp.', 'Products'),
    '/brands': page('/brands', `Brands | ${s.name}`, `Ask ${s.name} in Puttalam about Ronix, Coofix, Bosch, Ingco, Nippon Paint and other brands.`, 'Brands'),
    '/offers': page('/offers', `Offers | ${s.name}`, `Current offers from ${s.name}, Mannar Road, Puttalam.`, 'Offers'),
    '/about': page('/about', `About Us | ${s.name}`, `${s.name} is a hardware, paint and tool store on Mannar Road, Puttalam, Sri Lanka.`, 'About us'),
    '/contact': { ...page('/contact', `Contact | ${s.name}, Puttalam`, `Visit No 246, Mannar Road, Puttalam, call ${s.phoneDisplay} or message us on WhatsApp.`, 'Contact'), jsonLd: [localBusiness(s, base)] },
  };
}

export const categoryMeta = (s: Site, c: Category, base: string): PageMeta => ({
  path: `/categories/${c.slug}`, title: `${c.name} in Puttalam | ${s.name}`, image: '/og-image.jpg',
  description: `${c.summary} Browse ${c.name.toLowerCase()} from ${s.name}, Puttalam, and inquire on WhatsApp.`,
  jsonLd: [crumbs(base, [['Home', '/'], ['Products', '/products'], [c.name, `/categories/${c.slug}`]])],
});

export function productMeta(s: Site, p: Product, c: Category | undefined, base: string): PageMeta {
  const path = `/products/${p.slug}`, price = effectivePrice(p);
  const ld: object[] = [crumbs(base, [['Home', '/'], ['Products', '/products'], [p.name, path]])];
  // Product data is only published for real inventory.
  if (!p.demo) ld.push({
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description, image: p.images.map((i) => absolute(base, i)),
    brand: { '@type': 'Brand', name: p.brand }, ...(p.sku && { sku: p.sku }),
    ...(price != null && { offers: { '@type': 'Offer', price, priceCurrency: 'LKR', url: base + path,
      ...(p.availability !== 'on-request' && { availability: `https://schema.org/${{ 'in-stock': 'InStock', 'low-stock': 'LimitedAvailability', 'out-of-stock': 'OutOfStock' }[p.availability]}` }) } }),
  });
  return { path, title: `${p.name}${c ? ` | ${c.name}` : ''} | ${s.name}`, description: p.description.slice(0, 160), image: p.images[0], noindex: p.demo, jsonLd: ld };
}

export const notFoundMeta = (s: Site): PageMeta => ({ path: '/404', title: `Page not found | ${s.name}`, description: 'This page does not exist.', noindex: true });
