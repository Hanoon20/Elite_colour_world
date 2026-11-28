import { useState, type PointerEvent } from 'react';
import { Link, useParams } from 'react-router';
import { m } from 'framer-motion';
import { ListPlus } from 'lucide-react';
import { site, useCatalog } from '../data/catalog.tsx';
import { useStore } from '../context/store.tsx';
import { productMeta } from '../lib/meta.ts';
import { baseUrl, useSeo } from '../lib/useSeo.ts';
import { clampQty, productMessage } from '../lib/whatsapp.ts';
import type { Product } from '../types.ts';
import ProductCard, { Badges } from '../components/ProductCard.tsx';
import { Breadcrumbs, DemoNotice, Price, QtyStepper, Stock, WhatsAppButton } from '../components/ui.tsx';
import NotFound from './NotFound.tsx';

function Gallery({ product: p }: { product: Product }) {
  const [i, setI] = useState(0);
  const zoom = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <div className="gallery">
      <div className="gallery-main" onPointerMove={zoom}>
        <m.img key={p.images[i]} src={p.images[i]} alt={`${p.name}, view ${i + 1} of ${p.images.length}`} width={900} height={900} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }} />
      </div>
      {p.images.length > 1 && <ul className="thumbs">{p.images.map((src, n) => (
        <li key={src}><button type="button" aria-pressed={n === i} aria-label={`Show view ${n + 1}`} onClick={() => setI(n)}><img src={src} alt="" width={120} height={120} /></button></li>
      ))}</ul>}
    </div>
  );
}

function Detail({ product: p }: { product: Product }) {
  const { products, categories } = useCatalog();
  const { add } = useStore();
  const [qty, setQty] = useState(1);
  const category = categories.find((c) => c.slug === p.category);
  useSeo(productMeta(site, p, category, baseUrl()));
  const related = products.filter((x) => x.id !== p.id)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category) || Number(b.brand === p.brand) - Number(a.brand === p.brand) || b.popularity - a.popularity)
    .slice(0, 4);
  return (
    <>
      <section className="section white pdp">
        <div className="wrap">
          <Breadcrumbs items={[['Products', '/products'], ...(category ? [[category.name, `/categories/${category.slug}`] as [string, string]] : []), [p.name]]} />
          <div className="pdp-in">
            <Gallery product={p} />
            <div className="pdp-info">
              <p className="pdp-brand">{p.brand}</p>
              <h1>{p.name}</h1>
              <Badges product={p} />
              <dl className="pdp-codes">
                {p.sku && <><dt>Product code</dt><dd>{p.sku}</dd></>}
                {category && <><dt>Category</dt><dd><Link to={`/categories/${category.slug}`}>{category.name}</Link>, {p.subcategory}</dd></>}
              </dl>
              <Price product={p} large />
              <Stock product={p} />
              <div className="pdp-order">
                <QtyStepper value={qty} onChange={(n) => setQty(clampQty(n))} label={p.name} />
                <button type="button" className="btn btn-line" onClick={() => add(p, qty)}><ListPlus size={19} aria-hidden />Add to inquiry list</button>
                <WhatsAppButton className="btn btn-wa btn-lg btn-block" message={() => productMessage(p, qty, `${window.location.origin}/products/${p.slug}`)}>Order via WhatsApp</WhatsAppButton>
              </div>
              <p className="fine">No online payment. We confirm availability and delivery details on WhatsApp.</p>
              <DemoNotice />
            </div>
          </div>
          <div className="pdp-details">
            <section><h2>Description</h2><p>{p.description}</p></section>
            <section><h2>Features</h2>{p.features.length ? <ul className="features">{p.features.map((f) => <li key={f}>{f}</li>)}</ul> : <p>Feature details have not been added yet. Ask us on WhatsApp.</p>}</section>
            <section><h2>Specifications</h2>{p.specifications.length ? <table><tbody>{p.specifications.map((s) => <tr key={s.label}><th scope="row">{s.label}</th><td>{s.value}</td></tr>)}</tbody></table> : <p>Ask us for specifications.</p>}</section>
          </div>
        </div>
      </section>
      <section className="section light"><div className="wrap"><div className="section-head"><h2>Related products</h2></div><div className="grid">{related.map((r) => <ProductCard key={r.id} product={r} />)}</div></div></section>
    </>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const { products } = useCatalog();
  const p = products.find((x) => x.slug === slug);
  return p ? <Detail key={p.id} product={p} /> : <NotFound />;
}
