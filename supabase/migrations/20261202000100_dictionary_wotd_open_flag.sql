-- La palabra del día también informa si su ficha completa es abierta (is_open_sample).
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
                            'short_definition', r.short_definition, 'temporal_status', r.temporal_status,
                            'is_open_sample', r.is_open_sample);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.dictionary_word_of_the_day() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.dictionary_word_of_the_day() TO anon, authenticated;
