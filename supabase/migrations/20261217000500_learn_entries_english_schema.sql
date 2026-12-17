-- APLICADA en producción (V3) el 17-dic-2026 con el visto bueno del dueño.
-- Versión en inglés de «Historias y saberes» — parte 1: esquema.
--
-- Hoy learn_entries solo tiene en inglés: title_en, content_simple_en, content_deep_en y curiosity_en.
-- La app lee el cuerpo de la historia (content_full), los datos curiosos (sabias_que) y el cierre (cta),
-- que no tenían columna en inglés. Esta migración las agrega y hace que la función para lectores
-- también recorte/oculte esos campos en inglés cuando la historia está bloqueada para invitados
-- (igual que ya hace con los campos en español).

begin;

alter table public.learn_entries
  add column if not exists content_full_en text,
  add column if not exists sabias_que_en  text[],
  add column if not exists cta_en         text;

create or replace function public.learn_entries_for_reader()
 returns setof learn_entries
 language sql
 stable security definer
 set search_path to ''
as $function$
  WITH who AS (
    SELECT (auth.uid() IS NOT NULL
            AND coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false) AS registered
  )
  SELECT (jsonb_populate_record(
           NULL::public.learn_entries,
           to_jsonb(e) || CASE
             WHEN e.is_open_sample OR (SELECT registered FROM who) THEN '{}'::jsonb
             ELSE jsonb_build_object(
               'content_full', split_part(coalesce(nullif(e.content_full, ''), e.content_simple, ''), E'\n\n', 1),
               'content_full_en', split_part(coalesce(nullif(e.content_full_en, ''), e.content_simple_en, ''), E'\n\n', 1),
               'content_simple', NULL, 'content_simple_en', NULL,
               'content_deep', NULL, 'content_deep_en', NULL,
               'curiosity', NULL, 'curiosity_en', NULL,
               'sabias_que', NULL, 'sabias_que_en', NULL,
               'trivia', NULL, 'cta', NULL, 'cta_en', NULL, 'fuentes', NULL)
           END)).*
  FROM public.learn_entries e
  WHERE (e.status = 'published' AND (e.publish_at IS NULL OR e.publish_at <= now()))
     OR (e.status = 'scheduled' AND e.publish_at <= now())
  ORDER BY e.created_at DESC;
$function$;

-- (create or replace conserva los permisos actuales: anon, authenticated y service_role pueden ejecutarla.)

commit;
