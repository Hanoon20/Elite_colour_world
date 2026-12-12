import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import { m } from 'framer-motion';
import { ChevronRight, MessageCircle, Minus, Plus } from 'lucide-react';
import type { Product } from '../types.ts';
import { availabilityLabel, effectivePrice, formatPrice, hasOffer } from '../lib/format.ts';
import { generalMessage, waLink } from '../lib/whatsapp.ts';
import { site, useCatalog } from '../data/catalog.tsx';

export function WhatsAppButton({ message = generalMessage, children = 'Order via WhatsApp', className = 'btn btn-wa', label, icon }: { message?: string | (() => string); children?: ReactNode; className?: string; label?: string; icon?: ReactNode }) {
  const text = typeof message === 'function' ? message() : message;
  return (
    <a className={className} href={waLink(site.whatsapp, text)} target="_blank" rel="noopener noreferrer" aria-label={label}>
      {icon ?? <MessageCircle size={19} aria-hidden />}{children}
    </a>
  );
}

export const Reveal = ({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) => (
  <m.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -60px' }} transition={{ duration: 0.6, delay, ease: [0.2, 0.7, 0.2, 1] }}>{children}</m.div>
);

export const SectionHead = ({ title, text, action }: { title: string; text?: string; action?: ReactNode }) => (
  <Reveal className="section-head"><div><h2>{title}</h2>{text && <p>{text}</p>}</div>{action}</Reveal>
);

export function Price({ product: p, large }: { product: Product; large?: boolean }) {
  const price = effectivePrice(p);
  if (price == null) return <p className={`price price-ask${large ? ' price-lg' : ''}`}>Contact us for price</p>;
  return (
    <p className={`price${large ? ' price-lg' : ''}`}>
      <strong>{formatPrice(price)}</strong>
      {hasOffer(p) && <del><span className="sr-only">Regular price </span>{formatPrice(p.price!)}</del>}
      {p.demo && <small>sample price</small>}
    </p>
  );
}

export const Stock = ({ product: p }: { product: Product }) => <span className={`stock stock-${p.availability}`}>{availabilityLabel[p.availability]}</span>;

export function QtyStepper({ value, onChange, label }: { value: number; onChange(n: number): void; label: string }) {
  return (
    <div className="qty" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity"><Minus size={16} /></button>
      <input inputMode="numeric" aria-label="Quantity" value={value} onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '')) || 1)} />
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= 999} aria-label="Increase quantity"><Plus size={16} /></button>
    </div>
  );
}

export const Breadcrumbs = ({ items }: { items: [string, string?][] }) => (
  <nav aria-label="Breadcrumb" className="crumbs"><ol>
    <li><Link to="/">Home</Link></li>
    {items.map(([name, to]) => (
      <li key={name}><ChevronRight size={14} aria-hidden />{to ? <Link to={to}>{name}</Link> : <span aria-current="page">{name}</span>}</li>
    ))}
  </ol></nav>
);

export function PageHero({ title, text, crumbs, image }: { title: string; text: string; crumbs: [string, string?][]; image?: string }) {
  return (
    <header className={`page-hero${image ? ' has-image' : ''}`}>
      {image && <img src={image} alt="" width={1200} height={900} fetchPriority="high" />}
      <div className="wrap"><Breadcrumbs items={crumbs} /><h1>{title}</h1><p>{text}</p></div>
    </header>
  );
}

export function DemoNotice() {
  const { hasDemo } = useCatalog();
  return hasDemo ? <p className="demo-note"><strong>Sample catalogue.</strong> Product names, images, prices and stock shown here are demonstration data, not our actual inventory. Please confirm everything on WhatsApp.</p> : null;
}

/** Native modal dialog: focus trapping, Escape and inert background come from the browser. */
export function Dialog({ open, onClose, className, label, children }: { open: boolean; onClose(): void; className: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);
  return (
    // The close event is asynchronous; ignore it if the dialog has been re-opened meanwhile.
    <dialog ref={ref} className={className} aria-label={label} onClose={() => open && !ref.current?.open && onClose()} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}>
      {open && children}
    </dialog>
  );
}
