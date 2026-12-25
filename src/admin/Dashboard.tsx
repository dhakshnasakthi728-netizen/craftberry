import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  Package,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { AdminHeader } from './AdminHeader';
import { useOwnerData } from './useOwnerData';
import { computeStats } from './adminData';
import { formatDateTime, formatINR } from '../lib/format';
import { Button } from '../components/ui/Button';
import { ErrorState, Loader, OrderStatusBadge, SyncBadge } from '../components/ui/Feedback';

export default function Dashboard() {
  const { data, loading, error, reload } = useOwnerData();

  const orders = data?.orders ?? [];
  const stats = computeStats(orders);
  const syncStatus = orders[0]?.sheets_sync_status ?? 'Not Configured';

  const cards = [
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, tone: 'bg-berry-50 text-berry-500' },
    { label: 'New Orders (24h)', value: stats.newOrders, icon: Clock, tone: 'bg-peach-100 text-peach-500' },
    { label: 'Pending', value: stats.pendingOrders, icon: ClipboardList, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Processing / Ready / Shipped', value: stats.processingOrders, icon: Package, tone: 'bg-lavender-100 text-lavender-700' },
    { label: 'Completed (Delivered)', value: stats.completedOrders, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Sales (excl. cancelled)', value: formatINR(stats.totalSales), icon: IndianRupee, tone: 'bg-berry-100 text-berry-600' },
  ];

  return (
    <AdminLayout syncStatus={syncStatus}>
      <AdminHeader
        eyebrow="Business At A Glance"
        title="Owner Dashboard"
        subtitle="A simple overview of your Craftberry shop — orders, sales and spreadsheet sync."
        action={<Button variant="outline" onClick={reload} icon={<RefreshCw className="h-4 w-4" />}>Refresh</Button>}
      />

      {loading && <Loader label="Loading your shop overview…" />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && data && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map(({ label, value, icon: Icon, tone }) => (
              <div key={label} className="paper-card flex items-center gap-4 p-5">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-6 w-6" /></div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-cocoa-500">{label}</p>
                  <p className="mt-0.5 font-display text-2xl font-bold text-cocoa-800">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="paper-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm font-bold text-cocoa-800">Google Sheets Sync · CRAFTBERRY ORDERS</p>
              <p className="mt-1 text-xs text-cocoa-600">
                Supabase stays the primary database. Sheet sync happens through the backend only; a Sheets failure never invalidates an order.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <SyncBadge status={syncStatus} />
              <Link to="/owner/orders"><Button size="sm" variant="secondary" icon={<ArrowRight className="h-3.5 w-3.5" />}>Manage Orders</Button></Link>
            </div>
          </div>

          <div className="paper-card p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-cocoa-800">Recent Orders</h2>
              <Link to="/owner/orders" className="text-sm font-bold text-berry-600 hover:underline">View all →</Link>
            </div>
            {orders.length === 0 ? (
              <p className="py-8 text-center text-sm text-cocoa-500">No orders have been placed yet. Share your shop and check back soon! 🌸</p>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 8).map((order) => (
                  <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-white/80 p-4">
                    <div>
                      <p className="font-bold text-cocoa-800">#{order.order_id} · {order.customer_name}</p>
                      <p className="text-xs text-cocoa-500">{formatDateTime(order.ordered_at)} · {order.customer_mobile}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-bold text-berry-600">{formatINR(order.total_amount)}</span>
                      <OrderStatusBadge status={order.order_status} />
                      <SyncBadge status={order.sheets_sync_status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Link to="/owner/products" className="paper-card p-5 transition hover:-translate-y-0.5 hover:shadow-card">
              <Package className="h-6 w-6 text-berry-500" />
              <p className="mt-3 font-display text-lg font-semibold text-cocoa-800">Manage Products</p>
              <p className="mt-1 text-xs text-cocoa-600">{data.products.length} creations · add, edit, prices, stock &amp; photos</p>
            </Link>
            <Link to="/owner/customers" className="paper-card p-5 transition hover:-translate-y-0.5 hover:shadow-card">
              <ClipboardList className="h-6 w-6 text-lavender-700" />
              <p className="mt-3 font-display text-lg font-semibold text-cocoa-800">Customers</p>
              <p className="mt-1 text-xs text-cocoa-600">{data.profiles.length} registered accounts · view previous orders</p>
            </Link>
            <Link to="/owner/reports" className="paper-card p-5 transition hover:-translate-y-0.5 hover:shadow-card">
              <IndianRupee className="h-6 w-6 text-peach-500" />
              <p className="mt-3 font-display text-lg font-semibold text-cocoa-800">Reports</p>
              <p className="mt-1 text-xs text-cocoa-600">Best sellers and monthly order summary</p>
            </Link>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
