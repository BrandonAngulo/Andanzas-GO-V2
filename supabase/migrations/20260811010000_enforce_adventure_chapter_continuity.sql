-- Mantiene los capítulos de Aventura como una única ruta progresiva.
-- El primer nivel de un capítulo solo se abre cuando el capítulo anterior quedó dominado.

create or replace function public.can_access_chapter_level(
  p_user_id uuid,
  p_chapter_level_id uuid
)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $function$
  with target as (
    select cl.id, cl.chapter_id, cl.level_number, c.game_id, c.order_index
    from public.game_chapter_levels cl
    join public.game_chapters c on c.id = cl.chapter_id
    where cl.id = p_chapter_level_id
  ),
  previous_chapter as (
    select pc.id
    from public.game_chapters pc
    cross join target t
    where pc.game_id = t.game_id
      and pc.status <> 'archived'
      and pc.order_index < t.order_index
    order by pc.order_index desc
    limit 1
  ),
  chapter_gate as (
    select
      not exists (select 1 from previous_chapter)
      or exists (
        select 1
        from public.user_chapter_progress ucp
        where ucp.user_id = p_user_id
          and ucp.chapter_id = (select id from previous_chapter)
          and ucp.unlocked
      ) as available
  )
  select coalesce((
    select cg.available and (
      t.level_number = 1
      or exists (
        select 1
        from public.game_chapter_levels previous_level
        join public.user_chapter_level_progress progress
          on progress.chapter_level_id = previous_level.id
         and progress.user_id = p_user_id
         and progress.completed
        where previous_level.chapter_id = t.chapter_id
          and previous_level.level_number = t.level_number - 1
      )
    )
    from target t
    cross join chapter_gate cg
  ), false);
$function$;

revoke all on function public.can_access_chapter_level(uuid, uuid) from public, anon, authenticated;

-- La misma regla de selección progresiva también se usa al calificar. Así, una
-- pregunta incorporada mañana por alcance/categoría no se pierde por no ser un pin manual.
create or replace function public.is_chapter_question_eligible(
  p_chapter_level_id uuid,
  p_question_id uuid
)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $function$
  with target as (
    select cl.*, c.id as target_chapter_id
    from public.game_chapter_levels cl
    join public.game_chapters c on c.id = cl.chapter_id
    where cl.id = p_chapter_level_id
  )
  select coalesce((
    select
      q.status = 'published'
      and not exists (
        select 1 from public.game_chapter_level_questions excluded
        where excluded.chapter_level_id = t.id
          and excluded.question_id = q.id
          and excluded.intent = 'exclude'
      )
      and (
        exists (
          select 1 from public.game_chapter_level_questions pinned
          where pinned.chapter_level_id = t.id
            and pinned.question_id = q.id
            and pinned.intent = 'pin'
        )
        or (
          t.node_kind = 'content'
          and (t.scope_keys is null or q.campaign = any(t.scope_keys))
          and (t.categories is null or q.category = any(t.categories))
          and (t.level_min is null or q.level >= t.level_min)
          and (t.level_max is null or q.level <= t.level_max)
        )
        or (
          t.node_kind in ('review', 'boss')
          and exists (
            select 1
            from public.game_chapter_level_questions pool
            join public.game_chapter_levels content_level on content_level.id = pool.chapter_level_id
            where content_level.chapter_id = t.target_chapter_id
              and content_level.node_kind = 'content'
              and pool.question_id = q.id
              and pool.intent = 'pin'
          )
        )
      )
    from target t
    join public.game_questions q on q.id = p_question_id
  ), false);
$function$;

revoke all on function public.is_chapter_question_eligible(uuid, uuid) from public, anon, authenticated;

create or replace function public.get_chapter_map(p_chapter_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_uid uuid := auth.uid();
  v_c public.game_chapters%rowtype;
  v_prog public.user_chapter_progress%rowtype;
  v_levels jsonb;
  v_char jsonb;
  v_first_level_id uuid;
  v_chapter_available boolean := false;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_c from public.game_chapters where id = p_chapter_id;
  if not found then raise exception 'CHAPTER_NOT_FOUND'; end if;
  if v_c.status <> 'published' and not public.is_staff() then raise exception 'CHAPTER_NOT_PUBLISHED'; end if;

  select id into v_first_level_id
  from public.game_chapter_levels
  where chapter_id = p_chapter_id
  order by level_number
  limit 1;
  v_chapter_available := v_first_level_id is not null
    and public.can_access_chapter_level(v_uid, v_first_level_id);

  select * into v_prog from public.user_chapter_progress where user_id = v_uid and chapter_id = p_chapter_id;

  if v_c.reward_character_id is not null then
    select jsonb_build_object('id', ch.id, 'slug', ch.slug, 'name', ch.name,
             'description', ch.description, 'image_url', ch.image_url, 'kind', ch.kind,
             'owned', exists(select 1 from public.user_characters uc where uc.user_id = v_uid and uc.character_id = ch.id))
      into v_char from public.characters ch where ch.id = v_c.reward_character_id;
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', cl.id, 'level_number', cl.level_number, 'title', cl.title,
      'purpose', cl.purpose, 'narrative', cl.narrative,
      'questions_per_run', cl.questions_per_run,
      'assigned_count', (select count(*) from public.game_chapter_level_questions q where q.chapter_level_id = cl.id),
      'completed', coalesce(lp.completed, false),
      'best_score', coalesce(lp.best_score, 0),
      'available', public.can_access_chapter_level(v_uid, cl.id)
    ) order by cl.level_number
  ), '[]'::jsonb) into v_levels
  from public.game_chapter_levels cl
  left join public.user_chapter_level_progress lp on lp.chapter_level_id = cl.id and lp.user_id = v_uid
  where cl.chapter_id = p_chapter_id;

  return jsonb_build_object(
    'chapter', jsonb_build_object('id', v_c.id, 'slug', v_c.slug, 'title', v_c.title,
      'subtitle', v_c.subtitle, 'description', v_c.description, 'cover_image_url', v_c.cover_image_url,
      'levels_count', v_c.levels_count, 'questions_per_level', v_c.questions_per_level,
      'unlock_min_levels', v_c.unlock_min_levels, 'unlock_min_correct', v_c.unlock_min_correct,
      'version', v_c.version, 'available', v_chapter_available, 'character', v_char),
    'progress', jsonb_build_object(
      'levels_completed', coalesce(v_prog.levels_completed, 0),
      'unique_correct', coalesce(v_prog.unique_correct, 0),
      'unlocked', coalesce(v_prog.unlocked, false),
      'unlocked_at', v_prog.unlocked_at),
    'levels', v_levels
  );
end $function$;

revoke all on function public.get_chapter_map(uuid) from public, anon;
grant execute on function public.get_chapter_map(uuid) to authenticated;

create or replace function public.start_chapter_level(p_chapter_level_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_uid uuid := auth.uid();
  v_cl public.game_chapter_levels%rowtype;
  v_c public.game_chapters%rowtype;
  v_available boolean; v_n int; v_questions jsonb;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_cl from public.game_chapter_levels where id = p_chapter_level_id;
  if not found then raise exception 'LEVEL_NOT_FOUND'; end if;
  select * into v_c from public.game_chapters where id = v_cl.chapter_id;
  if v_c.status <> 'published' and not public.is_staff() then raise exception 'CHAPTER_NOT_PUBLISHED'; end if;

  v_available := public.can_access_chapter_level(v_uid, p_chapter_level_id);
  if not v_available and not public.is_staff() then raise exception 'LEVEL_LOCKED'; end if;

  v_n := coalesce(v_cl.questions_per_run, v_c.questions_per_level, 5);

  with
  pins as (
    select question_id from public.game_chapter_level_questions
    where chapter_level_id = p_chapter_level_id and intent = 'pin'
  ),
  excl as (
    select question_id from public.game_chapter_level_questions
    where chapter_level_id = p_chapter_level_id and intent = 'exclude'
  ),
  rule as (
    select q.id as question_id
    from public.game_questions q
    where v_cl.node_kind = 'content'
      and q.status = 'published'
      and (v_cl.scope_keys is null or q.campaign = any(v_cl.scope_keys))
      and (v_cl.categories is null or q.category = any(v_cl.categories))
      and (v_cl.level_min is null or q.level >= v_cl.level_min)
      and (v_cl.level_max is null or q.level <= v_cl.level_max)
  ),
  content_pool as (
    select clq.question_id
    from public.game_chapter_level_questions clq
    join public.game_chapter_levels cl2 on cl2.id = clq.chapter_level_id
    where cl2.chapter_id = v_c.id and cl2.node_kind = 'content' and clq.intent = 'pin'
  ),
  candidates as (
    select question_id, bool_or(is_pin) as is_pin
    from (
      select question_id, true  as is_pin from pins
      union all
      select question_id, false as is_pin from rule         where v_cl.node_kind = 'content'
      union all
      select question_id, false as is_pin from content_pool where v_cl.node_kind in ('review','boss')
    ) u
    where question_id not in (select question_id from excl)
    group by question_id
  ),
  chosen as (
    select gq.id, gq.question_text, gq.question_type, gq.options, gq.category, gq.level, gq.prompt_image_url,
           row_number() over (
             order by
               (case when c.is_pin then 0 else 1 end),
               (case when exists (
                  select 1 from public.user_chapter_correct ucc
                  where ucc.user_id = v_uid and ucc.chapter_id = v_c.id and ucc.question_id = gq.id
               ) then 1 else 0 end),
               random()
           ) as rn
    from public.game_questions gq
    join candidates c on c.question_id = gq.id
    where gq.status = 'published'
  )
  select jsonb_agg(jsonb_build_object(
      'id', id, 'question_text', question_text, 'question_type', question_type,
      'options', options, 'category', category, 'level', level,
      'prompt_image_url', prompt_image_url
    ) order by rn)
  into v_questions
  from chosen where rn <= v_n;

  if v_questions is null then raise exception 'NO_QUESTIONS'; end if;
  return jsonb_build_object(
    'chapter_level_id', p_chapter_level_id,
    'questions_per_run', v_n,
    'node_kind', v_cl.node_kind,
    'questions', v_questions
  );
end $function$;

revoke all on function public.start_chapter_level(uuid) from public, anon;
grant execute on function public.start_chapter_level(uuid) to authenticated;

create or replace function public.submit_chapter_level(p_chapter_level_id uuid, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_uid uuid := auth.uid();
  v_cl public.game_chapter_levels%rowtype;
  v_c public.game_chapters%rowtype;
  v_item jsonb; v_qid uuid; v_sel jsonb; v_ca jsonb; v_ok boolean;
  v_correct int := 0; v_total int := 0;
  v_umbral int; v_aprobado boolean; v_estrellas int; v_sin_timeout boolean;
  v_levels_completed int; v_unique_correct int;
  v_was_unlocked boolean; v_unlocked_now boolean := false; v_char jsonb;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_cl from public.game_chapter_levels where id = p_chapter_level_id;
  if not found then raise exception 'LEVEL_NOT_FOUND'; end if;
  select * into v_c from public.game_chapters where id = v_cl.chapter_id;
  if v_c.status <> 'published' and not public.is_staff() then raise exception 'CHAPTER_NOT_PUBLISHED'; end if;
  if not public.can_access_chapter_level(v_uid, p_chapter_level_id) and not public.is_staff() then
    raise exception 'LEVEL_LOCKED';
  end if;

  for v_item in select * from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) loop
    v_qid := (v_item->>'question_id')::uuid;
    if not public.is_chapter_question_eligible(p_chapter_level_id, v_qid) then
      continue;
    end if;
    v_sel := v_item->'selected';
    select correct_answer into v_ca from public.game_questions where id = v_qid;
    v_total := v_total + 1;
    v_ok := case
      when jsonb_typeof(v_ca) = 'string' and v_sel is not null and jsonb_typeof(v_sel) = 'string'
        then lower(btrim(v_ca #>> '{}')) = lower(btrim(v_sel #>> '{}'))
      else v_ca = v_sel
    end;
    if v_ok then
      v_correct := v_correct + 1;
      insert into public.user_chapter_correct (user_id, chapter_id, question_id)
      values (v_uid, v_c.id, v_qid) on conflict do nothing;
    end if;
  end loop;

  v_umbral := ceil(v_total * 0.7);
  v_aprobado := v_total > 0 and v_correct >= v_umbral;
  v_sin_timeout := not exists (
    select 1 from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) e
    where coalesce((e->>'timed_out')::boolean, false)
  );
  v_estrellas := case
    when v_aprobado and v_correct = v_total and v_sin_timeout then 3
    when v_aprobado and v_correct >= v_total - 1              then 2
    when v_aprobado                                           then 1
    else 0 end;

  insert into public.user_chapter_level_progress
    (user_id, chapter_level_id, completed, best_score, stars, runs, completed_at, updated_at)
  values
    (v_uid, p_chapter_level_id, v_aprobado, v_correct, v_estrellas, 1,
     case when v_aprobado then now() else null end, now())
  on conflict (user_id, chapter_level_id) do update
    set completed    = public.user_chapter_level_progress.completed OR excluded.completed,
        best_score   = greatest(public.user_chapter_level_progress.best_score, excluded.best_score),
        stars        = greatest(public.user_chapter_level_progress.stars, excluded.stars),
        runs         = public.user_chapter_level_progress.runs + 1,
        completed_at = coalesce(public.user_chapter_level_progress.completed_at, excluded.completed_at),
        updated_at   = now();

  select count(*) into v_levels_completed
  from public.user_chapter_level_progress lp
  join public.game_chapter_levels cl on cl.id = lp.chapter_level_id
  where lp.user_id = v_uid and cl.chapter_id = v_c.id and lp.completed;

  select count(*) into v_unique_correct
  from public.user_chapter_correct where user_id = v_uid and chapter_id = v_c.id;

  select coalesce(unlocked, false) into v_was_unlocked
  from public.user_chapter_progress where user_id = v_uid and chapter_id = v_c.id;
  v_was_unlocked := coalesce(v_was_unlocked, false);

  v_unlocked_now := (not v_was_unlocked)
    and v_levels_completed >= v_c.unlock_min_levels
    and v_unique_correct >= v_c.unlock_min_correct;

  insert into public.user_chapter_progress (user_id, chapter_id, levels_completed, unique_correct, unlocked, unlocked_at, version, updated_at)
  values (v_uid, v_c.id, v_levels_completed, v_unique_correct, v_was_unlocked or v_unlocked_now,
          case when v_unlocked_now then now() else null end, v_c.version, now())
  on conflict (user_id, chapter_id) do update
    set levels_completed = excluded.levels_completed,
        unique_correct = excluded.unique_correct,
        unlocked = public.user_chapter_progress.unlocked or v_unlocked_now,
        unlocked_at = coalesce(public.user_chapter_progress.unlocked_at, case when v_unlocked_now then now() else null end),
        version = v_c.version, updated_at = now();

  if v_unlocked_now and v_c.reward_character_id is not null then
    insert into public.user_characters (user_id, character_id, source)
    values (v_uid, v_c.reward_character_id, 'chapter:' || v_c.id)
    on conflict do nothing;
    select jsonb_build_object('id', ch.id, 'slug', ch.slug, 'name', ch.name, 'image_url', ch.image_url)
      into v_char from public.characters ch where ch.id = v_c.reward_character_id;
  end if;

  return jsonb_build_object(
    'correct', v_correct, 'total', v_total,
    'aprobado', v_aprobado, 'umbral', v_umbral, 'stars', v_estrellas,
    'levels_completed', v_levels_completed, 'unique_correct', v_unique_correct,
    'unlock_min_levels', v_c.unlock_min_levels, 'unlock_min_correct', v_c.unlock_min_correct,
    'unlocked_now', v_unlocked_now, 'character', v_char
  );
end $function$;

revoke all on function public.submit_chapter_level(uuid, jsonb) from public, anon;
grant execute on function public.submit_chapter_level(uuid, jsonb) to authenticated;
