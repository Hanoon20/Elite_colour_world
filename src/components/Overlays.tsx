import { useEffect, useState, type KeyboardEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { House, LayoutGrid, ListChecks, Mail, MessageCircle, Phone, Search, Trash2, X } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon.tsx';
import { shopOn, useCatalog, site } from '../data/catalog.tsx';
import { useStore } from '../context/store.tsx';
import { searchProducts } from '../lib/catalog.ts';
import { effectivePrice, formatPrice } from '../lib/format.ts';
import { generalMessage, inquiryMessage, waLink } from '../lib/whatsapp.ts';
import { Dialog, Price, QtyStepper, WhatsAppButton } from './ui.tsx';

function SearchPanel() {
  const { products, categories } = useCatalog();
  const { open } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const results = q.trim() ? searchProducts(products, categories, q) : [];
  const shown = results.slice(0, 6);
  const go = (to: string) => { open(null); navigate(to); };
  // Arrow keys move between the search field and the result links.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const stops = [...e.currentTarget.querySelectorAll<HTMLElement>('input, .search-results a')];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    stops[(at + (e.key === 'ArrowDown' ? 1 : -1) + stops.length) % stops.length].focus();
  };
  const popular = [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 4);
  return (
    <div className="search-box" onKeyDown={onKey}>
      <form role="search" className="search-form" onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(`/products?q=${encodeURIComponent(q.trim())}`); }}>
        <Search size={22} aria-hidden />
        <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Product, brand, category or code" aria-label="Search products" />
        {q && <button type="button" className="text-btn" onClick={(e) => { setQ(''); (e.currentTarget.form!.elements[0] as HTMLInputElement).focus(); }}>Clear</button>}
        <button type="button" className="icon-btn" onClick={() => open(null)} aria-label="Close search"><X size={22} /></button>
      </form>
      <p className="sr-only" aria-live="polite">{q.trim() ? `${results.length} products found` : ''}</p>
      {!q.trim() && (
        <div className="search-suggest">
          <h2>Browse a category</h2>
          <ul className="chips">{categories.map((c) => <li key={c.slug}><button type="button" onClick={() => go(`/categories/${c.slug}`)}>{c.name}</button></li>)}</ul>
          <h2>Popular searches</h2>
          <ul className="chips">{popular.map((p) => <li key={p.id}><button type="button" onClick={() => setQ(p.name)}>{p.name}</button></li>)}</ul>
        </div>
      )}
      <ul aria-label="Search results" className="search-results">
        {shown.map((p) => (
          <li key={p.id}>
            <Link to={`/products/${p.slug}`} onClick={() => open(null)}>
              <img src={p.images[0]} alt="" width={72} height={72} />
              <span><strong>{p.name}</strong><small>{p.brand} {p.sku && `, ${p.sku}`}</small></span>
              <Price product={p} />
            </Link>
          </li>
        ))}
      </ul>
      {results.length > 0 && <button type="button" className="btn btn-gold see-all" onClick={() => go(`/products?q=${encodeURIComponent(q.trim())}`)}>See all {results.length} results</button>}
      {q.trim() && !results.length && (
        <div className="empty">
          <h2>No products match “{q.trim()}”</h2>
          <p>Try a shorter word, a category such as “paint”, or ask us directly.</p>
          <WhatsAppButton message={`Hello Elite Colour World,\n\nI am looking for: ${q.trim()}\n\nDo you have it?`}>Ask on WhatsApp</WhatsAppButton>
        </div>
      )}
    </div>
  );
}

function InquiryList() {
  const { items, setQty, remove, clear, open } = useStore();
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const priced = items.filter((i) => effectivePrice(i.product) != null);
  const total = priced.reduce((n, i) => n + effectivePrice(i.product)! * i.qty, 0);
  const unpriced = items.length - priced.length;
  return (
    <>
      <div className="drawer-head"><h2>Inquiry list</h2><button type="button" className="icon-btn" onClick={() => open(null)} aria-label="Close inquiry list"><X size={24} /></button></div>
      {!items.length ? (
        <div className="drawer-body empty">
          <h3>Your list is empty</h3><p>Add products, set quantities, then send everything to us in one WhatsApp message.</p>
          <Link className="btn btn-gold" to="/products" onClick={() => open(null)}>Browse products</Link>
        </div>
      ) : (
        <div className="drawer-body">
          <ul className="lines">{items.map(({ product: p, qty }) => (
            <li key={p.id}>
              <img src={p.images[0]} alt="" width={80} height={80} />
              <div>
                <Link to={`/products/${p.slug}`} onClick={() => open(null)}>{p.name}</Link>
                <Price product={p} />
                <QtyStepper value={qty} onChange={(n) => setQty(p.id, n)} label={p.name} />
              </div>
              <button type="button" className="icon-btn" onClick={() => remove(p.id)} aria-label={`Remove ${p.name}`}><Trash2 size={18} /></button>
            </li>
          ))}</ul>
          <button type="button" className="text-btn" onClick={clear}>Clear list</button>
          <label className="field">Your name (optional)<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} /></label>
          <label className="field">Note (optional)<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={400} placeholder="Delivery area, sizes or colours" /></label>
          {priced.length > 0 && <p className="total"><span>Listed prices{unpriced ? `, excluding ${unpriced} to be quoted` : ''}</span><strong>{formatPrice(total)}</strong></p>}
          <p className="fine">This is an inquiry, not a payment. We confirm prices, stock and delivery on WhatsApp.</p>
          <a className="btn btn-wa btn-block" href={waLink(site.whatsapp, inquiryMessage(items, window.location.origin, name, note))} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} aria-hidden />Send inquiry on WhatsApp</a>
        </div>
      )}
    </>
  );
}

export function Overlays() {
  const { panel, open, count, toast } = useStore();
  const { pathname, hash } = useLocation();
  useEffect(() => open(null), [pathname, hash, open]);
  const close = () => open(null);
  const shop = shopOn();
  const here = (on: boolean) => (on ? 'page' as const : undefined);
  return (
    <>
      {shop && <>
        <Dialog open={panel === 'search'} onClose={close} className="search-dialog" label="Product search"><SearchPanel /></Dialog>
        <Dialog open={panel === 'list'} onClose={close} className="drawer" label="Inquiry list"><InquiryList /></Dialog>
        <div className="toast" role="status">{toast && <p>{toast}<button type="button" onClick={() => open('list')}>View list</button></p>}</div>
      </>}
      <aside aria-label="WhatsApp chat"><WhatsAppButton className="fab" icon={<WhatsAppIcon size={34} />} label="Chat with us on WhatsApp"><span className="sr-only">WhatsApp</span></WhatsAppButton></aside>
      <nav className="mobile-bar" aria-label="Quick actions">
        <Link to="/" aria-current={here(pathname === '/' && (shop || !hash))}><House size={21} aria-hidden />Home</Link>
        {shop ? <>
          <Link to="/products" aria-current={here(pathname === '/products')}><LayoutGrid size={21} aria-hidden />Products</Link>
          <button type="button" onClick={() => open('search')}><Search size={21} aria-hidden />Search</button>
          <button type="button" onClick={() => open('list')}><ListChecks size={21} aria-hidden />List{count > 0 && <span className="count">{count}</span>}</button>
        </> : <>
          <Link to="/#services" aria-current={here(hash === '#services')}><LayoutGrid size={21} aria-hidden />Services</Link>
          <Link to="/#contact" aria-current={here(hash === '#contact')}><Mail size={21} aria-hidden />Contact</Link>
          <a href={`tel:${site.phone}`}><Phone size={21} aria-hidden />Call</a>
        </>}
        <a className="wa" href={waLink(site.whatsapp, generalMessage)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />WhatsApp</a>
      </nav>
    </>
  );
}
