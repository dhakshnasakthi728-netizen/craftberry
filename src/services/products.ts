import { slugify } from '../lib/format';
import { demoCategories, demoProducts } from '../data/demoCatalog';
import { isPreviewMode } from '../lib/env';
import type { Category, Product } from '../types';
import { errorMessage, requireSupabase } from './supabase';

export interface ProductFilters {
  search?: string;
  categorySlug?: string;
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'newest';
  featured?: boolean;
  bestseller?: boolean;
  newArrival?: boolean;
  includeUnavailable?: boolean;
}

function effective(p: Product): number {
  return p.discount_price && p.discount_price > 0 && p.discount_price < p.price ? p.discount_price : p.price;
}

export function applyProductFilters(products: Product[], filters: ProductFilters): Product[] {
  let list = filters.includeUnavailable ? [...products] : products.filter((p) => p.is_available && p.stock > 0);
  if (filters.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        (p.category?.name ?? '').toLowerCase().includes(q) ||
        (p.tags ?? []).some((tag) => tag.toLowerCase().includes(q))
    );
  }
  if (filters.categorySlug && filters.categorySlug !== 'all') {
    list = list.filter((p) => p.category?.slug === filters.categorySlug);
  }
  if (filters.featured) list = list.filter((p) => p.is_featured);
  if (filters.bestseller) list = list.filter((p) => p.is_bestseller);
  if (filters.newArrival) list = list.filter((p) => p.is_new_arrival);

  switch (filters.sort) {
    case 'price-asc':
      list.sort((a, b) => effective(a) - effective(b));
      break;
    case 'price-desc':
      list.sort((a, b) => effective(b) - effective(a));
      break;
    case 'newest':
      list.sort((a, b) => b.created_at.localeCompare(a.created_at));
      break;
    default:
      list.sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.name.localeCompare(b.name));
  }
  return list;
}

export async function getCategories(): Promise<Category[]> {
  if (isPreviewMode) return demoCategories;
  const client = requireSupabase();
  const { data, error } = await client
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name');
  if (error) throw new Error(errorMessage(error));
  return (data ?? []) as Category[];
}

export async function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  if (isPreviewMode) return applyProductFilters(demoProducts, filters);
  const client = requireSupabase();
  let query = client
    .from('products')
    .select('*, category:categories(id, name, slug)')
    .order('created_at', { ascending: false });
  if (!filters.includeUnavailable) query = query.eq('is_available', true);
  const { data, error } = await query;
  if (error) throw new Error(errorMessage(error));
  return applyProductFilters((data ?? []) as Product[], filters);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (isPreviewMode) return demoProducts.find((p) => p.slug === slug) ?? null;
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select('*, category:categories(id, name, slug)')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw new Error(errorMessage(error));
  return (data as Product | null) ?? null;
}

export async function getProductById(id: string): Promise<Product | null> {
  if (isPreviewMode) return demoProducts.find((p) => p.id === id) ?? null;
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .select('*, category:categories(id, name, slug)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(errorMessage(error));
  return (data as Product | null) ?? null;
}

export type ProductPayload = Pick<
  Product,
  | 'name'
  | 'short_description'
  | 'description'
  | 'price'
  | 'discount_price'
  | 'category_id'
  | 'image_url'
  | 'stock'
  | 'is_available'
  | 'is_featured'
  | 'is_bestseller'
  | 'is_new_arrival'
  | 'tags'
>;

function uniqueSlug(name: string): string {
  return `${slugify(name) || 'craft'}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .insert({ ...payload, slug: uniqueSlug(payload.name) })
    .select('*, category:categories(id, name, slug)')
    .single();
  if (error) throw new Error(errorMessage(error));
  return data as Product;
}

export async function updateProduct(id: string, payload: Partial<ProductPayload>): Promise<Product> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('products')
    .update(payload)
    .eq('id', id)
    .select('*, category:categories(id, name, slug)')
    .single();
  if (error) throw new Error(errorMessage(error));
  return data as Product;
}

export async function deleteProduct(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('products').delete().eq('id', id);
  if (error) throw new Error(errorMessage(error));
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];

/** Owner-only upload to Supabase Storage bucket `product-images`. */
export async function uploadProductImage(file: File): Promise<string> {
  const client = requireSupabase();
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Image must be 5 MB or smaller.');
  if (!ALLOWED_MIME.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, WEBP, GIF or SVG image.');
  }
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await client.storage.from('product-images').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  });
  if (error) throw new Error(errorMessage(error));
  const { data } = client.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}
