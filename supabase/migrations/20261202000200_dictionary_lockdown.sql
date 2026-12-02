-- APLICADA el 2026-12-02 (después de publicar el cliente nuevo en producción y verificar el diccionario).
-- Cierra el acceso directo de visitantes a las tablas del diccionario: solo admin/editor las leen;
-- todos los demás usan las funciones dictionary_* con sus niveles de acceso.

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
