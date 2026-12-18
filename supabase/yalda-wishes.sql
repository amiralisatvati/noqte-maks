-- Run the complete script again in Supabase SQL Editor to apply the name-only public wall.
-- Anyone may submit a wish. Count and display names become visible at the scheduled Yalda time.
-- The wish column is deliberately not granted to anon/authenticated, even after Yalda.

create table if not exists public.yalda_wishes (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 28),
  wish text not null check (
    char_length(btrim(wish)) between 1 and 180
    and wish !~* '(https?://|www[.])'
  ),
  created_at timestamptz not null default now()
);

alter table public.yalda_wishes enable row level security;

-- Remove the earlier table-wide SELECT grant, and any column-level SELECT grant.
revoke all on table public.yalda_wishes from anon, authenticated;
revoke select (id, display_name, wish, created_at) on table public.yalda_wishes from anon, authenticated;

-- Insert only the two form fields. Public reads are limited to these three safe columns.
grant insert (display_name, wish) on table public.yalda_wishes to anon, authenticated;
grant select (id, display_name, created_at) on table public.yalda_wishes to anon, authenticated;

drop policy if exists "Anyone may submit a Yalda wish" on public.yalda_wishes;
create policy "Anyone may submit a Yalda wish"
on public.yalda_wishes
for insert
to anon, authenticated
with check (
  char_length(btrim(display_name)) between 1 and 28
  and char_length(btrim(wish)) between 1 and 180
  and wish !~* '(https?://|www[.])'
);

drop policy if exists "Wishes become public on Yalda" on public.yalda_wishes;
drop policy if exists "Public may see Yalda names only" on public.yalda_wishes;
create policy "Public may see Yalda names only"
on public.yalda_wishes
for select
to anon, authenticated
using (now() >= timestamptz '2026-12-21 17:00:00+03:30');

-- Do not create UPDATE or DELETE policies for public visitors.
-- The wish text remains private before, during, and after Yalda.
