-- Cierre de seguridad (14-dic-2026). APLICADA en V3 como «security_hardening_2026_12».
-- Resultado: funciones ejecutables sin sesión bajaron de 19 a 9 (solo las que deben ser públicas:
-- diccionario, pregunta del día, modificador activo).

-- 1) Tabla de respaldo: estaba abierta a cualquiera con la llave pública (insertar, modificar, borrar, vaciar).
ALTER TABLE public.game_questions_category_backup ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.game_questions_category_backup FROM anon, authenticated;

-- 2) Vista de elegibilidad por modo (solo la usa el editor de preguntas del admin): fuera del acceso público.
REVOKE ALL ON public.v_question_mode_eligibility FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.v_question_mode_eligibility FROM authenticated;

-- 3) Ayudantes internos: solo los llaman otras funciones del servidor, nunca el cliente.
REVOKE EXECUTE ON FUNCTION public._ensure_daily_question(date) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public._weekly_goals_progress(uuid, date) FROM PUBLIC, anon, authenticated;

-- 4) Función de disparador: se ejecuta sola al crear usuarios; no necesita ser invocable por la API.
REVOKE EXECUTE ON FUNCTION public.sync_profile_guest_flag() FROM PUBLIC, anon, authenticated;

-- 5) Funciones que exigen sesión: se quitan al público sin sesión y se conservan para usuarios con sesión.
REVOKE EXECUTE ON FUNCTION public.broadcast_notification(text, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.clear_active_modifier() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.set_active_modifier(text, timestamptz, timestamptz) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.set_modifier_rotation(boolean, integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.set_daily_protector(boolean) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.redeem_reward(text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.sync_profile_banner_unlocks(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.broadcast_notification(text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clear_active_modifier() TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_active_modifier(text, timestamptz, timestamptz) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_modifier_rotation(boolean, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_daily_protector(boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_reward(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sync_profile_banner_unlocks(jsonb) TO authenticated;

-- 6) Ruta de búsqueda fija en tres funciones que no la tenían.
ALTER FUNCTION public._daily_coin_value(integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.fn_mode_eligible(uuid, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.fn_mode_default_eligible(public.game_questions, text) SET search_path = public, pg_temp;
