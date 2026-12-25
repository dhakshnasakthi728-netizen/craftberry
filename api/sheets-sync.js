// Vercel serverless entry point for /api/sheets-sync
import { handleSheetsSync } from './_sheetsSync.mjs';

export default async function handler(req, res) {
  return handleSheetsSync(req, res);
}
