# Elite Colour World website

React + TypeScript + Vite. Static front end with WhatsApp ordering. No backend, database, admin panel or payments yet.
Next phase: database and admin panel.

## Run

Needs Node 22.18 or newer.

    npm install
    npm run dev        # local development
    npm run build      # type check + build into dist/
    npm run preview    # view the built site
    npm test           # unit tests

## Where to edit

| What | File |
| --- | --- |
| Phone, WhatsApp, address, hours, social links, announcements, promotion, site URL | `src/data/site.json` |
| Products | `src/data/products.json` |
| Categories | `src/data/categories.json` |
| Brand showcase | `src/data/brands.json` |
| Brand colours | top of `src/styles/base.css` |
| Logo | `public/brand/` |

Empty values (hours, Facebook, Instagram, email) are hidden on the site.
Hours format: `"hours": [{ "days": "...", "time": "..." }]`.

## Demo products

All products shipped here have `"demo": true`. Names, brands, prices, stock and images are samples.
Demo products are labelled on the site, marked `noindex`, and get no product structured data.

To add a real product: copy an entry, give it a unique `id` and `slug`, set `"demo": false`,
put photos in `public/images/products/`, and use `null` for an unknown price or SKU
(the site then shows "Contact us for price"). `availability` is one of
`in-stock`, `low-stock`, `out-of-stock`, `on-request`. Remove all demo entries before launch.

## Deploy to Netlify

- Quick: drag the `dist` folder onto https://app.netlify.com/drop
- Better: push to GitHub and import in Netlify (`netlify.toml` is already set).

Canonical tags, the sitemap and social preview images need the site address. A Git-based Netlify build picks it up
automatically. For drag-and-drop or a custom domain, set `siteUrl` in `site.json` (or `SITE_URL`) and rebuild.

## Structure

    src/data        content and the single data access point (catalog.tsx)
    src/lib         filtering, search, WhatsApp messages, page meta
    src/context     inquiry list and overlays
    src/components  header, footer, product card, overlays
    src/sections    home page sections
    src/pages       routes
    scripts         post-build SEO pages
    tests           unit tests

## Images

Current product and hero images are 3D renders made for this demo. They are not photos of real stock.
