// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProductCard } from '../src/components/craft/ProductCard';
import { ProductGrid } from '../src/components/craft/ProductGrid';
import { CartProvider } from '../src/context/CartContext';
import { ToastProvider } from '../src/context/ToastContext';
import {
  DEFAULT_PRODUCT_CARD_SETTINGS,
  normalizeProductCardSettings,
  type ProductCardSettings,
} from '../src/services/productCardSettings';
import type { Product } from '../src/types';

const product: Product = {
  id: 'p1',
  name: 'Crochet Rose Bouquet',
  slug: 'crochet-rose-bouquet',
  short_description: 'Handmade yarn roses',
  description: 'Full description',
  price: 499,
  discount_price: null,
  category_id: null,
  image_url: '/art/product-01.svg',
  stock: 4,
  is_available: true,
  is_featured: true,
  is_bestseller: false,
  is_new_arrival: false,
  tags: [],
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

function renderCard(settings?: ProductCardSettings) {
  return render(
    <ToastProvider>
      <CartProvider>
        <MemoryRouter>
          <ProductGrid settings={settings}>
            <ProductCard product={product} settings={settings} />
          </ProductGrid>
        </MemoryRouter>
      </CartProvider>
    </ToastProvider>
  );
}

describe('Product card settings normalization', () => {
  it('defaults preserve the original CraftBerry card design', () => {
    expect(normalizeProductCardSettings(null)).toEqual(DEFAULT_PRODUCT_CARD_SETTINGS);
    expect(DEFAULT_PRODUCT_CARD_SETTINGS).toMatchObject({
      cardWidth: 0,
      cardHeight: 0,
      imageHeight: 0,
      imageAspectRatio: '1 / 1',
      imageFit: 'cover',
      titleFontSize: 18,
      showDescription: true,
      priceFontSize: 20,
      borderRadius: 24,
      cardGap: 24,
      cardPadding: 20,
      desktopColumns: 4,
      mobileColumns: 1,
    });
  });

  it('clamps out-of-range numbers and rejects invalid enum values', () => {
    const normalized = normalizeProductCardSettings({
      cardWidth: 9999,
      cardHeight: -40,
      imageHeight: 'not-a-number',
      imageAspectRatio: 'invalid',
      imageFit: 'fill',
      titleFontSize: 99,
      showDescription: 'no',
      priceFontSize: 2,
      borderRadius: 500,
      cardGap: 1,
      cardPadding: 100,
      desktopColumns: 12,
      mobileColumns: 0,
    });
    expect(normalized).toEqual({
      cardWidth: 480,
      cardHeight: 0,
      imageHeight: 0,
      imageAspectRatio: '1 / 1',
      imageFit: 'cover',
      titleFontSize: 32,
      showDescription: true,
      priceFontSize: 14,
      borderRadius: 48,
      cardGap: 8,
      cardPadding: 40,
      desktopColumns: 6,
      mobileColumns: 1,
    });
  });
});

describe('Product card and grid styling', () => {
  afterEach(() => cleanup());

  it('applies custom settings to the card and grid', () => {
    const custom: ProductCardSettings = {
      ...DEFAULT_PRODUCT_CARD_SETTINGS,
      cardWidth: 320,
      cardHeight: 460,
      imageHeight: 220,
      imageAspectRatio: '4 / 3',
      imageFit: 'contain',
      titleFontSize: 24,
      showDescription: false,
      priceFontSize: 28,
      borderRadius: 12,
      cardGap: 36,
      cardPadding: 16,
      desktopColumns: 3,
      mobileColumns: 2,
    };
    const { container } = renderCard(custom);

    const grid = container.querySelector('.product-grid') as HTMLElement;
    expect(grid.style.getPropertyValue('--cb-desktop-cols')).toBe('3');
    expect(grid.style.getPropertyValue('--cb-mobile-cols')).toBe('2');
    expect(grid.style.getPropertyValue('--cb-gap')).toBe('36px');

    const card = container.querySelector('article') as HTMLElement;
    expect(card.style.borderRadius).toBe('12px');
    expect(card.style.width).toBe('320px');
    expect(card.style.minHeight).toBe('460px');
    expect(card.style.justifySelf).toBe('center');
    expect(screen.queryByText('Handmade yarn roses')).toBeNull();

    const title = screen.getByRole('heading', { name: 'Crochet Rose Bouquet' });
    expect(title.style.fontSize).toBe('24px');
    expect((title.closest('div') as HTMLElement).style.padding).toBe('16px');

    const price = screen.getByText('₹499');
    expect(price.style.fontSize).toBe('28px');

    const image = screen.getByRole('img', { name: 'Crochet Rose Bouquet' });
    expect(image.style.objectFit).toBe('contain');
    expect((image.parentElement as HTMLElement).style.height).toBe('220px');
  });

  it('follows the selected aspect ratio when image height is automatic', () => {
    const { container } = renderCard({
      ...DEFAULT_PRODUCT_CARD_SETTINGS,
      imageAspectRatio: '16 / 9',
      imageFit: 'cover',
    });
    const image = screen.getByRole('img', { name: 'Crochet Rose Bouquet' });
    expect(image.style.objectFit).toBe('cover');
    expect((image.parentElement as HTMLElement).style.aspectRatio).toBe('16 / 9');
    expect(screen.getByText('Handmade yarn roses')).toBeTruthy();
    expect(container.querySelector('article')?.style.width).toBe('');
  });
});
