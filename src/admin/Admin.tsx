import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { NavLink, useLocation } from 'react-router';
import { House, MessageSquareQuote, Package, Settings as Cog, Tags } from 'lucide-react';
import { repo } from './repo.ts';
import { AdminData, Field } from './ui.tsx';
import { Brands, Home, Products, Reviews, Settings } from './screens.tsx';
import type { Doc } from '../lib/docs.ts';
import './admin.css';

const TABS = [['', 'Home', House], ['products', 'Products', Package], ['brands', 'Brands', Tags], ['reviews', 'Reviews', MessageSquareQuote], ['settings', 'Settings', Cog]] as const;

function SignIn({ onDone }: { onDone(): void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true); setError('');
    try { await repo.signIn(String(data.get('email')).trim(), String(data.get('password'))); onDone(); }
    catch (x) { setError((x as Error).message); }
    setBusy(false);
  };
  return (
    <main className="a-login">
      <img src="/brand/mark.webp" alt="" width={88} />
      <h1>Elite Admin</h1>
      <form onSubmit={submit}>
        <Field label="Email"><input name="email" type="email" autoComplete="username" required /></Field>
        <Field label="Password"><input name="password" type="password" autoComplete="current-password" required /></Field>
        {error && <p role="alert" className="a-error">{error}</p>}
        <button className="a-btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}

export default function Admin() {
  const { pathname, search } = useLocation();
  const tab = pathname.split('/')[2] ?? '';
  const [user, setUser] = useState<string | null>();
  const [docs, setDocs] = useState<Doc[]>();
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    setError('');
    try { const u = await repo.user(); setUser(u); if (u) setDocs(await repo.list()); }
    catch (e) { setError((e as Error).message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    document.title = 'Elite Admin';
    if (!document.querySelector('link[rel="manifest"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'manifest', href: '/admin.webmanifest' }));
    if (import.meta.env.PROD) navigator.serviceWorker?.register('/admin-sw.js', { scope: '/admin' }).catch(() => {});
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname, search]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toast]);

  const data = useMemo(() => ({
    docs: docs ?? [],
    save: async (doc: Doc, message = 'Saved') => { await repo.save(doc); setDocs((d = []) => [doc, ...d.filter((x) => x.kind !== doc.kind || x.id !== doc.id)]); setToast(message); },
    remove: async (kind: Doc['kind'], id: string) => { await repo.remove(kind, id); setDocs((d = []) => d.filter((x) => x.kind !== kind || x.id !== id)); setToast('Deleted'); },
  }), [docs]);

  let view;
  if (error) view = <div className="a-body"><p role="alert" className="a-error">Could not load: {error}</p><button className="a-btn dark" onClick={load}>Try again</button></div>;
  else if (user === null) return <div className="admin"><SignIn onDone={load} /></div>;
  else if (!docs) view = <p className="a-empty" role="status">Loading…</p>;
  else if (tab === 'products') view = <Products />;
  else if (tab === 'brands') view = <Brands />;
  else if (tab === 'reviews') view = <Reviews />;
  else if (tab === 'settings') view = <Settings onSignOut={async () => { await repo.signOut(); setDocs(undefined); setUser(null); }} />;
  else view = <Home />;
  const editing = new URLSearchParams(search).has('edit');

  return (
    <AdminData.Provider value={data}>
      <div className="admin">
        {!editing && <header className="a-bar"><img src="/brand/mark.webp" alt="" width={36} /><h1>{TABS.find(([p]) => p === tab)?.[1] === 'Home' ? 'Elite Admin' : TABS.find(([p]) => p === tab)?.[1] ?? 'Elite Admin'}</h1></header>}
        {!repo.live && !editing && <p className="a-demo">Demo mode: changes are saved on this device only. Connect the database to publish them.</p>}
        <main>{view}</main>
        {!editing && <nav className="a-tabs" aria-label="Admin sections">{TABS.map(([path, label, Icon]) => <NavLink key={label} to={path ? `/admin/${path}` : '/admin'} end><Icon size={22} aria-hidden />{label}</NavLink>)}</nav>}
        <p className="a-toast" role="status">{toast}</p>
      </div>
    </AdminData.Provider>
  );
}
