import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { m, useScroll } from 'framer-motion';
import { ChevronDown, ListChecks, Menu, Search, X } from 'lucide-react';
import { shopOn, site, useCatalog } from '../data/catalog.tsx';
import { useStore } from '../context/store.tsx';
import { Dialog, WhatsAppButton } from './ui.tsx';
import { ThemeSwitch } from './ThemeSwitch.tsx';

const LINKS = [['/', 'Home'], ['/products', 'Products'], ['/brands', 'Brands'], ['/offers', 'Offers'], ['/about', 'About us'], ['/contact', 'Contact']] as const;

/** Links of the landing page: all of them are places on the home page. */
export function useSections() {
  const { showcaseBrands } = useCatalog();
  const { pathname, hash } = useLocation();
  return ([['', 'Home'], ['#services', 'What we offer'], ...(showcaseBrands.length ? [['#brands', 'Brands']] : []), ['#about', 'About us'], ['#contact', 'Contact']] as [string, string][])
    .map(([to, label]) => ({ to: `/${to}`, label, active: pathname === '/' && hash === to }));
}
const SectionLinks = () => <>{useSections().map(({ to, label, active }) => <li key={to}><Link to={to} className={active ? 'active' : undefined} aria-current={active ? 'location' : undefined}>{label}</Link></li>)}</>;

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label={`${site.name} home`}>
      <img src="/brand/mark.webp" alt="" width={336} height={240} />
      <img src="/brand/wordmark.webp" alt={site.name} width={443} height={160} />
    </Link>
  );
}

export function AnnouncementBar() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const list = site.announcements;
  useEffect(() => {
    if (paused || list.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % list.length), 4500);
    return () => clearInterval(t);
  }, [paused, list.length]);
  if (!list.length) return null;
  return (
    <aside aria-label="Announcements" className="announce" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <p key={i}>{list[i]}</p>
    </aside>
  );
}

function CategoryMenu() {
  const { categories } = useCatalog();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus(); } };
    document.addEventListener('pointerdown', out); document.addEventListener('focusin', out); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('focusin', out); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <li ref={ref} className="has-menu">
      <button type="button" aria-expanded={open} aria-controls="cat-menu" className={pathname.startsWith('/categories') ? 'active' : ''} onClick={() => setOpen(!open)}>Categories<ChevronDown size={15} aria-hidden /></button>
      <ul id="cat-menu" className="menu" hidden={!open}>
        {categories.map((c) => (
          <li key={c.slug}><Link to={`/categories/${c.slug}`} onClick={() => setOpen(false)}><img src={c.image} alt="" width={64} height={48} loading="lazy" />{c.name}</Link></li>
        ))}
      </ul>
    </li>
  );
}

export function Header() {
  const { count, open, panel } = useStore();
  const { categories } = useCatalog();
  const shop = shopOn();
  const [solid, setSolid] = useState(false);
  const { scrollYProgress, scrollY } = useScroll();
  useEffect(() => scrollY.on('change', (y) => setSolid(y > 48)), [scrollY]);
  const close = () => open(null);
  return (
    <>
      <header className={`header${solid ? ' solid' : ''}`}>
        <div className="wrap header-in">
          <Logo />
          <nav aria-label="Main" className="nav"><ul>
            {shop ? <>
              {LINKS.slice(0, 2).map(([to, label]) => <li key={to}><NavLink to={to} end={to === '/'}>{label}</NavLink></li>)}
              <CategoryMenu />
              {LINKS.slice(2).map(([to, label]) => <li key={to}><NavLink to={to}>{label}</NavLink></li>)}
            </> : <SectionLinks />}
          </ul></nav>
          <div className="header-actions">
            {shop && <>
              <button type="button" className="icon-btn search-btn" onClick={() => open('search')} aria-label="Search products"><Search size={21} /></button>
              <button type="button" className="icon-btn list-btn" onClick={() => open('list')} aria-label={`Inquiry list, ${count} items`}><ListChecks size={21} />{count > 0 && <span className="count">{count}</span>}</button>
            </>}
            <ThemeSwitch />
            <WhatsAppButton className="btn btn-gold btn-sm header-wa">{shop ? 'Order on WhatsApp' : 'WhatsApp us'}</WhatsAppButton>
            <button type="button" className="icon-btn menu-btn" onClick={() => open('menu')} aria-label="Open menu"><Menu size={24} /></button>
          </div>
        </div>
        <m.span className="progress" style={{ scaleX: scrollYProgress }} aria-hidden />
      </header>
      <Dialog open={panel === 'menu'} onClose={close} className="drawer mobile-menu" label="Menu">
        <div className="drawer-head"><Logo /><button type="button" className="icon-btn" onClick={close} aria-label="Close menu"><X size={24} /></button></div>
        <nav aria-label="Mobile" className="drawer-body" onClick={(e) => (e.target as HTMLElement).closest('a') && close()}>
          <ul className="mm-links">{shop ? LINKS.map(([to, label]) => <li key={to}><NavLink to={to} end={to === '/'}>{label}</NavLink></li>) : <SectionLinks />}</ul>
          {shop && <>
            <h2>Categories</h2>
            <ul className="mm-cats">{categories.map((c) => <li key={c.slug}><NavLink to={`/categories/${c.slug}`}>{c.name}</NavLink></li>)}</ul>
          </>}
          <WhatsAppButton>Chat on WhatsApp</WhatsAppButton>
        </nav>
      </Dialog>
    </>
  );
}
