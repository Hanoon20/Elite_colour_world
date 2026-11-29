import { Link } from 'react-router';
import { shopOn, site } from '../data/catalog.tsx';
import { notFoundMeta } from '../lib/meta.ts';
import { useSeo } from '../lib/useSeo.ts';
import { WhatsAppButton } from '../components/ui.tsx';

export default function NotFound() {
  useSeo(notFoundMeta(site));
  return (
    <section className="notfound">
      <div className="wrap">
        <p className="big" aria-hidden>404</p>
        <h1>This page is not on our shelves</h1>
        <p>{shopOn() ? 'The address may be mistyped, or the product has been removed.' : 'The address may be mistyped, or the page has moved.'}</p>
        <div className="hero-cta">{shopOn() && <Link className="btn btn-gold btn-lg" to="/products">Browse products</Link>}<Link className={shopOn() ? 'btn btn-ghost btn-lg' : 'btn btn-gold btn-lg'} to="/">Go to home</Link><WhatsAppButton className="btn btn-ghost btn-lg">Ask on WhatsApp</WhatsAppButton></div>
      </div>
    </section>
  );
}
