import { Link } from 'react-router';
import { site } from '../data/catalog.tsx';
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
        <p>The address may be mistyped, or the product has been removed.</p>
        <div className="hero-cta"><Link className="btn btn-gold btn-lg" to="/products">Browse products</Link><Link className="btn btn-ghost btn-lg" to="/">Go to home</Link><WhatsAppButton className="btn btn-ghost btn-lg">Ask on WhatsApp</WhatsAppButton></div>
      </div>
    </section>
  );
}
