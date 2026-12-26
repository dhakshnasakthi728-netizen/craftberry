import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Flower2, Search, SlidersHorizontal, X } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { applyProductFilters, getCategories, getProducts } from '../services/products';
import { ProductCard } from '../components/craft/ProductCard';
import { ProductGrid } from '../components/craft/ProductGrid';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Button } from '../components/ui/Button';
import { ErrorState, Loader } from '../components/ui/Feedback';
import { Input, Select } from '../components/ui/FormFields';

export default function Shop() {
  useDocumentTitle('Shop Handmade Creations');
  const [params, setParams] = useSearchParams();
  const categorySlug = params.get('category') ?? 'all';
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');

  const { data, loading, error, reload } = useAsync(async () => {
    const [products, categories] = await Promise.all([getProducts(), getCategories()]);
    return { products, categories };
  }, []);

  const filtered = useMemo(
    () => applyProductFilters(data?.products ?? [], { categorySlug, search, sort }),
    [data, categorySlug, search, sort]
  );

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(params);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setParams(next);
  };

  const clearAll = () => {
    setSearch('');
    setSort('featured');
    setCategory('all');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="The Craftberry Collection"
        title="Shop All Handmade Creations"
        subtitle="Browse our little handmade treasures. Filter by category, search by name, or sort to find your perfect gift."
      />

      {loading && <Loader label="Opening our craft basket…" />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && data && (
        <>
          <div className="paper-card mb-8 p-4 sm:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search bouquets, crochet, resin, gifts…"
                  aria-label="Search products"
                  className="pl-11"
                />
              </div>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 shrink-0 text-cocoa-400" />
                <Select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                  aria-label="Sort products"
                  className="md:w-52"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest Arrivals</option>
                </Select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={() => setCategory('all')}
                className={`pill border transition ${categorySlug === 'all' ? 'border-berry-400 bg-berry-500 text-white' : 'border-cream-300 bg-white text-cocoa-700 hover:border-berry-200 hover:text-berry-600'}`}
              >
                All Creations
              </button>
              {data.categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.slug)}
                  className={`pill border transition ${categorySlug === cat.slug ? 'border-berry-400 bg-berry-500 text-white' : 'border-cream-300 bg-white text-cocoa-700 hover:border-berry-200 hover:text-berry-600'}`}
                >
                  <Flower2 className="h-3 w-3" /> {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm font-semibold text-cocoa-600">
              Showing <span className="text-berry-600">{filtered.length}</span> handmade {filtered.length === 1 ? 'creation' : 'creations'}
            </p>
            {(search || categorySlug !== 'all' || sort !== 'featured') && (
              <Button size="sm" variant="ghost" icon={<X className="h-3.5 w-3.5" />} onClick={clearAll}>Clear Filters</Button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="paper-card py-16 text-center">
              <Flower2 className="mx-auto h-12 w-12 text-berry-300" />
              <h3 className="mt-4 font-display text-2xl text-cocoa-800">No creations found</h3>
              <p className="mt-2 text-sm text-cocoa-600">Try a different search or explore all categories.</p>
              <div className="mt-6"><Button variant="outline" onClick={clearAll}>Show All Products</Button></div>
            </div>
          ) : (
            <ProductGrid>
              {filtered.map((product) => <ProductCard key={product.id} product={product} />)}
            </ProductGrid>
          )}
        </>
      )}
    </div>
  );
}
