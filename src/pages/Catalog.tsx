import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { site, useCatalog } from '../data/catalog.tsx';
import { filterProducts, searchProducts, sortOptions, sortProducts, type Sort } from '../lib/catalog.ts';
import { availabilityLabel, formatPrice } from '../lib/format.ts';
import { categoryMeta, staticMeta, type PageMeta } from '../lib/meta.ts';
import { baseUrl, useSeo } from '../lib/useSeo.ts';
import type { Category } from '../types.ts';
import ProductCard from '../components/ProductCard.tsx';
import { DemoNotice, Dialog, PageHero, WhatsAppButton } from '../components/ui.tsx';
import NotFound from './NotFound.tsx';

const PER_PAGE = 12;
type Options = [string, string][];

function RadioGroup({ legend, name, value, options, onChange }: { legend: string; name: string; value: string; options: Options; onChange(v: string): void }) {
  return (
    <fieldset><legend>{legend}</legend>
      {[['', 'All'], ...options].map(([v, label]) => <label key={v}><input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} />{label}</label>)}
    </fieldset>
  );
}

function CatalogView({ fixed, meta }: { fixed?: Category; meta: PageMeta }) {
  useSeo(meta);
  const { products, categories, brands } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const get = (k: string) => params.get(k) ?? '';
  const num = (k: string) => (/^\d+$/.test(get(k)) ? Number(get(k)) : undefined);
  const set = (key: string, value: string) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    return next;
  }, { replace: true, preventScrollReset: true, flushSync: true });
  const clearAll = () => setParams({}, { replace: true, preventScrollReset: true, flushSync: true });

  const q = get('q'), category = fixed?.slug ?? get('category'), brand = get('brand'), availability = get('availability'), offers = get('offers') === '1';
  const min = num('min'), max = num('max');
  const sort = (get('sort') || (q ? 'relevance' : 'featured')) as Sort;
  const page = Math.max(1, num('page') ?? 1);
  const results = sortProducts(filterProducts(searchProducts(products, categories, q), { category, brand, availability, min, max, offers }), sort);
  const shown = results.slice(0, page * PER_PAGE);
  const inScope = fixed ? products.filter((p) => p.category === fixed.slug) : products;
  const hasPrices = inScope.some((p) => p.price != null);
  const brandOptions: Options = brands.filter((b) => inScope.some((p) => p.brand === b.name)).map((b) => [b.slug, b.name]);

  const active: [string, string][] = [
    !fixed && category && ['category', categories.find((c) => c.slug === category)?.name ?? category],
    brand && ['brand', brands.find((b) => b.slug === brand)?.name ?? brand],
    availability && ['availability', availabilityLabel[availability as keyof typeof availabilityLabel] ?? availability],
    min != null && ['min', `From ${formatPrice(min)}`], max != null && ['max', `Up to ${formatPrice(max)}`],
    offers && ['offers', 'Offers only'], q && ['q', `“${q}”`],
  ].filter(Boolean) as [string, string][];

  const filters = (id: string) => (
    <div className="filters">
      {!fixed && <RadioGroup legend="Category" name={`${id}-cat`} value={category} options={categories.map((c) => [c.slug, c.name])} onChange={(v) => set('category', v)} />}
      <RadioGroup legend="Brand" name={`${id}-brand`} value={brand} options={brandOptions} onChange={(v) => set('brand', v)} />
      <RadioGroup legend="Availability" name={`${id}-av`} value={availability} options={Object.entries(availabilityLabel)} onChange={(v) => set('availability', v)} />
      {hasPrices && (
        <fieldset><legend>Price (Rs.)</legend>
          <div className="price-range">
            {(['min', 'max'] as const).map((k) => <input key={k} inputMode="numeric" placeholder={k === 'min' ? 'Min' : 'Max'} aria-label={`${k === 'min' ? 'Minimum' : 'Maximum'} price`} value={get(k)} onChange={(e) => set(k, e.target.value.replace(/\D/g, ''))} />)}
          </div>
          <small>Items without a listed price are hidden while a price range is set.</small>
        </fieldset>
      )}
      <fieldset><legend>Offers</legend><label><input type="checkbox" checked={offers} onChange={(e) => set('offers', e.target.checked ? '1' : '')} />Offers only</label></fieldset>
    </div>
  );

  return (
    <>
      <PageHero title={fixed?.name ?? 'Products'} text={fixed?.summary ?? 'Search, filter and send your order inquiry on WhatsApp.'} image={fixed?.image}
        crumbs={fixed ? [['Products', '/products'], [fixed.name]] : [['Products']]} />
      <section className="section light catalog">
        <div className="wrap">
          <DemoNotice />
          <div className="toolbar">
            <label className="search-input"><Search size={19} aria-hidden /><span className="sr-only">Search {fixed?.name ?? 'products'}</span>
              <input type="search" value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search name, brand or code" /></label>
            <button type="button" className="btn btn-dark filter-btn" onClick={() => setDrawer(true)}><SlidersHorizontal size={18} aria-hidden />Filters{active.length > 0 && ` (${active.length})`}</button>
            <label className="sort">Sort by
              <select value={sort} onChange={(e) => set('sort', e.target.value)}>
                {q && <option value="relevance">Best match</option>}
                {sortOptions.filter(([v]) => hasPrices || !v.startsWith('price')).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          </div>
          <h2 className="sr-only">Product results</h2>
          <div className="catalog-in">
            <aside aria-label="Product filters">{filters('side')}</aside>
            <div>
              <div className="result-line">
                <p role="status">{results.length} product{results.length === 1 ? '' : 's'}</p>
                {active.length > 0 && <ul className="chips">{active.map(([k, label]) => <li key={k}><button type="button" onClick={() => set(k, '')} aria-label={`Remove filter ${label}`}>{label}<X size={14} aria-hidden /></button></li>)}<li><button type="button" className="text-btn" onClick={clearAll}>Clear all</button></li></ul>}
              </div>
              {results.length ? <div className="grid">{shown.map((p) => <ProductCard key={p.id} product={p} />)}</div> : (
                <div className="empty">
                  <h2>No products found</h2><p>Remove a filter or try a different word.</p>
                  {active.length > 0 && <button type="button" className="btn btn-dark" onClick={clearAll}>Clear all filters</button>}
                  <WhatsAppButton>Ask us on WhatsApp</WhatsAppButton>
                </div>
              )}
              {shown.length < results.length && <div className="more"><p>Showing {shown.length} of {results.length}</p><button type="button" className="btn btn-dark" onClick={() => set('page', String(page + 1))}>Load more products</button></div>}
            </div>
          </div>
        </div>
      </section>
      <Dialog open={drawer} onClose={() => setDrawer(false)} className="drawer" label="Filters">
        <div className="drawer-head"><h2>Filters</h2><button type="button" className="icon-btn" onClick={() => setDrawer(false)} aria-label="Close filters"><X size={24} /></button></div>
        <div className="drawer-body">{filters('drawer')}</div>
        <div className="drawer-foot"><button type="button" className="btn btn-line" onClick={clearAll}>Clear</button><button type="button" className="btn btn-gold" onClick={() => setDrawer(false)}>Show {results.length} products</button></div>
      </Dialog>
    </>
  );
}

export function Products() {
  return <CatalogView meta={staticMeta(site, baseUrl())['/products']} />;
}

export function CategoryPage() {
  const { slug } = useParams();
  const { categories } = useCatalog();
  const c = categories.find((x) => x.slug === slug);
  return c ? <CatalogView key={c.slug} fixed={c} meta={categoryMeta(site, c, baseUrl())} /> : <NotFound />;
}
