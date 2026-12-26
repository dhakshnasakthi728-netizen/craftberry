# CRAFTBERRY Database Migrations

These migrations target the Supabase free tier (PostgreSQL 15+) and are **idempotent**: they can be re-run safely in order.

## Running the migrations

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Run each file below **in this exact order**, waiting for each to succeed before starting the next:
   1. `001_schema.sql` — creates all 8 tables, the `craftberry_order_seq` sequence (`CB1001`, `CB1002`, …), and indexes.
   2. `002_rls.sql` — creates `is_owner()`, triggers (new-user profile creation, `updated_at`, role guard), table grants, and RLS policies on every table.
   3. `003_functions_and_seed.sql` — creates `place_order`, `update_order_status`, `mark_payment_confirmed`, and seeds the 8 categories and 16 products (`/art/product-01.svg` … `/art/product-16.svg`).
   4. `004_storage.sql` — creates the public `product-images` bucket (5 MB limit, image MIME types) and owner-only upload policies.
   5. `005_track_order.sql` — creates the secure `track_order(p_order_id text, p_mobile text)` RPC (required by the Track My Order page).
   6. `006_owner_bootstrap.sql` — **manual/privileged only**. Fixes the first-owner bootstrap deadlock while keeping the role-protection trigger enabled. Run only when you need to promote the first owner.
    7. `007_product_card_settings.sql` — adds the singleton `public.product_card_settings` table with public read and owner-only write RLS policies (required for Owner Dashboard → Settings → Product Card Customization).

You can paste the contents of each file into the SQL Editor and click **Run**, or execute them with the Supabase CLI (`supabase db push`). Run 001–005 and 007 in order for a fresh project. Run 006 only as a privileged manual step for first-owner promotion.

## Creating the first OWNER account

> **Bootstrap note:** The role-protection trigger is intentionally enabled and must stay enabled. Because there is no existing owner in a fresh project, the plain UPDATE can fail with `42501: Only the store owner can change account roles.` Use the secure manual bootstrap in `006_owner_bootstrap.sql`.

1. Sign up normally through the app (Authentication is enabled by default in Supabase). The `on_auth_user_created` trigger automatically creates the matching `public.profiles` row.
2. In Supabase SQL Editor (privileged session), run `006_owner_bootstrap.sql` after confirming the target email exists and `owner_count = 0`. It promotes the first owner **only** for a privileged DB-admin session (`session_user` = `postgres`/`supabase_admin`) and only when no owner exists.
3. Set `OWNER_EMAIL` in your backend environment (`.env.local` locally, Vercel environment variables in production) to the same email. Only an authenticated owner may call `update_order_status`, `mark_payment_confirmed`, manage products, or trigger a manual sync via `/api/sheets-sync`.
4. Sign out and sign in again.

> Customers can never change their own `role`: `protect_profile_role` rejects role changes unless the caller is already an owner. The bootstrap exception is closed once the first owner exists.

## Google Sheets Database Webhook

To sync new and updated orders automatically:

1. Create a Google Service Account, share your spreadsheet with it as **Editor**, and set `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEET_ID`, `GOOGLE_SHEET_NAME`, `SUPABASE_SERVICE_ROLE_KEY`, and `CRAFTBERRY_WEBHOOK_SECRET` in the backend environment.
2. In Supabase → **Database** → **Webhooks**, create a webhook on table `public.orders` for `INSERT` and `UPDATE` events.
3. Point it to your deployed endpoint: `https://<your-domain>/api/sheets-sync` (or `http://localhost:8787/api/sheets-sync` when running `npm run dev`).
4. Add the header:

   | Header | Value |
   | --- | --- |
   | `x-craftberry-webhook-secret` | the exact value of `CRAFTBERRY_WEBHOOK_SECRET` |

Alternatively, calls authenticated with `Authorization: Bearer <supabase-access-token>` from the `OWNER_EMAIL` account are accepted.

The sync endpoint never deletes or invalidates a Supabase order: it only updates `sheets_sync_status`, `sheets_synced_at`, and `sheets_sync_error` after attempting the spreadsheet write. If Google credentials are absent, it returns `503 { ok: false, configured: false, ... }`.
