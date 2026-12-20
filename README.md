# Tech Forest — website (v3, Next.js)

Full-stack shop for **Tech Forest · Accessories & Service**: servicing (mobile / laptop / desktop repair),
accessories e-commerce, and **Building** — project building for school, college and university students.

Wood & forest theme: cream white · dark green · orange, tree-ring motif, wood-grain and log textures.

## Features

| Area | What's included |
|---|---|
| Shop | Accessories catalogue, category sidebar, search, price/brand/stock/offer filters, sorting |
| Landing | Animated night-forest hero (parallax pines, fireflies, orbiting devices), marquee, tilt cards, counters, pinned horizontal showcase, live offer countdown, home-pickup van journey, falling leaves |
| Product page | Multi-angle photo gallery with zoom + full-screen lightbox, info chips, key features, points, offer countdown, colour + variant pickers with price changes, cash vs EMI cards, Buy now / Add to cart / **Pre-order**, Bangla delivery box, sticky add-to-cart bar, grouped spec table, description + price FAQ, **Q&A**, reviews, FAQ, similar products, people also bought, recently viewed, share / save / compare |
| Compare | Up to 4 products side by side (`/compare`), floating compare + cart buttons |
| Offers | `/offers` grid + `/offers/[slug]` with countdown, terms, share, products; admin creates offers |
| Recommendations | Frequently bought together, best sellers, recently viewed, “picked for you” |
| Cart & checkout | Cart drawer, home delivery or shop pickup, free delivery threshold, **Cash on delivery**, **SSLCommerz** (bKash / Nagad / cards) |
| Orders | Order page with status timeline, retry payment / switch to COD, tracking by code + mobile number or email |
| Servicing | Device tabs, service price list, repair booking with RP- code, **home pickup** (our vehicle collects and returns the device; admin assigns driver/vehicle) |
| Building | Project types (drone, robotics, IoT, science, electronics, software), request form, quote → student accepts |
| Accounts | Phone + password login, **SMS OTP** sign up, “I'm a student” box (institution, district, level, class, ID), forgot password by OTP, optional Cloudflare Turnstile |
| My account | Dashboard + sidebar: orders, addresses, edit, password, saved list, points, transactions, project quotes, complaints, service requests |
| Admin | Dashboard, orders, products (multi-angle photos, key features, spec groups, colours with photo/price, variants, pre-order, FAQ, videos), **inventory**, repairs + pickups, projects, offers, questions, complaints, reviews, customers, messages |
| Other | Contact page, **Find our store** with real Google Map + directions, policy pages (`/info/*`), warranty |

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Lucide ·
Drizzle ORM · PostgreSQL (embedded PGlite locally, Supabase in production) · Better Auth · Zod · SSLCommerz.

UI components are hand-written Tailwind components (no shadcn CLI needed).

## Run it locally

```bash
npm install
cp .env.example .env     # then edit .env (admin email/password, shop details)
npm run setup            # creates the database, sample catalogue and the admin account
npm run dev              # http://localhost:3000
```

- Log in at `/account/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`, then open `/admin`.
- In development without an SMS gateway the sign-up OTP is printed in the terminal and shown on the form. In production set `SMS_PROVIDER` etc. in `.env`.
  **Change the admin password** before going live (or set a strong one in `.env` before `npm run setup`).
- With no `DATABASE_URL`, data is stored in `./.data/pg` (embedded Postgres). Stop the dev server before running `npm run setup` again.
- Uploaded photos/videos go to `./.data/uploads` and are served from `/uploads/...`.
- The sample products and brands (Volt, Pulse, Lumen…) are placeholders — edit or replace them in **Admin → Products**.

## Online payments (SSLCommerz)

1. Register a free sandbox store: <https://developer.sslcommerz.com/registration/>
2. Put the Store ID and Store Password in `.env` (`SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, keep `SSLCOMMERZ_SANDBOX=true`).
3. `BETTER_AUTH_URL` must be the public URL of the site — SSLCommerz posts back to `/api/payment/success|fail|cancel|ipn`.
   Every payment is re-validated with SSLCommerz (amount + transaction id) before an order is marked paid.
4. For real money, get a live merchant account from SSLCommerz, then set `SSLCOMMERZ_SANDBOX=false`.

Without these values, online payment shows as “coming soon” and checkout uses cash on delivery.

## Going live on Vercel

1. **Import** this repository in Vercel (framework: Next.js, root folder: `/`).
2. **Database:** Storage → create a *Neon* Postgres database and connect it to the project. It sets `DATABASE_URL`.
3. **Settings → Environment Variables:** add the values from `.env.example`. Needed: `BETTER_AUTH_SECRET` (long random text), `ADMIN_EMAIL`, a strong `ADMIN_PASSWORD`, and the `NEXT_PUBLIC_SHOP_*` details. Leave out `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` until you have your own domain.
   Without a database the site still deploys, as a **preview**: everything can be looked at, but nothing visitors send is saved.
4. **Deploy.** `npm run vercel-build` creates the tables, adds the sample catalogue once and creates the admin.

Good to know:

- Sign-up needs an SMS gateway (`SMS_PROVIDER` …) in production, and buying needs an account.
- Photos uploaded in the admin or in reviews need a disk, which Vercel does not have. Add file storage before relying on uploads there, or host on a server and set `UPLOAD_DIR`.
- Vercel's free Hobby plan is for non-commercial use only; a real shop needs Pro, or another host.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run setup` | Apply migrations, seed sample data (only into empty tables), create admin |
| `npm run db:generate` | Create a new migration after editing `src/lib/db/schema.ts` |

## Project layout

```
src/app/            pages (home, accessories, product, compare, offers, checkout, order, servicing, building, track, account, admin…)
src/app/actions/    server actions (orders, reviews, wishlist, repairs/projects, admin)
src/app/api/        auth handler + SSLCommerz callbacks
src/components/     header, footer, cart, floating dock, product cards, landing animations, store map, line-art icons
src/lib/            db (schema + client), auth, queries, uploads, sslcommerz, utils
scripts/setup.ts    migrations + seed + admin
```
