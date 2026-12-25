import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle, PackageSearch, Sparkles } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatINR } from '../lib/format';
import { ownerWhatsApp } from '../lib/env';
import { ownerOrderWhatsAppLink } from '../services/whatsapp';
import { Button } from '../components/ui/Button';
import { FlowerDecor } from '../components/craft/Decorations';
import type { Order } from '../types';

export default function OrderConfirmation() {
  const { orderId = '' } = useParams();
  const location = useLocation();
  const state = location.state as { order?: Order; ownerWhatsAppLink?: string } | null;
  const order = state?.order;
  useDocumentTitle(`Order ${orderId}`);

  const whatsappLink = state?.ownerWhatsAppLink ?? (order ? ownerOrderWhatsAppLink(order) : null);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="paper-card relative overflow-hidden p-8 text-center sm:p-12">
        <FlowerDecor size={56} className="absolute right-6 top-6 animate-sway" />
        <FlowerDecor size={42} petal="#DDD0F0" className="absolute bottom-6 left-6 animate-float" />
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-11 w-11" />
        </div>
        <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Thank You For Supporting Handmade</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-cocoa-800 sm:text-4xl">Your order is in our hands! ❤️</h1>
        <p className="mt-3 text-sm text-cocoa-600">
          We have saved your handmade order. The Craftberry studio will review it and update your status as we craft and pack your treasures.
        </p>

        <div className="mx-auto mt-7 max-w-md rounded-3xl border border-berry-200 bg-berry-50 p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-berry-600">Your Unique Order ID</p>
          <p className="mt-1 font-display text-3xl font-bold text-berry-700">{orderId}</p>
          {order && (
            <p className="mt-2 text-sm font-semibold text-cocoa-700">Total: {formatINR(order.total_amount)} · {order.payment_method}</p>
          )}
        </div>

        {order && (
          <div className="mt-6 rounded-2xl bg-cream-100 p-4 text-left text-sm">
            <p className="font-bold text-cocoa-800">Items</p>
            <ul className="mt-2 space-y-1.5">
              {order.items?.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 text-cocoa-600">
                  <span>{item.quantity} × {item.product_name}</span>
                  <span className="font-semibold">{formatINR(item.line_total)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-cream-300 pt-3 text-xs text-cocoa-600">
              Delivery to: {order.delivery_address}
            </p>
          </div>
        )}

        {whatsappLink && (
          <div className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-left">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-emerald-900">
              <MessageCircle className="h-4 w-4" /> Notify the owner on WhatsApp (manual)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-800">
              This opens WhatsApp with a pre-filled order message for +{ownerWhatsApp}. You must press <strong>Send</strong> yourself — nothing is sent automatically.
            </p>
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex">
              <Button variant="whatsapp" icon={<MessageCircle className="h-4 w-4" />}>Open WhatsApp With Order Message</Button>
            </a>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/track"><Button icon={<PackageSearch className="h-4 w-4" />}>Track My Order</Button></Link>
          <Link to="/shop"><Button variant="outline" icon={<Sparkles className="h-4 w-4" />}>Continue Shopping</Button></Link>
        </div>
        <p className="mt-5 text-xs text-cocoa-500">
          Save your Order ID and registered mobile number — you will need both to track your order.
        </p>
      </div>
    </div>
  );
}
