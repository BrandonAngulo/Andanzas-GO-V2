-- APLICADA el 21-dic-2026 en V3 (con aprobación del dueño; verificada: usuario normal no puede escalar, admin sí puede editar).
-- 18-dic-2026 — profiles: arregla las escrituras (error 500 por recursión) y cierra el ascenso de privilegios.
--
-- PROBLEMA 1 (regresión): la política «Admins can update any profile» consulta `profiles` dentro de su propia
-- condición. Con la lectura pública cerrada, Postgres responde «infinite recursion detected in policy» y TODA
-- actualización de `profiles` hecha desde la app (idioma, ciudad, perfil, onboarding) devuelve 500.
-- PROBLEMA 2 (pre-existente, estaba tapado por el error anterior): cualquier persona con sesión podía hacer
--   UPDATE profiles SET role='admin' (y puntos/nivel/estado) sobre su propia fila, y `is_admin()` confía en
--   `profiles.role` y en `profiles.email`.
--
-- QUÉ HACE
--  1. Reemplaza la política de admins por una que usa `public.is_admin()` (SECURITY DEFINER, sin recursión).
--  2. Deja una sola política «actualizar la propia fila» (había tres duplicadas) y quita escrituras a `anon`.
--  3. Trigger de guarda: quien no es admin no puede cambiar role, status, email, points, level, experience_points,
--     lifetime_points, is_guest ni created_at (ni insertar una fila con valores privilegiados). Las funciones del
--     servidor (SECURITY DEFINER: economía, signup) no se ven afectadas porque corren como su dueño.
--
-- ROLLBACK
--   drop trigger profiles_guard_sensitive on public.profiles; drop function public.profiles_guard_sensitive();
--   (y recrear las políticas anteriores si hiciera falta; la de admins original era recursiva).

begin;

drop policy if exists "Admins can update any profile" on public.profiles;
drop policy if exists "users_update_own_profile" on public.profiles;
drop policy if exists "Users can update own profile." on public.profiles;
drop policy if exists "Auth Users Update Own Profile" on public.profiles;

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "profiles_update_admin" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke insert, update on public.profiles from anon;

create or replace function public.profiles_guard_sensitive()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Funciones internas (economía, signup, sincronización de invitados) corren como su dueño: no se restringen.
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  if public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.role is distinct from 'user'::public.app_role
       or new.status is distinct from 'active'
       or coalesce(new.points, 0) <> 0
       or coalesce(new.level, 1) <> 1
       or coalesce(new.experience_points, 0) <> 0
       or coalesce(new.lifetime_points, 0) <> 0
       or lower(coalesce(new.email, '')) <> lower(coalesce((select auth.jwt() ->> 'email'), '')) then
      raise exception 'Valores de perfil no permitidos' using errcode = '42501';
    end if;
    return new;
  end if;

  if new.id is distinct from old.id
     or new.role is distinct from old.role
     or new.status is distinct from old.status
     or new.email is distinct from old.email
     or new.points is distinct from old.points
     or new.level is distinct from old.level
     or new.experience_points is distinct from old.experience_points
     or new.lifetime_points is distinct from old.lifetime_points
     or new.is_guest is distinct from old.is_guest
     or new.created_at is distinct from old.created_at then
    raise exception 'Campo de perfil protegido' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_sensitive on public.profiles;
create trigger profiles_guard_sensitive
  before insert or update on public.profiles
  for each row execute function public.profiles_guard_sensitive();

commit;
