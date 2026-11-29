import { Link, useNavigate } from 'react-router';
import { m, useReducedMotion } from 'framer-motion';
import { ArrowRight, LayoutGrid, MapPin, MessageCircle, PackageCheck, Phone, Search, Users } from 'lucide-react';
import { Fragment, useEffect, useState, type FormEvent } from 'react';
import { mapsLink, shopOn, site, useCatalog } from '../data/catalog.tsx';
import { WhatsAppButton } from '../components/ui.tsx';
import Turntable from './Turntable.tsx';

/** Real photos uploaded in the admin app: slow zoom with cross-fade. */
function Photos({ images }: { images: string[] }) {
  const [on, setOn] = useState(0);
  const still = useReducedMotion();
  useEffect(() => {
    if (still || images.length < 2) return;
    const t = setInterval(() => setOn((i) => (i + 1) % images.length), 6000);
    return () => clearInterval(t);
  }, [images.length, still]);
  return <>{images.map((src, i) => <img key={src} src={src} alt="" className={i === on ? 'on' : ''} fetchPriority={i === 0 ? 'high' : 'low'} loading={i === 0 ? 'eager' : 'lazy'} />)}</>;
}

function Count({ value }: { value: string }) {
  const [, prefix, digits, suffix] = value.match(/^(\D*)([\d,]+)(.*)$/) ?? ['', value, '', ''];
  const target = Number(digits.replace(/,/g, ''));
  const still = useReducedMotion();
  const [n, setN] = useState(target);
  useEffect(() => {
    if (still || !digits) return;
    let frame = 0;
    const start = performance.now() + 700;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1800));
      setN(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, digits, still]);
  if (!digits) return <>{value}</>;
  return <><span className="sr-only">{value}</span><span aria-hidden>{prefix}{n}{suffix}</span></>;
}

const Line = ({ text, from }: { text: string; from: number }) => (
  <span className="line">{text.split(' ').map((w, i) => (
    <Fragment key={w + i}><span className="mask"><m.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: from + i * 0.08, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>{w}</m.span></span>{' '}</Fragment>
  ))}</span>
);

function Finder() {
  const { categories } = useCatalog();
  const go = useNavigate();
  const find = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget), params = new URLSearchParams();
    for (const key of ['category', 'q']) { const v = String(form.get(key) ?? '').trim(); if (v) params.set(key, v); }
    go(`/products${params.size ? `?${params}` : ''}`);
  };
  return (
    <div className="finder">
      <form aria-label="Find products" onSubmit={find}>
        <label>Category<select name="category" defaultValue=""><option value="">All categories</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
        <label>What do you need?<input name="q" type="search" placeholder="Drill, paint, tap…" maxLength={60} autoComplete="off" /></label>
        <button className="btn btn-gold btn-lg" type="submit"><Search size={19} aria-hidden />Find products</button>
      </form>
      <nav aria-label="Quick category links"><ul>{categories.map((c) => <li key={c.slug}><Link to={`/categories/${c.slug}`}>{c.name}</Link></li>)}</ul></nav>
    </div>
  );
}

function Stats() {
  const { categories } = useCatalog();
  const cells = [
    ...site.stats.map((s, i) => ({ ...s, Icon: i % 2 ? PackageCheck : Users })),
    { value: String(categories.length), label: shopOn() ? 'Product categories' : 'Departments', Icon: LayoutGrid },
    { value: 'WhatsApp', label: shopOn() ? 'Order in one message' : 'Message us your question', Icon: MessageCircle },
  ];
  return <ul className="hero-stats">{cells.map(({ value, label, Icon }) => <li key={label}><Icon size={30} aria-hidden /><strong><Count value={value} /></strong><span>{label}</span></li>)}</ul>;
}

export default function Hero() {
  const photos = site.heroImages ?? [];
  const shop = shopOn();
  return (
    <>
      <section className={photos.length ? 'hero hero-photos' : 'hero'} aria-labelledby="hero-title">
        {photos.length > 0 && (
          <m.div className="hero-media" aria-hidden initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}>
            <Photos images={photos} />
            <div className="hero-shade" />
          </m.div>
        )}
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1 id="hero-title">{site.heroLines.map((l, i) => <Line key={l} text={l} from={0.15 + i * 0.25} />)}</h1>
            <m.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.6 }}>
              <p>{site.heroText}</p>
              <div className="hero-cta">
                <Link className="btn btn-gold btn-lg" to={shop ? '/products' : '/#services'}>{shop ? 'Explore Products' : 'What we offer'}<ArrowRight size={19} aria-hidden /></Link>
                <WhatsAppButton className="btn btn-ghost btn-lg">{shop ? 'Order via WhatsApp' : 'Chat on WhatsApp'}</WhatsAppButton>
              </div>
            </m.div>
          </div>
          {!photos.length && (
            <div className="hero-art">
              <m.div initial={{ opacity: 0.01, x: 70 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}>
                <Turntable />
              </m.div>
              <ul className="hero-chips">
                <li><MessageCircle size={20} aria-hidden /><span><strong>{shop ? 'Order on WhatsApp' : 'WhatsApp us'}</strong>{shop ? 'Send your list' : 'Ask us anything'}</span></li>
                <li><MapPin size={20} aria-hidden /><a href={mapsLink} target="_blank" rel="noopener noreferrer"><strong>Visit the shop</strong>{site.address.street}</a></li>
                <li><Phone size={20} aria-hidden /><a href={`tel:${site.phone}`}><strong>Call us</strong>{site.phoneDisplay}</a></li>
              </ul>
            </div>
          )}
        </div>
      </section>
      <div className={shop ? 'wrap hero-after' : 'wrap hero-after plain'}>{shop && <Finder />}<Stats /></div>
    </>
  );
}
