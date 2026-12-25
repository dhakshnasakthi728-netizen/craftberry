import type { Category, Product } from '../types';

/**
 * Preview catalog mirroring the SQL seed in supabase/migrations/003_functions_and_seed.sql.
 * Shown only when Supabase is not configured (read-only preview — no fake orders or tracking).
 * Connect Supabase to replace this with live data and full ordering functionality.
 */

const now = '2026-01-01T00:00:00.000Z';

export const demoCategories: Category[] = [
  { id: 'demo-cat-1', name: 'Handmade Gifts', slug: 'handmade-gifts', description: 'Thoughtful handcrafted gift sets made with love for every occasion.', image_url: '/art/product-01.svg', display_order: 1, created_at: now },
  { id: 'demo-cat-2', name: 'Crochet Crafts', slug: 'crochet-crafts', description: 'Yarn-and-hook creations from cosy amigurumi to everlasting crochet blooms.', image_url: '/art/product-03.svg', display_order: 2, created_at: now },
  { id: 'demo-cat-3', name: 'Flower Bouquets', slug: 'flower-bouquets', description: 'Dried, preserved and paper floral arrangements that never fade.', image_url: '/art/product-05.svg', display_order: 3, created_at: now },
  { id: 'demo-cat-4', name: 'Resin Art', slug: 'resin-art', description: 'Glossy hand-poured resin keepsakes with real petals and pigment.', image_url: '/art/product-07.svg', display_order: 4, created_at: now },
  { id: 'demo-cat-5', name: 'Handmade Jewellery', slug: 'handmade-jewellery', description: 'Lightweight terracotta, bead and resin pieces for everyday charm.', image_url: '/art/product-09.svg', display_order: 5, created_at: now },
  { id: 'demo-cat-6', name: 'Home Decorations', slug: 'home-decorations', description: 'Warm handmade accents to make your space feel like home.', image_url: '/art/product-11.svg', display_order: 6, created_at: now },
  { id: 'demo-cat-7', name: 'Customized Gifts', slug: 'customized-gifts', description: 'Personalised keepsakes with names, notes and memories.', image_url: '/art/product-13.svg', display_order: 7, created_at: now },
  { id: 'demo-cat-8', name: 'Greeting Cards', slug: 'greeting-cards', description: 'Handmade cards with pressed flowers, embossing and heartfelt notes.', image_url: '/art/product-15.svg', display_order: 8, created_at: now },
];

type Seed = Omit<Product, 'created_at' | 'updated_at' | 'category'>;

const seeds: Seed[] = [
  {
    id: 'demo-prod-01', name: 'Artisan Scented Soy Candle Set', slug: 'artisan-scented-soy-candle-set',
    short_description: 'Two hand-poured soy candles in lavender and warm vanilla.',
    description: 'Hand-poured in small batches using natural soy wax, cotton wicks and skin-safe fragrance oils. Packed in reusable terracotta-toned tins with a handwritten care card, this set makes a calming gift for housewarmings and festivals.',
    price: 799, discount_price: 649, category_id: 'demo-cat-1', image_url: '/art/product-01.svg',
    stock: 18, is_available: true, is_featured: true, is_bestseller: true, is_new_arrival: false, tags: ['gift', 'candle', 'soy-wax', 'aromatherapy'],
  },
  {
    id: 'demo-prod-02', name: 'Cosy Knitted Gift Box', slug: 'cosy-knitted-gift-box',
    short_description: 'A snug hand-knitted scarf and matching mittens in a keepsake box.',
    description: 'Soft, breathable acrylic-wool blend knitted by hand in a cosy ribbed pattern. The gift box includes a scarf, a pair of mittens, a dried flower sprig and a personal note card.',
    price: 1299, discount_price: null, category_id: 'demo-cat-1', image_url: '/art/product-02.svg',
    stock: 9, is_available: true, is_featured: false, is_bestseller: false, is_new_arrival: true, tags: ['gift', 'knitted', 'winter', 'hamper'],
  },
  {
    id: 'demo-prod-03', name: 'Blush Rose Crochet Bouquet', slug: 'blush-rose-crochet-bouquet',
    short_description: 'Everlasting handmade crochet roses wrapped in kraft paper.',
    description: 'Each blush and ivory rose is crocheted stitch by stitch with soft cotton yarn, paired with sage leaves and finished with a satin ribbon. A forever-fresh alternative to fresh flowers for anniversaries and birthdays.',
    price: 899, discount_price: 749, category_id: 'demo-cat-2', image_url: '/art/product-03.svg',
    stock: 14, is_available: true, is_featured: true, is_bestseller: true, is_new_arrival: false, tags: ['crochet', 'bouquet', 'roses', 'handmade'],
  },
  {
    id: 'demo-prod-04', name: 'Lavender Yarn Amigurumi Bear', slug: 'lavender-yarn-amigurumi-bear',
    short_description: 'An adorable pocket-sized crochet teddy in soft lavender yarn.',
    description: 'Amigurumi crocheted with hypoallergenic cotton yarn and safe embroidered features, filled with soft polyester stuffing. A sweet companion for children and a charming desk keepsake.',
    price: 649, discount_price: null, category_id: 'demo-cat-2', image_url: '/art/product-04.svg',
    stock: 12, is_available: true, is_featured: false, is_bestseller: false, is_new_arrival: true, tags: ['crochet', 'amigurumi', 'teddy', 'toy'],
  },
  {
    id: 'demo-prod-05', name: 'Everlasting Dried Flower Bouquet', slug: 'everlasting-dried-flower-bouquet',
    short_description: 'Sun-dried blooms arranged in a rustic burlap wrap.',
    description: 'A curated mix of dried roses, baby\'s breath, bunny tails and eucalyptus, naturally preserved to keep their colour for months. Finished with twine and a small handwritten tag.',
    price: 1099, discount_price: 949, category_id: 'demo-cat-3', image_url: '/art/product-05.svg',
    stock: 10, is_available: true, is_featured: true, is_bestseller: true, is_new_arrival: false, tags: ['flowers', 'dried', 'bouquet', 'decor'],
  },
  {
    id: 'demo-prod-06', name: 'Pastel Peony Paper Flower Bouquet', slug: 'pastel-peony-paper-flower-bouquet',
    short_description: 'Hand-sculpted paper peonies in blush, cream and butter yellow.',
    description: 'Every petal is cut, shaded and shaped by hand from textured cardstock to create lifelike peonies. A zero-maintenance bouquet for weddings, desks and celebration corners.',
    price: 749, discount_price: null, category_id: 'demo-cat-3', image_url: '/art/product-06.svg',
    stock: 0, is_available: true, is_featured: false, is_bestseller: false, is_new_arrival: true, tags: ['flowers', 'paper', 'peony', 'bouquet'],
  },
  {
    id: 'demo-prod-07', name: 'Pressed Flower Resin Coasters', slug: 'pressed-flower-resin-coasters',
    short_description: 'Set of four crystal-clear coasters with real pressed petals.',
    description: 'Real locally pressed flowers suspended in food-safe, heat-resistant epoxy resin with a subtle shimmer. Each coaster is one of a kind, finished with rounded edges and cork backing.',
    price: 599, discount_price: 499, category_id: 'demo-cat-4', image_url: '/art/product-07.svg',
    stock: 22, is_available: true, is_featured: true, is_bestseller: true, is_new_arrival: false, tags: ['resin', 'coasters', 'floral', 'table-decor'],
  },
  {
    id: 'demo-prod-08', name: 'Ocean Wave Resin Tray', slug: 'ocean-wave-resin-tray',
    short_description: 'Hand-poured blue and teal resin catch-all tray with gold flecks.',
    description: 'Layered ocean-inspired pigments swirled by hand and sealed with a glossy topcoat. Perfect for jewellery, keys or vanity essentials; each piece has its own unique wave pattern.',
    price: 949, discount_price: null, category_id: 'demo-cat-4', image_url: '/art/product-08.svg',
    stock: 8, is_available: true, is_featured: false, is_bestseller: false, is_new_arrival: true, tags: ['resin', 'tray', 'ocean', 'decor'],
  },
  {
    id: 'demo-prod-09', name: 'Handmade Terracotta Jewellery Set', slug: 'handmade-terracotta-jewellery-set',
    short_description: 'Painted clay necklace and jhumka earrings with antique accents.',
    description: 'Hand-shaped terracotta jewellery painted in earthy berry and ivory tones, sealed for durability and finished with adjustable cotton cord and brass-toned beads. Lightweight and entirely handmade.',
    price: 799, discount_price: 679, category_id: 'demo-cat-5', image_url: '/art/product-09.svg',
    stock: 16, is_available: true, is_featured: true, is_bestseller: true, is_new_arrival: false, tags: ['jewellery', 'terracotta', 'handmade', 'set'],
  },
  {
    id: 'demo-prod-10', name: 'Beaded Boho Jhumka Earrings', slug: 'beaded-boho-jhumka-earrings',
    short_description: 'Lightweight bell-shaped earrings with tiny pearl beads.',
    description: 'Hand-assembled boho jhumkas using aged brass-toned caps, glass seed beads and soft pearl drops. Easy on the ears and lively enough for festive evenings.',
    price: 449, discount_price: null, category_id: 'demo-cat-5', image_url: '/art/product-10.svg',
    stock: 20, is_available: true, is_featured: false, is_bestseller: false, is_new_arrival: true, tags: ['jewellery', 'earrings', 'boho', 'jhumka'],
  },
  {
    id: 'demo-prod-11', name: 'Macrame Cotton Wall Hanging', slug: 'macrame-cotton-wall-hanging',
    short_description: 'Hand-knotted cotton wall decor with natural wooden dowel.',
    description: 'Woven from soft recycled cotton cord using classic knotting techniques, finished with hand-dyed berry and cream tassels and a sanded wooden rod. Includes a loop for instant hanging.',
    price: 1399, discount_price: null, category_id: 'demo-cat-6', image_url: '/art/product-11.svg',
    stock: 6, is_available: true, is_featured: true, is_bestseller: false, is_new_arrival: false, tags: ['macrame', 'wall-decor', 'cotton', 'home'],
  },
  {
    id: 'demo-prod-12', name: 'Hand-Painted Terracotta Diya Set', slug: 'hand-painted-terracotta-diya-set',
    short_description: 'Set of six hand-painted clay oil lamps for festivals.',
    description: 'Wheel-inspired terracotta diyas hand-painted with floral motifs in festive berry, marigold and leaf-green hues. Each diya is sealed ready for use with cotton wicks included.',
    price: 499, discount_price: 399, category_id: 'demo-cat-6', image_url: '/art/product-12.svg',
    stock: 25, is_available: true, is_featured: false, is_bestseller: true, is_new_arrival: false, tags: ['terracotta', 'diya', 'festive', 'hand-painted'],
  },
  {
    id: 'demo-prod-13', name: 'Personalized Name Resin Keychain', slug: 'personalized-name-resin-keychain',
    short_description: 'Custom hand-lettered name preserved in a clear resin charm.',
    description: 'Share the name or short word you would like and we will hand-letter it, add a pinch of dried flowers or glitter, and seal it in a durable resin keychain with a stainless steel ring.',
    price: 349, discount_price: null, category_id: 'demo-cat-7', image_url: '/art/product-13.svg',
    stock: 30, is_available: true, is_featured: false, is_bestseller: false, is_new_arrival: true, tags: ['custom', 'keychain', 'resin', 'personalized'],
  },
  {
    id: 'demo-prod-14', name: 'Handwritten Memory Gift Hamper', slug: 'handwritten-memory-gift-hamper',
    short_description: 'A personalised keepsake box with letters, treats and dried blooms.',
    description: 'Built around your favourite memories: a hand-lettered note, a mini scrapbook card, artisanal chocolate, a soy wax tealight and a dried flower posy, all nestled in a ribbon-tied kraft box.',
    price: 1499, discount_price: null, category_id: 'demo-cat-7', image_url: '/art/product-14.svg',
    stock: 5, is_available: true, is_featured: true, is_bestseller: false, is_new_arrival: false, tags: ['custom', 'hamper', 'gift', 'personalized'],
  },
  {
    id: 'demo-prod-15', name: 'Pressed Flower Greeting Card', slug: 'pressed-flower-greeting-card',
    short_description: 'Blank handmade card adorned with real pressed blossoms.',
    description: 'Cotton rag cardstock paired with a miniature arrangement of real pressed flowers and a matching envelope. Left blank inside so your own words do the rest.',
    price: 299, discount_price: null, category_id: 'demo-cat-8', image_url: '/art/product-15.svg',
    stock: 40, is_available: true, is_featured: false, is_bestseller: true, is_new_arrival: false, tags: ['card', 'pressed-flower', 'handmade', 'stationery'],
  },
  {
    id: 'demo-prod-16', name: 'Embossed Floral Handmade Card', slug: 'embossed-floral-handmade-card',
    short_description: 'Debossed botanical motif on textured ivory cardstock.',
    description: 'Hand-embossed floral line art on heavyweight ivory cotton card with a deckled edge, tiny berry ribbon and a kraft envelope. Ideal for thank-you notes and celebrations.',
    price: 349, discount_price: null, category_id: 'demo-cat-8', image_url: '/art/product-16.svg',
    stock: 24, is_available: true, is_featured: false, is_bestseller: false, is_new_arrival: true, tags: ['card', 'embossed', 'floral', 'stationery'],
  },
];

export const demoProducts: Product[] = seeds.map((seed) => ({
  ...seed,
  created_at: now,
  updated_at: now,
  category: demoCategories.find((c) => c.id === seed.category_id) ?? null,
}));
