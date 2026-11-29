import { StrictMode, useEffect, useRef, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { domAnimation, LazyMotion, m, MotionConfig } from 'framer-motion';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import './styles/base.css';
import './styles/components.css';
import './styles/home.css';
import './styles/pages.css';
import { CatalogProvider, shopOn } from './data/catalog.tsx';
import { StoreProvider } from './context/store.tsx';
import { AnnouncementBar, Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { Overlays } from './components/Overlays.tsx';
import Home from './pages/Home.tsx';
import { loadLive } from './data/live.ts';
import { captureInstall } from './admin/install.ts';

const Loader = () => <div className="loader" role="status"><span className="sr-only">Loading</span></div>;

function Root() {
  const { pathname } = useLocation();
  const busy = useNavigation().state !== 'idle';
  const main = useRef<HTMLElement>(null);
  const last = useRef(pathname);
  useEffect(() => { if (last.current !== pathname) { last.current = pathname; main.current?.focus({ preventScroll: true }); } }, [pathname]);
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <CatalogProvider><StoreProvider>
          <a className="skip" href="#main">Skip to content</a>
          {busy && <Loader />}
          <AnnouncementBar />
          <Header />
          <main id="main" ref={main} tabIndex={-1}>
            <m.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}><Outlet /></m.div>
          </main>
          <Footer />
          <Overlays />
          {/* typed addresses all start as "default": tell them apart, so /#contact opens at that section */}
          <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname + l.search + l.hash : l.key)} />
        </StoreProvider></CatalogProvider>
      </MotionConfig>
    </LazyMotion>
  );
}

const Crash = () => <div className="notfound"><div className="wrap"><h1>Something went wrong</h1><p>Reload the page to try again.</p><button className="btn btn-gold" onClick={() => window.location.reload()}>Reload</button></div></div>;

const page = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) => async () => ({ Component: (await load())[name] });
const info = () => import('./pages/Info.tsx');
const catalog = () => import('./pages/Catalog.tsx');

/** With the online shop off, these addresses lead to the matching part of the landing page. */
const SECTION: Record<string, string> = { products: '/#services', categories: '/#services', brands: '/#brands', about: '/#about', contact: '/#contact' };
function FullSiteOnly() {
  const { pathname } = useLocation();
  return shopOn() ? <Outlet /> : <Navigate to={SECTION[pathname.split('/')[1]] ?? '/'} replace />;
}

const router = createBrowserRouter([{
  path: '/admin/*', lazy: page(() => import('./admin/Admin.tsx'), 'default'), HydrateFallback: Loader, errorElement: <Crash />,
}, {
  path: '/', Component: Root, errorElement: <Crash />, HydrateFallback: Loader,
  children: [
    { index: true, Component: Home },
    { Component: FullSiteOnly, children: [
      { path: 'products', lazy: page(catalog, 'Products') },
      { path: 'products/:slug', lazy: page(() => import('./pages/ProductDetail.tsx'), 'default') },
      { path: 'categories/:slug', lazy: page(catalog, 'CategoryPage') },
      { path: 'brands', lazy: page(info, 'BrandsPage') },
      { path: 'offers', lazy: page(info, 'OffersPage') },
      { path: 'about', lazy: page(info, 'AboutPage') },
      { path: 'contact', lazy: page(info, 'ContactPage') },
    ] },
    { path: '*', lazy: page(() => import('./pages/NotFound.tsx'), 'default') },
  ],
}]);

const render = () => createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>);
// the website waits briefly for the latest content; the admin app loads its own
if (/^\/admin(\/|$)/.test(window.location.pathname)) { captureInstall(); render(); } else loadLive().finally(render);
