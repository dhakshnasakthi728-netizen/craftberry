import { Link } from 'react-router-dom';
import { ArrowRight, Flower2 } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getCategories, getProducts } from '../services/products';
import { useProductCardSettings } from '../context/ProductCardSettingsContext';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ErrorState, Loader } from '../components/ui/Feedback';
import { FlowerDecor } from '../components/craft/Decorations';
import { ProductGrid } from '../components/craft/ProductGrid';

export default function Categories() {
  useDocumentTitle('Explore Categories');
  const cardSettings = useProductCardSettings();
  const { data, loading, error, reload } = useAsync(async () => {
    const [categories, products] = await Promise.all([getCategories(), getProducts()]);
    return { categories, products };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="Find Your Kind of Pretty"
        title="Explore Categories"
        subtitle="From yarn-warm crochet to glossy pressed-flower resin — discover the handmade corner that speaks to you."
      />

      {loading && <Loader label="Arranging our shelves…" />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && data && (
        <ProductGrid>
          {data.categories.map((cat, index) => {
            const count = data.products.filter((p) => p.category_id === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="craft-card group relative flex flex-col overflow-hidden text-center"
                style={{ borderRadius: `${cardSettings.borderRadius}px` }}
              >
                <div className="relative overflow-hidden bg-cream-100">
                  <img
                    src={cat.image_url || '/art/product-01.svg'}
                    alt={cat.name}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <FlowerDecor
                    size={34}
                    petal={index % 2 ? '#DDD0F0' : '#F5C3D1'}
                    className="absolute right-3 top-3 animate-sway"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.15em] text-lavender-700">
                    <Flower2 className="h-3.5 w-3.5" /> {count} {count === 1 ? 'Creation' : 'Creations'}
                  </div>
                  <h2 className="mt-2 font-display text-xl font-semibold text-cocoa-800 group-hover:text-berry-600">{cat.name}</h2>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-cocoa-600">{cat.description}</p>
                  <span className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-berry-600">
                    Browse Collection <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            );
          })}
        </ProductGrid>
      )}
    </div>
  );
}
