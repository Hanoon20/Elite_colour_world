import { Link } from 'react-router';
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { mapsLink, shopOn, site, useCatalog } from '../data/catalog.tsx';
import { useSections } from './Header.tsx';
import { generalMessage, waLink } from '../lib/whatsapp.ts';

export function ContactList() {
  return (
    <ul className="contact-list">
      <li><MapPin size={18} aria-hidden /><a href={mapsLink} target="_blank" rel="noopener noreferrer">{site.address.street}, {site.address.city}, {site.address.country}<span>Open in Google Maps</span></a></li>
      <li><Phone size={18} aria-hidden /><a href={`tel:${site.phone}`}>{site.phoneDisplay}</a></li>
      <li><MessageCircle size={18} aria-hidden /><a href={waLink(site.whatsapp, generalMessage)} target="_blank" rel="noopener noreferrer">WhatsApp {site.phoneDisplay}</a></li>
      {site.email && <li><a href={`mailto:${site.email}`}>{site.email}</a></li>}
      {site.hours.map((h) => <li key={h.days}><Clock size={18} aria-hidden /><span>{h.days}: {h.time}</span></li>)}
    </ul>
  );
}

export function Footer() {
  const { categories, brands } = useCatalog();
  const sections = useSections(), shop = shopOn();
  const explore = shop ? ([['/', 'Home'], ['/products', 'All products'], ['/brands', 'Brands'], ['/offers', 'Offers'], ['/about', 'About us'], ['/contact', 'Contact']] as [string, string][]) : sections.map((s) => [s.to, s.label] as [string, string]);
  const social = [['WhatsApp channel', site.whatsappChannel], ['Facebook', site.facebook], ['Instagram', site.instagram]].filter(([, url]) => url);
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <img src="/brand/logo-full.webp" alt={site.name} width={639} height={700} loading="lazy" />
          <p>Hardware, paints, tools and building supplies on Mannar Road, Puttalam.</p>
          {social.length > 0 && <ul className="social">{social.map(([n, url]) => <li key={n}><a href={url} target="_blank" rel="noopener noreferrer">{n}</a></li>)}</ul>}
        </div>
        {shop ? <nav aria-label="Product categories"><h2>Categories</h2><ul>{categories.map((c) => <li key={c.slug}><Link to={`/categories/${c.slug}`}>{c.name}</Link></li>)}</ul></nav>
          : <div><h2>What we offer</h2><ul>{categories.map((c) => <li key={c.slug}>{c.name}</li>)}</ul></div>}
        <nav aria-label="Footer"><h2>Explore</h2><ul>{explore.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul></nav>
        <div><h2>Visit or message us</h2><ContactList /></div>
      </div>
      <div className="wrap footer-base">
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        {brands.length > 0 && <p>Brand names belong to their respective owners.</p>}
      </div>
    </footer>
  );
}
