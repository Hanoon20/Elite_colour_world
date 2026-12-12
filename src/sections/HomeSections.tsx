import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, MessageCircle, Percent, Star } from 'lucide-react';
import { mapsLink, shopOn, site, useCatalog } from '../data/catalog.tsx';
import { brandSlug, sortProducts } from '../lib/catalog.ts';
import { productMessage, waLink } from '../lib/whatsapp.ts';
import type { Brand } from '../types.ts';
import ProductCard, { Badges } from '../components/ProductCard.tsx';
import { DemoNotice, Price, Reveal, SectionHead, WhatsAppButton } from '../components/ui.tsx';

/** Shop on: links into the catalogue. Shop off: each department opens a WhatsApp question. */
export function Categories() {
  const { categories } = useCatalog();
  const shop = shopOn();
  return (
    <section className="section dark" id={shop ? 'categories' : 'services'}>
      <div className="wrap">
        <SectionHead title={shop ? 'Shop by category' : 'What we offer'} text={shop ? 'Eight departments, from the first measurement to the final coat.' : 'Departments for building, painting and repairs. Choose one to ask us about it.'} />
        <ul className="cat-grid">{categories.map((c, i) => {
          const body = <>
            <img src={c.image} alt={`${c.name} product illustration`} width={1200} height={900} loading="lazy" decoding="async" />
            <div><h3>{c.name}</h3><p>{c.summary}</p><span>{shop ? 'Explore category' : 'Ask on WhatsApp'}<ArrowRight size={17} aria-hidden /></span></div>
          </>;
          return (
            <li key={c.slug}>
              <Reveal delay={(i % 3) * 0.08}>
                {shop ? <Link to={`/categories/${c.slug}`} className="cat-tile">{body}</Link>
                  : <a className="cat-tile" href={waLink(site.whatsapp, `Hello Elite Colour World,\n\nI would like to ask about ${c.name}.\n\nThank you.`)} target="_blank" rel="noopener noreferrer">{body}</a>}
              </Reveal>
            </li>
          );
        })}</ul>
      </div>
    </section>
  );
}

export function Featured() {
  const { products } = useCatalog();
  const picked = products.filter((p) => p.featured);
  // nothing marked as featured yet: show the newest products instead of an empty home page
  const list = (picked.length ? sortProducts(picked, 'featured') : sortProducts(products, 'newest')).slice(0, 8);
  if (!list.length) return null;
  return (
    <section className="section light">
      <div className="wrap">
        <SectionHead title={picked.length ? 'Featured products' : 'Latest products'} text="A closer look at selected tools and supplies." action={<Link className="btn btn-dark" to="/products">View all products<ArrowRight size={18} aria-hidden /></Link>} />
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

function BrandTile({ b, n, hidden }: { b: Brand; n: number; hidden?: boolean }) {
  const body = <>{b.logo ? <img className="brand-logo" src={b.logo} alt={hidden ? '' : b.name} loading="lazy" /> : <strong>{b.name}</strong>}{n > 0 && <span>{`View ${n} product${n > 1 ? 's' : ''}`}<ArrowUpRight size={16} aria-hidden /></span>}</>;
  return n ? <Link to={`/products?brand=${b.slug}`} tabIndex={hidden ? -1 : undefined}>{body}</Link> : <div className="brand-static">{body}</div>;
}

const useBrandCount = () => {
  const { products } = useCatalog();
  return (b: Brand) => (shopOn() ? products.filter((p) => brandSlug(p.brand) === b.slug).length : 0);
};

export function BrandWall({ brands }: { brands: Brand[] }) {
  const count = useBrandCount();
  return <ul className="brand-wall">{brands.map((b) => <li key={b.slug} className={b.logo ? 'has-logo' : undefined}><BrandTile b={b} n={count(b)} /></li>)}</ul>;
}

/** Brands sliding sideways in two rows (the second row moves the other way). Stops on hover; still when the visitor prefers less motion. */
export function BrandSlider({ brands }: { brands: Brand[] }) {
  const count = useBrandCount();
  const rows = [brands.filter((_, i) => i % 2 === 0), brands.filter((_, i) => i % 2 === 1)].filter((r) => r.length);
  return (
    <div className="brand-slider">
      {rows.map((row, r) => {
        const base = Array.from({ length: Math.ceil(6 / row.length) }, () => row).flat();
        return (
          <div className={`marquee${r % 2 ? ' rev' : ''}`} key={r} style={{ '--dur': `${base.length * 5}s` } as CSSProperties}>
            <ul className="marquee-track">
              {[false, true].flatMap((copy) => base.map((b, i) => {
                const hidden = copy || i >= row.length;
                return <li key={`${copy}-${i}`} aria-hidden={hidden || undefined} className={b.logo ? 'has-logo' : undefined}><BrandTile b={b} n={count(b)} hidden={hidden} /></li>;
              }))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function Brands() {
  const { showcaseBrands } = useCatalog();
  const partners = showcaseBrands.filter((b) => b.partner), others = showcaseBrands.filter((b) => !b.partner);
  if (!showcaseBrands.length) return null;
  return (
    <section className="section white" id="brands">
      <div className="wrap">
        <SectionHead title={partners.length ? 'Brands we collaborate with' : 'Brands you can ask for'}
          text={partners.length ? 'Ask us what is available from each brand today.' : 'Tell us the brand you prefer and we will confirm what is available.'}
          action={shopOn() ? <Link className="btn btn-dark" to="/brands">All brands</Link> : undefined} />
        <BrandSlider brands={partners.length ? partners : others} />
        {partners.length > 0 && others.length > 0 && <><div className="section-head sub"><h3>More brands you can ask for</h3></div><BrandSlider brands={others} /></>}
      </div>
    </section>
  );
}

const Stars = ({ rating }: { rating: number }) => (
  <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={18} aria-hidden fill={n <= Math.round(rating) ? 'currentColor' : 'none'} />)}</span>
);

/** Shows only reviews the shop has copied from its Google profile. Never add sample reviews. */
export function Reviews() {
  const { reviews } = useCatalog();
  const { reviewUrl, rating, count } = site.google;
  return (
    <section className="section light" id="reviews">
      <div className="wrap">
        <SectionHead title="Reviews on Google" text={reviews.length ? 'What customers have written about us.' : 'Bought from us? Share your experience on Google.'}
          action={<a className="btn btn-dark" href={reviewUrl || mapsLink} target="_blank" rel="noopener noreferrer">{reviewUrl ? 'Read and write reviews' : 'Find us on Google'}<ArrowUpRight size={18} aria-hidden /></a>} />
        {rating != null && <p className="review-score"><Stars rating={rating} />{rating} out of 5{count ? ` from ${count} Google reviews` : ' on Google'}</p>}
        {reviews.length > 0 && <ul className="reviews">{reviews.slice(0, 6).map((r) => (
          <li key={r.id}><Stars rating={r.rating} /><blockquote>{r.text}</blockquote>
            <footer><strong>{r.author}</strong>Google review{r.date && `, ${new Date(r.date).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`}</footer></li>
        ))}</ul>}
      </div>
    </section>
  );
}

export function Promo({ link = true }: { link?: boolean }) {
  const o = site.promotion;
  if (!o.enabled) return null;
  return (
    <section className="promo">
      <div className="wrap">
        <Reveal className="promo-in">
          <span className="promo-seal" aria-hidden><Percent size={38} strokeWidth={2.6} /></span>
          <div><h2>{o.title}</h2><p>{o.text}</p></div>
          <div className="hero-cta"><WhatsAppButton className="btn btn-gold btn-lg" message={o.message}>{o.cta}</WhatsAppButton>{link && <Link className="btn btn-dark btn-lg" to="/offers">See offers</Link>}</div>
        </Reveal>
      </div>
    </section>
  );
}

/** 3D icons from Microsoft Fluent Emoji (MIT licence, see public/images/icons/LICENSE.txt). */
const Emoji = ({ name }: { name: string }) => <img src={`/images/icons/${name}.webp`} alt="" width={192} height={192} loading="lazy" decoding="async" />;

/** The ordering flow of this site, in the order a customer goes through it. */
const STEPS = [
  { title: 'Find Products', text: 'Browse our collection and find the products you need.', icon: 'find' },
  { title: 'Add to Your List', text: 'Select your products and specify the quantity for each item.', icon: 'list' },
  { title: 'Add Your Details & Submit', text: 'Enter your contact details and send your order request conveniently via WhatsApp.', icon: 'send' },
  { title: 'We Confirm & Deliver', text: 'We’ll confirm availability, pricing and delivery details, then arrange your order.', icon: 'deliver' },
];
export function HowToOrder() {
  return (
    <section className="section white">
      <div className="wrap">
        <SectionHead title="How to order" text="No account and no online payment." />
        <ol className="steps">{STEPS.map(({ title, text, icon }, i) => (
          <li key={title}><Reveal delay={i * 0.07}><span><Emoji name={icon} /></span><h3>{i + 1}. {title}</h3><p>{text}</p></Reveal></li>
        ))}</ol>
      </div>
    </section>
  );
}

const REASONS = [
  { title: 'Expert Staff to Assist You', text: 'Friendly and knowledgeable staff to help you find the right products for every project.', icon: 'staff' },
  { title: 'Quality Products You Can Trust', text: 'Carefully selected products from trusted brands to deliver reliability and value.', icon: 'quality' },
  { title: 'Competitive Prices', text: 'Great value and competitive pricing to meet your budget and project needs.', icon: 'price' },
  { title: 'Everything Under One Roof', text: 'Paints, tools, hardware and building essentials all in one convenient place.', icon: 'store' },
];
export function WhyElite() {
  return (
    <section className="section light">
      <div className="wrap">
        <SectionHead title="Why Choose Elite Colour World" />
        <ul className="why">{REASONS.map(({ title, text, icon }) => (
          <li key={title}><Emoji name={icon} /><div><h3>{title}</h3><p>{text}</p></div></li>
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
            <div><h3>{title}</h3><p>{text}</p><Link className="btn btn-gold" to={`/categories/${slug}`}>Shop {categories.find((c) => c.slug === slug)?.name}</Link></div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Landing page only: who the business is. */
export function AboutBlock() {
  return (
    <section className="section light" id="about">
      <div className="wrap about">
        <Reveal>
          <h2>About {site.name}</h2>
          <p>A hardware, paint and tool store on {site.address.street}, {site.address.city}. Whether you are repainting a room, repairing a pipe or supplying a building site, we bring tools, paints and hardware together.</p>
          <p>Visit the store, call us or send a WhatsApp message. We confirm what is available and talk through the details with you.</p>
          <p><a className="btn btn-dark" href={mapsLink} target="_blank" rel="noopener noreferrer">Get directions</a></p>
        </Reveal>
        <img className="about-photo" src="/images/categories/paints-2.webp" alt="Paint products illustration" width={1200} height={900} loading="lazy" />
      </div>
    </section>
  );
}

/** Last section of the home page: the shop front photo and a button to join the WhatsApp channel. Hidden when no channel link is set. */
export function ChannelBand() {
  const url = site.whatsappChannel;
  if (!url) return null;
  return (
    <section className="channel" aria-labelledby="channel-title">
      <div className="wrap">
        <figure className="channel-photo">
          <img src="/images/shop/storefront.webp" alt="The Elite Colour World shop front on Mannar Road, Puttalam, lit up at night" width={1200} height={900} loading="lazy" decoding="async" />
          <figcaption>Visit us: {site.address.street}, {site.address.city}</figcaption>
        </figure>
        <Reveal className="channel-text">
          <p className="channel-tag"><MessageCircle size={18} aria-hidden />WhatsApp channel</p>
          <h2 id="channel-title">Join the Elite WhatsApp Channel</h2>
          <p className="channel-lead">Get the latest updates from Elite Colour World straight on your phone. Tap the button below to follow our channel.</p>
          <ul>
            {['New products and stock updates', 'Offers and special deals', 'News from the shop'].map((t) => <li key={t}><Check size={18} aria-hidden />{t}</li>)}
          </ul>
          <a className="btn btn-gold btn-lg" href={url} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} aria-hidden />Join our WhatsApp channel</a>
          <small>Free to join. You can leave any time.</small>
        </Reveal>
      </div>
    </section>
  );
}
