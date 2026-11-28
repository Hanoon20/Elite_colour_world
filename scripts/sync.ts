// Before each build: save the current database content into the site (for SEO pages and as an offline fallback).
import { writeFileSync } from 'node:fs';
import { fetchDocs } from '../src/lib/docs.ts';

const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (url && key) {
  try {
    const docs = await fetchDocs(url, key, 15000);
    writeFileSync('src/data/remote.json', JSON.stringify(docs));
    console.log(`Database: ${docs.length} records saved into this build`);
  } catch (error) { console.warn('Database not reachable, building with built-in content.', String(error)); }
}
