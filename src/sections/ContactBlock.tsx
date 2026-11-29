import type { FormEvent } from 'react';
import { MessageCircle } from 'lucide-react';
import { site, useCatalog } from '../data/catalog.tsx';
import { waLink } from '../lib/whatsapp.ts';
import { ContactList } from '../components/Footer.tsx';

/** Contact details and a message form that opens WhatsApp. */
export default function ContactBlock({ heading = false }: { heading?: boolean }) {
  const { categories } = useCatalog();
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    const message = ['Hello Elite Colour World,', '', `Name: ${get('name')}`, ...(get('topic') ? [`Regarding: ${get('topic')}`] : []), '', get('message'), '', 'Thank you.'].join('\n');
    window.open(waLink(site.whatsapp, message), '_blank', 'noopener');
  };
  return (
    <section className="section white" id="contact"><div className="wrap">
      {heading && <div className="section-head"><div><h2>Contact us</h2><p>Visit the store, call us or send a WhatsApp message.</p></div></div>}
      <div className="contact">
        <div className="contact-card dark-card"><h2>{site.name}</h2><ContactList /></div>
        <form className="contact-card" onSubmit={send}>
          <h2>Send us a message</h2>
          <label className="field">Your name<input name="name" required autoComplete="name" maxLength={60} /></label>
          <label className="field">Topic<select name="topic" defaultValue=""><option value="">General question</option>{categories.map((c) => <option key={c.slug}>{c.name}</option>)}</select></label>
          <label className="field">What do you need?<textarea name="message" rows={5} required maxLength={800} /></label>
          <button className="btn btn-wa btn-lg" type="submit"><MessageCircle size={19} aria-hidden />Continue to WhatsApp</button>
          <p className="fine">This opens WhatsApp with your message filled in. Nothing is stored on this website.</p>
        </form>
      </div>
    </div></section>
  );
}
