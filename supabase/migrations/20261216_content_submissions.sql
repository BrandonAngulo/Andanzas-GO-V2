-- «Publicá en Andanzas»: bandeja de propuestas de sitios, experiencias y eventos.
-- APLICADA en producción (V3) el 2026-12-16 con visto bueno del dueño.
--
-- Principios:
--  * Nada de lo que llega de afuera se publica solo: todo pasa por revisión y conversación con el equipo.
--  * Quien propone debe tener cuenta registrada (no invitado) y aceptar una declaración de responsabilidad
--    (derechos del texto y de las imágenes). Queda registrada la fecha y la versión de los términos.
--  * Los eventos se reciben con anticipación mínima (7 días calendario ≈ 5 días hábiles).
--  * Las notas internas del equipo viven en otra tabla, que quien propone nunca ve.
--  * No toca `events`, `sites` ni `alliance_requests`.

-- ---------------------------------------------------------------------------
-- 1. Propuestas
-- ---------------------------------------------------------------------------
create table if not exists public.content_submissions (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references auth.users(id) on delete cascade,
  kind                  text not null check (kind in ('site','experience','event')),
  status                text not null default 'received'
                        check (status in ('received','in_review','needs_changes','approved','published','declined','withdrawn')),
  -- Contacto
  contact_name          text not null check (length(contact_name) between 2 and 120),
  contact_email         text not null check (contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  contact_phone         text check (contact_phone is null or length(contact_phone) between 7 and 30),
  organization          text check (organization is null or length(organization) <= 160),
  -- Qué proponen
  title                 text not null check (length(title) between 3 and 160),
  summary               text not null check (length(summary) between 10 and 600),
  proposed_date         timestamptz,                       -- obligatoria para eventos
  payload               jsonb not null default '{}'::jsonb
                        check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 20000),
  image_paths           text[] not null default '{}' check (cardinality(image_paths) <= 5),
  -- Responsabilidad sobre lo que publican
  rights_accepted       boolean not null check (rights_accepted),
  rights_accepted_at    timestamptz not null default now(),
  rights_terms_version  text not null check (length(rights_terms_version) between 1 and 40),
  -- Respuesta del equipo (visible para quien propone)
  public_feedback       text check (public_feedback is null or length(public_feedback) <= 1500),
  reviewed_by           uuid references auth.users(id) on delete set null,
  reviewed_at           timestamptz,
  -- Resultado: a qué ficha se convirtió
  published_entity_type text check (published_entity_type is null or published_entity_type in ('site','event','route')),
  published_entity_id   text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index if not exists content_submissions_status_idx on public.content_submissions (status, created_at desc);
create index if not exists content_submissions_user_idx   on public.content_submissions (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 2. Notas internas del equipo (nunca visibles para quien propone)
-- ---------------------------------------------------------------------------
create table if not exists public.content_submission_notes (
  id            uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.content_submissions(id) on delete cascade,
  author_id     uuid references auth.users(id) on delete set null,
  note          text not null check (length(note) between 1 and 4000),
  created_at    timestamptz not null default now()
);
create index if not exists content_submission_notes_idx on public.content_submission_notes (submission_id, created_at);

-- ---------------------------------------------------------------------------
-- 3. Reglas de negocio
-- ---------------------------------------------------------------------------
create or replace function public.content_submissions_before_insert()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.kind = 'event' then
    if new.proposed_date is null then
      raise exception 'Los eventos requieren una fecha.' using errcode = '23514';
    end if;
    if new.proposed_date < now() + interval '7 days' then
      raise exception 'Los eventos se reciben con al menos 5 días hábiles de anticipación.' using errcode = '23514';
    end if;
  end if;
  -- Freno al envío masivo: máximo 5 propuestas por persona cada 24 horas
  if (select count(*) from public.content_submissions
       where user_id = new.user_id and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'Llegaste al límite de propuestas por día. Probá mañana.' using errcode = '23514';
  end if;
  new.status := 'received';
  new.rights_accepted_at := now();
  return new;
end $$;

create or replace function public.content_submissions_before_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  -- Quien propone solo puede corregir su propuesta o retirarla; el resto es del equipo.
  -- (Con auth.uid() nulo —consola o servicio— no se aplica esta guarda.)
  if auth.uid() is not null and not public.is_staff() then
    if old.status not in ('received','needs_changes') then
      raise exception 'Esta propuesta ya no se puede editar.' using errcode = '42501';
    end if;
    if (new.user_id, new.kind, new.public_feedback, new.reviewed_by, new.reviewed_at,
        new.published_entity_type, new.published_entity_id, new.rights_accepted, new.rights_accepted_at)
       is distinct from
       (old.user_id, old.kind, old.public_feedback, old.reviewed_by, old.reviewed_at,
        old.published_entity_type, old.published_entity_id, old.rights_accepted, old.rights_accepted_at) then
      raise exception 'Ese dato solo lo cambia el equipo de Andanzas.' using errcode = '42501';
    end if;
    if new.status is distinct from old.status
       and not (new.status = 'withdrawn' or (old.status = 'needs_changes' and new.status = 'received')) then
      raise exception 'Ese cambio de estado solo lo hace el equipo de Andanzas.' using errcode = '42501';
    end if;
    if new.kind = 'event' and new.proposed_date is distinct from old.proposed_date
       and new.proposed_date < now() + interval '7 days' then
      raise exception 'Los eventos se reciben con al menos 5 días hábiles de anticipación.' using errcode = '23514';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists content_submissions_bi on public.content_submissions;
create trigger content_submissions_bi before insert on public.content_submissions
  for each row execute function public.content_submissions_before_insert();
drop trigger if exists content_submissions_bu on public.content_submissions;
create trigger content_submissions_bu before update on public.content_submissions
  for each row execute function public.content_submissions_before_update();

-- ---------------------------------------------------------------------------
-- 4. Seguridad por filas
-- ---------------------------------------------------------------------------
alter table public.content_submissions      enable row level security;
alter table public.content_submission_notes enable row level security;

-- Enviar: solo cuentas registradas (no invitados), a su nombre
drop policy if exists submissions_insert_own on public.content_submissions;
create policy submissions_insert_own on public.content_submissions
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

-- Ver: la persona ve las suyas; el equipo ve todas
drop policy if exists submissions_select on public.content_submissions;
create policy submissions_select on public.content_submissions
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_staff());

-- Corregir o retirar: la persona, mientras no esté en manos del equipo (la guarda del trigger limita qué cambia)
drop policy if exists submissions_update_own on public.content_submissions;
create policy submissions_update_own on public.content_submissions
  for update to authenticated
  using (user_id = (select auth.uid()) and status in ('received','needs_changes'))
  with check (user_id = (select auth.uid()));

drop policy if exists submissions_update_staff on public.content_submissions;
create policy submissions_update_staff on public.content_submissions
  for update to authenticated
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists submissions_delete_admin on public.content_submissions;
create policy submissions_delete_admin on public.content_submissions
  for delete to authenticated using (public.is_admin());

-- Notas internas: solo el equipo
drop policy if exists submission_notes_staff on public.content_submission_notes;
create policy submission_notes_staff on public.content_submission_notes
  for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

grant select, insert, update, delete on public.content_submissions      to authenticated;
grant select, insert, update, delete on public.content_submission_notes to authenticated;
-- Sin permisos para `anon`: hay que tener cuenta para proponer.

-- ---------------------------------------------------------------------------
-- 5. Imágenes: espacio PRIVADO hasta que el equipo las revise
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('submissions', 'submissions', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- Cada persona sube a su propia carpeta: <su-id>/<archivo>
drop policy if exists submissions_files_insert on storage.objects;
create policy submissions_files_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'submissions'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

-- Ver: la persona sus archivos; el equipo todos
drop policy if exists submissions_files_select on storage.objects;
create policy submissions_files_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'submissions'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_staff())
  );
