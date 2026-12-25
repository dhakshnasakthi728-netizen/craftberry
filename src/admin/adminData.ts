import type { Order, Product, Profile } from '../types';

export interface DashboardStats {
  totalOrders: number;
  newOrders: number;
  pendingOrders: number;
  processingOrders: number;
  completedOrders: number;
  totalSales: number;
  cancelledOrders: number;
}

export function computeStats(orders: Order[]): DashboardStats {
  const active = orders.filter((o) => o.order_status !== 'Cancelled');
  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
  return {
    totalOrders: orders.length,
    newOrders: orders.filter((o) => new Date(o.ordered_at).getTime() >= oneDayAgo).length,
    pendingOrders: orders.filter((o) => o.order_status === 'Pending').length,
    processingOrders: orders.filter((o) => o.order_status === 'Processing' || o.order_status === 'Ready' || o.order_status === 'Shipped').length,
    completedOrders: orders.filter((o) => o.order_status === 'Delivered').length,
    totalSales: active.reduce((sum, o) => sum + o.total_amount, 0),
    cancelledOrders: orders.filter((o) => o.order_status === 'Cancelled').length,
  };
}

export interface CustomerSummary {
  key: string;
  name: string;
  mobile: string;
  email: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: string;
  profile?: Profile | null;
}

export function summarizeCustomers(orders: Order[], profiles: Profile[]): CustomerSummary[] {
  const map = new Map<string, CustomerSummary>();
  for (const order of orders) {
    const key = order.user_id || order.customer_mobile.replace(/[^\d]/g, '').slice(-10);
    const existing = map.get(key) ?? {
      key,
      name: order.customer_name,
      mobile: order.customer_mobile,
      email: order.customer_email ?? '',
      orderCount: 0,
      totalSpent: 0,
      lastOrderDate: order.ordered_at,
      profile: profiles.find((p) => p.id === order.user_id) ?? null,
    };
    existing.orderCount += 1;
    if (order.order_status !== 'Cancelled') existing.totalSpent += order.total_amount;
    if (order.ordered_at > existing.lastOrderDate) {
      existing.lastOrderDate = order.ordered_at;
      existing.name = order.customer_name;
      existing.email = order.customer_email ?? existing.email;
    }
    map.set(key, existing);
  }
  return [...map.values()].sort((a, b) => b.orderCount - a.orderCount || b.totalSpent - a.totalSpent);
}

export interface BestSeller {
  productName: string;
  unitsSold: number;
  revenue: number;
}

export function computeBestSellers(orders: Order[]): BestSeller[] {
  const map = new Map<string, BestSeller>();
  for (const order of orders) {
    if (order.order_status === 'Cancelled') continue;
    for (const item of order.items ?? []) {
      const entry = map.get(item.product_name) ?? { productName: item.product_name, unitsSold: 0, revenue: 0 };
      entry.unitsSold += item.quantity;
      entry.revenue += item.line_total;
      map.set(item.product_name, entry);
    }
  }
  return [...map.values()].sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 10);
}

export interface MonthlySummary {
  label: string;
  orders: number;
  sales: number;
}

export function computeMonthlySummary(orders: Order[]): MonthlySummary[] {
  const map = new Map<string, MonthlySummary>();
  for (const order of orders) {
    if (order.order_status === 'Cancelled') continue;
    const date = new Date(order.ordered_at);
    if (Number.isNaN(date.getTime())) continue;
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const label = date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    const entry = map.get(key) ?? { label, orders: 0, sales: 0 };
    entry.orders += 1;
    entry.sales += order.total_amount;
    map.set(key, entry);
  }
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([, value]) => value);
}

export function productStockSummary(products: Product[]) {
  return {
    total: products.length,
    available: products.filter((p) => p.is_available && p.stock > 0).length,
    lowStock: products.filter((p) => p.is_available && p.stock > 0 && p.stock <= 5).length,
    outOfStock: products.filter((p) => !p.is_available || p.stock < 1).length,
  };
}
