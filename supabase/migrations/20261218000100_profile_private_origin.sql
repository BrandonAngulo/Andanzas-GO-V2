-- Datos de origen del usuario (país, nacionalidad, tipo de residencia).
-- Tabla aparte de `profiles` porque `profiles` es legible públicamente; esta solo la ve su dueño.
create table if not exists public.profile_private (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  country        text check (country ~ '^[A-Z]{2}$'),
  nationality    text check (nationality ~ '^[A-Z]{2}$'),
  residence_type text check (residence_type in ('local','colombia_visitor','international_visitor')),
  updated_at     timestamptz not null default now()
);

alter table public.profile_private enable row level security;

create policy "own_select" on public.profile_private
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own_insert" on public.profile_private
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own_update" on public.profile_private
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.profile_private from anon;
