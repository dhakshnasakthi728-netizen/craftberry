import { Link } from 'react-router-dom';
import { ArrowRight, PackageSearch } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatDate, formatINR } from '../lib/format';
import { getMyOrders } from '../services/orders';
import { OrderStatusBadge, EmptyState, ErrorState, Loader } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';

export default function OrderHistory() {
  useDocumentTitle('My Orders');
  const { data: orders, loading, error, reload } = useAsync(() => getMyOrders(), []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Your Account</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-cocoa-800">My Orders</h1>
          <p className="mt-2 text-sm text-cocoa-600">Your purchase history, order dates, items, amounts, and live statuses.</p>
        </div>
        <Link to="/shop"><Button variant="outline">Shop More</Button></Link>
      </div>

      {loading && <Loader label="Finding your orders…" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && orders && orders.length === 0 && (
        <EmptyState
          title="No orders yet"
          description="Once you place your first handmade order, it will appear right here."
          icon={<PackageSearch className="h-8 w-8" />}
          action={<Link to="/shop"><Button>Explore Products</Button></Link>}
        />
      )}

      {!loading && !error && orders && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="paper-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-xl font-semibold text-cocoa-800">#{order.order_id}</p>
                  <p className="text-xs text-cocoa-500">Placed on {formatDate(order.ordered_at)} · {order.payment_status}</p>
                </div>
                <OrderStatusBadge status={order.order_status} />
              </div>

              <ul className="mt-4 space-y-1.5 border-t border-cream-200 pt-4 text-sm text-cocoa-700">
                {order.items?.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span>{item.quantity} × {item.product_name}</span>
                    <span className="font-semibold">{formatINR(item.line_total)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 pt-4">
                <p className="text-sm font-bold text-cocoa-800">Total: <span className="text-berry-600">{formatINR(order.total_amount)}</span></p>
                <Link to={`/track?order=${encodeURIComponent(order.order_id)}`}>
                  <Button size="sm" variant="outline" icon={<ArrowRight className="h-3.5 w-3.5" />}>Track This Order</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
