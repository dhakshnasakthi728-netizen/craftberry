import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  RefreshCw,
  Search,
} from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { AdminHeader } from './AdminHeader';
import { useOwnerData } from './useOwnerData';
import { ORDER_STATUSES } from '../lib/orderStatus';
import { formatDateTime, formatINR } from '../lib/format';
import { errorMessage } from '../services/supabase';
import { markPaymentConfirmed, recordNotification, updateOrderStatus } from '../services/orders';
import { customerStatusWhatsAppLink } from '../services/whatsapp';
import { syncGoogleSheets } from '../services/googleSheets';
import { useToast } from '../context/ToastContext';
import type { Order, OrderStatus } from '../types';
import { Button } from '../components/ui/Button';
import { ErrorState, Loader, OrderStatusBadge, SyncBadge } from '../components/ui/Feedback';
import { Input, Select } from '../components/ui/FormFields';

export default function ManageOrders() {
  const { data, loading, error, reload } = useOwnerData();
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const orders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.orders ?? []).filter((order) => {
      if (statusFilter !== 'All' && order.order_status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.order_id.toLowerCase().includes(q) ||
        order.customer_name.toLowerCase().includes(q) ||
        order.customer_mobile.includes(q) ||
        (order.items ?? []).some((i) => i.product_name.toLowerCase().includes(q))
      );
    });
  }, [data, statusFilter, search]);

  const changeStatus = async (order: Order, status: OrderStatus) => {
    if (status === order.order_status) return;
    setBusyId(order.id);
    try {
      await updateOrderStatus(order.id, status);
      toast.success(`${order.order_id} → ${status}`, 'Supabase updated. Sheets sync runs via webhook or Sync Row.');
      await reload();
      const sync = await syncGoogleSheets({ action: 'upsert', orderId: order.order_id });
      if (sync.ok) toast.info('Google Sheets updated', `Row ${order.order_id} synchronized.`);
      else toast.info('Sheets sync pending', sync.message);
    } catch (err) {
      toast.error('Status update failed', errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const syncRow = async (order: Order) => {
    setBusyId(order.id);
    try {
      const result = await syncGoogleSheets({ action: 'upsert', orderId: order.order_id });
      if (result.ok) toast.success('Row synchronized ✅', result.message);
      else toast.info('Sync not available', result.message);
      await reload();
    } catch (err) {
      toast.error('Sync failed', err instanceof Error ? err.message : 'Could not sync this order.');
    } finally {
      setBusyId(null);
    }
  };

  const confirmPayment = async (order: Order) => {
    setBusyId(order.id);
    try {
      await markPaymentConfirmed(order.id);
      toast.success('Payment marked confirmed', `Order ${order.order_id}`);
      await reload();
    } catch (err) {
      toast.error('Could not update payment', errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const notifyCustomer = async (order: Order) => {
    const link = customerStatusWhatsAppLink(order);
    await recordNotification({
      order_id: order.id,
      channel: 'WhatsApp Link',
      recipient: order.customer_mobile,
      message: `Manual WhatsApp link generated for status ${order.order_status}`,
    }).catch(() => undefined);
    window.open(link, '_blank', 'noopener,noreferrer');
    toast.info('WhatsApp opened with a pre-filled message', 'Press Send manually to notify the customer. Nothing is sent automatically.');
  };

  const syncStatus = data?.orders[0]?.sheets_sync_status ?? 'Not Configured';

  return (
    <AdminLayout syncStatus={syncStatus}>
      <AdminHeader
        eyebrow="Step-by-Step Order Handling"
        title="Manage Orders"
        subtitle="Change a status with one tap, confirm real payments, sync Sheets, and open a ready-to-send WhatsApp message."
        action={<Button variant="outline" onClick={reload} icon={<RefreshCw className="h-4 w-4" />}>Refresh</Button>}
      />

      <div className="paper-card mb-6 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Order ID, name, mobile or product" className="pl-11" />
          </div>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
            <option value="All">All Statuses</option>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
      </div>

      {loading && <Loader label="Loading orders…" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && orders.length === 0 && (
        <div className="paper-card py-14 text-center text-sm text-cocoa-600">
          No orders match this filter yet. 🌸
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-5">
          {orders.map((order) => {
            const totalQty = (order.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
            const busy = busyId === order.id;
            return (
              <article key={order.id} className="paper-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-2xl font-semibold text-cocoa-800">#{order.order_id}</h2>
                      <OrderStatusBadge status={order.order_status} />
                      <SyncBadge status={order.sheets_sync_status} />
                    </div>
                    <p className="mt-1 text-xs text-cocoa-500">Ordered {formatDateTime(order.ordered_at)} · Last updated {formatDateTime(order.updated_at)}</p>
                  </div>
                  <p className="font-display text-2xl font-bold text-berry-600">{formatINR(order.total_amount)}</p>
                </div>

                <div className="mt-4 grid gap-4 rounded-2xl bg-white/80 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-cocoa-400">Customer</p>
                    <p className="mt-1 font-bold text-cocoa-800">{order.customer_name}</p>
                    <p className="text-cocoa-600">{order.customer_mobile}</p>
                    {order.customer_email && <p className="text-xs text-cocoa-500">{order.customer_email}</p>}
                  </div>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-cocoa-400">Products &amp; Quantity</p>
                    <ul className="mt-1 space-y-1 text-cocoa-700">
                      {order.items?.map((item) => (
                        <li key={item.id}>{item.quantity} × {item.product_name} <span className="text-cocoa-400">({formatINR(item.line_total)})</span></li>
                      ))}
                    </ul>
                    <p className="mt-1 text-xs font-bold text-berry-600">Total quantity: {totalQty}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-cocoa-400">Delivery Address</p>
                    <p className="mt-1 inline-flex items-start gap-1.5 text-cocoa-700"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-berry-400" /> {order.delivery_address}</p>
                    {order.notes && <p className="mt-2 rounded-xl bg-cream-100 p-2 text-xs text-cocoa-600"><strong>Notes:</strong> {order.notes}</p>}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold text-cocoa-600">Payment Status:</span>
                  <span className="pill border border-cream-300 bg-cream-100 text-cocoa-700">{order.payment_status}</span>
                  <span className="text-cocoa-500">Method: {order.payment_method}</span>
                  {order.payment_status !== 'Payment Confirmed' && (
                    <Button size="sm" variant="secondary" disabled={busy} onClick={() => confirmPayment(order)} icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                      Mark Payment Confirmed
                    </Button>
                  )}
                </div>

                <div className="mt-5 border-t border-cream-200 pt-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-cocoa-400">Change Order Status</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {ORDER_STATUSES.map((status) => (
                      <button
                        key={status}
                        disabled={busy || status === order.order_status}
                        onClick={() => changeStatus(order, status)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                          status === order.order_status
                            ? 'border-berry-500 bg-berry-500 text-white'
                            : 'border-cream-300 bg-white text-cocoa-700 hover:border-berry-300 hover:bg-berry-50 hover:text-berry-600 disabled:opacity-50'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <Select
                      value={order.order_status}
                      disabled={busy}
                      onChange={(e) => changeStatus(order, e.target.value as OrderStatus)}
                      className="w-48"
                      aria-label={`Status dropdown for ${order.order_id}`}
                    >
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </Select>
                    <Button
                      size="sm"
                      variant="whatsapp"
                      disabled={busy}
                      onClick={() => notifyCustomer(order)}
                      icon={<MessageCircle className="h-4 w-4" />}
                    >
                      Notify Customer on WhatsApp
                    </Button>
                    <Button size="sm" variant="outline" disabled={busy} loading={busy} onClick={() => syncRow(order)} icon={<RefreshCw className="h-3.5 w-3.5" />}>
                      Sync Row to Sheets
                    </Button>
                  </div>
                  <p className="mt-2 text-[11px] text-cocoa-500">
                    WhatsApp opens with a pre-filled message for the customer — you must press <strong>Send</strong> manually. Nothing is auto-sent.
                  </p>
                  {order.sheets_sync_error && (
                    <p className="mt-2 rounded-xl bg-rose-50 p-2 text-xs text-rose-700">Last Sheets sync error: {order.sheets_sync_error}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}
