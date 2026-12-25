// CRAFTBERRY - Google Sheets sync backend (zero extra dependencies, Node 18+)
// Authenticated via webhook shared secret or an owner Supabase Auth bearer token.
// Uses the Google service-account JWT -> OAuth2 flow and Sheets API v4.

import { createSign, createHash, timingSafeEqual } from 'node:crypto';

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
const RETRY_DELAYS_MS = [500, 1000]; // up to 3 attempts total

export const SHEET_HEADERS = Object.freeze([
  'Order ID',
  'Customer Name',
  'Mobile Number',
  'Email',
  'Product Name',
  'Quantity',
  'Amount',
  'Delivery Address',
  'Payment Status',
  'Order Status',
  'Order Date',
  'Last Updated',
]);

function truncate(value, max = 500) {
  return String(value ?? '').slice(0, max);
}

function formatDate(value) {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString();
  const str = String(value);
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? str : parsed.toISOString();
}

/**
 * Map one order (with its items[]) to a single spreadsheet row.
 * Exported for reuse and unit testing.
 */
export function buildSheetRow(order) {
  const o = order && typeof order === 'object' ? order : {};
  const items = Array.isArray(o.items) ? o.items : [];
  const productNames = items
    .map((item) => String(item?.product_name ?? '').trim())
    .filter(Boolean)
    .join(', ');
  const quantity = items.reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0);

  return {
    'Order ID': String(o.order_id ?? ''),
    'Customer Name': String(o.customer_name ?? ''),
    'Mobile Number': String(o.customer_mobile ?? ''),
    Email: o.customer_email == null ? '' : String(o.customer_email),
    'Product Name': productNames,
    Quantity: quantity,
    Amount: Number(o.total_amount ?? 0) || 0,
    'Delivery Address': String(o.delivery_address ?? ''),
    'Payment Status': String(o.payment_status ?? ''),
    'Order Status': String(o.order_status ?? ''),
    'Order Date': formatDate(o.ordered_at),
    'Last Updated': formatDate(o.updated_at),
  };
}

function rowToValues(row) {
  return SHEET_HEADERS.map((header) => row[header] ?? '');
}

function setCors(req, res) {
  const origin = String(req.headers?.origin || '');
  const isLocalOrigin = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(origin);
  res.setHeader?.('Access-Control-Allow-Origin', origin && isLocalOrigin ? origin : '*');
  res.setHeader?.('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader?.(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, apikey, x-craftberry-webhook-secret'
  );
  res.setHeader?.('Access-Control-Max-Age', '86400');
  res.setHeader?.('Vary', 'Origin');
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader?.('Content-Type', 'application/json; charset=utf-8');
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(status).json(payload);
  }
  return res.end(JSON.stringify(payload));
}

async function readBody(req) {
  // Node http server shim (server/dev-api.mjs) and Vercel may provide a parsed body.
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return req.body.trim() ? JSON.parse(req.body) : {};
    }
    // Web Request style body stream
    if (typeof req.body === 'object' && typeof req.body.getReader === 'function') {
      return req.json();
    }
    return req.body;
  }
  if (typeof req.json === 'function') return req.json();

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

function safeEqual(a, b) {
  const digestA = createHash('sha256').update(String(a)).digest();
  const digestB = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(digestA, digestB);
}

function readConfig() {
  const rawKey = String(process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim();
  const privateKey =
    (rawKey.startsWith('"') && rawKey.endsWith('"')) ||
    (rawKey.startsWith("'") && rawKey.endsWith("'"))
      ? rawKey.slice(1, -1).replace(/\\n/g, '\n').trim()
      : rawKey;

  return {
    supabaseUrl: (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, ''),
    serviceKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
    anonKey: (process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '').trim(),
    ownerEmail: (process.env.OWNER_EMAIL || '').trim(),
    webhookSecret: process.env.CRAFTBERRY_WEBHOOK_SECRET || '',
    serviceAccountEmail: (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '').trim(),
    privateKey,
    sheetId: (process.env.GOOGLE_SHEET_ID || '').trim(),
    sheetName: (process.env.GOOGLE_SHEET_NAME || 'Orders').trim() || 'Orders',
  };
}

async function isAuthorized(req, config) {
  // 1) Shared secret sent by Supabase Database Webhooks
  const providedSecret = req.headers?.['x-craftberry-webhook-secret'];
  if (
    config.webhookSecret &&
    typeof providedSecret === 'string' &&
    safeEqual(providedSecret, config.webhookSecret)
  ) {
    return true;
  }

  // 2) Owner Supabase Auth access token from the Owner Dashboard
  const bearer = /^Bearer\s+(.+)$/i.exec(String(req.headers?.authorization || '').trim())?.[1]?.trim();
  if (!bearer || !config.supabaseUrl || !config.anonKey || !config.ownerEmail) return false;

  try {
    const response = await fetch(`${config.supabaseUrl}/auth/v1/user`, {
      headers: { apikey: config.anonKey, Authorization: `Bearer ${bearer}` },
    });
    if (!response.ok) return false;
    const user = await response.json();
    return String(user?.email || '').trim().toLowerCase() === config.ownerEmail.toLowerCase();
  } catch (error) {
    console.error('[sheets-sync] Owner token verification failed:', error.message);
    return false;
  }
}

/** Retry up to 3 attempts with 500ms / 1000ms backoff on 429, 5xx, network errors. */
async function withRetry(operation) {
  let lastError;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const status = error?.status;
      const retryable = status === undefined || status === 429 || (status >= 500 && status < 600);
      if (!retryable || attempt === RETRY_DELAYS_MS.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
    }
  }
  throw lastError;
}

function base64urlJson(value) {
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

function createGoogleClient(config) {
  const sheetRef = `'${config.sheetName.replace(/'/g, "''")}'`;
  const valuesBase = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.sheetId)}/values`;
  const a1 = (range) => `${sheetRef}!${range}`;

  async function accessToken() {
    return withRetry(async () => {
      let assertion;
      try {
        const now = Math.floor(Date.now() / 1000);
        const header = base64urlJson({ alg: 'RS256', typ: 'JWT' });
        const payload = base64urlJson({
          iss: config.serviceAccountEmail,
          scope: SHEETS_SCOPE,
          aud: GOOGLE_TOKEN_URL,
          iat: now,
          exp: now + 3600,
        });
        const signature = createSign('RSA-SHA256')
          .update(`${header}.${payload}`)
          .sign(config.privateKey, 'base64url');
        assertion = `${header}.${payload}.${signature}`;
      } catch (error) {
        const err = new Error(`Unable to sign Google service account JWT: ${error.message}`);
        err.status = 400;
        throw err;
      }

      const response = await fetch(GOOGLE_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion,
        }),
      });
      const text = await response.text();
      if (!response.ok) {
        const err = new Error(`Google OAuth token request failed (${response.status}): ${text.slice(0, 300)}`);
        err.status = response.status;
        throw err;
      }

      let data;
      try {
        data = JSON.parse(text);
      } catch {
        const err = new Error('Google OAuth token response was not valid JSON');
        err.status = 502;
        throw err;
      }
      if (!data.access_token) {
        const err = new Error('Google OAuth token response did not include an access_token');
        err.status = 502;
        throw err;
      }
      return data.access_token;
    });
  }

  async function googleFetch(url, options, token) {
    return withRetry(async () => {
      const response = await fetch(url, {
        ...options,
        headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
      });
      const text = await response.text();
      if (!response.ok) {
        const err = new Error(`Google Sheets API error (${response.status}): ${text.slice(0, 300)}`);
        err.status = response.status;
        throw err;
      }
      return text ? JSON.parse(text) : {};
    });
  }

  return {
    accessToken,
    getValues(range, token) {
      return googleFetch(`${valuesBase}/${a1(range)}`, { method: 'GET' }, token);
    },
    putValues(range, values, token) {
      return googleFetch(
        `${valuesBase}/${a1(range)}?valueInputOption=USER_ENTERED`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ values }),
        },
        token
      );
    },
    appendValues(range, values, token) {
      return googleFetch(
        `${valuesBase}/${a1(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ values }),
        },
        token
      );
    },
  };
}

function createSupabaseClient(config) {
  async function request(path, options = {}) {
    const response = await fetch(`${config.supabaseUrl}${path}`, {
      ...options,
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
        ...(options.headers || {}),
      },
    });
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`Supabase request failed (${response.status}): ${text.slice(0, 300)}`);
    }
    return text ? JSON.parse(text) : null;
  }

  return {
    async getOrder(orderId) {
      const rows = await request(
        `/rest/v1/orders?order_id=eq.${encodeURIComponent(orderId)}&select=*,order_items(*)`
      );
      return Array.isArray(rows) ? rows[0] || null : null;
    },
    async getAllOrders() {
      const rows = await request('/rest/v1/orders?select=*,order_items(*)&order=ordered_at.asc');
      return Array.isArray(rows) ? rows : [];
    },
    setSyncStatus(orderId, patch) {
      return request(`/rest/v1/orders?order_id=eq.${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    },
  };
}

/**
 * Read the sheet once and upsert orders by unique Order ID in column A.
 * Blank any duplicate rows found for the same Order ID.
 * Calls onOrderResult(orderId, error|null) after every single order attempt.
 */
async function syncOrders(orders, client, token, onOrderResult) {
  const readResult = await client.getValues('A1:L', token);
  let dataRows = [];

  if (!Array.isArray(readResult.values) || readResult.values.length === 0) {
    await client.appendValues('A1:L', [SHEET_HEADERS], token);
  } else {
    dataRows = readResult.values.slice(1); // row 1 is the header
  }

  const rowByOrderId = new Map();
  const duplicateRows = [];
  dataRows.forEach((cells, index) => {
    const id = String(cells?.[0] ?? '').trim();
    if (!id) return;
    if (!rowByOrderId.has(id)) rowByOrderId.set(id, index + 2); // 1-based sheet row
    else duplicateRows.push(index + 2);
  });

  for (const rowNum of duplicateRows) {
    await client.putValues(`A${rowNum}:L${rowNum}`, [Array(SHEET_HEADERS.length).fill('')], token);
  }

  const seen = new Set();
  let synced = 0;

  for (const order of orders) {
    const values = rowToValues(buildSheetRow(order));
    const orderId = String(values[0] || '').trim();
    if (!orderId || seen.has(orderId)) continue;
    seen.add(orderId);

    try {
      if (rowByOrderId.has(orderId)) {
        const rowNum = rowByOrderId.get(orderId);
        await client.putValues(`A${rowNum}:L${rowNum}`, [values], token);
      } else {
        await client.appendValues('A1:L', [values], token);
        const nextRow = dataRows.length + 2;
        rowByOrderId.set(orderId, nextRow);
        dataRows.push(values);
      }
      synced += 1;
      if (onOrderResult) await onOrderResult(orderId, null);
    } catch (error) {
      if (onOrderResult) await onOrderResult(orderId, error);
      else throw error;
    }
  }

  return synced;
}

/** Avoid webhook loops when our own sync-status PATCH triggers another UPDATE event. */
function isSyncStatusOnlyUpdate(record, oldRecord) {
  if (!record || !oldRecord) return false;
  const metadataKeys = new Set([
    'sheets_sync_status',
    'sheets_synced_at',
    'sheets_sync_error',
    'updated_at',
  ]);
  const keys = new Set([...Object.keys(record), ...Object.keys(oldRecord)]);
  for (const key of keys) {
    if (metadataKeys.has(key)) continue;
    if (String(record[key] ?? '') !== String(oldRecord[key] ?? '')) return false;
  }
  return true;
}

/**
 * Vercel serverless handler and local dev API endpoint.
 * Accepts Supabase webhook payloads or { action: 'upsert' | 'sync-all' | 'row' }.
 */
export async function handleSheetsSync(req, res) {
  setCors(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  const config = readConfig();
  let body;
  try {
    body = await readBody(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid JSON body' });
  }
  if (!body || typeof body !== 'object') body = {};

  if (!(await isAuthorized(req, config))) {
    return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
  }

  if (!config.serviceAccountEmail || !config.privateKey || !config.sheetId) {
    return sendJson(res, 503, {
      ok: false,
      configured: false,
      error: 'Google Sheets credentials are not configured',
    });
  }
  if (!config.supabaseUrl || !config.serviceKey) {
    return sendJson(res, 503, {
      ok: false,
      configured: false,
      error: 'Supabase credentials are not configured',
    });
  }

  const sheets = createGoogleClient(config);
  const supabase = createSupabaseClient(config);
  let orders = [];

  try {
    if (body.table === 'orders' && body.record?.order_id) {
      if (body.type === 'UPDATE' && isSyncStatusOnlyUpdate(body.record, body.old_record)) {
        return sendJson(res, 200, {
          ok: true,
          configured: true,
          synced: 0,
          orderId: String(body.record.order_id),
          message: 'Skipped sync-metadata-only order update',
        });
      }
      const full = await supabase.getOrder(String(body.record.order_id));
      if (!full) {
        return sendJson(res, 404, {
          ok: false,
          configured: true,
          error: `Order ${body.record.order_id} not found`,
        });
      }
      orders = [full];
    } else if (body.action === 'upsert') {
      const orderId = String(body.orderId || body.order_id || '').trim();
      if (!orderId) {
        return sendJson(res, 400, { ok: false, configured: true, error: 'orderId is required' });
      }
      const full = await supabase.getOrder(orderId);
      if (!full) {
        return sendJson(res, 404, { ok: false, configured: true, error: `Order ${orderId} not found` });
      }
      orders = [full];
    } else if (body.action === 'sync-all') {
      const all = await supabase.getAllOrders();
      const byId = new Map();
      for (const order of all) {
        if (order?.order_id && !byId.has(order.order_id)) byId.set(order.order_id, order);
      }
      orders = [...byId.values()];
    } else if (body.action === 'row' && body.order?.order_id) {
      orders = [body.order];
    } else {
      return sendJson(res, 400, {
        ok: false,
        configured: true,
        error: 'Unsupported payload. Expected an orders webhook or action: upsert, sync-all, row.',
      });
    }
  } catch (error) {
    return sendJson(res, 500, { ok: false, configured: true, error: truncate(error.message) });
  }

  let synced = 0;
  let lastOrderId = null;
  const failures = [];

  try {
    const token = await sheets.accessToken();
    synced = await syncOrders(orders, sheets, token, async (orderId, error) => {
      lastOrderId = orderId;
      if (!error) {
        await supabase.setSyncStatus(orderId, {
          sheets_sync_status: 'Synced',
          sheets_synced_at: new Date().toISOString(),
          sheets_sync_error: null,
        });
      } else {
        const message = truncate(error.message || String(error));
        failures.push(`${orderId}: ${message}`);
        try {
          await supabase.setSyncStatus(orderId, {
            sheets_sync_status: 'Failed',
            sheets_sync_error: message,
          });
        } catch (statusError) {
          console.error('[sheets-sync] Could not record sync failure:', statusError.message);
        }
      }
    });
  } catch (error) {
    const message = truncate(error.message || String(error));
    // Never delete or invalidate orders; only record the sync failure.
    await Promise.allSettled(
      orders.map((order) =>
        order?.order_id
          ? supabase.setSyncStatus(order.order_id, {
              sheets_sync_status: 'Failed',
              sheets_sync_error: message,
            })
          : Promise.resolve()
      )
    );
    return sendJson(res, 500, { ok: false, configured: true, error: message });
  }

  if (failures.length > 0) {
    return sendJson(res, 500, {
      ok: false,
      configured: true,
      synced,
      orderId: lastOrderId,
      error: truncate(failures.join(' | ')),
    });
  }

  return sendJson(res, 200, {
    ok: true,
    configured: true,
    synced,
    orderId: lastOrderId,
    message:
      synced === 1
        ? `Order ${lastOrderId} synced to Google Sheets.`
        : `${synced} order(s) synced to Google Sheets.`,
  });
}
