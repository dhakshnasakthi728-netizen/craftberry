import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, LocateFixed, Lock, MessageCircle, ShoppingBag } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { effectivePrice, formatINR } from '../lib/format';
import { validateCheckout } from '../lib/validation';
import { isPreviewMode, supabaseConfig } from '../lib/env';
import { placeOrder } from '../services/orders';
import { ownerOrderWhatsAppLink } from '../services/whatsapp';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Field, Input, Textarea } from '../components/ui/FormFields';
import { EmptyState } from '../components/ui/Feedback';

export default function Checkout() {
  useDocumentTitle('Checkout');
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const { user, profile } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    customer_name: profile?.full_name ?? '',
    customer_mobile: profile?.phone ?? '',
    customer_email: user?.email ?? '',
    delivery_address: '',
    notes: '',
    payment_method: 'Cash on Delivery' as 'Cash on Delivery' | 'Manual Confirmation',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [ownerLink, setOwnerLink] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationNote, setLocationNote] = useState<string | null>(null);

  const useCurrentLocation = async () => {
    setLocationNote(null);
    if (!('geolocation' in navigator)) {
      setLocationNote('Location is not supported by this browser. Please enter your address manually.');
      return;
    }

    setLocating(true);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 300000,
        });
      });

      const { latitude, longitude } = position.coords;
      let addressText = `Latitude: ${latitude.toFixed(5)}, Longitude: ${longitude.toFixed(5)}`;

      try {
        const response = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`,
          { headers: { Accept: 'application/json' } }
        );
        if (response.ok) {
          const data = (await response.json()) as {
            locality?: string;
            city?: string;
            principalSubdivision?: string;
            postcode?: string;
            countryName?: string;
            localityInfo?: { informative?: Array<{ name?: string; order?: number }> };
          };
          const parts = [
            data.locality,
            data.city,
            data.principalSubdivision,
            data.postcode,
            data.countryName,
          ].filter((v, i, arr): v is string => Boolean(v && arr.indexOf(v) === i));
          if (parts.length > 0) addressText = parts.join(', ');
        } else {
          setLocationNote('Coordinates detected, but address lookup was unavailable. Please complete the address manually.');
        }
      } catch {
        setLocationNote('Coordinates detected, but address lookup was unavailable. Please complete the address manually.');
      }

      const hadAddress = form.delivery_address.trim().length > 0;
      if (!hadAddress) {
        setForm((prev) => ({ ...prev, delivery_address: prev.delivery_address.trim() ? prev.delivery_address : addressText }));
        setLocationNote((prev) => prev ?? 'Location detected and address filled. Please review and edit it before placing your order.');
      } else {
        setLocationNote(`Location detected (${latitude.toFixed(4)}, ${longitude.toFixed(4)}). We did not overwrite your existing address.`);
      }
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? (err as GeolocationPositionError).code : 0;
      if (code === 1) setLocationNote('Location permission was denied. Please allow location access or enter your address manually.');
      else if (code === 2) setLocationNote('Your location could not be determined. Please check location services and try again.');
      else if (code === 3) setLocationNote('Location request timed out. Please try again or enter your address manually.');
      else setLocationNote('Could not get your current location. Please enter your address manually.');
    } finally {
      setLocating(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const result = validateCheckout({
      ...form,
      items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
    });
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (!user) {
      navigate('/login', { state: { from: '/checkout' }, replace: true });
      return;
    }
    if (isPreviewMode || !supabaseConfig.isConfigured) {
      setServerError('Ordering requires a connected free Supabase project. Please complete the setup in README.md and add your keys to .env.local.');
      return;
    }
    setSubmitting(true);
    try {
      const order = await placeOrder({
        ...form,
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      });
      const link = ownerOrderWhatsAppLink(order);
      setOwnerLink(link);
      clearCart();
      toast.success(`Order ${order.order_id} placed! 🌸`, 'Your handmade order is now in our dashboard.');
      navigate(`/order-confirmation/${encodeURIComponent(order.order_id)}`, {
        state: { order, ownerWhatsAppLink: link },
      });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0 && !ownerLink) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          title="Nothing to check out yet"
          description="Add a handmade creation to your basket first."
          action={<Link to="/shop"><Button>Browse Creations</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link to="/cart" className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-cocoa-600 hover:text-berry-600">
        <ArrowLeft className="h-4 w-4" /> Back to Cart
      </Link>
      <div className="mb-8 text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Almost Yours</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-cocoa-800">Checkout</h1>
      </div>

      {isPreviewMode && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          Preview Mode: you can review the form, but orders are only created after Supabase is configured. No orders are stored or simulated here.
        </div>
      )}
      {serverError && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">{serverError}</div>
      )}

      <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-5">
        <div className="paper-card space-y-5 p-6 sm:p-8 lg:col-span-3">
          <h2 className="font-display text-2xl font-semibold text-cocoa-800">Delivery Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Customer Name" required error={errors.customer_name}>
              <Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} placeholder="Your full name" error={errors.customer_name} />
            </Field>
            <Field label="Mobile Number" required error={errors.customer_mobile} hint="Used for order tracking and WhatsApp updates">
              <Input type="tel" value={form.customer_mobile} onChange={(e) => setForm({ ...form, customer_mobile: e.target.value })} placeholder="9876543210" error={errors.customer_mobile} />
            </Field>
          </div>
          <Field label="Email" error={errors.customer_email} hint="Optional">
            <Input type="email" value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} placeholder="you@example.com" error={errors.customer_email} />
          </Field>
          <Field label="Complete Delivery Address" required error={errors.delivery_address}>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={useCurrentLocation}
                  loading={locating}
                  icon={<LocateFixed className="h-4 w-4" />}
                >
                  Use My Current Location
                </Button>
                <span className="text-xs text-cocoa-500">Optional. We only access location when you click this button.</span>
              </div>
              {locationNote && <p className="text-xs text-cocoa-600">{locationNote}</p>}
              <Textarea
                value={form.delivery_address}
                onChange={(e) => setForm({ ...form, delivery_address: e.target.value })}
                placeholder="House / flat no., street, landmark, area, city, state and PIN code"
                error={errors.delivery_address}
              />
            </div>
          </Field>
          <Field label="Order Notes" hint="Personalization details (name, initial, colours), optional">
            <Textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Write 'Ananya' on the wall hanging in lavender yarn"
              className="min-h-[80px]"
            />
          </Field>

          <div className="border-t border-cream-300 pt-5">
            <h2 className="font-display text-xl font-semibold text-cocoa-800">Payment Option</h2>
            <p className="mt-1 text-xs text-cocoa-500">No online payment gateway. An order is never marked paid without real confirmation.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {(['Cash on Delivery', 'Manual Confirmation'] as const).map((method) => (
                <label
                  key={method}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${form.payment_method === method ? 'border-berry-300 bg-berry-50' : 'border-cream-300 bg-white/70 hover:border-lavender-200'}`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={method}
                    checked={form.payment_method === method}
                    onChange={() => setForm({ ...form, payment_method: method })}
                    className="mt-1 accent-berry-500"
                  />
                  <span>
                    <span className="block text-sm font-bold text-cocoa-800">{method}</span>
                    <span className="mt-0.5 block text-xs text-cocoa-600">
                      {method === 'Cash on Delivery' ? 'Pay when your handmade parcel arrives.' : 'Owner confirms payment manually via UPI / bank transfer.'}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside className="h-fit">
          <div className="paper-card p-6 sm:p-7">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-berry-500" />
              <h2 className="font-display text-2xl font-semibold text-cocoa-800">Review Order</h2>
            </div>
            <ul className="mt-5 space-y-3 text-sm">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex justify-between gap-3 border-b border-cream-200 pb-3">
                  <span className="text-cocoa-700">{quantity} × {product.name}</span>
                  <span className="shrink-0 font-bold">{formatINR(effectivePrice(product) * quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-bold text-cocoa-800">Order Total</span>
              <span className="font-display text-2xl font-bold text-berry-600">{formatINR(subtotal)}</span>
            </div>
            <p className="mt-2 text-xs text-cocoa-500">Final item prices are verified in the database before the order is saved.</p>
            <Button type="submit" fullWidth size="lg" loading={submitting} icon={<Lock className="h-4 w-4" />} className="mt-6">
              Place Order
            </Button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-cocoa-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Unique Order ID generated instantly
            </p>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-cocoa-500">
              <MessageCircle className="h-3.5 w-3.5 text-emerald-600" /> Owner gets a WhatsApp notification link
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
