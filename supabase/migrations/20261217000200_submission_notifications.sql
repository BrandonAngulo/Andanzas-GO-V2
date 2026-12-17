-- APLICADA en producción (V3) el 2026-12-17 con visto bueno del dueño.
-- Avisos dentro de la app (campanita) para «Publicá en Andanzas».
--  · Al enviar: confirmación a quien propuso + alerta al equipo (admin/editor).
--  · Al cambiar el estado: aviso a quien propuso (en revisión, necesita ajustes, aprobada, publicada, no publicable).
--  · Al corregir una propuesta que necesitaba ajustes: alerta al equipo.
-- Las filas de `notifications` solo las puede insertar el propio usuario por RLS, por eso esto va en un
-- disparador SECURITY DEFINER. No cambia ninguna política ni tabla; solo agrega una función y dos disparadores.

create or replace function public.content_submissions_notify()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_title   text;
  v_desc    text;
  v_icon    text := 'Megaphone';
  v_extra   text;
  v_stamp   text := extract(epoch from clock_timestamp())::bigint::text;
begin
  if tg_op = 'INSERT' then
    insert into public.notifications (user_id, titulo, descripcion, icono_name, tipo, dedupe_key, target_type, target_id)
    values (new.user_id, 'Recibimos tu propuesta',
            '«' || new.title || '» ya está en nuestra bandeja. Te avisamos acá cuando la revisemos.',
            'Megaphone', 'submission', 'submission:' || new.id || ':received', 'submission', new.id::text)
    on conflict do nothing;

    insert into public.notifications (user_id, titulo, descripcion, icono_name, tipo, dedupe_key, target_type, target_id)
    select p.id, 'Nueva propuesta para revisar',
           '«' || new.title || '» (' || case new.kind when 'site' then 'lugar' when 'event' then 'evento' else 'experiencia' end || ') de ' || new.contact_name || '.',
           'Megaphone', 'submission_admin', 'submission-admin:' || new.id || ':received', 'submission_admin', new.id::text
      from public.profiles p
     where p.id <> new.user_id
       and (p.role in ('admin','editor') or lower(p.email) = 'gruesobrandon@gmail.com')
    on conflict do nothing;
    return new;
  end if;

  -- UPDATE: solo cuando cambia el estado
  if new.status is not distinct from old.status then
    return new;
  end if;

  if old.status = 'needs_changes' and new.status = 'received' then
    insert into public.notifications (user_id, titulo, descripcion, icono_name, tipo, dedupe_key, target_type, target_id)
    select p.id, 'Propuesta corregida',
           '«' || new.title || '» volvió a revisión con los ajustes de ' || new.contact_name || '.',
           'Megaphone', 'submission_admin', 'submission-admin:' || new.id || ':resent:' || v_stamp, 'submission_admin', new.id::text
      from public.profiles p
     where p.id <> new.user_id
       and (p.role in ('admin','editor') or lower(p.email) = 'gruesobrandon@gmail.com')
    on conflict do nothing;
    return new;
  end if;

  v_extra := case when coalesce(new.public_feedback, '') <> ''
                  then ' ' || left(new.public_feedback, 140) || case when length(new.public_feedback) > 140 then '…' else '' end
                  else '' end;

  if new.status = 'in_review' then
    v_title := 'Tu propuesta está en revisión';
    v_desc  := '«' || new.title || '» ya la está mirando el equipo.';
  elsif new.status = 'needs_changes' then
    v_title := 'Tu propuesta necesita ajustes';
    v_desc  := '«' || new.title || '»:' || coalesce(nullif(v_extra, ''), ' entrá a «Mis propuestas» para ver qué ajustar y reenviarla.');
    v_icon  := 'Lightbulb';
  elsif new.status = 'approved' then
    v_title := '¡Aprobamos tu propuesta!';
    v_desc  := '«' || new.title || '» pasó la revisión. Ahora la preparamos para publicarla.' || v_extra;
    v_icon  := 'Award';
  elsif new.status = 'published' then
    v_title := '¡Tu propuesta ya está publicada!';
    v_desc  := '«' || new.title || '» ya se puede ver en Andanzas GO. Gracias por sumar.';
    v_icon  := 'Award';
  elsif new.status = 'declined' then
    v_title := 'Sobre tu propuesta';
    v_desc  := 'Esta vez no podemos publicar «' || new.title || '».' || v_extra;
  else
    return new; -- received / withdrawn: sin aviso
  end if;

  insert into public.notifications (user_id, titulo, descripcion, icono_name, tipo, dedupe_key, target_type, target_id)
  values (new.user_id, v_title, v_desc, v_icon, 'submission',
          'submission:' || new.id || ':' || new.status || ':' || v_stamp, 'submission', new.id::text)
  on conflict do nothing;
  return new;
end $$;

revoke all on function public.content_submissions_notify() from public, anon, authenticated;

drop trigger if exists content_submissions_ai on public.content_submissions;
create trigger content_submissions_ai after insert on public.content_submissions
  for each row execute function public.content_submissions_notify();

drop trigger if exists content_submissions_au on public.content_submissions;
create trigger content_submissions_au after update of status on public.content_submissions
  for each row execute function public.content_submissions_notify();
