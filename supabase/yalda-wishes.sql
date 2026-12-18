-- Run this file in Supabase SQL Editor.
-- Public visitors may see the number of wishes and display names only.
-- The wish text is never granted to anon/authenticated clients.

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

-- Remove the earlier table-wide SELECT grant and leave only safe columns readable.
revoke all on table public.yalda_wishes from public, anon, authenticated;
grant insert on table public.yalda_wishes to anon, authenticated;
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
drop policy if exists "Public may read Yalda wish names" on public.yalda_wishes;
create policy "Public may read Yalda wish names"
on public.yalda_wishes
for select
to anon, authenticated
using (true);

-- No public UPDATE or DELETE policy is created.
-- Public clients cannot SELECT the wish column, even after the Yalda date.
