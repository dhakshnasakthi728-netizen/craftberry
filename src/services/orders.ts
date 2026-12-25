import type {
  NotificationRecord,
  Order,
  OrderInput,
  OrderItem,
  OrderStatus,
  OrderStatusHistory,
} from '../types';
import { normalizePhone } from '../lib/format';
import { errorMessage, requireSupabase } from './supabase';

function normalizeOrder(raw: Record<string, unknown>): Order {
  return {
    id: String(raw.id ?? ''),
    order_id: String(raw.order_id ?? ''),
    user_id: (raw.user_id as string | null) ?? null,
    customer_name: String(raw.customer_name ?? ''),
    customer_mobile: String(raw.customer_mobile ?? ''),
    customer_email: (raw.customer_email as string | null) ?? null,
    delivery_address: String(raw.delivery_address ?? ''),
    notes: (raw.notes as string | null) ?? null,
    subtotal: Number(raw.subtotal ?? 0),
    total_amount: Number(raw.total_amount ?? 0),
    payment_method: (raw.payment_method as Order['payment_method']) ?? 'Cash on Delivery',
    payment_status: (raw.payment_status as Order['payment_status']) ?? 'Unpaid',
    order_status: (raw.order_status as OrderStatus) ?? 'Pending',
    sheets_sync_status: (raw.sheets_sync_status as Order['sheets_sync_status']) ?? 'Pending',
    sheets_synced_at: (raw.sheets_synced_at as string | null) ?? null,
    sheets_sync_error: (raw.sheets_sync_error as string | null) ?? null,
    ordered_at: String(raw.ordered_at ?? ''),
    updated_at: String(raw.updated_at ?? ''),
    items: Array.isArray(raw.items)
      ? (raw.items as OrderItem[]).map((item) => ({
          ...item,
          unit_price: Number(item.unit_price),
          line_total: Number(item.line_total),
          quantity: Number(item.quantity),
        }))
      : undefined,
  };
}

/** Places an order through the database RPC so prices and totals are validated server-side. */
export async function placeOrder(input: OrderInput): Promise<Order> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('place_order', {
    p_customer_name: input.customer_name.trim(),
    p_customer_mobile: normalizePhone(input.customer_mobile),
    p_customer_email: input.customer_email?.trim() || null,
    p_delivery_address: input.delivery_address.trim(),
    p_notes: input.notes?.trim() || null,
    p_payment_method: input.payment_method,
    p_items: input.items.map((item) => ({ product_id: item.product_id, quantity: item.quantity })),
  });
  if (error) throw new Error(errorMessage(error));
  if (!data) throw new Error('The order could not be created. Please try again.');

  // RPC returns order json with embedded items in most setups; if only order_id is returned, fetch it.
  const raw = data as Record<string, unknown>;
  if (raw.items && raw.order_id) return normalizeOrder(raw);

  const { data: order, error: fetchError } = await client
    .from('orders')
    .select('*, order_items(*)')
    .eq('order_id', String(raw.order_id))
    .single();
  if (fetchError) throw new Error(errorMessage(fetchError));
  return normalizeOrder({ ...(order as Record<string, unknown>), items: (order as unknown as { order_items: OrderItem[] }).order_items });
}

/** Verifies Order ID + registered mobile via a SECURITY DEFINER RPC; returns null on mismatch. */
export async function trackOrder(orderId: string, mobile: string): Promise<Order | null> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('track_order', {
    p_order_id: orderId.trim(),
    p_mobile: normalizePhone(mobile),
  });
  if (error) throw new Error(errorMessage(error));
  return data ? normalizeOrder(data as Record<string, unknown>) : null;
}

export async function getMyOrders(): Promise<Order[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('orders')
    .select('*, order_items(*)')
    .order('ordered_at', { ascending: false });
  if (error) throw new Error(errorMessage(error));
  return (data ?? []).map((row) => {
    const r = row as Record<string, unknown>;
    return normalizeOrder({ ...r, items: r.order_items });
  });
}

export async function getAllOrders(): Promise<Order[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('orders')
    .select('*, order_items(*)')
    .order('ordered_at', { ascending: false });
  if (error) throw new Error(errorMessage(error));
  return (data ?? []).map((row) => {
    const r = row as Record<string, unknown>;
    return normalizeOrder({ ...r, items: r.order_items });
  });
}

export async function getOrderById(id: string): Promise<Order | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(errorMessage(error));
  if (!data) return null;
  const r = data as Record<string, unknown>;
  return normalizeOrder({ ...r, items: r.order_items });
}

export async function updateOrderStatus(
  orderUuid: string,
  status: OrderStatus,
  note?: string
): Promise<Order> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('update_order_status', {
    p_order_id: orderUuid,
    p_status: status,
    p_note: note ?? null,
  });
  if (error) throw new Error(errorMessage(error));
  return normalizeOrder(data as Record<string, unknown>);
}

export async function markPaymentConfirmed(orderUuid: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('mark_payment_confirmed', { p_order_id: orderUuid });
  if (error) throw new Error(errorMessage(error));
}

export async function getOrderHistory(orderUuid: string): Promise<OrderStatusHistory[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('order_status_history')
    .select('*')
    .eq('order_id', orderUuid)
    .order('created_at', { ascending: true });
  if (error) throw new Error(errorMessage(error));
  return (data ?? []) as OrderStatusHistory[];
}

export async function getNotifications(orderId?: string): Promise<NotificationRecord[]> {
  const client = requireSupabase();
  let query = client.from('notifications').select('*').order('created_at', { ascending: false }).limit(100);
  if (orderId) query = query.eq('order_id', orderId);
  const { data, error } = await query;
  if (error) throw new Error(errorMessage(error));
  return (data ?? []) as NotificationRecord[];
}

export async function recordNotification(input: {
  order_id?: string | null;
  channel: NotificationRecord['channel'];
  recipient?: string | null;
  message: string;
}): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('notifications').insert(input);
  if (error) {
    // Non-critical: notification logging must not block order workflows.
    console.warn('Notification log was not saved:', error.message);
  }
}
