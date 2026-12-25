import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Flower2,
  Gift,
  Heart,
  MessageCircleHeart,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getCategories, getProducts } from '../services/products';
import { ProductCard } from '../components/craft/ProductCard';
import { FlowerDecor, CrochetDivider, YarnBallDecor } from '../components/craft/Decorations';
import { Newsletter } from '../components/craft/Newsletter';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Button } from '../components/ui/Button';
import { Loader, ErrorState } from '../components/ui/Feedback';

const testimonials = [
  {
    name: 'Priya S.',
    location: 'Bengaluru',
    quote: 'The crochet bouquet was even prettier than the pictures! It arrived wrapped like a little gift and smelled of care. My mom teared up.',
    item: 'Blush Rose Crochet Bouquet',
  },
  {
    name: 'Ananya R.',
    location: 'Chennai',
    quote: 'I ordered a personalized keepsake for my niece. The handmade finishing and tiny flowers are absolutely magical. Worth every rupee!',
    item: 'Personalized Name Resin Keychain',
  },
  {
    name: 'Kavya M.',
    location: 'Hyderabad',
    quote: 'Such warm, friendly service on WhatsApp and the coasters are gorgeous. You can truly feel the love stitched into every piece.',
    item: 'Pressed Flower Resin Coasters',
  },
];

export default function Home() {
  useDocumentTitle('Handmade Crafts & Gifts');
  const { data, loading, error, reload } = useAsync(async () => {
    const [products, categories] = await Promise.all([getProducts(), getCategories()]);
    return { products, categories };
  }, []);

  const products = data?.products ?? [];
  const featured = products.filter((p) => p.is_featured).slice(0, 4);
  const bestsellers = products.filter((p) => p.is_bestseller).slice(0, 4);
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-14 pt-10 sm:px-6 sm:pt-16">
        <FlowerDecor size={72} petal="#F5C3D1" className="absolute left-[3%] top-10 hidden animate-sway lg:block" />
        <FlowerDecor size={58} petal="#DDD0F0" className="absolute right-[5%] top-24 hidden animate-float xl:block" />
        <YarnBallDecor className="absolute bottom-6 right-[2%] hidden h-28 w-28 opacity-70 animate-float xl:block" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="animate-fade-up text-center lg:text-left">
            <span className="pill border border-berry-200 bg-berry-50 text-berry-600">
              <Sparkles className="h-3.5 w-3.5" /> Handcrafted in small batches
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.12] text-cocoa-800 sm:text-5xl lg:text-6xl">
              Little handmade treasures,{' '}
              <span className="italic text-berry-500 handmade-underline">made with love</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-cocoa-600 lg:mx-0">
              From cozy crochet blooms to pressed-flower resin keepsakes, every CRAFTBERRY piece is thoughtfully created by hand — never mass produced, always one of a kind.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link to="/shop">
                <Button size="lg" icon={<ArrowRight className="h-5 w-5" />}>Shop Now</Button>
              </Link>
              <Link to="/categories">
                <Button size="lg" variant="outline" icon={<Flower2 className="h-5 w-5" />}>Explore Categories</Button>
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-6 text-xs font-bold text-cocoa-600 lg:justify-start">
              <span className="inline-flex items-center gap-2"><Heart className="h-4 w-4 text-berry-400" /> 100% Handmade</span>
              <span className="inline-flex items-center gap-2"><Gift className="h-4 w-4 text-lavender-500" /> Personalizable Gifts</span>
              <span className="inline-flex items-center gap-2"><Truck className="h-4 w-4 text-peach-500" /> Cash on Delivery</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -left-4 -top-4 h-full w-full rotate-[-4deg] rounded-4xl bg-lavender-100" aria-hidden="true" />
            <div className="absolute -bottom-4 -right-4 h-full w-full rotate-[4deg] rounded-4xl bg-peach-100" aria-hidden="true" />
            <div className="paper-card relative overflow-hidden p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <img src="/art/product-01.svg" alt="Blush rose crochet bouquet" className="aspect-square w-full rounded-3xl object-cover" />
                <div className="flex flex-col gap-3 sm:gap-4">
                  <img src="/art/product-02.svg" alt="Lavender yarn amigurumi bear" className="aspect-square w-full rounded-3xl object-cover" />
                  <img src="/art/product-03.svg" alt="Pressed flower resin coasters" className="aspect-square w-full rounded-3xl object-cover" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-berry-50 px-4 py-3">
                <p className="font-script text-xl text-berry-600">stitched by hand, sent with heart</p>
                <FlowerDecor size={34} />
              </div>
            </div>
            <div className="absolute -bottom-6 -left-3 flex items-center gap-2 rounded-2xl border border-cream-300 bg-white px-4 py-2.5 shadow-card sm:-left-8">
              <span className="flex text-amber-400"><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /><Star className="h-4 w-4 fill-current" /></span>
              <span className="text-xs font-bold text-cocoa-700">Loved by our customers</span>
            </div>
          </div>
        </div>
      </section>

      <CrochetDivider className="my-2" />

      {/* Category strip */}
      {data && data.categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {data.categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white/90 px-4 py-2.5 text-xs font-bold text-cocoa-700 shadow-soft transition hover:-translate-y-0.5 hover:border-berry-200 hover:bg-berry-50 hover:text-berry-600"
              >
                <Flower2 className="h-3.5 w-3.5 text-berry-400" />
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {loading && <Loader />}
      {error && <div className="mx-auto max-w-3xl px-4"><ErrorState message={error} onRetry={reload} /></div>}

      {!loading && !error && (
        <>
          {/* Featured */}
          <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <SectionHeading eyebrow="Handpicked For You" title="Featured Creations" subtitle="A few of our favourite pieces, made slowly and lovingly in our little studio." />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(featured.length ? featured : products.slice(0, 4)).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
            <div className="mt-9 text-center">
              <Link to="/shop"><Button variant="outline" icon={<ArrowRight className="h-4 w-4" />}>View All Creations</Button></Link>
            </div>
          </section>

          {/* Handmade With Love banner */}
          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <div className="paper-card relative grid items-center gap-8 overflow-hidden p-8 sm:p-12 lg:grid-cols-2">
              <FlowerDecor size={60} petal="#DDD0F0" className="absolute right-6 top-5 hidden animate-sway md:block" />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Our Little Studio</p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-cocoa-800 sm:text-4xl">Handmade With Love, Just For You</h2>
                <p className="mt-4 text-sm leading-relaxed text-cocoa-600">
                  Every loop of yarn, every pressed petal and every brush stroke is done by hand. We believe the best gifts carry a little bit of the maker's heart — and a whole lot of yours.
                </p>
                <p className="mt-4 font-script text-2xl text-berry-500">No factories. Just flowers, yarn &amp; happy hands. ✿</p>
                <Link to="/about" className="mt-6 inline-flex">
                  <Button variant="secondary" icon={<Heart className="h-4 w-4" />}>Read Our Story</Button>
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <img src="/art/product-13.svg" alt="Little hearts handmade gift box" className="aspect-square w-full rounded-3xl object-cover shadow-soft" />
                <img src="/art/product-11.svg" alt="Hand-painted floral cards" className="mt-8 aspect-square w-full rounded-3xl object-cover shadow-soft" />
              </div>
            </div>
          </section>

          {/* Best sellers */}
          <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <SectionHeading eyebrow="Community Favourites" title="Best-Selling Products" subtitle="The handmade pieces our customers keep coming back for." />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(bestsellers.length ? bestsellers : products.slice(0, 4)).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>

          {/* Why choose */}
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <SectionHeading eyebrow="The Craftberry Promise" title="Why Choose Craftberry?" subtitle="Small-batch handmade craftsmanship with warmth in every detail." />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Palette, title: 'Truly Handmade', text: 'Each creation is crafted by hand, so no two are exactly alike.', color: 'bg-berry-50 text-berry-500' },
                { icon: Gift, title: 'Personal Touches', text: 'Add a name, initial or sweet note for a gift that feels deeply personal.', color: 'bg-lavender-100 text-lavender-700' },
                { icon: ShieldCheck, title: 'Honest & Secure', text: 'Pay only on delivery or after manual confirmation. No hidden charges.', color: 'bg-peach-100 text-peach-500' },
                { icon: MessageCircleHeart, title: 'Real Human Care', text: 'Easy WhatsApp chat and simple order tracking from start to doorstep.', color: 'bg-emerald-50 text-emerald-600' },
              ].map(({ icon: Icon, title, text, color }) => (
                <div key={title} className="paper-card p-6 text-center">
                  <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${color}`}><Icon className="h-7 w-7" /></div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-cocoa-800">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cocoa-600">{text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* New arrivals */}
          <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <SectionHeading eyebrow="Fresh From The Studio" title="New Arrivals" subtitle="Brand new little treasures, freshly finished and ready to find a home." />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(newArrivals.length ? newArrivals : products.slice(0, 4)).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>

          {/* Testimonials */}
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <SectionHeading eyebrow="Sweet Words" title="Customer Testimonials" subtitle="Placeholder layout for verified customer notes — replace these examples with real reviews as orders arrive." />
            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <div key={t.name} className="paper-card flex flex-col p-6">
                  <div className="flex text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                  </div>
                  <p className="mt-4 flex-1 text-sm italic leading-relaxed text-cocoa-700">“{t.quote}”</p>
                  <div className="mt-5 border-t border-cream-300 pt-4">
                    <p className="font-bold text-cocoa-800">{t.name} <span className="font-normal text-cocoa-400">· {t.location}</span></p>
                    <p className="mt-0.5 text-xs text-berry-500">{t.item}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <Newsletter />
        </>
      )}
    </div>
  );
}
