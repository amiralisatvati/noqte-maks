-- Run this once in Supabase SQL Editor.
-- Wishes are accepted immediately, but SELECT is blocked until Yalda begins.
-- Initial reveal: 30 Azar 1405 / 21 Dec 2026 at 17:00 Asia/Tehran.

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
revoke all on table public.yalda_wishes from anon, authenticated;
grant insert, select on table public.yalda_wishes to anon, authenticated;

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
create policy "Wishes become public on Yalda"
on public.yalda_wishes
for select
to anon, authenticated
using (now() >= timestamptz '2026-12-21 17:00:00+03:30');

-- Do not create UPDATE or DELETE policies for public visitors.
-- For next year's Yalda, update the timestamp in this policy and in js/yalda-wishes.js.
