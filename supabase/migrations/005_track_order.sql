-- =============================================================================
-- CRAFTBERRY · Secure customer order tracking RPC
-- Run after 001–004. Allows tracking with Order ID + registered mobile number
-- without exposing the orders table to anonymous reads.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.track_order(p_order_id text, p_mobile text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_items json;
  v_mobile text;
BEGIN
  IF p_order_id IS NULL OR length(trim(p_order_id)) < 4 THEN
    RETURN NULL;
  END IF;

  v_mobile := right(regexp_replace(coalesce(p_mobile, ''), '\D', '', 'g'), 10);
  IF v_mobile !~ '^[6-9][0-9]{9}$' THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE upper(order_id) = upper(trim(p_order_id))
    AND right(regexp_replace(customer_mobile, '\D', '', 'g'), 10) = v_mobile
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT coalesce(json_agg(json_build_object(
    'id', oi.id,
    'order_id', oi.order_id,
    'product_id', oi.product_id,
    'product_name', oi.product_name,
    'unit_price', oi.unit_price,
    'quantity', oi.quantity,
    'line_total', oi.line_total
  ) ORDER BY oi.id), '[]'::json)
  INTO v_items
  FROM public.order_items oi
  WHERE oi.order_id = v_order.id;

  RETURN json_build_object(
    'id', v_order.id,
    'order_id', v_order.order_id,
    'customer_name', v_order.customer_name,
    'customer_mobile', v_order.customer_mobile,
    'customer_email', v_order.customer_email,
    'delivery_address', v_order.delivery_address,
    'notes', v_order.notes,
    'subtotal', v_order.subtotal,
    'total_amount', v_order.total_amount,
    'payment_method', v_order.payment_method,
    'payment_status', v_order.payment_status,
    'order_status', v_order.order_status,
    'sheets_sync_status', v_order.sheets_sync_status,
    'ordered_at', v_order.ordered_at,
    'updated_at', v_order.updated_at,
    'items', v_items
  );
END;
$$;

REVOKE ALL ON FUNCTION public.track_order(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_order(text, text) TO anon, authenticated;
