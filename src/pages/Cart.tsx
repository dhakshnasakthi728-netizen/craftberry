import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { effectivePrice, formatINR } from '../lib/format';
import { useCart } from '../context/CartContext';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { ProductImage } from '../components/craft/ProductImage';
import { FlowerDecor } from '../components/craft/Decorations';

export default function Cart() {
  useDocumentTitle('Shopping Cart');
  const { items, subtotal, setQuantity, removeItem, itemCount } = useCart();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Your Little Basket</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-cocoa-800">Shopping Cart</h1>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Your basket is waiting for something lovely 🧺"
          description="Explore our handmade bouquets, crochet friends, resin keepsakes and personalized gifts."
          icon={<ShoppingBag className="h-8 w-8" />}
          action={<Link to="/shop"><Button icon={<ArrowRight className="h-4 w-4" />}>Start Shopping</Button></Link>}
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map(({ product, quantity }) => {
              const unit = effectivePrice(product);
              return (
                <div key={product.id} className="paper-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                  <Link to={`/product/${product.slug}`} className="shrink-0">
                    <ProductImage src={product.image_url} alt={product.name} className="h-28 w-full rounded-2xl sm:h-24 sm:w-24" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link to={`/product/${product.slug}`} className="font-display text-lg font-semibold text-cocoa-800 hover:text-berry-600">
                      {product.name}
                    </Link>
                    {product.category && <p className="text-xs text-lavender-700">{product.category.name}</p>}
                    <p className="mt-1 text-sm font-bold text-berry-600">{formatINR(unit)}</p>
                    {product.stock < quantity && (
                      <p className="mt-1 text-xs font-bold text-amber-700">Only {product.stock} available — quantity adjusted at checkout.</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <p className="font-display text-lg font-bold text-cocoa-800">{formatINR(unit * quantity)}</p>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center rounded-full border border-cream-300 bg-white">
                        <button onClick={() => setQuantity(product.id, quantity - 1)} aria-label="Decrease quantity" className="rounded-l-full p-2 hover:bg-cream-100">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                        <button
                          onClick={() => setQuantity(product.id, quantity + 1)}
                          disabled={quantity >= product.stock}
                          aria-label="Increase quantity"
                          className="rounded-r-full p-2 hover:bg-cream-100 disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button onClick={() => removeItem(product.id)} aria-label={`Remove ${product.name}`} className="rounded-full p-2 text-cocoa-400 hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-bold text-berry-600 hover:underline">
              ← Continue shopping
            </Link>
          </div>

          <aside className="h-fit">
            <div className="paper-card p-6 sm:p-7">
              <div className="flex items-center gap-2">
                <FlowerDecor size={28} />
                <h2 className="font-display text-2xl font-semibold text-cocoa-800">Order Summary</h2>
              </div>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-cocoa-600">Items ({itemCount})</dt><dd className="font-bold">{formatINR(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-cocoa-600">Delivery Charges</dt><dd className="font-bold text-cocoa-600">Confirmed by owner</dd></div>
                <div className="border-t border-cream-300 pt-3 text-base">
                  <div className="flex justify-between"><dt className="font-bold text-cocoa-800">Subtotal</dt><dd className="font-display text-xl font-bold text-berry-600">{formatINR(subtotal)}</dd></div>
                </div>
              </dl>
              <p className="mt-4 rounded-2xl bg-cream-100 p-3 text-xs leading-relaxed text-cocoa-600">
                Final prices and totals are verified against the database when you place your order. Payment is never marked as paid without confirmation.
              </p>
              <Link to="/checkout" className="mt-6 block">
                <Button fullWidth size="lg" icon={<ArrowRight className="h-5 w-5" />}>Proceed to Checkout</Button>
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
