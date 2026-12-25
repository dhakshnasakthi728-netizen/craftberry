import { BarChart3, Download, IndianRupee, ShoppingBag, TrendingUp } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { AdminHeader } from './AdminHeader';
import { useOwnerData } from './useOwnerData';
import { computeBestSellers, computeMonthlySummary, computeStats } from './adminData';
import { formatINR } from '../lib/format';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { ErrorState, Loader } from '../components/ui/Feedback';

export default function Reports() {
  const { data, loading, error, reload } = useOwnerData();
  const toast = useToast();

  const orders = data?.orders ?? [];
  const stats = computeStats(orders);
  const bestSellers = computeBestSellers(orders);
  const monthly = computeMonthlySummary(orders);
  const maxSales = Math.max(1, ...monthly.map((m) => m.sales));
  const maxUnits = Math.max(1, ...bestSellers.map((b) => b.unitsSold));

  const exportCsv = () => {
    const header = ['Order ID', 'Customer Name', 'Mobile Number', 'Email', 'Product Name', 'Quantity', 'Amount', 'Delivery Address', 'Payment Status', 'Order Status', 'Order Date', 'Last Updated'];
    const rows = orders.map((o) => [
      o.order_id,
      o.customer_name,
      o.customer_mobile,
      o.customer_email ?? '',
      (o.items ?? []).map((i) => i.product_name).join(', '),
      (o.items ?? []).reduce((s, i) => s + i.quantity, 0),
      o.total_amount,
      o.delivery_address,
      o.payment_status,
      o.order_status,
      o.ordered_at,
      o.updated_at,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CRAFTBERRY-ORDERS.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported', 'CRAFTBERRY-ORDERS.csv downloaded.');
  };

  return (
    <AdminLayout>
      <AdminHeader
        eyebrow="Numbers Behind The Craft"
        title="Reports"
        subtitle="Orders, sales, best-selling creations and a monthly summary — straight from Supabase."
        action={<Button variant="outline" onClick={exportCsv} icon={<Download className="h-4 w-4" />}>Export Orders CSV</Button>}
      />

      {loading && <Loader label="Preparing your reports…" />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="paper-card p-5">
              <ShoppingBag className="h-6 w-6 text-berry-500" />
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-cocoa-500">Total Orders</p>
              <p className="font-display text-3xl font-bold text-cocoa-800">{stats.totalOrders}</p>
              <p className="mt-1 text-xs text-cocoa-500">{stats.cancelledOrders} cancelled</p>
            </div>
            <div className="paper-card p-5">
              <IndianRupee className="h-6 w-6 text-lavender-700" />
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-cocoa-500">Total Sales</p>
              <p className="font-display text-3xl font-bold text-berry-600">{formatINR(stats.totalSales)}</p>
              <p className="mt-1 text-xs text-cocoa-500">Excludes cancelled orders</p>
            </div>
            <div className="paper-card p-5">
              <TrendingUp className="h-6 w-6 text-peach-500" />
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-cocoa-500">Delivered Orders</p>
              <p className="font-display text-3xl font-bold text-emerald-700">{stats.completedOrders}</p>
              <p className="mt-1 text-xs text-cocoa-500">Happily received</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="paper-card p-5 sm:p-7">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-lavender-700" />
                <h2 className="font-display text-2xl font-semibold text-cocoa-800">Best-Selling Products</h2>
              </div>
              {bestSellers.length === 0 ? (
                <p className="py-8 text-center text-sm text-cocoa-500">Sales data will appear after orders are placed.</p>
              ) : (
                <div className="mt-5 space-y-4">
                  {bestSellers.map((item, idx) => (
                    <div key={item.productName}>
                      <div className="flex justify-between gap-2 text-xs font-bold text-cocoa-700">
                        <span>{idx + 1}. {item.productName}</span>
                        <span>{item.unitsSold} sold · {formatINR(item.revenue)}</span>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-cream-200">
                        <div className="h-full rounded-full bg-berry-300" style={{ width: `${(item.unitsSold / maxUnits) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="paper-card p-5 sm:p-7">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-berry-500" />
                <h2 className="font-display text-2xl font-semibold text-cocoa-800">Monthly Order Summary</h2>
              </div>
              {monthly.length === 0 ? (
                <p className="py-8 text-center text-sm text-cocoa-500">Monthly data will appear after orders are placed.</p>
              ) : (
                <div className="mt-5 space-y-4">
                  {monthly.map((m) => (
                    <div key={m.label}>
                      <div className="flex justify-between gap-2 text-xs font-bold text-cocoa-700">
                        <span>{m.label}</span>
                        <span>{m.orders} orders · {formatINR(m.sales)}</span>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-cream-200">
                        <div className="h-full rounded-full bg-lavender-300" style={{ width: `${(m.sales / maxSales) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
