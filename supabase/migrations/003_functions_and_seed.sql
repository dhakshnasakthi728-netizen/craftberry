-- ==============================================================================
-- CRAFTBERRY - Migration 003: Order RPCs and idempotent catalogue seed
-- Run after 002_rls.sql.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- RPC: place_order
-- All prices are computed server-side from public.products; client prices are
-- never accepted. SECURITY DEFINER lets guests and signed-in users place orders
-- while direct INSERT/UPDATE on orders and order_items remains revoked.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.place_order(
  p_customer_name text,
  p_customer_mobile text,
  p_customer_email text,
  p_delivery_address text,
  p_notes text,
  p_payment_method text,
  p_items jsonb
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text := btrim(coalesce(p_customer_name, ''));
  v_mobile text := btrim(coalesce(p_customer_mobile, ''));
  v_email text := nullif(btrim(coalesce(p_customer_email, '')), '');
  v_address text := btrim(coalesce(p_delivery_address, ''));
  v_notes text := nullif(btrim(coalesce(p_notes, '')), '');
  v_payment_method text := btrim(coalesce(p_payment_method, ''));
  v_items jsonb := coalesce(p_items, '[]'::jsonb);
  v_item jsonb;
  v_product record;
  v_qty int;
  v_unit_price numeric(10,2);
  v_line_total numeric(10,2);
  v_subtotal numeric(10,2) := 0;
  v_total_qty int := 0;
  v_product_names text[] := ARRAY[]::text[];
  v_priced_items jsonb := '[]'::jsonb;
  v_created_items jsonb := '[]'::jsonb;
  v_item_json jsonb;
  v_order public.orders%ROWTYPE;
  v_order_code text;
  v_whatsapp_number text;
  v_notification_msg text;
BEGIN
  -- 1. Validate customer input
  IF char_length(v_name) < 2 OR char_length(v_name) > 100 THEN
    RAISE EXCEPTION 'Please enter your full name (2-100 characters).' USING ERRCODE = '22023';
  END IF;

  IF v_mobile !~ '^[6-9][0-9]{9}$' THEN
    RAISE EXCEPTION 'Enter a valid 10-digit Indian mobile number.' USING ERRCODE = '22023';
  END IF;

  IF v_email IS NOT NULL
     AND v_email !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
    RAISE EXCEPTION 'Enter a valid email address.' USING ERRCODE = '22023';
  END IF;

  IF char_length(v_address) < 12 OR char_length(v_address) > 1000 THEN
    RAISE EXCEPTION 'Please enter a complete delivery address (at least 12 characters).' USING ERRCODE = '22023';
  END IF;

  IF v_payment_method NOT IN ('Cash on Delivery', 'Manual Confirmation') THEN
    RAISE EXCEPTION 'Invalid payment method.' USING ERRCODE = '22023';
  END IF;

  IF jsonb_typeof(v_items) <> 'array' OR jsonb_array_length(v_items) = 0 THEN
    RAISE EXCEPTION 'Your cart is empty.' USING ERRCODE = '22023';
  END IF;

  IF jsonb_array_length(v_items) > 50 THEN
    RAISE EXCEPTION 'Too many items in cart.' USING ERRCODE = '22023';
  END IF;

  -- Validate every item shape before touching stock
  FOR v_item IN SELECT elem FROM jsonb_array_elements(v_items) AS t(elem) LOOP
    IF v_item->>'product_id' IS NULL
       OR (v_item->>'product_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
      RAISE EXCEPTION 'Invalid product in cart.' USING ERRCODE = '22023';
    END IF;
    IF v_item->>'quantity' IS NULL
       OR (v_item->>'quantity') !~ '^[0-9]+$'
       OR (v_item->>'quantity')::int NOT BETWEEN 1 AND 50 THEN
      RAISE EXCEPTION 'Each product quantity must be between 1 and 50.' USING ERRCODE = '22023';
    END IF;
  END LOOP;

  -- 2. Lock all requested product rows in a deterministic order to avoid deadlocks
  PERFORM 1
  FROM public.products p
  WHERE p.id IN (
    SELECT (elem->>'product_id')::uuid
    FROM jsonb_array_elements(v_items) AS t(elem)
  )
  ORDER BY p.id
  FOR UPDATE;

  -- 3. Check availability, compute authoritative prices, decrement stock
  FOR v_item IN SELECT elem FROM jsonb_array_elements(v_items) AS t(elem) LOOP
    v_qty := (v_item->>'quantity')::int;

    SELECT p.id, p.name, p.stock, p.is_available,
           CASE
             WHEN p.discount_price IS NOT NULL
                  AND p.discount_price > 0
                  AND p.discount_price < p.price
             THEN p.discount_price
             ELSE p.price
           END AS effective_price
    INTO v_product
    FROM public.products p
    WHERE p.id = (v_item->>'product_id')::uuid
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'One or more products are no longer available.' USING ERRCODE = '22023';
    END IF;

    IF NOT v_product.is_available THEN
      RAISE EXCEPTION 'One or more products are no longer available.' USING ERRCODE = '22023';
    END IF;

    IF v_product.stock < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for %.', v_product.name USING ERRCODE = '22023';
    END IF;

    v_unit_price := round(v_product.effective_price::numeric, 2);
    v_line_total := round(v_unit_price * v_qty, 2);
    v_subtotal := v_subtotal + v_line_total;
    v_total_qty := v_total_qty + v_qty;
    v_product_names := array_append(v_product_names, v_product.name);

    UPDATE public.products
       SET stock = stock - v_qty, updated_at = now()
     WHERE id = v_product.id;

    v_priced_items := v_priced_items || jsonb_build_array(
      jsonb_build_object(
        'product_id', v_product.id,
        'product_name', v_product.name,
        'unit_price', v_unit_price,
        'quantity', v_qty,
        'line_total', v_line_total
      )
    );
  END LOOP;

  -- 4. Create the order with a human-friendly CBxxxx identifier
  v_order_code := 'CB' || nextval('public.craftberry_order_seq')::text;

  INSERT INTO public.orders (
    order_id, user_id, customer_name, customer_mobile, customer_email,
    delivery_address, notes, subtotal, total_amount, payment_method,
    payment_status, order_status, sheets_sync_status
  )
  VALUES (
    v_order_code,
    auth.uid(),
    v_name,
    v_mobile,
    v_email,
    v_address,
    v_notes,
    v_subtotal,
    v_subtotal,
    v_payment_method,
    CASE WHEN v_payment_method = 'Cash on Delivery' THEN 'Cash on Delivery' ELSE 'Unpaid' END,
    'Pending',
    'Pending'
  )
  RETURNING * INTO v_order;

  -- 5. Insert immutable order line items
  FOR v_item IN SELECT elem FROM jsonb_array_elements(v_priced_items) AS t(elem) LOOP
    INSERT INTO public.order_items AS oi (
      order_id, product_id, product_name, unit_price, quantity, line_total
    )
    VALUES (
      v_order.id,
      (v_item->>'product_id')::uuid,
      v_item->>'product_name',
      (v_item->>'unit_price')::numeric(10,2),
      (v_item->>'quantity')::int,
      (v_item->>'line_total')::numeric(10,2)
    )
    RETURNING to_jsonb(oi) INTO v_item_json;

    v_created_items := v_created_items || jsonb_build_array(v_item_json);
  END LOOP;

  -- 6. Initial status audit entry
  INSERT INTO public.order_status_history (order_id, from_status, to_status, note, changed_by)
  VALUES (v_order.id, NULL, 'Pending', 'Order placed', auth.uid());

  -- 7. Owner notification with a ready-to-send WhatsApp link
  v_whatsapp_number := coalesce(
    nullif(current_setting('app.owner_whatsapp', true), ''),
    '919385701625'
  );
  v_notification_msg := 'New CRAFTBERRY order ' || v_order_code
    || ' | Customer: ' || v_name || ' (' || v_mobile || ')'
    || ' | Products: ' || array_to_string(v_product_names, ', ')
    || ' | Qty: ' || v_total_qty
    || ' | Total: Rs. ' || v_subtotal::text
    || ' | Payment: ' || v_payment_method
    || ' | Address: ' || v_address
    || ' | Owner WhatsApp: https://wa.me/' || v_whatsapp_number
    || '?text=CRAFTBERRY%20Order%20' || replace(v_order_code, ' ', '%20');

  INSERT INTO public.notifications (order_id, channel, recipient, message)
  VALUES (v_order.id, 'WhatsApp Link', v_whatsapp_number, v_notification_msg);

  -- 8. Return the created order (flat columns) plus its items array
  RETURN (row_to_json(v_order)::jsonb || jsonb_build_object('items', v_created_items))::json;
END;
$$;

-- ------------------------------------------------------------------------------
-- RPC: update_order_status (owner only)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_order_status(
  p_order_id uuid,
  p_status text,
  p_note text DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_old_status text;
  v_message text;
  v_clean_note text := nullif(btrim(coalesce(p_note, '')), '');
BEGIN
  IF NOT public.is_owner() THEN
    RAISE EXCEPTION 'Only the store owner can update order status.' USING ERRCODE = '42501';
  END IF;

  IF btrim(coalesce(p_status, '')) NOT IN (
    'Pending', 'Confirmed', 'Processing', 'Ready', 'Shipped', 'Delivered', 'Cancelled'
  ) THEN
    RAISE EXCEPTION 'Invalid order status.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.' USING ERRCODE = 'P0002';
  END IF;

  v_old_status := v_order.order_status;

  UPDATE public.orders
     SET order_status = p_status,
         sheets_sync_status = 'Pending',
         sheets_sync_error = NULL,
         updated_at = now()
   WHERE id = p_order_id
  RETURNING * INTO v_order;

  INSERT INTO public.order_status_history (order_id, from_status, to_status, note, changed_by)
  VALUES (p_order_id, v_old_status, p_status, v_clean_note, auth.uid());

  v_message := 'Hi ' || v_order.customer_name || ', your CRAFTBERRY order '
    || v_order.order_id || ' status is now ' || p_status || '.'
    || CASE WHEN v_clean_note IS NOT NULL THEN ' Note: ' || v_clean_note ELSE '' END
    || ' Chat with us on WhatsApp: https://wa.me/91' || v_order.customer_mobile
    || '?text=Order%20' || replace(v_order.order_id, ' ', '%20')
    || '%20status%20' || replace(p_status, ' ', '%20');

  -- Manual customer WhatsApp message to be sent by the owner
  INSERT INTO public.notifications (order_id, channel, recipient, message)
  VALUES (v_order.id, 'WhatsApp Link', '91' || v_order.customer_mobile, v_message);

  RETURN v_order;
END;
$$;

-- ------------------------------------------------------------------------------
-- RPC: mark_payment_confirmed (owner only; never auto-confirms payments)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.mark_payment_confirmed(p_order_id uuid)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
BEGIN
  IF NOT public.is_owner() THEN
    RAISE EXCEPTION 'Only the store owner can confirm payments.' USING ERRCODE = '42501';
  END IF;

  UPDATE public.orders
     SET payment_status = 'Payment Confirmed',
         sheets_sync_status = 'Pending',
         sheets_sync_error = NULL,
         updated_at = now()
   WHERE id = p_order_id
  RETURNING * INTO v_order;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.' USING ERRCODE = 'P0002';
  END IF;

  RETURN v_order;
END;
$$;

-- Lock down RPC execution privileges
REVOKE ALL ON FUNCTION public.place_order(text, text, text, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_order(text, text, text, text, text, text, jsonb)
  TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.update_order_status(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_order_status(uuid, text, text)
  TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.mark_payment_confirmed(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mark_payment_confirmed(uuid)
  TO authenticated, service_role;

-- ==============================================================================
-- Seed data: 8 categories and 16 handmade products (INR)
-- ON CONFLICT (slug) DO NOTHING keeps this migration idempotent.
-- ==============================================================================
INSERT INTO public.categories (name, slug, description, image_url, display_order) VALUES
  ('Handmade Gifts', 'handmade-gifts', 'Thoughtful handcrafted gift sets made with love for every occasion.', '/art/product-01.svg', 1),
  ('Crochet Crafts', 'crochet-crafts', 'Yarn-and-hook creations from cosy amigurumi to everlasting crochet blooms.', '/art/product-03.svg', 2),
  ('Flower Bouquets', 'flower-bouquets', 'Dried, preserved and paper floral arrangements that never fade.', '/art/product-05.svg', 3),
  ('Resin Art', 'resin-art', 'Glossy hand-poured resin keepsakes with real petals and pigment.', '/art/product-07.svg', 4),
  ('Handmade Jewellery', 'handmade-jewellery', 'Lightweight terracotta, bead and resin pieces for everyday charm.', '/art/product-09.svg', 5),
  ('Home Decorations', 'home-decorations', 'Warm handmade accents to make your space feel like home.', '/art/product-11.svg', 6),
  ('Customized Gifts', 'customized-gifts', 'Personalised keepsakes with names, notes and memories.', '/art/product-13.svg', 7),
  ('Greeting Cards', 'greeting-cards', 'Handmade cards with pressed flowers, embossing and heartfelt notes.', '/art/product-15.svg', 8)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (
  name, slug, short_description, description, price, discount_price,
  category_id, image_url, stock, is_available, is_featured, is_bestseller,
  is_new_arrival, tags
) VALUES
  (
    'Artisan Scented Soy Candle Set', 'artisan-scented-soy-candle-set',
    'Two hand-poured soy candles in lavender and warm vanilla.',
    'Hand-poured in small batches using natural soy wax, cotton wicks and skin-safe fragrance oils. Packed in reusable terracotta-toned tins with a handwritten care card, this set makes a calming gift for housewarmings and festivals.',
    799.00, 649.00,
    (SELECT id FROM public.categories WHERE slug = 'handmade-gifts'),
    '/art/product-01.svg', 18, true, true, true, false,
    ARRAY['gift', 'candle', 'soy-wax', 'aromatherapy']
  ),
  (
    'Cosy Knitted Gift Box', 'cosy-knitted-gift-box',
    'A snug hand-knitted scarf and matching mittens in a keepsake box.',
    'Soft, breathable acrylic-wool blend knitted by hand in a cosy ribbed pattern. The gift box includes a scarf, a pair of mittens, a dried flower sprig and a personal note card.',
    1299.00, NULL,
    (SELECT id FROM public.categories WHERE slug = 'handmade-gifts'),
    '/art/product-02.svg', 9, true, false, false, true,
    ARRAY['gift', 'knitted', 'winter', 'hamper']
  ),
  (
    'Blush Rose Crochet Bouquet', 'blush-rose-crochet-bouquet',
    'Everlasting handmade crochet roses wrapped in kraft paper.',
    'Each blush and ivory rose is crocheted stitch by stitch with soft cotton yarn, paired with sage leaves and finished with a satin ribbon. A forever-fresh alternative to fresh flowers for anniversaries and birthdays.',
    899.00, 749.00,
    (SELECT id FROM public.categories WHERE slug = 'crochet-crafts'),
    '/art/product-03.svg', 14, true, true, true, false,
    ARRAY['crochet', 'bouquet', 'roses', 'handmade']
  ),
  (
    'Lavender Yarn Amigurumi Bear', 'lavender-yarn-amigurumi-bear',
    'An adorable pocket-sized crochet teddy in soft lavender yarn.',
    'Amigurumi crocheted with hypoallergenic cotton yarn and safe embroidered features, filled with soft polyester stuffing. A sweet companion for children and a charming desk keepsake.',
    649.00, NULL,
    (SELECT id FROM public.categories WHERE slug = 'crochet-crafts'),
    '/art/product-04.svg', 12, true, false, false, true,
    ARRAY['crochet', 'amigurumi', 'teddy', 'toy']
  ),
  (
    'Everlasting Dried Flower Bouquet', 'everlasting-dried-flower-bouquet',
    'Sun-dried blooms arranged in a rustic burlap wrap.',
    'A curated mix of dried roses, baby''s breath, bunny tails and eucalyptus, naturally preserved to keep their colour for months. Finished with twine and a small handwritten tag.',
    1099.00, 949.00,
    (SELECT id FROM public.categories WHERE slug = 'flower-bouquets'),
    '/art/product-05.svg', 10, true, true, true, false,
    ARRAY['flowers', 'dried', 'bouquet', 'decor']
  ),
  (
    'Pastel Peony Paper Flower Bouquet', 'pastel-peony-paper-flower-bouquet',
    'Hand-sculpted paper peonies in blush, cream and butter yellow.',
    'Every petal is cut, shaded and shaped by hand from textured cardstock to create lifelike peonies. A zero-maintenance bouquet for weddings, desks and celebration corners.',
    749.00, NULL,
    (SELECT id FROM public.categories WHERE slug = 'flower-bouquets'),
    '/art/product-06.svg', 0, true, false, false, true,
    ARRAY['flowers', 'paper', 'peony', 'bouquet']
  ),
  (
    'Pressed Flower Resin Coasters', 'pressed-flower-resin-coasters',
    'Set of four crystal-clear coasters with real pressed petals.',
    'Real locally pressed flowers suspended in food-safe, heat-resistant epoxy resin with a subtle shimmer. Each coaster is one of a kind, finished with rounded edges and cork backing.',
    599.00, 499.00,
    (SELECT id FROM public.categories WHERE slug = 'resin-art'),
    '/art/product-07.svg', 22, true, true, true, false,
    ARRAY['resin', 'coasters', 'floral', 'table-decor']
  ),
  (
    'Ocean Wave Resin Tray', 'ocean-wave-resin-tray',
    'Hand-poured blue and teal resin catch-all tray with gold flecks.',
    'Layered ocean-inspired pigments swirled by hand and sealed with a glossy topcoat. Perfect for jewellery, keys or vanity essentials; each piece has its own unique wave pattern.',
    949.00, NULL,
    (SELECT id FROM public.categories WHERE slug = 'resin-art'),
    '/art/product-08.svg', 8, true, false, false, true,
    ARRAY['resin', 'tray', 'ocean', 'decor']
  ),
  (
    'Handmade Terracotta Jewellery Set', 'handmade-terracotta-jewellery-set',
    'Painted clay necklace and jhumka earrings with antique accents.',
    'Hand-shaped terracotta jewellery painted in earthy berry and ivory tones, sealed for durability and finished with adjustable cotton cord and brass-toned beads. Lightweight and entirely handmade.',
    799.00, 679.00,
    (SELECT id FROM public.categories WHERE slug = 'handmade-jewellery'),
    '/art/product-09.svg', 16, true, true, true, false,
    ARRAY['jewellery', 'terracotta', 'handmade', 'set']
  ),
  (
    'Beaded Boho Jhumka Earrings', 'beaded-boho-jhumka-earrings',
    'Lightweight bell-shaped earrings with tiny pearl beads.',
    'Hand-assembled boho jhumkas using aged brass-toned caps, glass seed beads and soft pearl drops. Easy on the ears and lively enough for festive evenings.',
    449.00, NULL,
    (SELECT id FROM public.categories WHERE slug = 'handmade-jewellery'),
    '/art/product-10.svg', 20, true, false, false, true,
    ARRAY['jewellery', 'earrings', 'boho', 'jhumka']
  ),
  (
    'Macrame Cotton Wall Hanging', 'macrame-cotton-wall-hanging',
    'Hand-knotted cotton wall decor with natural wooden dowel.',
    'Woven from soft recycled cotton cord using classic knotting techniques, finished with hand-dyed berry and cream tassels and a sanded wooden rod. Includes a loop for instant hanging.',
    1399.00, NULL,
    (SELECT id FROM public.categories WHERE slug = 'home-decorations'),
    '/art/product-11.svg', 6, true, true, false, false,
    ARRAY['macrame', 'wall-decor', 'cotton', 'home']
  ),
  (
    'Hand-Painted Terracotta Diya Set', 'hand-painted-terracotta-diya-set',
    'Set of six hand-painted clay oil lamps for festivals.',
    'Wheel-inspired terracotta diyas hand-painted with floral motifs in festive berry, marigold and leaf-green hues. Each diya is sealed ready for use with cotton wicks included.',
    499.00, 399.00,
    (SELECT id FROM public.categories WHERE slug = 'home-decorations'),
    '/art/product-12.svg', 25, true, false, true, false,
    ARRAY['terracotta', 'diya', 'festive', 'hand-painted']
  ),
  (
    'Personalized Name Resin Keychain', 'personalized-name-resin-keychain',
    'Custom hand-lettered name preserved in a clear resin charm.',
    'Share the name or short word you would like and we will hand-letter it, add a pinch of dried flowers or glitter, and seal it in a durable resin keychain with a stainless steel ring.',
    349.00, NULL,
    (SELECT id FROM public.categories WHERE slug = 'customized-gifts'),
    '/art/product-13.svg', 30, true, false, false, true,
    ARRAY['custom', 'keychain', 'resin', 'personalized']
  ),
  (
    'Handwritten Memory Gift Hamper', 'handwritten-memory-gift-hamper',
    'A personalised keepsake box with letters, treats and dried blooms.',
    'Built around your favourite memories: a hand-lettered note, a mini scrapbook card, artisanal chocolate, a soy wax tealight and a dried flower posy, all nestled in a ribbon-tied kraft box.',
    1499.00, NULL,
    (SELECT id FROM public.categories WHERE slug = 'customized-gifts'),
    '/art/product-14.svg', 5, true, true, false, false,
    ARRAY['custom', 'hamper', 'gift', 'personalized']
  ),
  (
    'Pressed Flower Greeting Card', 'pressed-flower-greeting-card',
    'Blank handmade card adorned with real pressed blossoms.',
    'Cotton rag cardstock paired with a miniature arrangement of real pressed flowers and a matching envelope. Left blank inside so your own words do the rest.',
    299.00, NULL,
    (SELECT id FROM public.categories WHERE slug = 'greeting-cards'),
    '/art/product-15.svg', 40, true, false, true, false,
    ARRAY['card', 'pressed-flower', 'handmade', 'stationery']
  ),
  (
    'Embossed Floral Handmade Card', 'embossed-floral-handmade-card',
    'Debossed botanical motif on textured ivory cardstock.',
    'Hand-embossed floral line art on heavyweight ivory cotton card with a deckled edge, tiny berry ribbon and a kraft envelope. Ideal for thank-you notes and celebrations.',
    349.00, NULL,
    (SELECT id FROM public.categories WHERE slug = 'greeting-cards'),
    '/art/product-16.svg', 24, true, false, false, true,
    ARRAY['card', 'embossed', 'floral', 'stationery']
  )
ON CONFLICT (slug) DO NOTHING;
