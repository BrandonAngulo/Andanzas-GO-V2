-- Diccionario: fichas completas ABIERTAS (muestra) y límites sin fricción para lectores reales.
--
-- Modelo de acceso resultante:
--   * Todos (sin cuenta): término, definición corta, clase, regiones, etiquetas y vigencia de TODAS las
--     palabras, y la ficha COMPLETA de las palabras marcadas con is_open_sample (una muestra de ~10).
--   * Cuenta registrada: la ficha completa de todas las palabras.
--   * Los límites por hora/día ya no son una barrera para quien lee: solo frenan inundaciones automáticas.
--
-- Migración ADITIVA: no quita ningún acceso existente.

-- 1) Marca de ficha abierta ---------------------------------------------------------------------------
ALTER TABLE public.dictionary_entries
  ADD COLUMN IF NOT EXISTS is_open_sample boolean NOT NULL DEFAULT false;

-- Muestra inicial (10): variada (jerga, comida, música, fiestas) y con fuentes verificadas.
-- Se puede cambiar desde el panel de administración (interruptor «Ficha completa abierta»).
UPDATE public.dictionary_entries
   SET is_open_sample = true
 WHERE status = 'published'
   AND slug IN ('curao','chumado','bichofue','mecatear','quiubo','viche-biche','cholado','guaguanco',
                'marimba-de-chonta','feria-de-cali');

-- 2) Búsqueda abierta: ahora informa si la ficha completa es abierta -----------------------------------
DROP FUNCTION IF EXISTS public.dictionary_public_search(text, text, text, text, integer, integer, text);
CREATE FUNCTION public.dictionary_public_search(
  p_query text DEFAULT NULL, p_letter text DEFAULT NULL, p_tag text DEFAULT NULL,
  p_temporal_status text DEFAULT NULL, p_limit integer DEFAULT 24, p_offset integer DEFAULT 0,
  p_region_slug text DEFAULT NULL)
RETURNS TABLE(id uuid, term text, slug text, word_class text, short_definition text,
              temporal_status text, is_featured boolean, is_open_sample boolean, first_letter text,
              tags jsonb, regions jsonb, total_count bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  PERFORM public._dictionary_spend('public', 1, 1500);
  RETURN QUERY
  WITH RECURSIVE region_scope AS (
    SELECT r.id FROM public.dictionary_regions r
    WHERE p_region_slug IS NOT NULL AND btrim(p_region_slug) <> '' AND r.slug = btrim(p_region_slug)
    UNION ALL
    SELECT child.id FROM public.dictionary_regions child JOIN region_scope s ON child.parent_id = s.id
  ),
  filtered AS (
    SELECT e.*,
      public.dictionary_initial(e.term) AS first_l,
      coalesce(jsonb_agg(DISTINCT jsonb_build_object('key', t.key, 'label', t.label)) FILTER (WHERE t.id IS NOT NULL), '[]'::jsonb) AS tg
    FROM public.dictionary_entries e
    LEFT JOIN public.dictionary_entry_tags et ON et.entry_id = e.id
    LEFT JOIN public.dictionary_tags t ON t.id = et.tag_id
    WHERE e.status = 'published' AND (e.publish_at IS NULL OR e.publish_at <= now())
      AND (p_query IS NULL OR btrim(p_query) = '' OR
           lower(e.term) LIKE '%' || lower(btrim(p_query)) || '%' OR
           lower(e.slug) LIKE '%' || lower(btrim(p_query)) || '%' OR
           EXISTS (SELECT 1 FROM unnest(e.variants) v WHERE lower(v) LIKE '%' || lower(btrim(p_query)) || '%') OR
           lower(coalesce(e.short_definition, '')) LIKE '%' || lower(btrim(p_query)) || '%')
      AND (p_letter IS NULL OR btrim(p_letter) = '' OR public.dictionary_initial(e.term) = public.dictionary_initial(btrim(p_letter)))
      AND (p_temporal_status IS NULL OR btrim(p_temporal_status) = '' OR e.temporal_status = btrim(p_temporal_status))
      AND (p_tag IS NULL OR btrim(p_tag) = '' OR EXISTS (
            SELECT 1 FROM public.dictionary_entry_tags et2 JOIN public.dictionary_tags t2 ON t2.id = et2.tag_id
            WHERE et2.entry_id = e.id AND t2.key = btrim(p_tag)))
      AND (p_region_slug IS NULL OR btrim(p_region_slug) = '' OR EXISTS (
            SELECT 1 FROM public.dictionary_entry_regions der
            WHERE der.entry_id = e.id AND der.region_id IN (SELECT region_scope.id FROM region_scope)))
    GROUP BY e.id
  ),
  counted AS (SELECT filtered.*, count(*) OVER () AS tc FROM filtered)
  SELECT c.id, c.term, c.slug, c.word_class, c.short_definition, c.temporal_status, c.is_featured,
         c.is_open_sample, c.first_l, c.tg,
         coalesce((SELECT jsonb_agg(jsonb_build_object('slug', r.slug, 'name', r.name, 'level', r.level,
                                                        'is_primary', der.is_primary, 'scope_note', der.scope_note)
                                    ORDER BY der.is_primary DESC, r.level)
                   FROM public.dictionary_entry_regions der JOIN public.dictionary_regions r ON r.id = der.region_id
                   WHERE der.entry_id = c.id), '[]'::jsonb),
         c.tc
  FROM counted c
  ORDER BY c.is_featured DESC, lower(c.term), c.term
  LIMIT greatest(1, least(coalesce(p_limit, 24), 24))
  OFFSET least(greatest(coalesce(p_offset, 0), 0), 600);
END;
$$;

-- 3) Una palabra, nivel abierto: incluye la marca ---------------------------------------------------------
CREATE OR REPLACE FUNCTION public.dictionary_public_entry(p_slug text DEFAULT NULL, p_id uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE r public.dictionary_entries%ROWTYPE;
BEGIN
  PERFORM public._dictionary_spend('public', 1, 1500);
  SELECT * INTO r FROM public.dictionary_entries e
   WHERE (e.slug = p_slug OR e.id = p_id) AND e.status = 'published' AND (e.publish_at IS NULL OR e.publish_at <= now())
   LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN jsonb_build_object(
    'id', r.id, 'term', r.term, 'slug', r.slug, 'word_class', r.word_class,
    'short_definition', r.short_definition, 'temporal_status', r.temporal_status, 'is_featured', r.is_featured,
    'is_open_sample', r.is_open_sample,
    'tags', coalesce((SELECT jsonb_agg(jsonb_build_object('key', t.key, 'label', t.label))
                      FROM public.dictionary_entry_tags et JOIN public.dictionary_tags t ON t.id = et.tag_id
                      WHERE et.entry_id = r.id), '[]'::jsonb),
    'regions', coalesce((SELECT jsonb_agg(jsonb_build_object('slug', g.slug, 'name', g.name, 'level', g.level,
                                                              'is_primary', der.is_primary, 'scope_note', der.scope_note)
                                          ORDER BY der.is_primary DESC, g.level)
                         FROM public.dictionary_entry_regions der JOIN public.dictionary_regions g ON g.id = der.region_id
                         WHERE der.entry_id = r.id), '[]'::jsonb));
END;
$$;

-- 4) Ficha COMPLETA: cuentas registradas, o cualquiera si la ficha es abierta -----------------------------
CREATE OR REPLACE FUNCTION public.dictionary_full_entry(p_id uuid DEFAULT NULL, p_slug text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  r public.dictionary_entries%ROWTYPE;
  registered boolean := auth.uid() IS NOT NULL AND NOT coalesce((auth.jwt()->>'is_anonymous')::boolean, false);
BEGIN
  SELECT * INTO r FROM public.dictionary_entries e
   WHERE (e.id = p_id OR e.slug = p_slug) AND e.status = 'published' AND (e.publish_at IS NULL OR e.publish_at <= now())
   LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;

  IF NOT registered AND NOT r.is_open_sample THEN
    RAISE EXCEPTION 'REGISTRATION_REQUIRED';
  END IF;

  -- Techos altos: solo frenan inundaciones automáticas; un lector normal nunca los alcanza.
  IF registered THEN
    PERFORM public._dictionary_spend('full', 1, 600, 3000);
  ELSE
    PERFORM public._dictionary_spend('open_sample', 1, 300, 1500);
  END IF;

  RETURN (to_jsonb(r) - 'created_by' - 'updated_by' - 'status' - 'publish_at') || jsonb_build_object(
    'tags', coalesce((SELECT jsonb_agg(jsonb_build_object('key', t.key, 'label', t.label))
                      FROM public.dictionary_entry_tags et JOIN public.dictionary_tags t ON t.id = et.tag_id
                      WHERE et.entry_id = r.id), '[]'::jsonb),
    'regions', coalesce((SELECT jsonb_agg(jsonb_build_object('slug', g.slug, 'name', g.name, 'level', g.level,
                                                              'is_primary', der.is_primary, 'scope_note', der.scope_note)
                                          ORDER BY der.is_primary DESC, g.level)
                         FROM public.dictionary_entry_regions der JOIN public.dictionary_regions g ON g.id = der.region_id
                         WHERE der.entry_id = r.id), '[]'::jsonb),
    'sources', coalesce((SELECT jsonb_agg(jsonb_build_object(
                           'id', s.id, 'title', s.title, 'author_or_organization', s.author_or_organization,
                           'url', s.url, 'publication_year', s.publication_year, 'source_type', s.source_type,
                           'page_or_section', es.page_or_section))
                         FROM public.dictionary_entry_sources es JOIN public.dictionary_sources s ON s.id = es.source_id
                         WHERE es.entry_id = r.id AND es.verification_status = 'verified' AND s.verification_status = 'verified'),
                        '[]'::jsonb));
END;
$$;

-- 5) Permisos -------------------------------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.dictionary_public_search(text, text, text, text, integer, integer, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.dictionary_full_entry(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.dictionary_public_search(text, text, text, text, integer, integer, text) TO anon, authenticated;
-- Ahora también anon: la función decide por sí misma quién puede leer qué.
GRANT EXECUTE ON FUNCTION public.dictionary_full_entry(uuid, text) TO anon, authenticated;
