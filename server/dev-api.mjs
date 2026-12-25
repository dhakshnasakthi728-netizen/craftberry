// CRAFTBERRY - Local development API server (Node built-ins only)
// Loads .env / .env.local manually and exposes /api/health and /api/sheets-sync.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { handleSheetsSync } from '../api/_sheetsSync.mjs';

const projectRoot = path.resolve(import.meta.dirname, '..');

/** Simple KEY=VALUE parser. Never overrides variables already in process.env. */
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const separator = line.indexOf('=');
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim().replace(/^export\s+/, '');
    if (!key || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
    if (process.env[key] !== undefined) continue; // do not override existing env

    let value = line.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, ''); // strip inline comments
    }
    process.env[key] = value;
  }
}

loadEnvFile(path.join(projectRoot, '.env'));
loadEnvFile(path.join(projectRoot, '.env.local'));

function setDevCors(req, res) {
  const origin = String(req.headers?.origin || '');
  if (/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, apikey, x-craftberry-webhook-secret'
  );
}

/** Provide a parsed req.body to handleSheetsSync (Node-compatible shim). */
async function parseJsonBody(req) {
  if (req.body !== undefined && req.body !== null) return;
  const chunks = [];
  try {
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    req.body = raw ? JSON.parse(raw) : {};
  } catch {
    req.body = {};
  }
}

const server = http.createServer(async (req, res) => {
  setDevCors(req, res);

  let pathname;
  try {
    pathname = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`).pathname;
  } catch {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: false, error: 'Invalid request URL' }));
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (pathname === '/api/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(
      JSON.stringify({ ok: true, service: 'craftberry-api', time: new Date().toISOString() })
    );
  }

  if (pathname === '/api/sheets-sync' && req.method === 'POST') {
    await parseJsonBody(req);
    return handleSheetsSync(req, res);
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  return res.end(JSON.stringify({ ok: false, error: 'Not found' }));
});

const port = Number(process.env.API_PORT) || 8787;
server.listen(port, () => {
  console.log(`[api] CRAFTBERRY dev API listening on http://localhost:${port}`);
  console.log(`[api] GET /api/health | POST /api/sheets-sync`);
});

function shutdown(signal) {
  console.log(`[api] Received ${signal}, shutting down...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
