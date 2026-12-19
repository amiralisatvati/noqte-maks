-- Apply once in Supabase SQL Editor for projects created with the earlier Yalda wish-wall policy.
-- Public visitors may read names and timestamps, never the wish text.
alter table public.yalda_wishes enable row level security;
revoke all on table public.yalda_wishes from public, anon, authenticated;
grant insert on table public.yalda_wishes to anon, authenticated;
grant select (id, display_name, created_at) on table public.yalda_wishes to anon, authenticated;
drop policy if exists "Wishes become public on Yalda" on public.yalda_wishes;
drop policy if exists "Public may read Yalda wish names" on public.yalda_wishes;
create policy "Public may read Yalda wish names"
on public.yalda_wishes for select to anon, authenticated using (true);
