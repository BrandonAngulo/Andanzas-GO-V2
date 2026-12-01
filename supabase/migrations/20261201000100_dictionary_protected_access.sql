-- Diccionario de jergas y culturas: acceso por niveles y protección contra copia masiva.
--
-- Nivel ABIERTO (cualquiera, incluso sin cuenta): término, definición corta, clase, regiones,
--   etiquetas, vigencia. Sirve para que lo encuentren y lo usen.
-- Nivel COMPLETO (solo cuentas registradas): definición completa, ejemplo, contexto, etimología,
--   notas, variantes, audio, imagen y fuentes. Una ficha por consulta, con límite por hora y día.
--
-- Esta migración es ADITIVA: crea funciones nuevas y no quita ningún acceso existente, para no
-- romper la versión en producción. El cierre del acceso directo a las tablas está en
-- supabase/pending/20261202000001_dictionary_lockdown.sql y se aplica DESPUÉS de publicar el
-- cliente nuevo.

-- 1) Registro de uso (solo lo toca el servidor) -----------------------------------------------
CREATE TABLE IF NOT EXISTS public.dictionary_access_log (
  actor  text        NOT NULL,            -- 'u:<uid>' (registrado) o 'ip:<dirección>' (sin cuenta)
  tier   text        NOT NULL,            -- 'public' | 'full' | 'link'
  bucket timestamptz NOT NULL,            -- hora en punto
  n      integer     NOT NULL DEFAULT 0,
  PRIMARY KEY (actor, tier, bucket)
);
ALTER TABLE public.dictionary_access_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.dictionary_access_log FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public._dictionary_actor()
RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE h json; ip text; uid uuid := auth.uid();
BEGIN
  IF uid IS NOT NULL AND NOT coalesce((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RETURN 'u:' || uid::text;
  END IF;
  BEGIN
    h := nullif(current_setting('request.headers', true), '')::json;
  EXCEPTION WHEN others THEN
    h := NULL;
  END;
  ip := trim(split_part(coalesce(h->>'x-forwarded-for', h->>'x-real-ip', ''), ',', 1));
  -- No se guarda la dirección IP en claro: solo un hash para poder limitar el uso.
  RETURN 'ip:' || md5('andanzas-dictionary-v1:' || coalesce(nullif(ip, ''), 'unknown'));
END;
$$;

CREATE OR REPLACE FUNCTION public._dictionary_spend(p_tier text, p_cost integer, p_hour_limit integer, p_day_limit integer DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE a text := public._dictionary_actor(); v_hour integer; v_day integer;
BEGIN
  INSERT INTO public.dictionary_access_log(actor, tier, bucket, n)
  VALUES (a, p_tier, date_trunc('hour', now()), p_cost)
  ON CONFLICT (actor, tier, bucket) DO UPDATE SET n = public.dictionary_access_log.n + excluded.n
  RETURNING n INTO v_hour;
  IF v_hour > p_hour_limit THEN RAISE EXCEPTION 'DICTIONARY_RATE_LIMIT'; END IF;
  IF p_day_limit IS NOT NULL THEN
    SELECT coalesce(sum(n), 0) INTO v_day FROM public.dictionary_access_log
      WHERE actor = a AND tier = p_tier AND bucket > now() - interval '24 hours';
    IF v_day > p_day_limit THEN RAISE EXCEPTION 'DICTIONARY_RATE_LIMIT'; END IF;
  END IF;
  IF random() < 0.02 THEN
    DELETE FROM public.dictionary_access_log WHERE bucket < now() - interval '3 days';
  END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public._dictionary_actor() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public._dictionary_spend(text, integer, integer, integer) FROM PUBLIC, anon, authenticated;

-- 2) Búsqueda ABIERTA: solo campos del nivel abierto, páginas de 24 como máximo ------------------
CREATE OR REPLACE FUNCTION public.dictionary_public_search(
  p_query text DEFAULT NULL, p_letter text DEFAULT NULL, p_tag text DEFAULT NULL,
  p_temporal_status text DEFAULT NULL, p_limit integer DEFAULT 24, p_offset integer DEFAULT 0,
  p_region_slug text DEFAULT NULL)
RETURNS TABLE(id uuid, term text, slug text, word_class text, short_definition text,
              temporal_status text, is_featured boolean, first_letter text,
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
         c.first_l, c.tg,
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

-- 3) Una palabra, nivel abierto (enlaces directos y futuras páginas por palabra) -------------------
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

-- 4) Ficha COMPLETA: solo cuentas registradas, una por consulta, con límite por hora y por día -------
CREATE OR REPLACE FUNCTION public.dictionary_full_entry(p_id uuid DEFAULT NULL, p_slug text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE r public.dictionary_entries%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL OR coalesce((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'REGISTRATION_REQUIRED';
  END IF;
  PERFORM public._dictionary_spend('full', 1, 80, 300);
  SELECT * INTO r FROM public.dictionary_entries e
   WHERE (e.id = p_id OR e.slug = p_slug) AND e.status = 'published' AND (e.publish_at IS NULL OR e.publish_at <= now())
   LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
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

-- 5) Términos para enlazar dentro de las trivias: solo término, variantes y definición corta ---------
CREATE OR REPLACE FUNCTION public.dictionary_link_terms()
RETURNS TABLE(id uuid, term text, slug text, variants text[], word_class text, short_definition text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  PERFORM public._dictionary_spend('link', 1, 60);
  RETURN QUERY
  SELECT e.id, e.term, e.slug, e.variants, e.word_class, e.short_definition
  FROM public.dictionary_entries e
  WHERE e.status = 'published' AND (e.publish_at IS NULL OR e.publish_at <= now())
  ORDER BY e.term;
END;
$$;

-- 6) Palabra del día: solo nivel abierto (misma selección diaria que get_word_of_the_day) ---------------
CREATE OR REPLACE FUNCTION public.dictionary_word_of_the_day()
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE r public.dictionary_entries%ROWTYPE;
BEGIN
  PERFORM public._dictionary_spend('public', 1, 1500);
  WITH ranked AS (
    SELECT e.id, row_number() OVER (ORDER BY e.id) AS position, count(*) OVER () AS total
    FROM public.dictionary_entries e WHERE e.status = 'published'
  )
  SELECT e.* INTO r FROM public.dictionary_entries e
  JOIN ranked k ON k.id = e.id
  WHERE k.position = mod(((now() AT TIME ZONE 'America/Bogota')::date - date '1970-01-01')::bigint, k.total) + 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN jsonb_build_object('id', r.id, 'term', r.term, 'slug', r.slug, 'word_class', r.word_class,
                            'short_definition', r.short_definition, 'temporal_status', r.temporal_status);
END;
$$;

-- 7) Facetas: solo conteos, y solo de palabras publicadas -----------------------------------------------
CREATE OR REPLACE FUNCTION public.get_dictionary_facets(p_region_slug text DEFAULT NULL::text)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  with recursive region_scope as (
    select r.id from public.dictionary_regions r
    where p_region_slug is not null and btrim(p_region_slug) <> '' and r.slug = btrim(p_region_slug)
    union all
    select child.id from public.dictionary_regions child join region_scope s on child.parent_id = s.id
  ),
  region_paths as (
    select r.id as region_id, r.id as ancestor_id from public.dictionary_regions r
    union all
    select rp.region_id, parent.id
    from region_paths rp
    join public.dictionary_regions child  on child.id = rp.ancestor_id
    join public.dictionary_regions parent on parent.id = child.parent_id
  ),
  pub as (
    select e.* from public.dictionary_entries e
    where e.status = 'published' and (e.publish_at is null or e.publish_at <= now())
  ),
  region_counts as (
    select rp.ancestor_id as region_id, count(distinct der.entry_id)::int as entry_count
    from region_paths rp
    join public.dictionary_entry_regions der on der.region_id = rp.region_id
    join pub on pub.id = der.entry_id
    group by rp.ancestor_id
  ),
  scoped as (
    select e.* from pub e
    where p_region_slug is null or btrim(p_region_slug) = '' or
      exists (select 1 from public.dictionary_entry_regions der
              where der.entry_id = e.id and der.region_id in (select region_scope.id from region_scope))
  )
  select jsonb_build_object(
    'letters',
      coalesce((select jsonb_agg(x.letter order by x.sort_order, x.letter)
        from (select distinct public.dictionary_initial(term) as letter,
                case public.dictionary_initial(term) when 'Ñ' then 'NZ' else public.dictionary_initial(term) end as sort_order
              from scoped) x), '[]'::jsonb),
    'tags',
      coalesce((select jsonb_agg(jsonb_build_object('key', t.key, 'label', t.label, 'count', counts.entry_count) order by lower(t.label))
        from public.dictionary_tags t
        join (select et.tag_id, count(*)::int as entry_count
              from public.dictionary_entry_tags et join scoped e on e.id = et.entry_id group by et.tag_id) counts
          on counts.tag_id = t.id), '[]'::jsonb),
    'temporal_statuses',
      coalesce((select jsonb_agg(jsonb_build_object('key', temporal_status, 'count', entry_count) order by temporal_status)
        from (select temporal_status, count(*)::int as entry_count from scoped group by temporal_status) s), '[]'::jsonb),
    'regions',
      coalesce((select jsonb_agg(jsonb_build_object('slug', r.slug, 'name', r.name, 'level', r.level,
                  'parent_slug', parent.slug, 'emoji_flag', r.emoji_flag, 'cover_url', r.cover_url,
                  'count', coalesce(rc.entry_count, 0)) order by r.sort_order, r.name)
        from public.dictionary_regions r
        left join public.dictionary_regions parent on parent.id = r.parent_id
        left join region_counts rc on rc.region_id = r.id), '[]'::jsonb),
    'featured_count', (select count(*)::int from scoped where is_featured),
    'total_entries',  (select count(*)::int from scoped)
  );
$function$;

-- 8) Permisos ----------------------------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.dictionary_public_search(text, text, text, text, integer, integer, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.dictionary_public_entry(text, uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.dictionary_full_entry(uuid, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.dictionary_link_terms() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.dictionary_word_of_the_day() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.dictionary_public_search(text, text, text, text, integer, integer, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.dictionary_public_entry(text, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.dictionary_full_entry(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.dictionary_link_terms() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.dictionary_word_of_the_day() TO anon, authenticated;
