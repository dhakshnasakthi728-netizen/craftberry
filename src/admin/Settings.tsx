import { useEffect, useState } from 'react';
import { LayoutGrid, RotateCcw, Save, SlidersHorizontal } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { AdminHeader } from './AdminHeader';
import { useAuth } from '../context/AuthContext';
import { useProductCardSettingsState } from '../context/ProductCardSettingsContext';
import { useToast } from '../context/ToastContext';
import { getProducts } from '../services/products';
import {
  DEFAULT_PRODUCT_CARD_SETTINGS,
  IMAGE_ASPECT_RATIOS,
  IMAGE_FITS,
  SETTINGS_LIMITS,
  normalizeProductCardSettings,
  saveProductCardSettings,
  validateProductCardSettings,
  type ImageAspectRatio,
  type ImageFit,
  type ProductCardSettings,
} from '../services/productCardSettings';
import { ProductCard } from '../components/craft/ProductCard';
import { Button } from '../components/ui/Button';
import { Field, Input, Select } from '../components/ui/FormFields';
import type { Product } from '../types';

/** Used only when the catalogue has no products yet, purely to visualize card layout. */
const SAMPLE_PREVIEW_PRODUCT: Product = {
  id: 'preview-only',
  name: 'Preview Handmade Creation',
  slug: 'preview-only',
  short_description: 'A preview of how your product card will look to customers.',
  description: '',
  price: 499,
  discount_price: null,
  category_id: null,
  image_url: '/art/product-01.svg',
  stock: 5,
  is_available: true,
  is_featured: false,
  is_bestseller: false,
  is_new_arrival: true,
  tags: [],
  created_at: '',
  updated_at: '',
  category: { id: 'preview-category', name: 'Handmade', slug: 'handmade' },
};

export default function Settings() {
  const { settings: savedSettings, loading, updateSettings } = useProductCardSettingsState();
  const { isOwner } = useAuth();
  const toast = useToast();
  const [draft, setDraft] = useState<ProductCardSettings>(savedSettings);
  const [saving, setSaving] = useState(false);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  useEffect(() => {
    setDraft(savedSettings);
  }, [savedSettings]);

  useEffect(() => {
    let active = true;
    getProducts({ includeUnavailable: true })
      .then((products) => {
        if (active) setPreviewProduct(products[0] ?? null);
      })
      .catch(() => {
        // Sample preview remains available when Supabase is not yet connected.
      });
    return () => {
      active = false;
    };
  }, []);

  const effective = normalizeProductCardSettings(draft);
  const preview = previewProduct ?? SAMPLE_PREVIEW_PRODUCT;

  const updateNumber = (key: keyof typeof SETTINGS_LIMITS, raw: string) => {
    setDraft((current) => ({ ...current, [key]: raw === '' ? 0 : Number(raw) }));
  };

  const clampDraft = () => setDraft((current) => normalizeProductCardSettings(current));

  const numberField = (
    key: keyof typeof SETTINGS_LIMITS,
    label: string,
    hint?: string
  ) => {
    const limits = SETTINGS_LIMITS[key];
    return (
      <Field label={label} hint={hint ?? `${limits.min}–${limits.max} px`}>
        <Input
          type="number"
          min={limits.min}
          max={limits.max}
          step={limits.step}
          value={Number.isFinite(draft[key]) ? draft[key] : limits.min}
          onChange={(e) => updateNumber(key, e.target.value)}
          onBlur={clampDraft}
        />
      </Field>
    );
  };

  const handleSave = async () => {
    if (!isOwner) {
      toast.error('Not allowed', 'Only the store owner can change product card settings.');
      return;
    }
    const validationError = validateProductCardSettings(draft);
    if (validationError) {
      toast.error('Check your settings', validationError);
      return;
    }
    const cleaned = normalizeProductCardSettings(draft);
    setSaving(true);
    try {
      const saved = await saveProductCardSettings(cleaned);
      updateSettings(saved);
      setDraft(saved);
      toast.success('Product card settings saved', 'Your design is now live across the customer website.');
    } catch (err) {
      toast.error('Could not save settings', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!isOwner) {
      toast.error('Not allowed', 'Only the store owner can change product card settings.');
      return;
    }
    setDraft(DEFAULT_PRODUCT_CARD_SETTINGS);
    setSaving(true);
    try {
      const saved = await saveProductCardSettings(DEFAULT_PRODUCT_CARD_SETTINGS);
      updateSettings(saved);
      setDraft(saved);
      toast.success('Reset to default', 'CraftBerry product cards are back to the original design.');
    } catch (err) {
      toast.error('Could not reset settings', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <AdminHeader
        eyebrow="Store Appearance"
        title="Settings"
        subtitle="Customize how product cards appear across your CraftBerry storefront."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              loading={saving}
              disabled={!isOwner || loading}
              onClick={handleReset}
              icon={<RotateCcw className="h-4 w-4" />}
            >
              Reset to Default
            </Button>
            <Button
              loading={saving}
              disabled={!isOwner || loading}
              onClick={handleSave}
              icon={<Save className="h-4 w-4" />}
            >
              Save Changes
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          {loading && <p className="text-sm text-cocoa-500">Loading saved settings…</p>}

          <section className="paper-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-berry-500" />
              <h2 className="font-display text-xl font-semibold text-cocoa-800">Product Card Customization</h2>
            </div>
            <p className="mt-1 text-xs text-cocoa-500">
              Changes preview instantly and apply to the Products page, Categories page, related products and all product grids once saved.
            </p>

            <div className="mt-6 space-y-7">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-lavender-700">Card Size &amp; Shape</h3>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {numberField('cardWidth', 'Card width', '0 = fill the grid column')}
                  {numberField('cardHeight', 'Card height', '0 = natural height')}
                  {numberField('borderRadius', 'Card border radius')}
                  {numberField('cardPadding', 'Card inner padding', 'Space around card content')}
                  {numberField('cardGap', 'Card spacing / gap', 'Space between cards in the grid')}
                </div>
              </div>

              <div className="border-t border-cream-200 pt-6">
                <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-lavender-700">Product Image</h3>
                <div className="mt-3 grid gap-4 sm:grid-cols-3">
                  {numberField('imageHeight', 'Image height', '0 = follow aspect ratio')}
                  <Field label="Image aspect ratio">
                    <Select
                      value={draft.imageAspectRatio}
                      onChange={(e) => setDraft((c) => ({ ...c, imageAspectRatio: e.target.value as ImageAspectRatio }))}
                    >
                      {IMAGE_ASPECT_RATIOS.map((ratio) => <option key={ratio} value={ratio}>{ratio}</option>)}
                    </Select>
                  </Field>
                  <Field label="Image fit">
                    <Select
                      value={draft.imageFit}
                      onChange={(e) => setDraft((c) => ({ ...c, imageFit: e.target.value as ImageFit }))}
                    >
                      {IMAGE_FITS.map((fit) => <option key={fit} value={fit}>{fit === 'cover' ? 'Cover (fill)' : 'Contain (whole image)'}</option>)}
                    </Select>
                  </Field>
                </div>
              </div>

              <div className="border-t border-cream-200 pt-6">
                <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-lavender-700">Typography &amp; Content</h3>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {numberField('titleFontSize', 'Product title font size')}
                  {numberField('priceFontSize', 'Product price font size')}
                  <div className="sm:col-span-2">
                    <Field label="Product description" hint="Show the short description on product cards">
                      <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-cream-300 bg-white/80 px-4 py-3 text-sm font-bold text-cocoa-700">
                        <input
                          type="checkbox"
                          checked={draft.showDescription}
                          onChange={(e) => setDraft((c) => ({ ...c, showDescription: e.target.checked }))}
                          className="h-4 w-4 accent-berry-500"
                        />
                        Show product description
                      </label>
                    </Field>
                  </div>
                </div>
              </div>

              <div className="border-t border-cream-200 pt-6">
                <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-lavender-700">Responsive Grid Columns</h3>
                <div className="mt-3 grid gap-4 sm:grid-cols-3">
                  {numberField('desktopColumns', 'Cards per row on desktop', '1–6 columns (≥1024px)')}
                  {numberField('tabletColumns', 'Cards per row on tablet', '1–3 columns (640–1023px)')}
                  {numberField('mobileColumns', 'Cards per row on mobile', '1–2 columns (<640px)')}
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="xl:col-span-5">
          <div className="paper-card sticky top-24 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LayoutGrid className="h-5 w-5 text-lavender-700" />
                <h2 className="font-display text-xl font-semibold text-cocoa-800">Live Preview</h2>
              </div>
              <span className="pill bg-lavender-100 text-lavender-700">Preview only</span>
            </div>
            <p className="mt-1 text-xs text-cocoa-500">
              {previewProduct ? 'Using a real product from your catalogue.' : 'Sample layout shown until you add a product.'}
            </p>

            <div className="mt-5 flex justify-center rounded-3xl border border-dashed border-cream-300 bg-cream-100/60 p-5">
              <div className="pointer-events-none w-full max-w-sm" aria-label="Live product card preview">
                <ProductCard product={preview} settings={effective} />
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-cocoa-500">
              Saved grid: {effective.mobileColumns} {effective.mobileColumns === 1 ? 'card' : 'cards'} per row on mobile,{' '}
              {effective.tabletColumns} on tablet, {effective.desktopColumns} on desktop, {effective.cardGap}px gap. Only the store owner
              can save these settings; customers can only view them.
            </p>
          </div>
        </aside>
      </div>
    </AdminLayout>
  );
}
