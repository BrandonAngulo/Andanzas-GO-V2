-- Diccionario: CIERRE del acceso directo a las tablas.
--
-- NO APLICAR todavía. Aplicar solo cuando el cliente nuevo (que usa dictionary_public_search,
-- dictionary_full_entry, dictionary_link_terms y dictionary_word_of_the_day) ya esté publicado
-- en producción (merge a main + despliegue). La versión actual de producción aún lee las tablas
-- directamente y la función search_dictionary_cards; cerrarlas antes la dejaría sin diccionario.
--
-- Antes de aplicar, verificar con:
--   select n.nspname, p.proname, p.prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace
--   where n.nspname in ('public','economy') and (p.prosrc ilike '%dictionary_entries%'
--      or p.prosrc ilike '%dictionary_entry_sources%') order by 1,2;
-- y confirmar que toda función que lea esas tablas sea SECURITY DEFINER (p. ej. claim_word_of_the_day).

-- 1) Lectura directa de fichas y fuentes: solo personal (admin/editor).
DROP POLICY IF EXISTS dictionary_entries_anon_read ON public.dictionary_entries;
ALTER POLICY dictionary_entries_authenticated_read ON public.dictionary_entries
  USING (EXISTS (SELECT 1 FROM public.profiles p
                 WHERE p.id = (SELECT auth.uid()) AND p.role = ANY (ARRAY['admin'::app_role, 'editor'::app_role])));

DROP POLICY IF EXISTS dictionary_entry_sources_anon_read ON public.dictionary_entry_sources;
ALTER POLICY dictionary_entry_sources_authenticated_read ON public.dictionary_entry_sources
  USING (EXISTS (SELECT 1 FROM public.profiles p
                 WHERE p.id = (SELECT auth.uid()) AND (p.role)::text = ANY (ARRAY['admin'::text, 'editor'::text])));

DROP POLICY IF EXISTS dictionary_sources_anon_read ON public.dictionary_sources;
ALTER POLICY dictionary_sources_authenticated_read ON public.dictionary_sources
  USING (EXISTS (SELECT 1 FROM public.profiles p
                 WHERE p.id = (SELECT auth.uid()) AND (p.role)::text = ANY (ARRAY['admin'::text, 'editor'::text])));

REVOKE SELECT ON public.dictionary_entries, public.dictionary_entry_sources, public.dictionary_sources FROM anon;

-- 2) Funciones antiguas que devuelven la ficha completa sin límites.
REVOKE EXECUTE ON FUNCTION public.search_dictionary_cards(text, text, text, text, integer, integer, text) FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.get_word_of_the_day() FROM anon, authenticated, PUBLIC;
