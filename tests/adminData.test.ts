import { describe, expect, it } from 'vitest';
import { computeBestSellers, computeMonthlySummary, computeStats, summarizeCustomers } from '../src/admin/adminData';
import type { Order } from '../src/types';

const base = {
  id: 'uuid-1',
  user_id: null,
  customer_email: null,
  delivery_address: '12 Rose Lane, Bengaluru 560038',
  notes: null,
  subtotal: 500,
  payment_method: 'Cash on Delivery' as const,
  payment_status: 'Unpaid' as const,
  sheets_sync_status: 'Synced' as const,
  sheets_synced_at: null,
  sheets_sync_error: null,
  updated_at: '2026-01-02T00:00:00Z',
};

const orders: Order[] = [
  {
    ...base,
    order_id: 'CB1001',
    customer_name: 'Priya',
    customer_mobile: '9876543210',
    total_amount: 500,
    order_status: 'Delivered',
    ordered_at: '2026-01-02T00:00:00Z',
    items: [{ id: 'i1', order_id: 'uuid-1', product_id: 'p1', product_name: 'Crochet Bouquet', unit_price: 250, quantity: 2, line_total: 500 }],
  },
  {
    ...base,
    id: 'uuid-2',
    order_id: 'CB1002',
    customer_name: 'Priya',
    customer_mobile: '9876543210',
    total_amount: 300,
    order_status: 'Pending',
    ordered_at: new Date().toISOString(),
    items: [{ id: 'i2', order_id: 'uuid-2', product_id: 'p1', product_name: 'Crochet Bouquet', unit_price: 300, quantity: 1, line_total: 300 }],
  },
  {
    ...base,
    id: 'uuid-3',
    order_id: 'CB1003',
    customer_name: 'Ananya',
    customer_mobile: '9123456789',
    total_amount: 999,
    order_status: 'Cancelled',
    ordered_at: '2026-01-05T00:00:00Z',
    items: [{ id: 'i3', order_id: 'uuid-3', product_id: 'p2', product_name: 'Resin Tray', unit_price: 999, quantity: 1, line_total: 999 }],
  },
];

describe('Owner dashboard calculations', () => {
  it('computes counts and excludes cancelled orders from sales', () => {
    const stats = computeStats(orders);
    expect(stats.totalOrders).toBe(3);
    expect(stats.completedOrders).toBe(1);
    expect(stats.pendingOrders).toBe(1);
    expect(stats.cancelledOrders).toBe(1);
    expect(stats.totalSales).toBe(800);
  });

  it('computes best sellers and monthly summary', () => {
    expect(computeBestSellers(orders)).toEqual([{ productName: 'Crochet Bouquet', unitsSold: 3, revenue: 800 }]);
    expect(computeMonthlySummary(orders)).toHaveLength(2);
  });

  it('summarizes customers with previous orders', () => {
    const customers = summarizeCustomers(orders, []);
    expect(customers).toHaveLength(2);
    expect(customers[0].name).toBe('Priya');
    expect(customers[0].orderCount).toBe(2);
    expect(customers[0].totalSpent).toBe(800);
  });
});
