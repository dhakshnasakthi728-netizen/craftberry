import { useState, type FormEvent } from 'react';
import { Edit3, ImagePlus, Plus, Search, Trash2 } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { AdminHeader } from './AdminHeader';
import { useOwnerData } from './useOwnerData';
import { effectivePrice, formatINR } from '../lib/format';
import { validateProduct } from '../lib/validation';
import { errorMessage } from '../services/supabase';
import {
  createProduct,
  deleteProduct,
  updateProduct,
  uploadProductImage,
  type ProductPayload,
} from '../services/products';
import { useToast } from '../context/ToastContext';
import type { Product } from '../types';
import { Button } from '../components/ui/Button';
import { ErrorState, Loader, Modal } from '../components/ui/Feedback';
import { Field, Input, Select, Textarea } from '../components/ui/FormFields';
import { ProductImage } from '../components/craft/ProductImage';

const emptyForm: ProductPayload = {
  name: '',
  short_description: '',
  description: '',
  price: 0,
  discount_price: null,
  category_id: null,
  image_url: null,
  stock: 0,
  is_available: true,
  is_featured: false,
  is_bestseller: false,
  is_new_arrival: true,
  tags: [],
};

export default function ManageProducts() {
  const { data, loading, error, reload } = useOwnerData();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductPayload>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      name: product.name,
      short_description: product.short_description,
      description: product.description,
      price: product.price,
      discount_price: product.discount_price,
      category_id: product.category_id,
      image_url: product.image_url,
      stock: product.stock,
      is_available: product.is_available,
      is_featured: product.is_featured,
      is_bestseller: product.is_bestseller,
      is_new_arrival: product.is_new_arrival,
      tags: product.tags ?? [],
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleImage = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadProductImage(file);
      setForm((f) => ({ ...f, image_url: url }));
      toast.success('Photo uploaded to Supabase Storage');
    } catch (err) {
      toast.error('Upload failed', errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const result = validateProduct(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const payload: ProductPayload = {
        ...form,
        price: Number(form.price),
        discount_price: form.discount_price === null || form.discount_price === undefined ? null : Number(form.discount_price),
        stock: Number(form.stock),
        category_id: form.category_id || null,
      };
      if (editing) await updateProduct(editing.id, payload);
      else await createProduct(payload);
      toast.success(editing ? 'Product updated ✨' : 'New product added 🧶');
      setModalOpen(false);
      await reload();
    } catch (err) {
      toast.error('Could not save product', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await deleteProduct(deleting.id);
      toast.success('Product deleted');
      setDeleting(null);
      await reload();
    } catch (err) {
      toast.error('Could not delete product', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const filtered = (data?.products ?? []).filter((p) =>
    !search.trim() || p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <AdminLayout>
      <AdminHeader
        eyebrow="Your Handmade Catalogue"
        title="Manage Products"
        subtitle="Add new creations, change prices, update stock, upload photos or mark items unavailable."
        action={
          <Button icon={<Plus className="h-4 w-4" />} onClick={openAdd}>Add Product</Button>
        }
      />

      <div className="paper-card mb-6 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products by name" className="pl-11" />
        </div>
      </div>

      {loading && <Loader label="Loading your products…" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && filtered.length === 0 && (
        <div className="paper-card py-14 text-center text-sm text-cocoa-600">No products found. Click “Add Product” to create your first creation.</div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product) => (
            <div key={product.id} className="paper-card flex flex-col overflow-hidden p-4">
              <ProductImage src={product.image_url} alt={product.name} className="aspect-[4/3] w-full rounded-2xl" />
              <div className="mt-3 flex-1">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-lavender-700">{product.category?.name ?? 'Uncategorized'}</p>
                <h3 className="mt-1 font-display text-lg font-semibold text-cocoa-800">{product.name}</h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-bold text-berry-600">{formatINR(effectivePrice(product))}</span>
                  {product.discount_price && <span className="text-xs text-cocoa-400 line-through">{formatINR(product.price)}</span>}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold">
                  <span className={`pill border ${product.is_available && product.stock > 0 ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
                    {product.is_available && product.stock > 0 ? `In Stock (${product.stock})` : 'Unavailable'}
                  </span>
                  {product.is_featured && <span className="pill bg-berry-50 text-berry-600">Featured</span>}
                  {product.is_bestseller && <span className="pill bg-peach-100 text-peach-500">Best Seller</span>}
                  {product.is_new_arrival && <span className="pill bg-lavender-100 text-lavender-700">New</span>}
                </div>
              </div>
              <div className="mt-4 flex gap-2 border-t border-cream-200 pt-3">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(product)} icon={<Edit3 className="h-3.5 w-3.5" />}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleting(product)} icon={<Trash2 className="h-3.5 w-3.5" />}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add New Product'} maxWidth="max-w-2xl">
        <form onSubmit={save} className="space-y-4" noValidate>
          <Field label="Product Name" required error={errors.name}>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Blush Rose Crochet Bouquet" error={errors.name} />
          </Field>
          <Field label="Short Description">
            <Input value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} placeholder="One-line summary shown on product cards" />
          </Field>
          <Field label="Full Description">
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell customers about materials, size and care…" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Price (₹)" required error={errors.price}>
              <Input type="number" min="1" step="1" value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} error={errors.price} />
            </Field>
            <Field label="Discount Price (₹)" error={errors.discount_price} hint="Optional">
              <Input type="number" min="1" step="1" value={form.discount_price ?? ''} onChange={(e) => setForm({ ...form, discount_price: e.target.value === '' ? null : Number(e.target.value) })} error={errors.discount_price} />
            </Field>
            <Field label="Stock Quantity" required error={errors.stock}>
              <Input type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} error={errors.stock} />
            </Field>
          </div>

          <Field label="Category">
            <Select value={form.category_id ?? ''} onChange={(e) => setForm({ ...form, category_id: e.target.value || null })}>
              <option value="">Uncategorized</option>
              {(data?.categories ?? []).map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </Select>
          </Field>

          <div>
            <span className="field-label">Product Image</span>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-cream-300 bg-white px-4 py-2 text-xs font-bold text-cocoa-700 hover:border-berry-300 hover:text-berry-600">
                <ImagePlus className="h-4 w-4" />
                {uploading ? 'Uploading…' : 'Upload Photo'}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" className="hidden" onChange={(e) => handleImage(e.target.files?.[0])} />
              </label>
              <Input value={form.image_url ?? ''} onChange={(e) => setForm({ ...form, image_url: e.target.value || null })} placeholder="Or paste an image URL" className="flex-1" />
            </div>
            {form.image_url && <img src={form.image_url} alt="Preview" className="mt-3 h-28 w-28 rounded-2xl object-cover" />}
            <p className="mt-1 text-[11px] text-cocoa-400">Uploads go to your free Supabase Storage bucket “product-images” (max 5 MB).</p>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-cream-100 p-4 text-sm sm:grid-cols-4">
            {([
              ['is_available', 'Available'],
              ['is_featured', 'Featured'],
              ['is_bestseller', 'Best Seller'],
              ['is_new_arrival', 'New Arrival'],
            ] as const).map(([field, label]) => (
              <label key={field} className="flex items-center gap-2 font-bold text-cocoa-700">
                <input
                  type="checkbox"
                  checked={Boolean(form[field])}
                  onChange={(e) => setForm({ ...form, [field]: e.target.checked })}
                  className="h-4 w-4 accent-berry-500"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Add Product'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete Product?">
        <p className="text-sm text-cocoa-600">
          Are you sure you want to delete <strong>{deleting?.name}</strong>? Past order records keep their item names, but this product will be removed from the shop.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="danger" loading={saving} onClick={confirmDelete}>Delete Product</Button>
        </div>
      </Modal>
    </AdminLayout>
  );
}
