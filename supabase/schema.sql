-- Book sharing app schema (Supabase / Postgres)
-- Run this in Supabase SQL Editor.

create extension if not exists pgcrypto;

-- Enums / domains
do $$ begin
  create type book_status as enum ('available', 'reserved', 'taken');
exception when duplicate_object then null; end $$;

do $$ begin
  create type book_condition as enum ('new', 'good', 'written');
exception when duplicate_object then null; end $$;

do $$ begin
  create type town_name as enum ('jatt', 'baqa');
exception when duplicate_object then null; end $$;

do $$ begin
  create type report_reason as enum ('selling', 'wrong_info', 'inappropriate', 'other');
exception when duplicate_object then null; end $$;

-- Schools (managed by admin)
create table if not exists public.schools (
  id bigint generated always as identity primary key,
  name_ar text not null,
  town town_name not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (name_ar, town)
);

-- Books
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null check (char_length(trim(title)) between 2 and 120),
  grade smallint not null check (grade between 1 and 12),
  school text not null check (char_length(trim(school)) between 2 and 120),
  town town_name not null,
  edition_year smallint null check (edition_year between 1990 and 2100),
  condition book_condition not null,
  status book_status not null default 'available',
  is_bundle boolean not null default false,
  bundle_items text[] null,
  photo_path text null,
  contact_phone text not null check (contact_phone ~ '^9725[0-9]{8}$'),
  owner_token_hash text not null,
  is_hidden boolean not null default false,
  free_confirmed boolean not null default true
);

create index if not exists books_public_idx on public.books (is_hidden, status, created_at desc);
create index if not exists books_grade_idx on public.books (grade);
create index if not exists books_town_idx on public.books (town);
create index if not exists books_school_idx on public.books (school);
create index if not exists books_title_idx on public.books using gin (to_tsvector('simple', title));

-- Book requests ("looking for a book")
create table if not exists public.book_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null check (char_length(trim(title)) between 2 and 120),
  grade smallint not null check (grade between 1 and 12),
  town town_name not null,
  contact_phone text not null check (contact_phone ~ '^9725[0-9]{8}$'),
  owner_token_hash text not null,
  is_hidden boolean not null default false
);

create index if not exists book_requests_public_idx on public.book_requests (is_hidden, created_at desc);

-- Reports
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  book_id uuid null references public.books(id) on delete cascade,
  request_id uuid null references public.book_requests(id) on delete cascade,
  reason report_reason not null,
  details text null check (details is null or char_length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'closed')),
  check (book_id is not null or request_id is not null)
);

create index if not exists reports_status_idx on public.reports (status, created_at desc);

-- Simple rate limiting (per action + key, e.g. IP)
create table if not exists public.rate_limits (
  key text not null,
  action text not null,
  window_start timestamptz not null,
  count int not null default 1,
  primary key (key, action, window_start)
);

create index if not exists rate_limits_window_idx on public.rate_limits (window_start);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_books_updated_at on public.books;
create trigger set_books_updated_at
before update on public.books
for each row execute function public.set_updated_at();

-- RLS
alter table public.schools enable row level security;
alter table public.books enable row level security;
alter table public.book_requests enable row level security;
alter table public.reports enable row level security;
alter table public.rate_limits enable row level security;

-- Public read-only policies (safe columns are enforced by using server queries/views; RLS allows anon read of non-hidden rows)
drop policy if exists "public read active schools" on public.schools;
create policy "public read active schools" on public.schools
  for select to anon, authenticated using (is_active = true);

drop policy if exists "public read visible books" on public.books;
create policy "public read visible books" on public.books
  for select to anon, authenticated using (is_hidden = false);

drop policy if exists "public read visible requests" on public.book_requests;
create policy "public read visible requests" on public.book_requests
  for select to anon, authenticated using (is_hidden = false);

-- No direct public insert/update/delete. All mutations go through server (service role) after validation.
-- Reports: allow no direct public access; inserted by server only.
-- rate_limits: server only.

-- Storage bucket for book photos (run in SQL editor; also create bucket in dashboard if needed)
insert into storage.buckets (id, name, public)
values ('book-photos', 'book-photos', true)
on conflict (id) do nothing;

-- Storage policies: public read, no direct public write (uploads via server/service role)
drop policy if exists "public read book photos" on storage.objects;
create policy "public read book photos" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'book-photos');

-- Seed common schools (examples; admin can manage later)
insert into public.schools (name_ar, town) values
  ('مدرسة ابن خلدون', 'jatt'),
  ('مدرسة الزهراء', 'jatt'),
  ('مدرسة المتنبي', 'baqa'),
  ('مدرسة ابن سينا', 'baqa')
on conflict do nothing;
