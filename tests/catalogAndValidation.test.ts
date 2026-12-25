import { describe, expect, it } from 'vitest';
import { applyProductFilters } from '../src/services/products';
import { demoProducts } from '../src/data/demoCatalog';
import { discountPercent, effectivePrice, isValidIndianMobile, normalizePhone } from '../src/lib/format';
import { validateCheckout, validateContact, validateProduct, validateRegistration } from '../src/lib/validation';

describe('Catalog filtering and pricing', () => {
  it('matches the SQL seed catalog (8 categories, 16 products, art paths)', () => {
    expect(demoProducts).toHaveLength(16);
    expect(new Set(demoProducts.map((p) => p.category_id)).size).toBe(8);
    demoProducts.forEach((p) => expect(p.image_url).toMatch(/^\/art\/product-\d{2}\.svg$/));
    expect(demoProducts.filter((p) => p.stock < 1)).toHaveLength(1);
  });

  it('uses discount price when valid and computes discount percent', () => {
    const discounted = demoProducts[0];
    expect(effectivePrice(discounted)).toBe(649);
    expect(discountPercent(discounted)).toBe(19);
    expect(effectivePrice({ price: 500, discount_price: 600 })).toBe(500);
    expect(discountPercent({ price: 500, discount_price: 600 })).toBeNull();
  });

  it('filters by search, category and sorts by price', () => {
    const all = applyProductFilters(demoProducts, {});
    expect(all).toHaveLength(15); // excludes the out-of-stock item
    const search = applyProductFilters(demoProducts, { search: 'crochet' });
    expect(search.length).toBeGreaterThan(0);
    expect(search.every((p) => p.name.toLowerCase().includes('crochet') || p.short_description.toLowerCase().includes('crochet') || (p.tags ?? []).includes('crochet'))).toBe(true);
    const byCat = applyProductFilters(demoProducts, { categorySlug: 'greeting-cards' });
    expect(byCat).toHaveLength(2);
    const asc = applyProductFilters(demoProducts, { sort: 'price-asc' });
    expect(asc.map(effectivePrice)).toEqual([...asc.map(effectivePrice)].sort((a, b) => a - b));
  });
});

describe('Input validation', () => {
  it('validates Indian mobile numbers', () => {
    expect(isValidIndianMobile('9876543210')).toBe(true);
    expect(isValidIndianMobile('+91 98765 43210')).toBe(true);
    expect(normalizePhone('+91 98765 43210')).toBe('9876543210');
    expect(isValidIndianMobile('1234567890')).toBe(false);
    expect(isValidIndianMobile('98765')).toBe(false);
  });

  it('rejects incomplete checkout details and accepts valid ones', () => {
    const invalid = validateCheckout({
      customer_name: 'A',
      customer_mobile: '123',
      customer_email: 'bad-email',
      delivery_address: 'short',
      items: [{ product_id: 'p1', quantity: 0 }],
    });
    expect(invalid.valid).toBe(false);
    expect(Object.keys(invalid.errors)).toContain('customer_mobile');
    expect(Object.keys(invalid.errors)).toContain('delivery_address');

    const valid = validateCheckout({
      customer_name: 'Priya Sharma',
      customer_mobile: '9876543210',
      customer_email: 'priya@example.com',
      delivery_address: '12 Rose Lane, Indiranagar, Bengaluru, Karnataka 560038',
      items: [{ product_id: '11111111-1111-4111-8111-111111111111', quantity: 2 }],
    });
    expect(valid.valid).toBe(true);
  });

  it('rejects invalid product prices and registration/contact inputs', () => {
    expect(validateProduct({ name: 'Bouquet', price: 100, discount_price: 150, stock: 2 }).valid).toBe(false);
    expect(validateProduct({ name: 'Bouquet', price: 100, discount_price: 80, stock: 2 }).valid).toBe(true);
    expect(validateRegistration({ full_name: 'A', email: 'x', password: '123', phone: '0000000000' }).valid).toBe(false);
    expect(validateContact({ name: 'Priya', email: 'p@example.com', message: 'hi' }).valid).toBe(false);
  });
});
