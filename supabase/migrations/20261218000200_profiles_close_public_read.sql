-- APLICADA el 18-dic-2026 en V3: cerrar la lectura pública de public.profiles.
--
-- Hoy dos políticas SELECT con `using (true)` dejan leer toda la tabla sin iniciar sesión,
-- incluidos email, nombre completo, ciudad, rol y puntos de todas las personas.
--
-- Después de esto:
--   * sin sesión (anon): no lee nada;
--   * cada persona con sesión: lee solo su propia fila;
--   * personal (admin / editor / correo del dueño, vía is_staff()): lee todas, para el panel de administración.
--
-- No afecta: funciones SECURITY DEFINER (is_admin, is_staff, handle_new_user, RPC de economía y banners),
-- ni las políticas de otras tablas que consultan `profiles where id = auth.uid()` (siguen leyendo su propia fila),
-- ni las políticas de INSERT / UPDATE.

drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Public Read Profiles" on public.profiles;

create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_select_staff" on public.profiles
  for select to authenticated
  using (public.is_staff());

revoke select on public.profiles from anon;

-- ROLLBACK (por si algo inesperado se rompe; reabre la lectura pública):
--   create policy "Profiles are viewable by everyone" on public.profiles for select to public using (true);
--   create policy "Public Read Profiles" on public.profiles for select to public using (true);
--   grant select on public.profiles to anon;
