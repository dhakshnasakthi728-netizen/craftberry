import { describe, expect, it } from 'vitest';
import {
  buildCustomerStatusMessage,
  buildOwnerOrderMessage,
  buildWhatsAppLink,
  normalizeWhatsAppNumber,
  ownerOrderWhatsAppLink,
} from '../src/services/whatsapp';

const sampleOrder = {
  id: 'uuid-1',
  order_id: 'CB1001',
  customer_name: 'Priya',
  customer_mobile: '9876543210',
  total_amount: 500,
  order_status: 'Shipped' as const,
  items: [
    {
      id: 'item-1',
      order_id: 'uuid-1',
      product_id: 'prod-1',
      product_name: 'Handmade Flower Bouquet',
      unit_price: 250,
      quantity: 2,
      line_total: 500,
    },
  ],
};

describe('WhatsApp Click-to-Chat generation', () => {
  it('builds the owner new-order message with required fields', () => {
    const msg = buildOwnerOrderMessage(sampleOrder);
    expect(msg).toContain('NEW CRAFTBERRY ORDER!');
    expect(msg).toContain('Order ID: CB1001');
    expect(msg).toContain('Customer: Priya');
    expect(msg).toContain('Product: Handmade Flower Bouquet');
    expect(msg).toContain('Quantity: 2');
    expect(msg).toContain('Total: ₹500');
    expect(msg).toContain('Please check your Craftberry dashboard.');
  });

  it('builds the customer status message with name, order ID, product and status', () => {
    const msg = buildCustomerStatusMessage(sampleOrder);
    expect(msg).toContain('Hello Priya!');
    expect(msg).toContain('order #CB1001');
    expect(msg).toContain('Handmade Flower Bouquet');
    expect(msg).toContain('Updated Status: SHIPPED');
    expect(msg).toContain('Team Craftberry ❤️');
  });

  it('normalizes Indian mobile numbers and URL-encodes messages', () => {
    expect(normalizeWhatsAppNumber('9876543210')).toBe('919876543210');
    expect(normalizeWhatsAppNumber('+91 98765 43210')).toBe('919876543210');
    const link = buildWhatsAppLink('9876543210', 'Hello Craftberry! ❤️');
    expect(link).toBe('https://wa.me/919876543210?text=Hello%20Craftberry!%20%E2%9D%A4%EF%B8%8F');
  });

  it('uses the business owner WhatsApp number for new-order links', () => {
    const link = ownerOrderWhatsAppLink(sampleOrder);
    expect(link.startsWith('https://wa.me/919385701625?text=')).toBe(true);
    expect(decodeURIComponent(link)).toContain('Order ID: CB1001');
  });
});
