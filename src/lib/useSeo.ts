import { absolute } from './docs.ts';
import { useEffect } from 'react';
import type { PageMeta } from './meta.ts';
import { site } from '../data/catalog.tsx';

export const baseUrl = () => (site.siteUrl || window.location.origin).replace(/\/$/, '');

function upsert(selector: string, create: () => Element, attr: string, value: string) {
  let el = document.head.querySelector(selector);
  if (!el) { el = create(); document.head.appendChild(el); }
  el.setAttribute(attr, value);
}
const meta = (key: 'name' | 'property', name: string, content: string) =>
  upsert(`meta[${key}="${name}"]`, () => { const m = document.createElement('meta'); m.setAttribute(key, name); return m; }, 'content', content);

export function useSeo(m: PageMeta) {
  useEffect(() => {
    const base = baseUrl(), url = base + m.path;
    document.title = m.title;
    meta('name', 'description', m.description);
    meta('name', 'robots', m.noindex ? 'noindex' : 'index, follow');
    meta('property', 'og:title', m.title);
    meta('property', 'og:description', m.description);
    meta('property', 'og:url', url);
    meta('property', 'og:image', absolute(base, m.image ?? '/og-image.jpg'));
    upsert('link[rel="canonical"]', () => { const l = document.createElement('link'); l.rel = 'canonical'; return l; }, 'href', url);
    document.getElementById('page-ld')?.remove();
    if (m.jsonLd?.length) {
      const s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'page-ld'; s.textContent = JSON.stringify(m.jsonLd);
      document.head.appendChild(s);
    }
  }, [m.path, m.title]); // eslint-disable-line react-hooks/exhaustive-deps
}
