-- ==============================================================================
-- CRAFTBERRY - Migration 007: Product card customization settings
-- Run once in Supabase SQL Editor after 001_schema.sql and 002_rls.sql.
-- Safe to re-run (idempotent): creates the table if absent and adds tablet_columns
-- if an earlier version of this migration was already executed.
-- Single global row (id = true): publicly readable, owner-writable only.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.product_card_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  card_width integer NOT NULL DEFAULT 0 CHECK (card_width BETWEEN 0 AND 480),
  card_height integer NOT NULL DEFAULT 0 CHECK (card_height BETWEEN 0 AND 800),
  image_height integer NOT NULL DEFAULT 0 CHECK (image_height BETWEEN 0 AND 600),
  image_aspect_ratio text NOT NULL DEFAULT '1 / 1'
    CHECK (image_aspect_ratio IN ('1 / 1', '4 / 3', '3 / 4', '16 / 9')),
  image_fit text NOT NULL DEFAULT 'cover'
    CHECK (image_fit IN ('cover', 'contain')),
  title_font_size integer NOT NULL DEFAULT 18 CHECK (title_font_size BETWEEN 14 AND 32),
  show_description boolean NOT NULL DEFAULT true,
  price_font_size integer NOT NULL DEFAULT 20 CHECK (price_font_size BETWEEN 14 AND 36),
  border_radius integer NOT NULL DEFAULT 24 CHECK (border_radius BETWEEN 0 AND 48),
  card_gap integer NOT NULL DEFAULT 24 CHECK (card_gap BETWEEN 8 AND 48),
  card_padding integer NOT NULL DEFAULT 20 CHECK (card_padding BETWEEN 8 AND 40),
  desktop_columns integer NOT NULL DEFAULT 4 CHECK (desktop_columns BETWEEN 1 AND 6),
  tablet_columns integer NOT NULL DEFAULT 2 CHECK (tablet_columns BETWEEN 1 AND 3),
  mobile_columns integer NOT NULL DEFAULT 1 CHECK (mobile_columns BETWEEN 1 AND 2),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Upgrade path if an earlier revision of 007 was already run.
ALTER TABLE public.product_card_settings
  ADD COLUMN IF NOT EXISTS tablet_columns integer NOT NULL DEFAULT 2
  CHECK (tablet_columns BETWEEN 1 AND 3);

-- Defaults reproduce the original CraftBerry product card design.
INSERT INTO public.product_card_settings (id)
VALUES (true)
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.set_product_card_settings_meta()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_by := auth.uid();
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_product_card_settings_meta ON public.product_card_settings;
CREATE TRIGGER trg_product_card_settings_meta
  BEFORE INSERT OR UPDATE ON public.product_card_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_product_card_settings_meta();

-- Enable RLS and set grants for anon/authenticated (service_role keeps full access).
ALTER TABLE public.product_card_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.product_card_settings FROM anon, authenticated;
GRANT SELECT ON public.product_card_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_card_settings TO authenticated;

-- Customers/visitors can read; only authenticated owners can write (uses existing is_owner()).
DROP POLICY IF EXISTS product_card_settings_public_read ON public.product_card_settings;
CREATE POLICY product_card_settings_public_read ON public.product_card_settings
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS product_card_settings_owner_insert ON public.product_card_settings;
CREATE POLICY product_card_settings_owner_insert ON public.product_card_settings
  FOR INSERT TO authenticated
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS product_card_settings_owner_update ON public.product_card_settings;
CREATE POLICY product_card_settings_owner_update ON public.product_card_settings
  FOR UPDATE TO authenticated
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

DROP POLICY IF EXISTS product_card_settings_owner_delete ON public.product_card_settings;
CREATE POLICY product_card_settings_owner_delete ON public.product_card_settings
  FOR DELETE TO authenticated
  USING (public.is_owner());

-- Refresh PostgREST schema cache so the anon client sees the new table immediately.
NOTIFY pgrst, 'reload schema';
