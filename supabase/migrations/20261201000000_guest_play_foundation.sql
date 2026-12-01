-- Jugar sin registro: fundación en base de datos.
-- Los invitados son sesiones anónimas de Supabase Auth (auth.users.is_anonymous = true).
-- Al registrarse se convierte la MISMA cuenta (mismo id), así que el avance se conserva.
-- Reglas del dueño: solo los registrados entran al ranking y reciben reconocimientos y premios.

-- 1) Marca de invitado en el perfil.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_guest boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.profiles.is_guest IS
  'true mientras la cuenta sea una sesión anónima (jugar sin registro). Excluye al usuario del ranking y de los premios.';

-- 2) El perfil nace con la marca correcta (correo nulo y nombre genérico para invitados).
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, city, language, points, level, interests, is_guest)
  VALUES (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1), 'Explorador'),
    'Cali',
    'es',
    0,
    1,
    '{}'::text[],
    coalesce(new.is_anonymous, false)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$function$;

-- 3) Cuando el invitado se registra (confirma su correo o vincula Google) deja de serlo.
CREATE OR REPLACE FUNCTION public.sync_profile_guest_flag()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  UPDATE public.profiles
     SET is_guest  = coalesce(new.is_anonymous, false),
         email     = coalesce(new.email, email),
         full_name = CASE
                       WHEN coalesce(new.is_anonymous, false) = false
                         THEN coalesce(new.raw_user_meta_data->>'full_name', full_name)
                       ELSE full_name
                     END
   WHERE id = new.id;
  RETURN new;
END;
$function$;

DROP TRIGGER IF EXISTS on_auth_user_guest_converted ON auth.users;
CREATE TRIGGER on_auth_user_guest_converted
  AFTER UPDATE OF is_anonymous, email, raw_user_meta_data ON auth.users
  FOR EACH ROW
  WHEN (old.is_anonymous IS DISTINCT FROM new.is_anonymous
        OR old.email IS DISTINCT FROM new.email
        OR old.raw_user_meta_data IS DISTINCT FROM new.raw_user_meta_data)
  EXECUTE FUNCTION public.sync_profile_guest_flag();

-- 4) Canjes: solo cuentas registradas.
CREATE OR REPLACE FUNCTION public.redeem_reward(p_catalog_key text, p_request_key text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE uid uuid := auth.uid(); c public.reward_catalog%ROWTYPE; idem text; used int; v_code text; rid uuid;
BEGIN
  IF uid IS NULL OR p_request_key IS NULL OR length(p_request_key) < 8 THEN RAISE EXCEPTION 'Invalid request'; END IF;
  IF coalesce((auth.jwt()->>'is_anonymous')::boolean, false) THEN RAISE EXCEPTION 'GUEST_NOT_ALLOWED'; END IF;
  SELECT * INTO c FROM public.reward_catalog WHERE key = p_catalog_key AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'REWARD_NOT_FOUND'; END IF;
  idem := 'redeem:' || p_request_key;
  IF EXISTS(SELECT 1 FROM public.economy_transactions WHERE user_id=uid AND idempotency_key=idem) THEN
    RETURN public.get_my_economy_summary(uid);
  END IF;
  IF c.stock IS NOT NULL THEN
    SELECT count(*) INTO used FROM public.reward_redemptions WHERE catalog_key=c.key AND status<>'cancelled';
    IF used >= c.stock THEN RAISE EXCEPTION 'OUT_OF_STOCK'; END IF;
  END IF;
  IF c.per_user_limit IS NOT NULL THEN
    SELECT count(*) INTO used FROM public.reward_redemptions WHERE catalog_key=c.key AND user_id=uid AND status<>'cancelled';
    IF used >= c.per_user_limit THEN RAISE EXCEPTION 'LIMIT_REACHED'; END IF;
  END IF;
  PERFORM economy.spend(uid, c.cost_currency, c.cost_amount, 'Canje: '||c.title, 'reward_redemption', c.key, idem,
                        jsonb_build_object('catalog_key', c.key));
  v_code := upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
  INSERT INTO public.reward_redemptions(user_id,catalog_key,cost_currency,cost_amount,status,code,metadata)
  VALUES(uid,c.key,c.cost_currency,c.cost_amount,'issued',v_code,jsonb_build_object('title',c.title))
  RETURNING id INTO rid;
  RETURN public.get_my_economy_summary(uid) || jsonb_build_object('success',true,'redemption_id',rid,'code',v_code,'title',c.title);
END;
$function$;
