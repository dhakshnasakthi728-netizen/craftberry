import type { OrderStatus } from '../types';

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Ready',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const TRACKING_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Ready',
  'Shipped',
  'Delivered',
];

export const STATUS_MESSAGES: Record<OrderStatus, string> = {
  Pending: 'We have received your order and will confirm it soon. ❤️',
  Confirmed: 'Your handmade order has been confirmed! We are getting started. 🧶',
  Processing: 'Our artisans are lovingly crafting your order right now. ✨',
  Ready: 'Your creation is ready and beautifully packed! 🎁',
  Shipped: 'Your handmade creation is on its way! ❤️',
  Delivered: 'Your order has been delivered. We hope you love it! 💖',
  Cancelled: 'This order has been cancelled. Please contact us for any questions.',
};

export function currentStepIndex(status: OrderStatus): number {
  return TRACKING_STEPS.indexOf(status);
}

export function statusColor(status: OrderStatus): string {
  const map: Record<OrderStatus, string> = {
    Pending: 'bg-peach-100 text-cocoa-700 border-peach-300',
    Confirmed: 'bg-lavender-100 text-lavender-700 border-lavender-200',
    Processing: 'bg-berry-50 text-berry-700 border-berry-200',
    Ready: 'bg-amber-50 text-amber-800 border-amber-200',
    Shipped: 'bg-sky-50 text-sky-800 border-sky-200',
    Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
  };
  return map[status];
}
