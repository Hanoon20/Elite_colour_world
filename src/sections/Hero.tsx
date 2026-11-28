import { Link } from 'react-router';
import { m, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Fragment, type PointerEvent } from 'react';
import { useCatalog } from '../data/catalog.tsx';
import { WhatsAppButton } from '../components/ui.tsx';

// back-to-front; depth controls how far each object moves
const LAYERS = [
  { name: 'paint', depth: 0.45 }, { name: 'hammer', depth: 0.8 }, { name: 'drill', depth: 0.3 },
  { name: 'grinder', depth: 1 }, { name: 'helmet', depth: 1.25 },
];

function Layer({ name, depth, index, mx, my }: { name: string; depth: number; index: number; mx: MotionValue<number>; my: MotionValue<number> }) {
  const { scrollY } = useScroll();
  const x = useTransform(mx, (v) => v * depth * 34);
  const y = useTransform([my, scrollY], ([p, s]: number[]) => p * depth * 24 - Math.min(s, 800) * depth * 0.09);
  return (
    <m.div className={`layer l-${name}`} style={{ x, y }}>
      <m.div initial={{ opacity: 0, scale: 0.8, y: 60 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.25 + index * 0.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
        <img src={`/images/hero/${name}.webp`} alt="" width={900} height={900} fetchPriority={name === 'drill' ? 'high' : 'auto'} style={{ animationDelay: `${-index * 1.7}s` }} />
      </m.div>
    </m.div>
  );
}

const Line = ({ text, from }: { text: string; from: number }) => (
  <span className="line">{text.split(' ').map((w, i) => (
    <Fragment key={w + i}><span className="mask"><m.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ delay: from + i * 0.09, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}>{w}</m.span></span>{' '}</Fragment>
  ))}</span>
);

export default function Hero() {
  const { categories } = useCatalog();
  const px = useMotionValue(0), py = useMotionValue(0);
  const mx = useSpring(px, { stiffness: 60, damping: 18 }), my = useSpring(py, { stiffness: 60, damping: 18 });
  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5); py.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <section className="hero" onPointerMove={move} aria-labelledby="hero-title">
      <div className="hero-floor" aria-hidden />
      <div className="wrap hero-in">
        <div className="hero-copy">
          <h1 id="hero-title"><Line text="Build better." from={0.05} /><Line text="Build with Elite." from={0.25} /></h1>
          <m.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.6 }}>
            <p>From professional tools to everyday hardware essentials, discover quality products and reliable solutions for every project.</p>
            <div className="hero-cta">
              <Link className="btn btn-red btn-lg" to="/products">Explore Products<ArrowRight size={19} aria-hidden /></Link>
              <WhatsAppButton className="btn btn-ghost btn-lg">Order via WhatsApp</WhatsAppButton>
            </div>
          </m.div>
        </div>
        <div className="hero-stage" aria-hidden>
          <m.div className="beam" style={{ rotate: 34 }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
          <div className="beam beam-gold" />
          {LAYERS.map((l, i) => <Layer key={l.name} {...l} index={i} mx={mx} my={my} />)}
        </div>
      </div>
      <nav className="hero-strip" aria-label="Quick category links">
        <ul className="wrap">{categories.map((c) => <li key={c.slug}><Link to={`/categories/${c.slug}`}>{c.name}</Link></li>)}</ul>
      </nav>
    </section>
  );
}
