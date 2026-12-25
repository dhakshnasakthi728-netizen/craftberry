import { Link } from 'react-router-dom';
import { Eye, ShoppingBag, Sparkles } from 'lucide-react';
import { discountPercent, effectivePrice, formatINR } from '../../lib/format';
import type { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';
import { ProductImage } from './ProductImage';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const toast = useToast();
  const off = discountPercent(product);
  const unavailable = !product.is_available || product.stock < 1;

  const handleAdd = () => {
    if (unavailable) return;
    addItem(product, 1);
    toast.success('Added to your basket 🧺', product.name);
  };

  return (
    <article className="craft-card group flex flex-col overflow-hidden">
      <Link to={`/product/${product.slug}`} className="relative block">
        <ProductImage src={product.image_url} alt={product.name} className="aspect-square w-full" />
        {off && (
          <span className="pill absolute left-3 top-3 bg-berry-500 text-white shadow-soft">{off}% OFF</span>
        )}
        {product.is_new_arrival && !off && (
          <span className="pill absolute left-3 top-3 bg-lavender-200 text-lavender-700">NEW</span>
        )}
        {unavailable && (
          <span className="pill absolute inset-x-0 top-1/2 mx-auto w-fit -translate-y-1/2 bg-cocoa-800/85 text-white">Out of Stock</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {product.category && (
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-lavender-700">{product.category.name}</p>
        )}
        <Link to={`/product/${product.slug}`}>
          <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-cocoa-800 transition group-hover:text-berry-600">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-cocoa-600">{product.short_description}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <span className="font-display text-xl font-bold text-berry-600">{formatINR(effectivePrice(product))}</span>
            {product.discount_price && product.discount_price < product.price && (
              <span className="ml-2 text-xs text-cocoa-400 line-through">{formatINR(product.price)}</span>
            )}
          </div>
          <span className={`text-[11px] font-bold ${unavailable ? 'text-rose-500' : product.stock <= 5 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {unavailable ? 'Unavailable' : product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'}
          </span>
        </div>

        <div className="mt-4 flex gap-2">
          <Button
            size="sm"
            variant="primary"
            className="flex-1"
            disabled={unavailable}
            onClick={handleAdd}
            icon={<ShoppingBag className="h-4 w-4" />}
          >
            {unavailable ? 'Sold Out' : 'Add to Cart'}
          </Button>
          <Link to={`/product/${product.slug}`} aria-label={`View ${product.name}`}>
            <Button size="sm" variant="outline" className="px-3" icon={<Eye className="h-4 w-4" />}>
              <span className="sr-only sm:not-sr-only">Details</span>
            </Button>
          </Link>
        </div>
        {product.is_bestseller && (
          <p className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-berry-500">
            <Sparkles className="h-3 w-3" /> Customer favourite
          </p>
        )}
      </div>
    </article>
  );
}
