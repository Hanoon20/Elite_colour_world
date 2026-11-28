import type { Doc } from '../lib/docs.ts';

const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
/** null = no database connected: the admin app runs in demo mode and saves in this browser only. */
export const SUPABASE = url && key ? { url: url as string, key: key as string } : null;

export const LOCAL_KEY = 'ecw-demo-docs';
export function readLocalDocs(): Doc[] {
  try { const v = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
