// Runs after `vite build`: writes one HTML file per route with its own meta tags (so WhatsApp / Facebook / Google
// see correct previews without running JavaScript), plus sitemap.xml and robots.txt.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { categoryMeta, notFoundMeta, productMeta, staticMeta, type PageMeta } from '../src/lib/meta.ts';
import { absolute, mergeDocs } from '../src/lib/docs.ts';
import type { Category, Product, Site } from '../src/types.ts';

const json = (f: string) => JSON.parse(readFileSync(`src/data/${f}.json`, 'utf8'));
const categories: Category[] = json('categories');
const { site, products } = mergeDocs({ site: json('site') as Site, products: json('products') as Product[], brands: json('brands') }, json('remote'));
// Netlify sets URL during builds. SITE_URL or site.json "siteUrl" override it (use for a custom domain).
const base = (process.env.SITE_URL || site.siteUrl || process.env.URL || '').replace(/\/$/, '');
const template = readFileSync('dist/index.html', 'utf8');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function render(m: PageMeta) {
  const tags = [`<title>${esc(m.title)}</title>`, `<meta name="description" content="${esc(m.description)}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`, `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta name="robots" content="${m.noindex ? 'noindex' : 'index, follow'}" />`];
  if (base) {
    tags.push(`<link rel="canonical" href="${esc(base + m.path)}" />`, `<meta property="og:url" content="${esc(base + m.path)}" />`,
      `<meta property="og:image" content="${esc(absolute(base, m.image ?? '/og-image.jpg'))}" />`);
    if (m.jsonLd?.length) tags.push(`<script type="application/ld+json" id="page-ld">${JSON.stringify(m.jsonLd).replace(/</g, '\\u003c')}</script>`);
  }
  return template.replace(/<!--seo-start-->[\s\S]*<!--seo-end-->/, () => tags.join('\n  '));
}

// With the online shop off only the landing page is listed; the other addresses lead back to it.
const shop = site.ecommerce !== false;
const pages: PageMeta[] = [
  ...Object.values(staticMeta(site, base)).map((m) => (shop || m.path === '/' ? m : { ...m, noindex: true, jsonLd: undefined })),
  ...(shop ? categories.map((c) => categoryMeta(site, c, base)) : []),
  ...(shop ? products.map((p) => productMeta(site, p, categories.find((c) => c.slug === p.category), base)) : []),
];
for (const m of [...pages, notFoundMeta(site)]) {
  const file = m.path === '/' ? 'dist/index.html' : `dist${m.path}.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(m));
}

// the installable admin app has its own page and manifest, and stays out of search engines
writeFileSync('dist/admin.html', template.replace(/<!--seo-start-->[\s\S]*<!--seo-end-->/, () => ['<title>Elite Admin</title>', '<meta name="robots" content="noindex, nofollow" />',
  '<link rel="manifest" href="/admin.webmanifest" />', '<meta name="apple-mobile-web-app-capable" content="yes" />', '<meta name="mobile-web-app-capable" content="yes" />', '<meta name="apple-mobile-web-app-title" content="Elite Admin" />'].join('\n  '))
  .replace('href="/apple-touch-icon.png"', 'href="/admin-icons/180.png"'));

const urls = pages.filter((m) => !m.noindex);
if (base) writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((m) => `  <url><loc>${esc(base + m.path)}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\n${base ? `\nSitemap: ${base}/sitemap.xml\n` : ''}`);
console.log(`SEO: ${pages.length + 1} HTML pages${base ? `, sitemap with ${urls.length} URLs for ${base}` : '. No site URL set: canonical tags and sitemap skipped'}`);
