-- 21-dic-2026 — Lote D del panel: bandeja de soporte y actividad por persona.
-- APLICADA el 21-dic-2026 en V3, con la aprobación del dueño.
--
-- 1) Soporte: la tabla `tickets` recibe mensajes de las personas pero ningún rol del equipo podía leerlos
--    (solo existía «cada quien ve los suyos»). Se agrega lectura y actualización de estado para el equipo
--    (admin y editor, vía is_staff()). Quien escribe sigue viendo solo lo suyo.
-- 2) Actividad: una función de solo lectura, solo para administradores, que resume por persona su última
--    actividad, sesiones, días activos, partidas y avance en rutas. Con eso el panel muestra la actividad
--    en Usuarios y calcula el embudo de la prueba (registro → primera parada → ruta completa) y la
--    vuelta en 7 días. No modifica datos ni abre lectura nueva a nadie más.

begin;

create policy "Staff can view all tickets"
  on public.tickets for select to authenticated
  using ((select public.is_staff()));

create policy "Staff can update ticket status"
  on public.tickets for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create or replace function public.get_admin_user_activity()
returns table (
  user_id uuid,
  last_activity timestamptz,
  sessions bigint,
  active_days bigint,
  games bigint,
  routes_started bigint,
  stops_visited bigint,
  routes_completed bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'Solo administradores' using errcode = '42501';
  end if;

  return query
  select
    p.id,
    (select max(v.x) from (values
        ((select max(s.started_at) from public.user_sessions s where s.user_id = p.id)),
        ((select max(g.started_at) from public.game_sessions g where g.user_id = p.id)),
        ((select max(r.updated_at) from public.user_route_progress r where r.user_id = p.id))
      ) v(x)),
    (select count(*) from public.user_sessions s where s.user_id = p.id),
    (select count(distinct (s.started_at at time zone 'America/Bogota')::date)
       from public.user_sessions s where s.user_id = p.id),
    (select count(*) from public.game_sessions g where g.user_id = p.id),
    (select count(*) from public.user_route_progress r
       where r.user_id = p.id and r.status in ('in_progress', 'completed', 'abandoned')),
    (select coalesce(sum(cardinality(r.visited_stop_ids)), 0)::bigint
       from public.user_route_progress r where r.user_id = p.id),
    (select count(*) from public.user_route_progress r
       where r.user_id = p.id and r.status = 'completed')
  from public.profiles p;
end;
$$;

revoke all on function public.get_admin_user_activity() from public, anon;
grant execute on function public.get_admin_user_activity() to authenticated;

commit;
