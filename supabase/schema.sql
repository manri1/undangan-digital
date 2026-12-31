-- ============================================================================
-- DIGITAL GREETING CARD — Schema Database Supabase
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Tabel Undangan / Kartu Ucapan Web
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null default '',
  category text not null default 'pernikahan',
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index pencarian cepat berdasarkan slug
create index if not exists idx_invitations_slug on public.invitations (slug);

-- Auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_invitations_updated_at on public.invitations;
create trigger trg_invitations_updated_at
  before update on public.invitations
  for each row execute function public.handle_updated_at();

-- 2. Tabel RSVP & Buku Tamu Ucapan (tersinkron online antar tamu)
create table if not exists public.rsvp_entries (
  id uuid primary key default gen_random_uuid(),
  invitation_slug text not null references public.invitations (slug) on delete cascade,
  name text not null,
  status text not null default 'Hadir',
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_rsvp_invitation_slug on public.rsvp_entries (invitation_slug, created_at desc);

-- 3. Grants & Row Level Security (RLS)
-- Diperlukan untuk publishable key / role anon pada Supabase terbaru
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.invitations to anon, authenticated;
grant select, insert on public.rsvp_entries to anon, authenticated;

-- Catatan: Untuk penggunaan pribadi / MVP, kebijakan ini mengizinkan baca/tulis publik.
-- Untuk produksi multi-user yang lebih ketat, tambahkan Supabase Auth dan batasi UPDATE/DELETE hanya untuk pemilik.
alter table public.invitations enable row level security;
alter table public.rsvp_entries enable row level security;

drop policy if exists "Public read invitations" on public.invitations;
create policy "Public read invitations"
  on public.invitations for select
  using (true);

drop policy if exists "Public insert invitations" on public.invitations;
create policy "Public insert invitations"
  on public.invitations for insert
  with check (true);

drop policy if exists "Public update invitations" on public.invitations;
create policy "Public update invitations"
  on public.invitations for update
  using (true)
  with check (true);

drop policy if exists "Public read rsvp" on public.rsvp_entries;
create policy "Public read rsvp"
  on public.rsvp_entries for select
  using (true);

drop policy if exists "Public insert rsvp" on public.rsvp_entries;
create policy "Public insert rsvp"
  on public.rsvp_entries for insert
  with check (true);

-- 4. Storage Bucket untuk Foto Cover, Galeri & Musik MP3
insert into storage.buckets (id, name, public)
values ('invitation-media', 'invitation-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read media" on storage.objects;
create policy "Public read media"
  on storage.objects for select
  using (bucket_id = 'invitation-media');

drop policy if exists "Public upload media" on storage.objects;
create policy "Public upload media"
  on storage.objects for insert
  with check (bucket_id = 'invitation-media');

drop policy if exists "Public update media" on storage.objects;
create policy "Public update media"
  on storage.objects for update
  using (bucket_id = 'invitation-media')
  with check (bucket_id = 'invitation-media');
