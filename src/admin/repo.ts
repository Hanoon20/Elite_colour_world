// Where the admin app saves: Supabase when connected, otherwise this browser only (demo mode).
import { createClient } from '@supabase/supabase-js';
import { LOCAL_KEY, readLocalDocs, SUPABASE } from '../data/backend.ts';
import type { Doc, Kind } from '../lib/docs.ts';

export interface Repo {
  live: boolean;
  user(): Promise<string | null>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  list(): Promise<Doc[]>;
  save(doc: Doc): Promise<void>;
  remove(kind: Kind, id: string): Promise<void>;
  upload(photo: Blob): Promise<string>;
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function demoRepo(): Repo {
  const write = (docs: Doc[]) => {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(docs)); }
    catch { throw new Error('Demo storage on this phone is full. Remove some photos, or connect the database.'); }
  };
  const without = (kind: Kind, id: string) => readLocalDocs().filter((d) => d.kind !== kind || d.id !== id);
  return {
    live: false,
    user: async () => 'Demo', signIn: async () => {}, signOut: async () => {},
    list: async () => readLocalDocs(),
    save: async (doc) => write([doc, ...without(doc.kind, doc.id)]),
    remove: async (kind, id) => write(without(kind, id)),
    upload: (photo) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string); reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(photo);
    }),
  };
}

function liveRepo(url: string, key: string): Repo {
  const db = createClient(url, key);
  function ok<R extends { data: unknown; error: { message: string } | null }>(result: R) { if (result.error) throw new Error(result.error.message); return result.data as R["data"]; }
  const isAdmin = async () => ok(await db.rpc('is_admin')) === true;
  return {
    live: true,
    user: async () => (await db.auth.getSession()).data.session?.user.email ?? null,
    signIn: async (email, password) => {
      ok(await db.auth.signInWithPassword({ email, password }));
      if (!(await isAdmin())) { await db.auth.signOut(); throw new Error('This account is not an admin.'); }
    },
    signOut: async () => { await db.auth.signOut(); },
    list: async () => (ok(await db.from('docs').select('kind,id,data').order('updated_at', { ascending: false })) ?? []) as Doc[],
    save: async (doc) => { ok(await db.from('docs').upsert({ ...doc, updated_at: new Date().toISOString() })); },
    remove: async (kind, id) => {
      const rows = ok(await db.from('docs').delete().match({ kind, id }).select('id'));
      if (!rows?.length) throw new Error('Nothing was deleted. Sign in again and retry.');
    },
    upload: async (photo) => {
      const path = `${newId()}.${photo.type.split('/')[1]}`;
      ok(await db.storage.from('media').upload(path, photo, { contentType: photo.type, cacheControl: '31536000' }));
      return db.storage.from('media').getPublicUrl(path).data.publicUrl;
    },
  };
}

export const repo: Repo = SUPABASE ? liveRepo(SUPABASE.url, SUPABASE.key) : demoRepo();

/** Resize and compress a phone photo before it is saved. */
export async function shrink(file: File, max: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error(`Cannot read "${file.name}". Use a JPG, PNG or WebP photo.`); });
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process this photo.'))), type, 0.84));
  const webp = await encode('image/webp');
  if (webp.type === 'image/webp') return webp;
  return encode(file.type === 'image/png' ? 'image/png' : 'image/jpeg'); // older iPhones
}
