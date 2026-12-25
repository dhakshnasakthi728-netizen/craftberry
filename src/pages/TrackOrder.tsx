import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Circle, MapPin, Package, Search, Truck } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { currentStepIndex, STATUS_MESSAGES, TRACKING_STEPS } from '../lib/orderStatus';
import { formatDate, formatDateTime, formatINR } from '../lib/format';
import { isValidIndianMobile } from '../lib/format';
import { isPreviewMode } from '../lib/env';
import { trackOrder } from '../services/orders';
import { errorMessage } from '../services/supabase';
import type { Order } from '../types';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/FormFields';
import { OrderStatusBadge } from '../components/ui/Feedback';
import { FlowerDecor } from '../components/craft/Decorations';

export default function TrackOrder() {
  useDocumentTitle('Track My Order');
  const [params] = useSearchParams();
  const [orderId, setOrderId] = useState(params.get('order') ?? '');
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setSearched(true);
    if (!orderId.trim()) {
      setError('Please enter your Order ID (for example CB1001).');
      return;
    }
    if (!isValidIndianMobile(mobile)) {
      setError('Please enter the registered 10-digit Indian mobile number.');
      return;
    }
    if (isPreviewMode) {
      setError('Order tracking requires Supabase to be configured. No sample or fake tracking data is displayed.');
      return;
    }
    setLoading(true);
    try {
      const found = await trackOrder(orderId, mobile);
      setOrder(found);
      if (!found) setError('No order matched that Order ID and mobile number. Please check both and try again.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const stepIndex = order ? currentStepIndex(order.order_status) : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="Follow Your Handmade Parcel"
        title="Track My Order"
        subtitle="Enter your unique Order ID and the registered mobile number to see your real order status."
      />

      <div className="paper-card p-6 sm:p-9">
        <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2 sm:items-end">
          <Field label="Order ID" required error={error && !orderId.trim() ? error : undefined}>
            <Input value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="CB1001" />
          </Field>
          <Field label="Registered Mobile Number" required error={error && !isValidIndianMobile(mobile) ? error : undefined}>
            <Input type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="9876543210" />
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" loading={loading} icon={<Search className="h-4 w-4" />}>Track Order</Button>
          </div>
        </form>

        {error && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">{error}</div>
        )}

        {searched && !loading && order && (
          <div className="mt-8 border-t border-cream-300 pt-8 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FlowerDecor size={30} />
                <h2 className="font-display text-2xl font-semibold text-cocoa-800">CRAFTBERRY ORDER #{order.order_id}</h2>
              </div>
              <OrderStatusBadge status={order.order_status} />
            </div>

            {order.order_status === 'Cancelled' ? (
              <div className="mt-6 rounded-2xl bg-rose-50 p-5 text-sm text-rose-800">
                This order was cancelled. {STATUS_MESSAGES.Cancelled}
              </div>
            ) : (
              <div className="mt-7">
                <ol className="relative flex flex-col gap-5 sm:flex-row sm:justify-between">
                  <div className="absolute left-4 right-4 top-4 hidden h-0.5 bg-cream-300 sm:block" aria-hidden="true" />
                  {TRACKING_STEPS.map((step, index) => {
                    const done = stepIndex >= index;
                    const active = stepIndex === index;
                    return (
                      <li key={step} className="relative flex items-center gap-3 sm:flex-1 sm:flex-col sm:text-center">
                        <span
                          className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 font-bold transition ${
                            done ? 'border-berry-500 bg-berry-500 text-white' : 'border-cream-300 bg-cream-50 text-cocoa-400'
                          } ${active ? 'ring-4 ring-berry-100' : ''}`}
                        >
                          {done ? <Check className="h-5 w-5" /> : <Circle className="h-3 w-3" />}
                        </span>
                        <span className={`text-xs font-bold sm:mt-2 ${done ? 'text-cocoa-800' : 'text-cocoa-400'}`}>{step}</span>
                      </li>
                    );
                  })}
                </ol>
                <div className="mt-7 rounded-2xl bg-berry-50 p-5 text-center">
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-berry-600">Current Status: {order.order_status.toUpperCase()}</p>
                  <p className="mt-1.5 text-sm font-semibold text-cocoa-800">{STATUS_MESSAGES[order.order_status]}</p>
                </div>
              </div>
            )}

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-cream-300 bg-white/80 p-5">
                <h3 className="inline-flex items-center gap-2 font-display text-lg font-semibold text-cocoa-800"><Package className="h-4 w-4 text-berry-500" /> Product Details</h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {order.items?.map((item) => (
                    <li key={item.id} className="flex justify-between gap-3 text-cocoa-700">
                      <span>{item.quantity} × {item.product_name}</span>
                      <span className="font-bold">{formatINR(item.line_total)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex justify-between border-t border-cream-200 pt-3 text-sm font-bold text-cocoa-800">
                  <span>Total Amount</span><span className="text-berry-600">{formatINR(order.total_amount)}</span>
                </div>
                <p className="mt-1 text-xs text-cocoa-500">Payment: {order.payment_status} · {order.payment_method}</p>
              </div>

              <div className="rounded-2xl border border-cream-300 bg-white/80 p-5 text-sm">
                <h3 className="inline-flex items-center gap-2 font-display text-lg font-semibold text-cocoa-800"><MapPin className="h-4 w-4 text-berry-500" /> Order Information</h3>
                <dl className="mt-3 space-y-2 text-cocoa-600">
                  <div className="flex justify-between gap-4"><dt>Order Date</dt><dd className="font-semibold text-cocoa-800">{formatDate(order.ordered_at)}</dd></div>
                  <div className="flex justify-between gap-4"><dt>Last Updated</dt><dd className="font-semibold text-cocoa-800">{formatDateTime(order.updated_at)}</dd></div>
                  <div className="flex justify-between gap-4"><dt>Customer</dt><dd className="font-semibold text-cocoa-800">{order.customer_name}</dd></div>
                </dl>
                <p className="mt-3 border-t border-cream-200 pt-3 text-xs text-cocoa-600">
                  <span className="font-bold text-cocoa-700">Delivery Address:</span> {order.delivery_address}
                </p>
              </div>
            </div>

            <p className="mt-5 inline-flex items-center gap-1.5 text-xs text-cocoa-500">
              <Truck className="h-3.5 w-3.5" /> Only real database information is shown here — no invented tracking numbers or delivery estimates.
            </p>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-cocoa-600">
        Have a question? <Link to="/contact" className="font-bold text-berry-600 hover:underline">Contact the studio</Link>
      </p>
    </div>
  );
}
