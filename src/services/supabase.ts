import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { supabaseConfig } from '../lib/env';

export const supabase: SupabaseClient | null = supabaseConfig.isConfigured
  ? createClient(supabaseConfig.url, supabaseConfig.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export class SetupRequiredError extends Error {
  constructor(message = 'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local to enable live data and ordering.') {
    super(message);
    this.name = 'SetupRequiredError';
  }
}

export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new SetupRequiredError();
  return supabase;
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return 'Something went wrong. Please try again.';
}
