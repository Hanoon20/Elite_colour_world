import { applyDocs } from './catalog.tsx';
import { fetchDocs } from '../lib/docs.ts';
import { readLocalDocs, SUPABASE } from './backend.ts';

/** Latest saved content. On any failure the site keeps what it was built with. */
export async function loadLive() {
  try {
    if (SUPABASE) applyDocs(await fetchDocs(SUPABASE.url, SUPABASE.key));
    else { const docs = readLocalDocs(); if (docs.length) applyDocs(docs); }
  } catch (error) { console.warn('Using built-in content.', error); }
}
