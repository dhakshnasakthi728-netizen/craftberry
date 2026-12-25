-- ==============================================================================
-- CRAFTBERRY - Migration 001: Core schema
-- Run in order in the Supabase SQL Editor (owner / postgres role).
-- All business tables live in public and are protected by RLS (see 002_rls.sql).
-- ==============================================================================

-- gen_random_uuid() is built into PostgreSQL 13+ (Supabase uses PG 15+).
-- pgcrypto is enabled defensively for installations that need it.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Human-friendly order numbers: CB1001, CB1002, ...
CREATE SEQUENCE IF NOT EXISTS public.craftberry_order_seq START WITH 1001;

-- ------------------------------------------------------------------------------
-- profiles: one row per auth.users account
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  phone text,
  email text,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'owner')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- categories: 8 fixed handmade craft categories
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  image_url text,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- products: catalogue items with optional discount and availability flags
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL CHECK (price > 0),
  discount_price numeric(10,2) CHECK (
    discount_price IS NULL OR (discount_price > 0 AND discount_price < price)
  ),
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  image_url text,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  is_available boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  is_new_arrival boolean NOT NULL DEFAULT false,
  tags text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- orders: checkout records; all writes go through SECURITY DEFINER RPCs
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text NOT NULL UNIQUE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_mobile text NOT NULL,
  customer_email text,
  delivery_address text NOT NULL,
  notes text,
  subtotal numeric(10,2) NOT NULL CHECK (subtotal >= 0),
  total_amount numeric(10,2) NOT NULL CHECK (total_amount >= 0),
  payment_method text NOT NULL CHECK (
    payment_method IN ('Cash on Delivery', 'Manual Confirmation')
  ),
  payment_status text NOT NULL DEFAULT 'Unpaid' CHECK (
    payment_status IN ('Unpaid', 'Cash on Delivery', 'Payment Confirmed')
  ),
  order_status text NOT NULL DEFAULT 'Pending' CHECK (
    order_status IN (
      'Pending', 'Confirmed', 'Processing', 'Ready', 'Shipped', 'Delivered', 'Cancelled'
    )
  ),
  sheets_sync_status text NOT NULL DEFAULT 'Pending' CHECK (
    sheets_sync_status IN ('Not Configured', 'Pending', 'Synced', 'Failed')
  ),
  sheets_synced_at timestamptz,
  sheets_sync_error text,
  ordered_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- order_items: immutable per-line snapshots of purchased products
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  unit_price numeric(10,2) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 50),
  line_total numeric(10,2) NOT NULL CHECK (line_total >= 0)
);

-- ------------------------------------------------------------------------------
-- order_status_history: audit trail of status transitions
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.order_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  note text,
  changed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- notifications: WhatsApp link / customer / owner notifications
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  channel text NOT NULL DEFAULT 'WhatsApp Link' CHECK (
    channel IN ('WhatsApp Link', 'Browser', 'In-App')
  ),
  recipient text,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- contact_messages: public contact form submissions
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- Indexes for dashboard, catalogue, and order-item lookups
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_orders_user_ordered_status
  ON public.orders (user_id, ordered_at DESC, order_status);
CREATE INDEX IF NOT EXISTS idx_products_category_available
  ON public.products (category_id, is_available);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id
  ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id
  ON public.order_status_history (order_id);
