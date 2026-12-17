-- APLICADA en producción (V3) el 2026-12-17 con visto bueno del dueño. Fue DESPUÉS de publicar el cliente nuevo (que lee con learn_entries_for_reader)
-- y de verificar las historias en producción, igual que se hizo con el diccionario.
-- Cierra la lectura directa de la tabla: sin esto, cualquiera podría pedir el texto completo por la API.
-- Solo personal (admin/editor) conserva lectura directa; todos los demás usan la función.

DROP POLICY IF EXISTS "Public can view published learn entries" ON public.learn_entries;

DROP POLICY IF EXISTS learn_entries_staff_read ON public.learn_entries;
CREATE POLICY learn_entries_staff_read ON public.learn_entries
  FOR SELECT TO authenticated
  USING (public.is_staff());

REVOKE SELECT ON public.learn_entries FROM anon;
