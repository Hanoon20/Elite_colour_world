import { Link } from 'react-router';
import { mapsLink, site, useCatalog } from '../data/catalog.tsx';
import { hasOffer } from '../lib/format.ts';
import { staticMeta } from '../lib/meta.ts';
import { baseUrl, useSeo } from '../lib/useSeo.ts';
import ProductCard from '../components/ProductCard.tsx';
import ContactBlock from '../sections/ContactBlock.tsx';
import { DemoNotice, PageHero, WhatsAppButton } from '../components/ui.tsx';
import { BrandWall, CtaBand, Promo, WhyElite } from '../sections/HomeSections.tsx';

const useMeta = (path: string) => useSeo(staticMeta(site, baseUrl())[path]);

export function BrandsPage() {
  useMeta('/brands');
  const { brands, showcaseBrands } = useCatalog();
  const others = brands.filter((b) => !showcaseBrands.some((s) => s.slug === b.slug));
  return (
    <>
      <PageHero title="Brands" text="Ask for the brand you trust. Availability changes, so please confirm with us before you visit." crumbs={[['Brands']]} />
      <section className="section white"><div className="wrap">
        <div className="section-head"><h2>Brands to ask about</h2></div><BrandWall brands={showcaseBrands} />
        {others.length > 0 && <><div className="section-head sub"><h2>In the online catalogue</h2></div><DemoNotice /><BrandWall brands={others} /></>}
      </div></section>
      <CtaBand />
    </>
  );
}

export function OffersPage() {
  useMeta('/offers');
  const list = useCatalog().products.filter(hasOffer);
  return (
    <>
      <PageHero title="Offers" text="Reduced prices and current campaigns." crumbs={[['Offers']]} />
      <Promo link={false} />
      <section className="section light"><div className="wrap">
        <div className="section-head"><h2>Products on offer</h2></div>
        <DemoNotice />
        {list.length ? <div className="grid">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          : <div className="empty"><h3>No listed offers right now</h3><p>Message us to ask about current deals.</p><WhatsAppButton>Ask about offers</WhatsAppButton></div>}
      </div></section>
    </>
  );
}

export function AboutPage() {
  useMeta('/about');
  const { categories } = useCatalog();
  return (
    <>
      <PageHero title="About Elite Colour World" text={`A hardware, paint and tool store on ${site.address.street}, ${site.address.city}.`} crumbs={[['About us']]} image="/images/categories/paints.webp" />
      <section className="section white"><div className="wrap about">
        <div>
          <h2>Everything for the job in hand</h2>
          <p>Whether you are repainting a room, repairing a pipe or supplying a building site, Elite Colour World brings tools, paints and hardware together so you can get what the job needs.</p>
          <p>Browse online, make your list, then send it to us on WhatsApp. We confirm what is available and talk through the details with you.</p>
          <p><a className="btn btn-dark" href={mapsLink} target="_blank" rel="noopener noreferrer">Get directions</a></p>
        </div>
        <div><h2>What we cover</h2><ul className="about-list">{categories.map((c) => <li key={c.slug}><Link to={`/categories/${c.slug}`}><strong>{c.name}</strong><span>{c.summary}</span></Link></li>)}</ul></div>
      </div></section>
      <WhyElite />
      <CtaBand />
    </>
  );
}

export function ContactPage() {
  useMeta('/contact');
  return (
    <>
      <PageHero title="Contact" text="Visit the store, call us or send a WhatsApp message." crumbs={[['Contact']]} />
      <ContactBlock />
    </>
  );
}
