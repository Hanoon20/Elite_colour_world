-- Elite Colour World database. Run once in Supabase > SQL Editor. Safe to run again.

-- Who may change the website
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security; -- no policies: nobody can read or edit this through the API

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

-- All website content: one row per product, brand, review, plus one settings row
create table if not exists public.docs (
  kind text not null check (kind in ('product', 'brand', 'review', 'settings')),
  id text not null check (char_length(id) between 1 and 100),
  data jsonb not null check (jsonb_typeof(data) = 'object' and char_length(data::text) < 100000),
  updated_at timestamptz not null default now(),
  primary key (kind, id)
);
create unique index if not exists docs_product_slug on public.docs ((data ->> 'slug')) where kind = 'product';

alter table public.docs enable row level security;
drop policy if exists "read published" on public.docs;
drop policy if exists "admin insert" on public.docs;
drop policy if exists "admin update" on public.docs;
drop policy if exists "admin delete" on public.docs;
create policy "read published" on public.docs for select to anon, authenticated
  using (coalesce(data ->> 'published', 'true') <> 'false' or (select public.is_admin()));
create policy "admin insert" on public.docs for insert to authenticated with check ((select public.is_admin()));
create policy "admin update" on public.docs for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete" on public.docs for delete to authenticated using ((select public.is_admin()));

revoke all on public.docs from anon, authenticated;
grant select on public.docs to anon, authenticated;
grant insert, update, delete on public.docs to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Photo storage: anyone can view, only admins can add or remove
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 3145728, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "media admin read" on storage.objects;
drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin read" on storage.objects for select to authenticated using (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));

-- AFTER creating your user in Authentication > Users, run this with your email:
-- insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
