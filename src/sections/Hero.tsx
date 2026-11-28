import { Link } from 'react-router';
import { m, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { site, useCatalog } from '../data/catalog.tsx';
import { WhatsAppButton } from '../components/ui.tsx';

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
    <Fragment key={w + i}><span className="mask"><m.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: from + i * 0.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>{w}</m.span></span>{' '}</Fragment>
  ))}</span>
);

export default function Hero() {
  const { categories } = useCatalog();
  const photos = site.heroImages ?? [];
  return (
    <section className={photos.length ? 'hero hero-photos' : 'hero'} aria-labelledby="hero-title">
      {photos.length > 0 && (
        <m.div className="hero-media" aria-hidden initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}>
          <Photos images={photos} />
          <div className="hero-shade" />
        </m.div>
      )}
      <div className="wrap hero-in">
        {/* The shop's own logo emblem under a spotlight; real photos replace it once uploaded. */}
        {!photos.length && (
          <div className="hero-emblem" aria-hidden>
            <img src="/brand/mark-large.webp" alt="" width={987} height={699} fetchPriority="high" />
            <span />
          </div>
        )}
        <div className="hero-copy">
          <h1 id="hero-title">{site.heroLines.map((l, i) => <Line key={l} text={l} from={0.2 + i * 0.3} />)}</h1>
          <m.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.7 }}>
            <p>{site.heroText}</p>
            <div className="hero-cta">
              <Link className="btn btn-gold btn-lg" to="/products">Explore Products<ArrowRight size={19} aria-hidden /></Link>
              <WhatsAppButton className="btn btn-ghost btn-lg">Order via WhatsApp</WhatsAppButton>
            </div>
            {site.stats.length > 0 && <dl className="hero-stats">{site.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd><Count value={s.value} /></dd></div>)}</dl>}
          </m.div>
        </div>
      </div>
      <nav className="hero-strip" aria-label="Quick category links">
        <ul className="wrap">{categories.map((c) => <li key={c.slug}><Link to={`/categories/${c.slug}`}>{c.name}</Link></li>)}</ul>
      </nav>
    </section>
  );
}
