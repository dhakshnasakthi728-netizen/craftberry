# CRAFTBERRY — Handmade Crafts Store

A complete, **100% free-to-run** handmade crafts e-commerce platform: a warm, floral storefront for customers, a protected owner dashboard, a real Supabase database, Google Sheets order syncing, and manual WhatsApp Click-to-Chat notifications.

No paid APIs, no paid hosting, no email service, no payment gateway, and no WhatsApp automation required.

---

## Table of Contents

1. [What's Included](#whats-included)
2. [Free Technology Stack](#free-technology-stack)
3. [Requirements](#requirements)
4. [Quick Start (Preview Mode)](#quick-start-preview-mode)
5. [Environment Variables](#environment-variables)
6. [Supabase Setup](#supabase-setup)
7. [Google Sheets Order Sync](#google-sheets-order-sync)
8. [Owner Dashboard & Order Workflow](#owner-dashboard--order-workflow)
9. [WhatsApp & Browser Notifications](#whatsapp--browser-notifications)
10. [Deploy to Vercel (Free)](#deploy-to-vercel-free)
11. [Free-Tier Limits](#free-tier-limits)
12. [Routes & Project Structure](#routes--project-structure)
13. [Testing Status](#testing-status)
14. [Troubleshooting & Security](#troubleshooting--security)

---

## What's Included

**Customer storefront (16 separate routed pages)**

| Page | Route | Highlights |
| --- | --- | --- |
| Home | `/` | Hero, featured creations, 8 categories, how-it-works, clearly labeled placeholder testimonials |
| Shop | `/shop` | 8 categories, search, category/price filters, sorting, in-stock only by default |
| Product Details | `/product/:slug` | Gallery, price, stock, quantity, add to cart, related items |
| Categories | `/categories` | Browse all 8 handmade categories |
| About | `/about` | Studio story and handmade process |
| Contact | `/contact` | Contact details and WhatsApp Click-to-Chat |
| Cart | `/cart` | Quantity editing, stock caps, subtotal, saved in `localStorage` |
| Checkout | `/checkout` | Delivery form, COD or Manual Payment Confirmation, server-validated totals |
| Order Confirmation | `/order-confirmation/:orderId` | Unique Order ID, summary, WhatsApp message link for the owner |
| Track My Order | `/track` | Order ID + registered mobile number check against Supabase only |
| Customer Login | `/login` | Email/password sign-in |
| Register | `/register` | New customer account (profile auto-created by trigger) |
| Forgot Password | `/forgot-password` | Sends a Supabase password reset email |
| Reset Password | `/reset-password` | Sets a new password after the email link |
| My Profile | `/profile` | Account details, browser notification opt-in |
| Order History | `/orders` | Real orders placed by the signed-in customer |
| Owner Login | `/owner/login` | Owner sign-in with role check |
| Not Found | `*` | Friendly 404 page |

**Owner dashboard (5 separate protected routes under `/owner/*`)**
- `Dashboard` — order counts, revenue, low stock, recent orders, Google Sheets sync status, **Sync Now**
- `ManageOrders` — 7 order statuses, payment confirmation, **Notify Customer** (WhatsApp), **Sync Row**
- `ManageProducts` — add/edit products, toggle availability, upload images to Supabase Storage
- `ManageCustomers` — customer list and order counts
- `Reports` — revenue, bestsellers, status/payment breakdown, date-range summary

**Built-in product artwork**: 16 original SVG illustrations in `public/art/product-01.svg` … `product-16.svg` plus an original CRAFTBERRY logo and favicon. Product photos can be replaced with real uploads from the owner dashboard.

---

## Free Technology Stack

| Layer | Technology | Cost |
| --- | --- | --- |
| Frontend | React 18, TypeScript, Vite 6, Tailwind CSS 3, React Router 6, Lucide React | Free / MIT |
| Database & Auth | Supabase (Postgres, Auth, Storage, Database Webhooks) | Free tier |
| Order spreadsheet | Google Sheets API v4 (service account, zero extra npm packages) | Free quota |
| Customer/owner messaging | WhatsApp Click-to-Chat (`wa.me`) + optional Browser Notifications API | Free |
| Hosting | Vercel Hobby (Vite SPA + `/api/sheets-sync` serverless function) | Free tier |
| Tests | Vitest + Testing Library | Free |

---

## Requirements

- **Node.js 18+** and npm (check with `node -v`)
- A free [Supabase](https://supabase.com) account (for real accounts, orders, tracking, storage)
- A Google account (only if you want Google Sheets order syncing)
- A free [Vercel](https://vercel.com) account (only for deployment)
- Modern browser (Chrome, Edge, Firefox, Safari)

---

## Quick Start (Preview Mode)

```bash
cd craftberry
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

Without Supabase environment variables, the app runs in **Preview Mode**:
- The read-only catalog mirrors the SQL seed (16 creations, 8 categories), so you can browse the entire storefront and UI.
- A banner explains that ordering, accounts, and the dashboard are disabled.
- **No fake orders, fake tracking results, or fake customer data** are generated. `Track My Order` always requires a real database record.

Useful commands:

```bash
npm run dev        # Vite web app + local Sheets-sync API (port 8787) together
npm run dev:web    # Vite only
npm run dev:api    # Local /api/sheets-sync server only
npm run typecheck  # TypeScript check
npm run build      # Production build to dist/
npm run preview    # Serve the production build locally
npm test           # Run all unit and route smoke tests
```

---

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Where used | Required | Description |
| --- | --- | --- | --- |
| `VITE_SUPABASE_URL` | Browser + backend | For live mode | `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Browser + backend | For live mode | Public anon key; RLS protects data |
| `VITE_OWNER_WHATSAPP` | Browser | Optional | Owner WhatsApp number in international digits, no `+`; default `919385701625` |
| `VITE_BUSINESS_EMAIL` | Browser | Optional | Public contact email shown in footer/contact |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | **Backend only** | For Sheets sync | Service-account email |
| `GOOGLE_PRIVATE_KEY` | **Backend only** | For Sheets sync | Private key with `\n` escapes in Vercel |
| `GOOGLE_SHEET_ID` | **Backend only** | For Sheets sync | ID from the spreadsheet URL |
| `GOOGLE_SHEET_NAME` | **Backend only** | Optional | Worksheet tab name; default `Orders` |
| `CRAFTBERRY_WEBHOOK_SECRET` | **Backend only** | For webhook | Long random shared secret for Supabase webhooks |
| `OWNER_EMAIL` | **Backend only** | For dashboard sync | Email of the promoted owner account |
| `SUPABASE_SERVICE_ROLE_KEY` | **Backend only** | For `sync-all` | Service-role key; **never** prefix with `VITE_` |

> **Critical:** Never put `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_PRIVATE_KEY`, or `CRAFTBERRY_WEBHOOK_SECRET` in a `VITE_` variable. Anything prefixed `VITE_` is embedded in the browser bundle. Locally the backend reads `.env` / `.env.local`; on Vercel set these in Project Settings → Environment Variables.

---

## Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **Project Settings → API** and copy the **Project URL** and **anon public** key into `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Restart `npm run dev`.
3. Open **SQL Editor → New query** and run the migrations **in this exact order** (each is idempotent):

   | File | What it creates |
   | --- | --- |
   | `supabase/migrations/001_schema.sql` | 8 tables, `CB1001`-style order-ID sequence, indexes |
   | `supabase/migrations/002_rls.sql` | `is_owner()`, profile trigger, role guard, table grants, RLS policies |
   | `supabase/migrations/003_functions_and_seed.sql` | `place_order`, `update_order_status`, `mark_payment_confirmed`, 8 categories, 16 products |
   | `supabase/migrations/004_storage.sql` | Public `product-images` bucket (5 MB, images only), owner-only upload policies |
   | `supabase/migrations/005_track_order.sql` | Secure `track_order` RPC (Order ID + mobile verification) |
   | `supabase/migrations/007_product_card_settings.sql` | Singleton `product_card_settings` table: public read, owner-only write RLS (Product Card Customization) |

   See `supabase/migrations/README.md` for details.

4. **Create the owner account (secure first-owner bootstrap):**
   - Sign up through `/register` using your real owner email and a strong password.
   - In Supabase SQL Editor (privileged session), run `supabase/migrations/006_owner_bootstrap.sql`.
     - It keeps the role-protection trigger enabled and only allows the bootstrap when `session_user` is `postgres`/`supabase_admin` **and** no owner exists yet.
     - It promotes the configured email (`dhakshnasakthi728@gmail.com` in the file — change the email in the SQL if needed before running).
   - Set `OWNER_EMAIL` to that same email in backend env (`.env.local` and Vercel). Do **not** put it in a `VITE_` variable.
   - Sign out and sign in again.
   - Customers cannot elevate their own role: `protect_profile_role` remains enabled and blocks non-privileged/self-promotion.

5. **Enable email/password auth** (on by default): **Authentication → Providers → Email**.

### Security model

- Anonymous visitors can read **published products and categories only**.
- Customers can read their own profile and their own orders; they cannot read other customers' orders.
- `place_order` is a `SECURITY DEFINER` RPC that re-reads product prices from the database, computes shipping and totals server-side, decrements stock, and generates a unique `CB####` Order ID. Browser-submitted prices are ignored.
- `track_order` is a `SECURITY DEFINER` RPC that requires **both** a valid Order ID and the mobile number registered on that order. Guessing an Order ID alone reveals nothing.
- `update_order_status` and `mark_payment_confirmed` are owner-only `SECURITY DEFINER` RPCs.
- Payment is **Cash on Delivery** or **Manual Confirmation only** — no payment gateway collects card details. COD orders begin `payment_status = 'Cash on Delivery'`; Manual Confirmation orders begin `'Unpaid'`; only the owner can set `'Payment Confirmed'` after receiving payment.

---

## Google Sheets Order Sync

Orders sync to a spreadsheet named **`CRAFTBERRY ORDERS`** with these exact 12 columns (created automatically on first sync):

`Order ID` | `Customer Name` | `Mobile Number` | `Email` | `Product Name` | `Quantity` | `Amount` | `Delivery Address` | `Payment Status` | `Order Status` | `Order Date` | `Last Updated`

### One-time Google setup

1. Create a Google Sheet named **CRAFTBERRY ORDERS** (or any name; set `GOOGLE_SHEET_NAME` to match the tab name). Copy the spreadsheet ID from its URL into `GOOGLE_SHEET_ID`.
2. In [Google Cloud Console](https://console.cloud.google.com/):
   - Create a project (free) and enable **Google Sheets API**.
   - **APIs & Services → Credentials → Create credentials → Service account**.
   - Copy the **service account email** into `GOOGLE_SERVICE_ACCOUNT_EMAIL`.
   - Create a **JSON key**, download it, and copy `private_key` into `GOOGLE_PRIVATE_KEY` (in Vercel paste it as one line with literal `\n` sequences; the backend converts them to real newlines). Delete the downloaded JSON file after copying.
3. Share the spreadsheet with the service-account email as **Editor**.
4. Set a long random value for `CRAFTBERRY_WEBHOOK_SECRET`, plus `SUPABASE_SERVICE_ROLE_KEY` and `OWNER_EMAIL` in the backend environment.

### Automatic webhook sync

In **Supabase → Database → Webhooks**, create a webhook on `public.orders` for `INSERT` and `UPDATE`:

- **URL**: `https://<your-domain>/api/sheets-sync` (or `http://localhost:8787/api/sheets-sync` with `npm run dev`, which Vite proxies as `/api/sheets-sync`)
- **Header**: `x-craftberry-webhook-secret: <CRAFTBERRY_WEBHOOK_SECRET>`

### Manual sync

The Owner Dashboard has **Sync Now** (`action: "sync-all"`) and per-order **Sync Row** (`action: "upsert"`), authenticated with the owner's Supabase access token (`Authorization: Bearer <token>`). The endpoint also accepts `{ action: "row", order: {...} }` for direct row upserts.

### Sync behavior

- Upserts by **unique Order ID in column A**; duplicate rows are blanked instead of duplicated.
- Retries Google API calls up to 3 times on 429/5xx/network errors (500 ms, 1000 ms backoff).
- Records `sheets_sync_status` (`Pending` / `Synced` / `Failed`), `sheets_synced_at`, and `sheets_sync_error` on the Supabase order.
- Sync-metadata-only `UPDATE` webhooks are ignored to prevent feedback loops.
- **Sync never deletes or invalidates an order.** If credentials are missing, `/api/sheets-sync` returns `503 { ok: false, configured: false }` and the dashboard shows the status honestly. No extra npm dependencies are used: the backend signs a Google RS256 JWT with Node's built-in `crypto` and calls Sheets API v4 via `fetch`.

---

## Owner Dashboard & Order Workflow

1. Sign in at `/owner/login` with the promoted owner account → redirected to `/owner`.
2. **Manage Orders**: move any order through the 7 statuses:
   `Pending` → `Confirmed` → `Processing` → `Ready` → `Shipped` → `Delivered`, or `Cancelled`.
3. Confirm cash/manual payments with **Confirm Payment** (sets `payment_status = 'Payment Confirmed'`).
4. Click **Notify Customer** to open a pre-filled WhatsApp message with the customer's Order ID and current status, then click **Sync Row** (or let the webhook handle it) to update the spreadsheet.
5. **Manage Products**: create/edit products, change stock and availability, upload product images (stored in the public `product-images` Supabase Storage bucket; out-of-stock items are hidden from the customer shop automatically).
6. **Reports**: revenue, order/status breakdown, best-selling creations, and customer summaries computed from real orders.
7. **Dashboard**: sync status indicator and **Sync Now** button for a full spreadsheet reconciliation.
8. **Settings → Product Card Customization**: customize card width/height, product image height/aspect ratio/fit, title and price font sizes, description visibility, border radius, card spacing/gap, inner padding, and desktop/tablet/mobile cards per row. Includes an instant live preview plus **Save Changes** and **Reset to Default**; settings are stored in `public.product_card_settings` (migration `007`) with public read and owner-only write RLS and applied consistently to the Products page, Categories page, related products, and all customer product grids.

---

## WhatsApp & Browser Notifications

- **Manual Click-to-Chat only** via `https://wa.me/<number>?text=<encoded message>`:
  - Customers can chat with the owner from the header/footer, Contact page, and Order Confirmation page (pre-filled with their Order ID).
  - The owner can send a pre-filled status update to the customer from **Manage Orders → Notify Customer**.
  - This requires no Meta Business API, no approval, and no per-message charges; the person clicking the button sends the message in WhatsApp.
- **Optional Browser Notifications**: customers can grant permission in **My Profile** to receive local in-browser toasts/status notices. They are browser-local only (no push server).
- There is **no automated WhatsApp messaging or background message sending**.

---

## Deploy to Vercel (Free)

1. Push this folder to a GitHub/GitLab/Bitbucket repository (do **not** commit `.env.local`).
2. In Vercel, **Add New → Project** and import the repository. Framework preset: **Vite** (`vercel.json` already sets build command, `dist` output, `/api/sheets-sync` 30-second function, and SPA rewrites).
3. Add all environment variables from `.env.example` in **Project Settings → Environment Variables**:
   - `VITE_*` values are used at build time (redeploy after changing them).
   - Backend-only values (`GOOGLE_*`, `CRAFTBERRY_WEBHOOK_SECRET`, `OWNER_EMAIL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`) are used by the serverless function.
4. Deploy, then point the Supabase Database Webhook at `https://<your-domain>/api/sheets-sync`.
5. Run the SQL migrations and promote your owner account if you haven't already.

Local development with the same API endpoint works via `npm run dev` (Vite proxies `/api` to `server/dev-api.mjs` on port 8787).

---

## Free-Tier Limits

| Service | Free-tier note |
| --- | --- |
| Supabase | 500 MB database, 1 GB file storage, 50k monthly active users, 2 MB database egress (paused after inactivity — free to restore) |
| Google Sheets API | 60 read + 60 write requests per minute per user; 500 req/100 s per project. Sync batches reads and upserts to stay well within quota for a small handmade shop |
| Vercel Hobby | 100 GB bandwidth/month, serverless functions included; `maxDuration: 30s` configured for `/api/sheets-sync` |
| WhatsApp Click-to-Chat | Unmetered manual links; subject to WhatsApp's own usage terms |

---

## Routes & Project Structure

```
craftberry/
├── api/                       # Vercel serverless Sheets sync (sheets-sync.js, _sheetsSync.mjs)
├── server/dev-api.mjs         # Local backend for /api/sheets-sync
├── scripts/dev.mjs            # Runs Vite + local API together
├── supabase/migrations/       # 001–007 SQL migrations + README
├── public/art/                # 16 original product SVG illustrations, favicon
├── src/
│   ├── pages/                 # 16 customer page components
│   ├── admin/                 # 6 owner dashboard sections + AdminLayout
│   ├── components/            # UI primitives, craft decorations, layout
│   ├── context/               # Auth, Cart, Toast providers
│   ├── services/              # Supabase, products, orders, auth, Sheets, WhatsApp, contact
│   ├── lib/                   # Env, formatting, validation, order status helpers
│   ├── data/demoCatalog.ts    # Read-only preview catalog mirroring the SQL seed
│   ├── types/                 # Shared TypeScript types
│   └── App.tsx                # All routes and guards
└── tests/                     # Vitest unit + route smoke tests
```

---

## Testing Status

**Verified locally (`npm test`: 8 files, 55 tests passing; `npm run build`: TypeScript + Vite build passing):**
- WhatsApp link generation and message content (4 tests)
- Catalog integrity, filters, and form/order input validation (6 tests)
- Reports and revenue math (3 tests)
- Sheets backend auth, configuration checks, and 12-column row mapping (5 tests)
- Every public route renders its own page and every protected route redirects unauthenticated visitors (24 tests)
- Product card settings normalization/validation, responsive card/grid styling, live preview, save/reset, and owner-only guard (10 tests)
- Password visibility toggle on Login, Register, and Owner Login (3 tests)

**Not verified without your credentials (no credentials were invented or mocked as "live"):**
- Live Supabase sign-up/login, image uploads, `place_order`, `track_order`, RLS enforcement, and SQL migration execution against a real Postgres instance (migrations were manually reviewed).
- Live Google OAuth/Sheets API write, Supabase Database Webhook delivery, and full end-to-end COD order → tracking → dashboard → spreadsheet flow.
- Real-device responsive/browser visual walkthrough.

Once you add your own Supabase and Google credentials, follow [Supabase Setup](#supabase-setup) and [Google Sheets Order Sync](#google-sheets-order-sync), then place a test order and check `/track`, `/owner/orders`, and your spreadsheet.

---

## Troubleshooting & Security

- **"Preview Mode" banner still shows**: `VITE_SUPABASE_URL` must start with `https://` and `VITE_SUPABASE_ANON_KEY` must be a real key; restart `npm run dev` after editing `.env.local`.
- **Owner login succeeds but dashboard is forbidden**: your profile role is still `customer`. Run the `UPDATE public.profiles SET role='owner' ...` SQL and sign out/in again.
- **Sheets sync returns `503 configured: false`**: check `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` (`\n` escapes), `GOOGLE_SHEET_ID`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in the **backend** environment.
- **Sheets sync returns `401 Unauthorized`**: confirm the webhook header `x-craftberry-webhook-secret` matches `CRAFTBERRY_WEBHOOK_SECRET` exactly, or that `OWNER_EMAIL` matches the signed-in owner.
- **Google 403 permission denied**: share the spreadsheet with the service-account email as **Editor** and confirm Google Sheets API is enabled in that Google Cloud project.
- **Order not visible in tracking**: `Track My Order` requires the exact `CB####` Order ID **and** the exact mobile number used at checkout; no demo/guessing fallback exists.
- **Security**: keep service-role and Google keys backend-only, never commit `.env.local` or service-account JSON, and keep RLS enabled on all tables.
