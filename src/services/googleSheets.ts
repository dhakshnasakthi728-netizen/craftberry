import { requireSupabase } from './supabase';

export interface SheetSyncResult {
  ok: boolean;
  configured: boolean;
  synced?: number;
  orderId?: string;
  message: string;
}

/**
 * Calls the backend-only /api/sheets-sync endpoint.
 * Google credentials never enter React — authentication uses the owner's Supabase session.
 * A Google Sheets failure never deletes or invalidates an order in Supabase.
 */
export async function syncGoogleSheets(options: {
  action: 'sync-all' | 'upsert';
  orderId?: string;
}): Promise<SheetSyncResult> {
  const client = requireSupabase();
  const { data: sessionData } = await client.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) {
    return { ok: false, configured: true, message: 'Please sign in as the owner to sync.' };
  }

  let lastResult: SheetSyncResult = {
    ok: false,
    configured: true,
    message: 'Synchronization failed. Please try again.',
  };

  // Client-side retry in addition to backend retry on transient errors.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch('/api/sheets-sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(options),
      });
      const body = (await response.json().catch(() => ({}))) as Partial<SheetSyncResult> & { error?: string };
      lastResult = {
        ok: response.ok && body.ok !== false,
        configured: body.configured !== false,
        synced: body.synced,
        orderId: body.orderId,
        message: body.message ?? body.error ?? (response.ok ? 'Sync complete.' : 'Sync failed.'),
      };
      if (lastResult.ok || !lastResult.configured || response.status < 500) return lastResult;
    } catch {
      lastResult = {
        ok: false,
        configured: true,
        message: 'Could not reach the sync service. Check your connection and try again.',
      };
    }
    if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
  }
  return lastResult;
}
