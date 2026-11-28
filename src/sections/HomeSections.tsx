import { useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { site, useCatalog } from '../data/catalog.tsx';
import { brandSlug, sortProducts } from '../lib/catalog.ts';
import { productMessage } from '../lib/whatsapp.ts';
import type { Brand } from '../types.ts';
import ProductCard, { Badges } from '../components/ProductCard.tsx';
import { DemoNotice, Price, Reveal, SectionHead, WhatsAppButton } from '../components/ui.tsx';

export function Categories() {
  const { categories } = useCatalog();
  return (
    <section className="section dark" id="categories">
      <div className="wrap">
        <SectionHead title="Shop by category" text="Eight departments, from the first measurement to the final coat." />
        <ul className="cat-grid">{categories.map((c, i) => (
          <li key={c.slug}>
            <Reveal delay={(i % 3) * 0.08}>
              <Link to={`/categories/${c.slug}`} className="cat-tile">
                <img src={c.image} alt={`${c.name} product illustration`} width={1200} height={900} loading="lazy" decoding="async" />
                <div><h3>{c.name}</h3><p>{c.summary}</p><span>Explore category<ArrowUpRight size={17} aria-hidden /></span></div>
              </Link>
            </Reveal>
          </li>
        ))}</ul>
      </div>
    </section>
  );
}

export function Featured() {
  const { products } = useCatalog();
  const list = sortProducts(products.filter((p) => p.featured), 'featured').slice(0, 8);
  if (!list.length) return null;
  return (
    <section className="section light">
      <div className="wrap">
        <SectionHead title="Featured products" text="A closer look at selected tools and supplies." action={<Link className="btn btn-dark" to="/products">View all products<ArrowRight size={18} aria-hidden /></Link>} />
        <DemoNotice />
        <div className="grid">{list.map((p) => <ProductCard key={p.id} product={p} tilt />)}</div>
      </div>
    </section>
  );
}

export function BestSellers() {
  const { products } = useCatalog();
  const rail = useRef<HTMLOListElement>(null);
  const list = sortProducts(products.filter((p) => p.bestSeller), 'popular');
  if (!list.length) return null;
  const slide = (d: number) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <section className="section graphite best">
      <div className="wrap">
        <SectionHead title="Best sellers" text="Ranked by popularity." action={
          <div className="rail-nav"><button type="button" className="icon-btn" onClick={() => slide(-1)} aria-label="Previous best sellers"><ChevronLeft /></button><button type="button" className="icon-btn" onClick={() => slide(1)} aria-label="More best sellers"><ChevronRight /></button></div>} />
        <ol className="rail" ref={rail}>{list.map((p, i) => (
          <li key={p.id}>
            <span className="rank" aria-hidden>{i + 1}</span>
            <Link to={`/products/${p.slug}`} className="rail-media" tabIndex={-1} aria-hidden><img src={p.images[0]} alt="" width={900} height={900} loading="lazy" /></Link>
            <Badges product={p} />
            <h3><Link to={`/products/${p.slug}`}>{p.name}</Link></h3>
            <div className="rail-foot"><Price product={p} />
              <WhatsAppButton className="btn btn-wa btn-sm" label={`Order ${p.name} via WhatsApp`} message={() => productMessage(p, 1, `${window.location.origin}/products/${p.slug}`)}>Order</WhatsAppButton></div>
          </li>
        ))}</ol>
      </div>
    </section>
  );
}

export function BrandWall({ brands }: { brands: Brand[] }) {
  const { products } = useCatalog();
  return (
    <ul className="brand-wall">{brands.map((b) => {
      const n = products.filter((p) => brandSlug(p.brand) === b.slug).length;
      const body = <><strong>{b.name}</strong><span>{n ? `View ${n} product${n > 1 ? 's' : ''}` : 'Ask about availability'}<ArrowUpRight size={16} aria-hidden /></span></>;
      return <li key={b.slug}>{n ? <Link to={`/products?brand=${b.slug}`}>{body}</Link>
        : <WhatsAppButton className="brand-ask" message={`Hello Elite Colour World,\n\nWhich ${b.name} products do you have available?\n\nThank you.`}>{body}</WhatsAppButton>}</li>;
    })}</ul>
  );
}

export function Brands() {
  const { showcaseBrands } = useCatalog();
  return (
    <section className="section white">
      <div className="wrap">
        <SectionHead title="Brands you can ask for" text="Tell us the brand you prefer and we will confirm what is available." action={<Link className="btn btn-dark" to="/brands">All brands</Link>} />
        <BrandWall brands={showcaseBrands} />
      </div>
    </section>
  );
}

export function Promo({ link = true }: { link?: boolean }) {
  const o = site.promotion;
  if (!o.enabled) return null;
  return (
    <section className="promo">
      <div className="promo-slash" aria-hidden />
      <div className="wrap promo-in">
        <Reveal><h2>{o.title}</h2><p>{o.text}</p>
          <div className="hero-cta"><WhatsAppButton className="btn btn-wa btn-lg" message={o.message}>{o.cta}</WhatsAppButton>{link && <Link className="btn btn-ghost btn-lg" to="/offers">See offers</Link>}</div>
        </Reveal>
        <div className="promo-art" aria-hidden>
          <img className="p1" src="/images/hero/grinder.webp" alt="" width={800} height={800} loading="lazy" />
          <img className="p2" src="/images/hero/spray.webp" alt="" width={700} height={700} loading="lazy" />
        </div>
      </div>
    </section>
  );
}

const REASONS = [
  ['Wide selection', 'Tools, paints, electrical, plumbing and building materials in one place.', '#c9181f', 'paint'],
  ['Easy ordering', 'Pick products, set quantities and send one WhatsApp message.', '#e9bb52', 'hammer'],
  ['Help choosing', 'Describe the job. We will help you find what suits it.', '#343434', 'spray'],
  ['A store you can visit', `Find us at ${site.address.street}, ${site.address.city}.`, '#0a0a0a', 'helmet'],
];
export function WhyElite() {
  return (
    <section className="section light">
      <div className="wrap">
        <SectionHead title="Why Elite Colour World" text="A hardware store that makes choosing and ordering simple." />
        <ul className="chips-wall">{REASONS.map(([title, text, colour, art], i) => (
          <li key={title}><Reveal delay={i * 0.08} className="swatch"><div className="swatch-colour" style={{ background: colour }}><img src={`/images/hero/${art}.webp`} alt="" width={900} height={900} loading="lazy" decoding="async" /></div><div className="swatch-text"><h3>{title}</h3><p>{text}</p></div></Reveal></li>
        ))}</ul>
      </div>
    </section>
  );
}

const PROJECTS = [
  ['Home improvement', 'general-hardware', 'Small fixes, big difference', 'Replace a lock, organise your tools and finish the jobs that have been waiting.'],
  ['Construction', 'aluminium-building-materials', 'Start on solid ground', 'Cement, profiles and the materials that hold the whole build together.'],
  ['Painting', 'paints-painting-accessories', 'Change the whole room', 'Choose the paint, then the roller and finishing supplies that go with it.'],
  ['Workshop', 'hand-tools', 'A tool for every task', 'Build a bench kit you can rely on, one good tool at a time.'],
  ['Electrical work', 'electrical-lighting', 'Light it properly', 'Lighting, sockets and accessories. Use a qualified electrician for wiring.'],
  ['Plumbing', 'plumbing-sanitary', 'Stop the drip', 'Taps, pipes and fittings for repairs and new bathrooms.'],
  ['Craftsmanship', 'power-tools', 'Power for precise work', 'Drilling, cutting and grinding tools for people who care about the finish.'],
];
export function Inspiration() {
  const { categories } = useCatalog();
  const [i, setI] = useState(0);
  const [label, slug, title, text] = PROJECTS[i];
  const image = categories.find((c) => c.slug === slug)?.image;
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = ['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + PROJECTS.length) % PROJECTS.length; setI(n);
    (e.currentTarget.children[n] as HTMLElement).focus();
  };
  return (
    <section className="section dark inspire">
      <div className="wrap">
        <SectionHead title="What are you working on?" text="Pick a project and see where to start." />
        <div className="inspire-in">
          <div role="tablist" aria-label="Project types" aria-orientation="vertical" className="inspire-tabs" onKeyDown={keys}>
            {PROJECTS.map(([name], n) => <button key={name} type="button" role="tab" id={`tab-${n}`} aria-selected={n === i} aria-controls="project-panel" tabIndex={n === i ? 0 : -1} onClick={() => setI(n)}>{name}</button>)}
          </div>
          <div id="project-panel" role="tabpanel" aria-labelledby={`tab-${i}`} className="inspire-panel">
            <AnimatePresence initial={false}>
              <m.img key={label} src={image} alt={`Products for ${label.toLowerCase()} projects`} width={1200} height={900} loading="lazy"
                initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} />
            </AnimatePresence>
            <div><h3>{title}</h3><p>{text}</p><Link className="btn btn-red" to={`/categories/${slug}`}>Shop {categories.find((c) => c.slug === slug)?.name}</Link></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="cta-band">
      <div className="wrap">
        <Reveal><h2>Need the Right Product for Your Project?</h2><p>Our team is ready to help you find the right tools and hardware.</p></Reveal>
        <WhatsAppButton className="btn btn-white btn-lg">Chat with Elite on WhatsApp</WhatsAppButton>
      </div>
    </section>
  );
}
