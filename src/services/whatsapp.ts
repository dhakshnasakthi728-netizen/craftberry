import { ownerWhatsApp } from '../lib/env';
import { formatINR } from '../lib/format';
import type { Order, OrderItem, OrderStatus } from '../types';

const STATUS_LINE: Record<OrderStatus, string> = {
  Pending: 'has been received and is awaiting confirmation',
  Confirmed: 'has been confirmed! We are getting started 🧶',
  Processing: 'is being lovingly crafted by our artisans ✨',
  Ready: 'is ready and beautifully packed 🎁',
  Shipped: 'has been shipped! ❤️',
  Delivered: 'has been delivered. We hope you love it! 💖',
  Cancelled: 'has been cancelled. Please reach out if you have any questions.',
};

/** Build the pre-filled message for the business owner when a new order arrives. */
export function buildOwnerOrderMessage(
  order: Pick<Order, 'order_id' | 'customer_name' | 'total_amount'> & { items?: OrderItem[] },
  explicitItems?: Array<{ product_name: string; quantity: number }>
): string {
  const items = order.items ?? explicitItems ?? [];
  const productList = items.map((item) => item.product_name).join(', ') || 'Handmade Craftberry Item';
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0) || 1;

  return [
    'NEW CRAFTBERRY ORDER!',
    '',
    `Order ID: ${order.order_id}`,
    `Customer: ${order.customer_name}`,
    `Product: ${productList}`,
    `Quantity: ${totalQuantity}`,
    `Total: ${formatINR(order.total_amount)}`,
    '',
    'Please check your Craftberry dashboard.',
  ].join('\n');
}

/** Build the pre-filled message for a customer when the owner updates order status. */
export function buildCustomerStatusMessage(
  order: Pick<Order, 'order_id' | 'customer_name' | 'order_status' | 'items'>
): string {
  const productName = order.items?.map((item) => item.product_name).join(', ') || 'handmade creation';
  const statusText = STATUS_LINE[order.order_status] ?? `is now ${order.order_status}`;

  return [
    `Hello ${order.customer_name}!`,
    '',
    `Your Craftberry order #${order.order_id} ${statusText}`,
    `Product: ${productName}`,
    `Updated Status: ${order.order_status.toUpperCase()}`,
    '',
    'Thank you for supporting our handmade business.',
    '',
    'With Love,',
    'Team Craftberry ❤️',
  ].join('\n');
}

/** Normalize phone to digits with country code (defaults to India +91 for 10-digit numbers). */
export function normalizeWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '').replace(/^00/, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

/**
 * Generate a WhatsApp Click-to-Chat URL.
 * IMPORTANT: This only opens WhatsApp with a pre-filled message — the user must press Send.
 */
export function buildWhatsAppLink(phone: string, message: string): string {
  const number = normalizeWhatsAppNumber(phone);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function ownerOrderWhatsAppLink(
  order: Parameters<typeof buildOwnerOrderMessage>[0],
  items?: Array<{ product_name: string; quantity: number }>
): string {
  return buildWhatsAppLink(ownerWhatsApp, buildOwnerOrderMessage(order, items));
}

export function customerStatusWhatsAppLink(
  order: Parameters<typeof buildCustomerStatusMessage>[0] & { customer_mobile: string }
): string {
  return buildWhatsAppLink(order.customer_mobile ?? '', buildCustomerStatusMessage(order));
}
