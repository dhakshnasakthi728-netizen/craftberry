import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { handleSheetsSync, buildSheetRow, SHEET_HEADERS } from '../api/_sheetsSync.mjs';

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(name, value) { this.headers[name] = value; },
    end(payload) { if (payload !== undefined) this.body = payload; return this; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = JSON.stringify(payload); return this; },
  };
}

describe('Google Sheets backend helper', () => {
  it('uses the exact required column headers', () => {
    expect(SHEET_HEADERS).toEqual([
      'Order ID', 'Customer Name', 'Mobile Number', 'Email', 'Product Name',
      'Quantity', 'Amount', 'Delivery Address', 'Payment Status', 'Order Status',
      'Order Date', 'Last Updated',
    ]);
  });

  it('maps one order + items into one deduplicated row', () => {
    const row = buildSheetRow({
      order_id: 'CB1001',
      customer_name: 'Priya',
      customer_mobile: '9876543210',
      customer_email: 'priya@example.com',
      delivery_address: '12 Rose Lane, Bengaluru',
      payment_status: 'Unpaid',
      order_status: 'Shipped',
      total_amount: 500,
      ordered_at: '2026-01-01T10:00:00Z',
      updated_at: '2026-01-02T10:00:00Z',
      items: [
        { product_name: 'Handmade Flower Bouquet', quantity: 2 },
        { product_name: 'Resin Keychain', quantity: 1 },
      ],
    });
    expect(row['Order ID']).toBe('CB1001');
    expect(row['Product Name']).toBe('Handmade Flower Bouquet, Resin Keychain');
    expect(row.Quantity).toBe(3);
    expect(row.Amount).toBe(500);
    expect(row['Order Status']).toBe('Shipped');
  });
});

describe('Google Sheets sync endpoint security & configuration', () => {
  const savedEnv = { ...process.env };
  beforeEach(() => {
    delete process.env.CRAFTBERRY_WEBHOOK_SECRET;
    delete process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    delete process.env.GOOGLE_PRIVATE_KEY;
    delete process.env.GOOGLE_SHEET_ID;
  });
  afterEach(() => {
    process.env = { ...savedEnv };
  });

  it('rejects unauthorized requests with 401', async () => {
    const res = mockRes();
    await handleSheetsSync({ method: 'POST', headers: {}, body: { action: 'sync-all' } }, res);
    expect(res.statusCode).toBe(401);
  });

  it('returns 503 configured:false when Google credentials are missing, without invalidating orders', async () => {
    process.env.CRAFTBERRY_WEBHOOK_SECRET = 'test-secret';
    const res = mockRes();
    await handleSheetsSync(
      { method: 'POST', headers: { 'x-craftberry-webhook-secret': 'test-secret' }, body: { action: 'sync-all' } },
      res
    );
    expect(res.statusCode).toBe(503);
    expect(JSON.parse(res.body).configured).toBe(false);
  });

  it('responds 204 to CORS preflight', async () => {
    const res = mockRes();
    await handleSheetsSync({ method: 'OPTIONS', headers: { origin: 'http://localhost:5173' } }, res);
    expect(res.statusCode).toBe(204);
  });
});
