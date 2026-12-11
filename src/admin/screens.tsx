import { useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight, Download, ExternalLink, Plus, Search, Star } from 'lucide-react';
import { bundled, categories } from '../data/catalog.tsx';
import { brandSlug } from '../lib/catalog.ts';
import { mergeDocs, SETTINGS_ID } from '../lib/docs.ts';
import { availabilityLabel, formatPrice } from '../lib/format.ts';
import type { Availability, Brand, Product, Review, Site } from '../types.ts';
import { newId, repo } from './repo.ts';
import { useInstall } from './install.ts';
import { Field, Form, Photos, Toggle, useAdmin, useEditor } from './ui.tsx';

const today = () => new Date().toLocaleDateString('en-CA'); // yyyy-mm-dd
const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
/** "Left: right" per line */
const pairs = (s: string) => lines(s).map((l) => { const i = l.indexOf(':'); return i < 1 ? null : [l.slice(0, i).trim(), l.slice(i + 1).trim()] as const; });
const required = (ok: unknown, message: string) => { if (!ok) throw new Error(message); };
const webAddress = (v: string, label: string) => { const s = v.trim(); required(!s || /^https:\/\/\S+$/.test(s), `${label} must start with https://`); return s; };

function useContent() {
  const { docs } = useAdmin();
  return { ...mergeDocs(bundled, docs), saved: docs.filter((d) => d.kind === 'product').map((d) => d.data as Product), allBrands: mergeDocs(bundled, docs.map((d) => (d.kind === 'brand' ? { ...d, data: { ...d.data, hidden: false } } : d))).brands, docs };
}

/** The online shop switch. It saves at once, keeping every other setting. */
function ShopSwitch({ on }: { on: boolean }) {
  const { docs, save } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const change = async (next: boolean) => {
    if (busy || !window.confirm(next ? 'Turn the online shop ON?\n\nProducts, search and the inquiry list will show on the website.' : 'Turn the online shop OFF?\n\nThe website will show only your business page. Your products stay saved.')) return;
    setBusy(true); setError('');
    const current = docs.find((d) => d.kind === 'settings')?.data;
    try { await save({ kind: 'settings', id: SETTINGS_ID, data: { ...current, ecommerce: next } }, next ? 'Online shop is on' : 'Online shop is off'); }
    catch (e) { setError((e as Error).message); }
    setBusy(false);
  };
  return (
    <>
      <Toggle label="Online shop (e-commerce)" hint={on ? 'ON: products, search, inquiry list and WhatsApp orders.' : 'OFF: the website is a business landing page.'} checked={on} onChange={change} />
      {error && <p role="alert" className="a-error">{error}</p>}
    </>
  );
}

export function Home() {
  const { saved, reviews, site } = useContent();
  const shop = site.ecommerce !== false;
  const install = useInstall();
  const standalone = window.matchMedia('(display-mode: standalone)').matches;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const stats = [['Products', saved.length, 'products'], ['Out of stock', saved.filter((p) => p.availability === 'out-of-stock').length, 'products'], ['Hidden', saved.filter((p) => p.published === false).length, 'products'], ['Reviews', reviews.length, 'reviews']] as const;
  return (
    <div className="a-body">
      <ShopSwitch on={shop} />
      <ul className="a-stats">{stats.map(([label, n, to]) => <li key={label}><Link to={`/admin/${to}`}><strong>{n}</strong>{label}</Link></li>)}</ul>
      <Link className="a-btn primary" to="/admin/products?edit=new"><Plus size={20} aria-hidden />Add product</Link>
      {shop && !saved.length && <p className="a-note">The website is showing sample products. They disappear when you save your first real product.</p>}
      {!standalone && (
        <section className="a-card"><h2>Install this app</h2>
          {install ? <><p>Add Elite Admin to your home screen.</p><button type="button" className="a-btn dark" onClick={install}><Download size={18} aria-hidden />Install app</button></>
            : <p>{ios ? 'In Safari, tap the Share button, then “Add to Home Screen”.' : 'Open the browser menu and choose “Install app” or “Add to Home screen”.'}</p>}
        </section>
      )}
      <a className="a-row" href="/" target="_blank" rel="noopener"><span><strong>Open the website</strong><small>See your saved changes</small></span><ExternalLink aria-hidden /></a>
    </div>
  );
}

export function Products() {
  const { saved } = useContent();
  const editor = useEditor();
  const [q, setQ] = useState('');
  const list = saved.filter((p) => `${p.name} ${p.brand} ${p.sku ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()));
  if (editor.id) return <ProductEditor key={editor.id} id={editor.id} />;
  return (
    <div className="a-body">
      {saved.length > 0 && <label className="a-search"><Search size={18} aria-hidden /><span className="sr-only">Search products</span><input type="search" placeholder="Search name, brand or code" value={q} onChange={(e) => setQ(e.target.value)} /></label>}
      {!saved.length && <p className="a-empty">No products yet. Add your first product with a photo from your phone.</p>}
      {saved.length > 0 && !list.length && <p className="a-empty">No product matches “{q}”.</p>}
      <ul className="a-list">{list.map((p) => (
        <li key={p.id}><button type="button" className="a-row" onClick={() => editor.open(p.id)}>
          <img src={p.images[0]} alt="" />
          <span><strong>{p.name}</strong><small>{p.price == null ? 'Contact for price' : formatPrice(p.offerPrice ?? p.price)} · {availabilityLabel[p.availability]}{p.published === false && ' · Hidden'}</small></span>
          <ChevronRight aria-hidden />
        </button></li>
      ))}</ul>
      <button type="button" className="a-fab" onClick={() => editor.open('new')}><Plus aria-hidden />Add</button>
    </div>
  );
}

function ProductEditor({ id }: { id: string }) {
  const { saved, allBrands } = useContent();
  const { save, remove } = useAdmin();
  const { close } = useEditor();
  const found = saved.find((p) => p.id === id);
  const [p, setP] = useState(() => ({
    photos: found?.images ?? [], name: found?.name ?? '', brand: found?.brand ?? '', category: found?.category ?? '', subcategory: found?.subcategory ?? '',
    sku: found?.sku ?? '', price: found?.price?.toString() ?? '', offer: found?.offerPrice?.toString() ?? '', availability: (found?.availability ?? 'in-stock') as Availability,
    description: found?.description ?? '', features: found?.features.join('\n') ?? '', specs: found?.specifications.map((s) => `${s.label}: ${s.value}`).join('\n') ?? '',
    tags: found?.tags.join(', ') ?? '', published: found?.published !== false, featured: found?.featured ?? false, bestSeller: found?.bestSeller ?? false, newArrival: found?.newArrival ?? !found,
  }));
  const bind = <K extends keyof typeof p>(key: K) => ({ value: p[key] as string, onChange: (e: { target: { value: string } }) => setP((v) => ({ ...v, [key]: e.target.value })) });
  const flag = (key: 'published' | 'featured' | 'bestSeller' | 'newArrival') => ({ checked: p[key], onChange: (v: boolean) => setP((o) => ({ ...o, [key]: v })) });
  const money = (v: string, label: string) => { if (!v.trim()) return null; const n = Number(v.replace(/,/g, '')); required(n > 0, `${label} must be a number above 0, or empty.`); return n; };

  return (
    <Form title={found ? 'Edit product' : 'New product'} onClose={close}
      onDelete={found ? () => remove('product', found.id) : undefined} deleteLabel="Delete product"
      onSave={async () => {
        required(p.photos.length, 'Add at least one photo.');
        required(p.name.trim(), 'Enter the product name.');
        required(p.brand.trim(), 'Enter the brand.');
        required(p.category, 'Choose a category.');
        const price = money(p.price, 'Price'), offerPrice = money(p.offer, 'Offer price');
        required(offerPrice == null || (price != null && offerPrice < price), 'The offer price must be lower than the price.');
        const specs = pairs(p.specs);
        required(specs.every(Boolean), 'Write each specification as “Name: value”.');
        const pid = found?.id ?? newId();
        const base = brandSlug(p.name) || 'product';
        const slug = found?.slug ?? (saved.some((o) => o.slug === base) ? `${base}-${pid.slice(-5)}` : base);
        const product: Product = {
          id: pid, slug, name: p.name.trim(), brand: p.brand.trim(), category: p.category, subcategory: p.subcategory.trim(), sku: p.sku.trim() || null,
          description: p.description.trim(), images: p.photos, price, offerPrice, availability: p.availability,
          specifications: specs.map((s) => ({ label: s![0], value: s![1] })), features: lines(p.features), featured: p.featured, bestSeller: p.bestSeller,
          newArrival: p.newArrival, popularity: found?.popularity ?? 0, addedAt: found?.addedAt || today(), tags: p.tags.split(',').map((t) => t.trim()).filter(Boolean), demo: false, published: p.published,
        };
        await save({ kind: 'product', id: pid, data: product }, 'Product saved');
      }}>
      <Photos label="Photos" hint="Up to 5. Use real photos of the product, on a plain background." max={5} value={p.photos} onChange={(photos) => setP((v) => ({ ...v, photos }))} />
      <Field label="Product name"><input {...bind('name')} maxLength={120} /></Field>
      <Field label="Brand"><input {...bind('brand')} list="brands" maxLength={60} /></Field>
      <datalist id="brands">{allBrands.map((b) => <option key={b.slug} value={b.name} />)}</datalist>
      <Field label="Category"><select {...bind('category')}><option value="">Choose…</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></Field>
      <div className="a-two">
        <Field label="Price (Rs.)"><input {...bind('price')} inputMode="decimal" /></Field>
        <Field label="Offer price"><input {...bind('offer')} inputMode="decimal" /></Field>
      </div>
      <small className="a-help">Leave the price empty to show “Contact us for price”.</small>
      <Field label="Availability"><select {...bind('availability')}>{Object.entries(availabilityLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
      <Toggle label="Show on website" {...flag('published')} />
      <Toggle label="Featured on home page" {...flag('featured')} />
      <Toggle label="Best seller" hint="Tick only if it really sells well" {...flag('bestSeller')} />
      <Toggle label="New arrival" {...flag('newArrival')} />
      <Field label="Description"><textarea {...bind('description')} rows={4} maxLength={2000} /></Field>
      <Field label="Product code"><input {...bind('sku')} maxLength={60} /></Field>
      <Field label="Type" hint="For example: Cordless drill"><input {...bind('subcategory')} maxLength={60} /></Field>
      <Field label="Features" hint="One per line"><textarea {...bind('features')} rows={3} /></Field>
      <Field label="Specifications" hint="One per line, like Voltage: 20V"><textarea {...bind('specs')} rows={3} /></Field>
      <Field label="Search words" hint="Separate with commas"><input {...bind('tags')} /></Field>
    </Form>
  );
}

export function Brands() {
  const { allBrands, docs } = useContent();
  const editor = useEditor();
  const current = allBrands.map((b) => (docs.find((d) => d.kind === 'brand' && d.id === b.slug)?.data as Brand | undefined) ?? b);
  if (editor.id) return <BrandEditor key={editor.id} found={current.find((b) => b.slug === editor.id)} all={current} />;
  return (
    <div className="a-body">
      <p className="a-note">Upload only the official logo file given by the brand or its distributor.</p>
      <ul className="a-list">{current.map((b) => (
        <li key={b.slug}><button type="button" className="a-row" onClick={() => editor.open(b.slug)}>
          {b.logo ? <img src={b.logo} alt="" /> : <span className="a-initial" aria-hidden>{b.name[0]}</span>}
          <span><strong>{b.name}</strong><small>{b.hidden ? 'Hidden' : b.partner ? 'Collaboration confirmed' : b.logo ? 'Logo added' : 'No logo yet'}</small></span>
          <ChevronRight aria-hidden />
        </button></li>
      ))}</ul>
      <button type="button" className="a-fab" onClick={() => editor.open('new')}><Plus aria-hidden />Add</button>
    </div>
  );
}

function BrandEditor({ found, all }: { found?: Brand; all: Brand[] }) {
  const { save, remove, docs } = useAdmin();
  const { close } = useEditor();
  const [name, setName] = useState(found?.name ?? '');
  const [logo, setLogo] = useState(found?.logo ? [found.logo] : []);
  const [partner, setPartner] = useState(found?.partner ?? false);
  const [show, setShow] = useState(!found?.hidden);
  const builtIn = bundled.brands.some((b) => b.slug === found?.slug);
  const stored = docs.some((d) => d.kind === 'brand' && d.id === found?.slug);
  return (
    <Form title={found ? found.name : 'New brand'} onClose={close}
      onDelete={found && stored && !builtIn ? () => remove('brand', found.slug) : undefined} deleteLabel="Delete brand"
      onSave={async () => {
        required(name.trim(), 'Enter the brand name.');
        const slug = found?.slug ?? brandSlug(name);
        required(slug, 'Write the brand name in English letters.');
        required(found || !all.some((b) => b.slug === slug), 'This brand is already in the list.');
        await save({ kind: 'brand', id: slug, data: { slug, name: name.trim(), logo: logo[0] ?? '', partner, hidden: !show } satisfies Brand }, 'Brand saved');
      }}>
      <Field label="Brand name"><input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></Field>
      <Photos label="Official logo" hint="PNG with a transparent or white background works best." value={logo} onChange={setLogo} size={600} />
      <Toggle label="We collaborate with this brand" hint="Tick only when the shop has confirmed it. The website will say so publicly." checked={partner} onChange={setPartner} />
      <Toggle label="Show on website" checked={show} onChange={setShow} />
    </Form>
  );
}

export function Reviews() {
  const { reviews } = useContent();
  const editor = useEditor();
  if (editor.id) return <ReviewEditor key={editor.id} found={reviews.find((r) => r.id === editor.id)} />;
  return (
    <div className="a-body">
      <p className="a-note">Copy real reviews from your Google profile exactly as the customer wrote them.</p>
      {!reviews.length && <p className="a-empty">No reviews added yet.</p>}
      <ul className="a-list">{reviews.map((r) => (
        <li key={r.id}><button type="button" className="a-row" onClick={() => editor.open(r.id)}>
          <span className="a-initial" aria-hidden>{r.author[0]}</span>
          <span><strong>{r.author} · {r.rating}/5</strong><small>{r.text}</small></span><ChevronRight aria-hidden />
        </button></li>
      ))}</ul>
      <button type="button" className="a-fab" onClick={() => editor.open('new')}><Plus aria-hidden />Add</button>
    </div>
  );
}

function ReviewEditor({ found }: { found?: Review }) {
  const { save, remove } = useAdmin();
  const { close } = useEditor();
  const [r, setR] = useState<Review>(() => found ?? { id: newId(), author: '', rating: 0, text: '', date: today() });
  return (
    <Form title={found ? 'Edit review' : 'Add Google review'} onClose={close}
      onDelete={found ? () => remove('review', found.id) : undefined} deleteLabel="Delete review"
      onSave={async () => {
        required(r.author.trim(), 'Enter the reviewer’s name as shown on Google.');
        required(r.rating, 'Choose the star rating.');
        required(r.text.trim(), 'Paste the review text.');
        await save({ kind: 'review', id: r.id, data: { ...r, author: r.author.trim(), text: r.text.trim() } }, 'Review saved');
      }}>
      <Field label="Reviewer name"><input value={r.author} onChange={(e) => setR({ ...r, author: e.target.value })} maxLength={80} /></Field>
      <fieldset className="a-rating"><legend>Stars given</legend>{[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" data-edit aria-pressed={r.rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setR({ ...r, rating: n })}><Star fill={n <= r.rating ? 'currentColor' : 'none'} /></button>
      ))}</fieldset>
      <Field label="Review text"><textarea value={r.text} onChange={(e) => setR({ ...r, text: e.target.value })} rows={6} maxLength={1500} /></Field>
      <Field label="Review date"><input type="date" value={r.date} onChange={(e) => setR({ ...r, date: e.target.value })} /></Field>
    </Form>
  );
}

export function Settings({ onSignOut }: { onSignOut?: () => void }) {
  const { site: s } = useContent();
  const { save } = useAdmin();
  const [f, setF] = useState(() => ({
    line1: s.heroLines[0] ?? '', line2: s.heroLines[1] ?? '', heroText: s.heroText, stats: s.stats.map((x) => `${x.value}: ${x.label}`).join('\n'),
    reviewUrl: s.google.reviewUrl, rating: s.google.rating?.toString() ?? '', count: s.google.count?.toString() ?? '',
    announcements: s.announcements.join('\n'), whatsapp: s.whatsapp, phone: s.phoneDisplay, email: s.email, street: s.address.street, city: s.address.city, mapsUrl: s.mapsUrl,
    hours: s.hours.map((h) => `${h.days}: ${h.time}`).join('\n'), whatsappChannel: s.whatsappChannel ?? '', facebook: s.facebook, instagram: s.instagram,
    offerTitle: s.promotion.title, offerText: s.promotion.text, offerCta: s.promotion.cta,
  }));
  const [heroImages, setHeroImages] = useState(s.heroImages);
  const [offerOn, setOfferOn] = useState(s.promotion.enabled);
  const bind = (key: keyof typeof f) => ({ value: f[key], onChange: (e: { target: { value: string } }) => setF((v) => ({ ...v, [key]: e.target.value })) });
  return (
    <Form title="Website settings" onSave={async () => {
      required(f.line1.trim(), 'Enter the main heading.');
      const stats = pairs(f.stats), hours = pairs(f.hours);
      required(stats.every(Boolean) && stats.length <= 3, 'Numbers: up to 3 lines, like 12+: Expert staff');
      required(hours.every(Boolean), 'Opening hours: write each line like Monday to Saturday: 8.00 am to 6.00 pm');
      const whatsapp = f.whatsapp.replace(/\D/g, '');
      required(/^[1-9]\d{9,14}$/.test(whatsapp), 'WhatsApp number must start with the country code, like 94771234567.');
      const rating = f.rating.trim() ? Number(f.rating) : null, count = f.count.trim() ? Number(f.count) : null;
      required(rating == null || (rating >= 1 && rating <= 5), 'Google rating must be between 1 and 5.');
      required(count == null || (Number.isInteger(count) && count > 0), 'Review count must be a whole number.');
      const digits = f.phone.replace(/[^\d+]/g, '');
      const data: Partial<Site> = {
        ecommerce: s.ecommerce, // switched on the Home screen
        heroLines: [f.line1.trim(), f.line2.trim()].filter(Boolean), heroText: f.heroText.trim(), heroImages, stats: stats.map((x) => ({ value: x![0], label: x![1] })),
        google: { reviewUrl: webAddress(f.reviewUrl, 'Google review link'), rating, count }, announcements: lines(f.announcements),
        whatsapp, phoneDisplay: f.phone.trim(), phone: digits.startsWith('0') ? `+94${digits.slice(1)}` : digits, email: f.email.trim(),
        address: { ...s.address, street: f.street.trim(), city: f.city.trim() }, mapsUrl: webAddress(f.mapsUrl, 'Map link'),
        hours: hours.map((x) => ({ days: x![0], time: x![1] })), whatsappChannel: webAddress(f.whatsappChannel, 'WhatsApp channel link'), facebook: webAddress(f.facebook, 'Facebook link'), instagram: webAddress(f.instagram, 'Instagram link'),
        promotion: { ...s.promotion, enabled: offerOn, title: f.offerTitle.trim(), text: f.offerText.trim(), cta: f.offerCta.trim() || s.promotion.cta },
      };
      await save({ kind: 'settings', id: SETTINGS_ID, data }, 'Settings saved');
    }}>
      <h2>Home page top</h2>
      <Field label="Heading, line 1"><input {...bind('line1')} maxLength={32} /></Field>
      <Field label="Heading, line 2"><input {...bind('line2')} maxLength={32} /></Field>
      <Field label="Text under the heading"><textarea {...bind('heroText')} rows={3} maxLength={220} /></Field>
      <Photos label="Background photos" hint="Wide, real photos of the shop or products. Without photos, the built-in product artwork is shown." max={5} size={1920} value={heroImages} onChange={setHeroImages} />
      <Field label="Numbers" hint="One per line, like 12+: Expert staff"><textarea {...bind('stats')} rows={3} /></Field>
      <h2>Google</h2>
      <Field label="Google review link" hint="From your Google Business Profile: “Ask for reviews”"><input {...bind('reviewUrl')} type="url" /></Field>
      <div className="a-two"><Field label="Rating"><input {...bind('rating')} inputMode="decimal" /></Field><Field label="Number of reviews"><input {...bind('count')} inputMode="numeric" /></Field></div>
      <small className="a-help">Type exactly what Google shows today, or leave empty.</small>
      <h2>Contact</h2>
      <Field label="WhatsApp number" hint="With country code, digits only"><input {...bind('whatsapp')} inputMode="tel" /></Field>
      <Field label="Phone number shown"><input {...bind('phone')} inputMode="tel" /></Field>
      <Field label="Email"><input {...bind('email')} type="email" /></Field>
      <Field label="Street"><input {...bind('street')} /></Field>
      <Field label="Town"><input {...bind('city')} /></Field>
      <Field label="Google Maps link"><input {...bind('mapsUrl')} type="url" /></Field>
      <Field label="Opening hours" hint="One per line, like Sunday: Closed"><textarea {...bind('hours')} rows={3} /></Field>
      <Field label="WhatsApp channel link" hint="Visitors can tap it to join your channel. Leave empty to hide the section."><input {...bind('whatsappChannel')} type="url" /></Field>
      <Field label="Facebook link"><input {...bind('facebook')} type="url" /></Field>
      <Field label="Instagram link"><input {...bind('instagram')} type="url" /></Field>
      <h2>Messages and offers</h2>
      <Field label="Top announcement bar" hint="One message per line"><textarea {...bind('announcements')} rows={3} /></Field>
      <Toggle label="Show offer banner" checked={offerOn} onChange={setOfferOn} />
      <Field label="Offer title"><input {...bind('offerTitle')} maxLength={80} /></Field>
      <Field label="Offer details"><textarea {...bind('offerText')} rows={3} maxLength={300} /></Field>
      <Field label="Offer button text"><input {...bind('offerCta')} maxLength={30} /></Field>
      {repo.live && <button type="button" className="a-btn dark" onClick={onSignOut}>Sign out</button>}
    </Form>
  );
}
