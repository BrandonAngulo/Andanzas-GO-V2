-- 21-dic-2026 — Lote E: cierra las dos formas de inflar puntos (hallazgos 1 y 2 de docs/auditoria-rls-2026-12-21.md).
-- APLICADA el 21-dic-2026 en V3, con la aprobación del dueño.
--
-- 1) claim_verified_action_points: solo paga rutas oficiales (sin dueño, o cuyo dueño es admin/editor).
--    Antes cualquier persona podía crear una ruta publicada con un reto de 500 puntos y cobrarlo.
--    Las 6 rutas actuales no tienen dueño, así que no cambia nada para quien las recorre.
-- 2) award_game_rewards: el puntaje de la partida lo escribe el navegador, así que no se puede confiar en él
--    para pagos ilimitados. Se agrega un tope diario por persona (día de Bogotá) a lo que paga una partida:
--    máximo 20 partidas pagadas, 600 de XP, 60 Puntos Andanzas y 300 monedas (y sin gemas una vez topado).
--    Pasado el tope la partida se juega igual pero no paga más ese día. Uso legítimo observado: máx. 10 partidas/día, ~70 XP y 18 puntos por partida.
--    Esto limita el daño; la solución completa (que el servidor califique cada respuesta) se plantea aparte.

begin;

CREATE OR REPLACE FUNCTION public.claim_verified_action_points(action_type text, entity_id text, context_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  uid uuid := auth.uid(); reward integer := 0; reward_reason text;
  normalized_context text := coalesce(context_id, ''); route_row public.routes%ROWTYPE;
  stop_index integer; required_stops integer; claimed_stops integer; route_points integer := 0;
  stop_reward integer := 10; completion_multiplier numeric := 1.5; badge_unlocked boolean := false;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF entity_id IS NULL OR length(entity_id) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Invalid entity'; END IF;

  CASE action_type
    WHEN 'favorite' THEN
      IF NOT EXISTS (SELECT 1 FROM public.favorites f WHERE f.user_id=uid AND f.site_id=entity_id) THEN RAISE EXCEPTION 'Favorite not found'; END IF;
      reward:=5; reward_reason:='Sitio agregado a favoritos';
    WHEN 'review' THEN
      IF NOT EXISTS (SELECT 1 FROM public.reviews r WHERE r.id::text=entity_id AND r.user_id=uid) THEN RAISE EXCEPTION 'Review not found'; END IF;
      reward:=20; reward_reason:='Reseña publicada';
    WHEN 'route_stop' THEN
      SELECT * INTO route_row FROM public.routes r WHERE r.id=entity_id AND (r.is_published OR r.status='published')
        AND (r.user_id IS NULL OR EXISTS (SELECT 1 FROM public.profiles po WHERE po.id=r.user_id AND po.role IN ('admin','editor')));
      IF NOT FOUND OR normalized_context='' OR NOT normalized_context=ANY(route_row.puntos) THEN RAISE EXCEPTION 'Route stop not found'; END IF;
      SELECT coalesce((s.value #>> '{}')::integer,10) INTO stop_reward FROM public.economy_settings s WHERE s.key='route_stop_points';
      reward:=greatest(0,least(100,coalesce(stop_reward,10))); reward_reason:='Parada de ruta visitada';
    WHEN 'route_challenge', 'route_challenge_manual' THEN
      SELECT * INTO route_row FROM public.routes r WHERE r.id=entity_id AND (r.is_published OR r.status='published')
        AND (r.user_id IS NULL OR EXISTS (SELECT 1 FROM public.profiles po WHERE po.id=r.user_id AND po.role IN ('admin','editor')));
      stop_index:=array_position(route_row.puntos,normalized_context);
      IF route_row.id IS NULL OR stop_index IS NULL THEN RAISE EXCEPTION 'Route challenge not found'; END IF;
      reward:=greatest(0,least(500,coalesce((route_row.gamificacion -> (stop_index-1) ->> 'points_reward')::integer,0)));
      IF action_type='route_challenge_manual' THEN reward:=floor(reward/2.0); END IF;
      reward_reason:=CASE WHEN action_type='route_challenge_manual' THEN 'Reto manual de ruta completado' ELSE 'Reto de ruta completado' END;
    WHEN 'route_complete' THEN
      SELECT * INTO route_row FROM public.routes r WHERE r.id=entity_id AND (r.is_published OR r.status='published')
        AND (r.user_id IS NULL OR EXISTS (SELECT 1 FROM public.profiles po WHERE po.id=r.user_id AND po.role IN ('admin','editor')));
      IF NOT FOUND THEN RAISE EXCEPTION 'Route not found'; END IF;
      required_stops:=cardinality(route_row.puntos);
      SELECT count(DISTINCT c.context_id) INTO claimed_stops FROM economy.user_action_claims c WHERE c.user_id=uid AND c.action_type='route_stop' AND c.entity_id=entity_id;
      IF required_stops>0 AND claimed_stops<required_stops THEN RAISE EXCEPTION 'Route stops incomplete'; END IF;
      SELECT coalesce(sum(c.points_awarded),0) INTO route_points FROM economy.user_action_claims c
        WHERE c.user_id=uid AND c.entity_id=claim_verified_action_points.entity_id AND c.action_type IN ('route_stop','route_challenge','route_challenge_manual');
      SELECT coalesce((s.value #>> '{}')::numeric,1.5) INTO completion_multiplier FROM public.economy_settings s WHERE s.key='route_completion_multiplier';
      reward:=greatest(0,least(1000,round(route_points*(greatest(1,least(3,coalesce(completion_multiplier,1.5)))-1))::integer));
      reward_reason:='Bono por completar la ruta';
    ELSE RAISE EXCEPTION 'Unsupported action type';
  END CASE;

  INSERT INTO economy.user_action_claims(user_id,action_type,entity_id,context_id,points_awarded)
  VALUES(uid,action_type,entity_id,normalized_context,reward) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN RETURN jsonb_build_object('success',true,'already_claimed',true,'points_awarded',0,'badge_unlocked',false); END IF;

  IF reward>0 THEN
    INSERT INTO public.point_logs(user_id,points,reason) VALUES(uid,reward,reward_reason);
    PERFORM economy.apply_rewards(uid,least(reward,100),reward,0,0,reward_reason,action_type,entity_id,
      'verified-action:'||action_type||':'||entity_id||':'||normalized_context,jsonb_build_object('context_id',nullif(normalized_context,'')));
  END IF;

  IF action_type='route_complete' AND nullif(route_row.reward_badge_id,'') IS NOT NULL
     AND EXISTS(SELECT 1 FROM public.badges b WHERE b.id=route_row.reward_badge_id)
     AND NOT EXISTS(SELECT 1 FROM public.user_badges ub WHERE ub.user_id=uid AND ub.badge_id=route_row.reward_badge_id) THEN
    INSERT INTO public.user_badges(user_id,badge_id) VALUES(uid,route_row.reward_badge_id);
    badge_unlocked:=true;
  END IF;

  RETURN jsonb_build_object('success',true,'already_claimed',false,'points_awarded',reward,'badge_unlocked',badge_unlocked,'badge_id',CASE WHEN badge_unlocked THEN route_row.reward_badge_id ELSE NULL END);
END;
$function$;

CREATE OR REPLACE FUNCTION public.award_game_rewards(game_session_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE authenticated_user uuid:=auth.uid(); session_row public.game_sessions%ROWTYPE;
  xp_reward integer; point_reward integer; coin_reward integer; gem_reward integer; gem_roll jsonb;
  day_start timestamptz; sessions_today integer; xp_today bigint; points_today bigint; coins_today bigint;
  max_sessions constant integer := 20; max_xp constant integer := 600; max_points constant integer := 60; max_coins constant integer := 300;
BEGIN
  IF authenticated_user IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO session_row FROM public.game_sessions
    WHERE id=game_session_id AND game_sessions.user_id=authenticated_user AND status='completed';
  IF NOT FOUND THEN RAISE EXCEPTION 'Completed game session not found'; END IF;
  IF EXISTS(SELECT 1 FROM public.economy_transactions WHERE user_id=authenticated_user AND idempotency_key='game-session:'||game_session_id::text) THEN
    RETURN public.get_my_economy_summary(authenticated_user)||jsonb_build_object('success',true,'already_awarded',true);
  END IF;

  -- Tope diario (día de Bogotá) de lo que pagan las partidas: el puntaje lo escribe el navegador.
  day_start := date_trunc('day', now() AT TIME ZONE 'America/Bogota') AT TIME ZONE 'America/Bogota';
  SELECT count(DISTINCT t.idempotency_key)::integer,
         coalesce(sum(t.amount) FILTER (WHERE t.currency='profile_xp'),0),
         coalesce(sum(t.amount) FILTER (WHERE t.currency='app_point'),0),
         coalesce(sum(t.amount) FILTER (WHERE t.currency='coin'),0)
    INTO sessions_today, xp_today, points_today, coins_today
    FROM public.economy_transactions t
    WHERE t.user_id=authenticated_user AND t.source_type='game_session' AND t.created_at>=day_start;
  IF sessions_today >= max_sessions OR xp_today >= max_xp THEN
    RETURN public.get_my_economy_summary(authenticated_user)||jsonb_build_object('success',true,'daily_cap_reached',true);
  END IF;

  xp_reward:=CASE WHEN coalesce(session_row.total_score,0)<=0 THEN 2 ELSE least(100,10+round(sqrt(session_row.total_score::numeric)*1.5)::integer) END;
  point_reward:=least(25,greatest(0,floor(coalesce(session_row.total_score,0)::numeric/100)::integer));
  coin_reward:=least(50,greatest(0,round(sqrt(coalesce(session_row.total_score,0)::numeric))::integer));
  xp_reward:=least(xp_reward, greatest(0, max_xp - xp_today))::integer;
  point_reward:=least(point_reward, greatest(0, max_points - points_today))::integer;
  coin_reward:=least(coin_reward, greatest(0, max_coins - coins_today))::integer;
  gem_roll:=economy.roll_gem_reward(authenticated_user,session_row.accuracy_percent,session_row.answered_questions);
  gem_reward:=coalesce((gem_roll->>'awarded')::integer,0);
  RETURN economy.apply_rewards(authenticated_user,xp_reward,point_reward,coin_reward,gem_reward,
    'Partida completada','game_session',game_session_id::text,'game-session:'||game_session_id::text,
    jsonb_build_object('score',session_row.total_score,'accuracy',session_row.accuracy_percent,
      'gem_probability',gem_roll->'probability','gem_pity_progress',gem_roll->'pity_progress','gem_pity_limit',15));
END;
$function$;

commit;
