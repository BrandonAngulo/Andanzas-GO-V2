-- APLICADA en producción (V3) el 2026-12-17 con visto bueno del dueño.
-- Historias y saberes: modelo de acceso como el del diccionario.
--   * Sin cuenta (o invitado): título, foto, ciudad, etiquetas y el PRIMER PÁRRAFO de todas las historias,
--     y la historia COMPLETA de las marcadas como abiertas (is_open_sample).
--   * Cuenta registrada: todas las historias completas (con datos curiosos, trivia y fuentes).
-- Migración ADITIVA: no quita ningún acceso existente (el cierre del acceso directo va en el archivo siguiente).

-- 1) Marca de historia abierta
ALTER TABLE public.learn_entries
  ADD COLUMN IF NOT EXISTS is_open_sample boolean NOT NULL DEFAULT false;

-- Muestra inicial (4 de las 8 publicadas): identidad, voseo, música y sabor. Se cambia desde el panel de administración.
UPDATE public.learn_entries
   SET is_open_sample = true
 WHERE status = 'published'
   AND id IN (
     '4f226fb7-7b37-4b5a-bd92-d859c83b1937',  -- ¿Por qué a Cali le dicen "la sucursal del cielo"?
     '392e9075-8761-44dd-9df7-496c6d74ad6f',  -- ¿Por qué la salsa es de Cali, si no nació ahí?
     'd62f7533-72e1-4b4e-a631-174d2b92a071',  -- ¿Por qué en Cali se dice "vos" y no "tú"?
     '400f1c86-4614-4b0d-b09b-36c3f7f490bc'   -- ¿De dónde salió el cholado?
   );

-- 2) Lectura para visitantes y lectores: devuelve las historias publicadas y recorta el contenido
--    de las cerradas cuando quien lee no tiene cuenta registrada.
CREATE OR REPLACE FUNCTION public.learn_entries_for_reader()
RETURNS SETOF public.learn_entries
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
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
               'content_simple', NULL, 'content_simple_en', NULL,
               'content_deep', NULL, 'content_deep_en', NULL,
               'curiosity', NULL, 'curiosity_en', NULL,
               'sabias_que', NULL, 'trivia', NULL, 'cta', NULL, 'fuentes', NULL)
           END)).*
  FROM public.learn_entries e
  WHERE (e.status = 'published' AND (e.publish_at IS NULL OR e.publish_at <= now()))
     OR (e.status = 'scheduled' AND e.publish_at <= now())
  ORDER BY e.created_at DESC;
$$;

REVOKE ALL ON FUNCTION public.learn_entries_for_reader() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.learn_entries_for_reader() TO anon, authenticated;
