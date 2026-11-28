import { memo, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { ListPlus } from 'lucide-react';
import type { Product } from '../types.ts';
import { badges } from '../lib/format.ts';
import { productMessage } from '../lib/whatsapp.ts';
import { useCatalog } from '../data/catalog.tsx';
import { useStore } from '../context/store.tsx';
import { Price, Stock, WhatsAppButton } from './ui.tsx';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function tiltMove(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse' || calm()) return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`);
  el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 6}deg`);
}
const tiltEnd = (e: PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };

export const Badges = ({ product }: { product: Product }) => {
  const list = badges(product);
  return <ul className="badges">{product.demo && <li className="badge badge-demo">Sample</li>}{list.slice(0, 2).map((b) => <li key={b} className={`badge${b === 'Special offer' ? ' badge-offer' : ''}`}>{b}</li>)}</ul>;
};

export default memo(function ProductCard({ product: p, tilt }: { product: Product; tilt?: boolean }) {
  const { categories } = useCatalog();
  const { add } = useStore();
  const url = `/products/${p.slug}`;
  return (
    <article className={`card${tilt ? ' card-tilt' : ''}`} onPointerMove={tilt ? tiltMove : undefined} onPointerLeave={tilt ? tiltEnd : undefined}>
      <Link to={url} className={`card-media${p.images[1] ? ' has-alt' : ''}`} tabIndex={-1} aria-hidden>
        <img src={p.images[0]} alt="" width={900} height={900} loading="lazy" decoding="async" />
        {p.images[1] && <img className="alt" src={p.images[1]} alt="" width={900} height={900} loading="lazy" decoding="async" />}
      </Link>
      <Badges product={p} />
      <div className="card-body">
        <p className="card-meta"><span>{p.brand}</span><span>{categories.find((c) => c.slug === p.category)?.name}</span></p>
        <h3><Link to={url}>{p.name}</Link></h3>
        <Price product={p} />
        <Stock product={p} />
        <div className="card-actions">
          <WhatsAppButton className="btn btn-wa btn-sm" label={`Order ${p.name} via WhatsApp`} message={() => productMessage(p, 1, window.location.origin + url)}>Order</WhatsAppButton>
          <Link className="btn btn-line btn-sm" to={url} aria-label={`Details for ${p.name}`}>Details</Link>
          <button type="button" className="icon-btn" onClick={() => add(p)} aria-label={`Add ${p.name} to inquiry list`} title="Add to inquiry list"><ListPlus size={19} /></button>
        </div>
      </div>
    </article>
  );
});
