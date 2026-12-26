import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Flower2, Heart, Minus, Plus, ShoppingBag, Truck } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { discountPercent, effectivePrice, formatINR } from '../lib/format';
import { getProductBySlug, getProducts } from '../services/products';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ProductImage } from '../components/craft/ProductImage';
import { ProductCard } from '../components/craft/ProductCard';
import { ProductGrid } from '../components/craft/ProductGrid';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Button } from '../components/ui/Button';
import { ErrorState, Loader } from '../components/ui/Feedback';

export default function ProductDetails() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);

  useDocumentTitle('Product Details');
  const { data, loading, error, reload } = useAsync(async () => {
    const product = await getProductBySlug(slug);
    const related = await getProducts({ categorySlug: product?.category?.slug });
    return { product, related: related.filter((p) => p.id !== product?.id).slice(0, 4) };
  }, [slug]);

  if (loading) return <Loader label="Unwrapping your creation…" />;
  if (error) return <div className="mx-auto max-w-3xl px-4 py-12"><ErrorState message={error} onRetry={reload} /></div>;
  if (!data?.product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="paper-card p-10">
          <h1 className="font-display text-3xl text-cocoa-800">Creation not found</h1>
          <p className="mt-2 text-sm text-cocoa-600">This handmade piece may have been removed.</p>
          <Link to="/shop" className="mt-6 inline-flex"><Button variant="outline">Back to Shop</Button></Link>
        </div>
      </div>
    );
  }

  const product = data.product;
  const unavailable = !product.is_available || product.stock < 1;
  const off = discountPercent(product);
  const price = effectivePrice(product);

  const handleAdd = () => {
    addItem(product, quantity);
    toast.success('Added to your basket 🧺', `${quantity} × ${product.name}`);
  };

  const handleBuyNow = () => {
    addItem(product, quantity);
    navigate('/checkout');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to="/shop" className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-cocoa-600 hover:text-berry-600">
        <ArrowLeft className="h-4 w-4" /> Back to Shop
      </Link>

      <div className="paper-card grid gap-8 overflow-hidden p-5 sm:p-8 lg:grid-cols-2 lg:gap-12">
        <div className="relative">
          <ProductImage src={product.image_url} alt={product.name} className="aspect-square w-full rounded-3xl" />
          {off && <span className="pill absolute left-4 top-4 bg-berry-500 text-white">{off}% OFF</span>}
        </div>

        <div className="flex flex-col">
          {product.category && (
            <Link to={`/shop?category=${product.category.slug}`} className="inline-flex w-fit items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-lavender-700 hover:text-berry-600">
              <Flower2 className="h-3.5 w-3.5" /> {product.category.name}
            </Link>
          )}
          <h1 className="mt-2 font-display text-3xl font-semibold text-cocoa-800 sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-sm leading-relaxed text-cocoa-600">{product.short_description}</p>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-3xl font-bold text-berry-600">{formatINR(price)}</span>
            {product.discount_price && product.discount_price < product.price && (
              <span className="text-base text-cocoa-400 line-through">{formatINR(product.price)}</span>
            )}
            {off && <span className="pill bg-berry-50 text-berry-600">Save {formatINR(product.price - price)}</span>}
          </div>

          <p className={`mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-bold ${unavailable ? 'text-rose-600' : product.stock <= 5 ? 'text-amber-700' : 'text-emerald-700'}`}>
            <Check className="h-4 w-4" />
            {unavailable ? 'Currently unavailable' : product.stock <= 5 ? `Only ${product.stock} left in stock` : `In stock · ${product.stock} available`}
          </p>

          {!unavailable && (
            <div className="mt-6 flex items-center gap-4">
              <span className="text-sm font-bold text-cocoa-700">Quantity</span>
              <div className="inline-flex items-center rounded-full border border-cream-300 bg-white">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="rounded-l-full p-2.5 hover:bg-cream-100">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-extrabold">{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))} aria-label="Increase quantity" className="rounded-r-full p-2.5 hover:bg-cream-100">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <Button size="lg" disabled={unavailable} onClick={handleAdd} icon={<ShoppingBag className="h-5 w-5" />}>
              {unavailable ? 'Out of Stock' : 'Add to Cart'}
            </Button>
            <Button size="lg" variant="outline" disabled={unavailable} onClick={handleBuyNow} icon={<Heart className="h-5 w-5" />}>
              Buy Now
            </Button>
          </div>

          <div className="mt-8 rounded-2xl bg-cream-100/80 p-4 text-xs text-cocoa-600">
            <p className="inline-flex items-center gap-2 font-bold text-cocoa-700"><Truck className="h-4 w-4 text-berry-400" /> Cash on Delivery &amp; Manual Payment Confirmation</p>
            <p className="mt-1.5">Handmade items may vary slightly in colour and texture — that is the charm of something made by hand. ❤️</p>
          </div>

          <div className="mt-7 border-t border-cream-300 pt-6">
            <h2 className="font-display text-xl font-semibold text-cocoa-800">About This Creation</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-cocoa-600">{product.description}</p>
            {product.tags && product.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <span key={tag} className="pill border border-lavender-200 bg-lavender-50 text-lavender-700">#{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {data.related.length > 0 && (
        <section className="pt-14">
          <SectionHeading eyebrow="You Might Also Love" title="More Handmade Treasures" />
          <ProductGrid>
            {data.related.map((p) => <ProductCard key={p.id} product={p} />)}
          </ProductGrid>
        </section>
      )}
    </div>
  );
}
