-- 21-dic-2026 — Corrige una regresión de `profiles_close_public_read`.
-- APLICADA el 21-dic-2026 en V3, con la aprobación del dueño.
--
-- Problema: varias políticas de administración están definidas para el rol `public` y consultan
-- `profiles` con una subconsulta. Al cerrar la lectura anónima de `profiles`, cualquier consulta
-- ANÓNIMA a esas tablas puede fallar con «permission denied for table profiles». Efecto observado:
-- sin sesión no cargan los Términos de Servicio, la Política de Privacidad (legal_documents) ni las
-- curiosidades (curious_facts).
--
-- Arreglo: esas políticas solo tienen sentido para personas con sesión. Se limitan al rol
-- `authenticated`; la condición no cambia, así que el comportamiento con sesión es idéntico y las
-- personas anónimas dejan de evaluar una subconsulta que no pueden leer.

begin;

alter policy "Admins can view audit logs"        on public.admin_audit_logs     to authenticated;
alter policy "Admins can view analytics"         on public.analytics_events     to authenticated;
alter policy "admin write app_banners"           on public.app_banners          to authenticated;
alter policy "admin write app_help_content"      on public.app_help_content     to authenticated;
alter policy "app_settings_staff_write"          on public.app_settings         to authenticated;
alter policy "Admin All Access Curiosities"      on public.curious_facts        to authenticated;
alter policy "Admin All Access Institutional"    on public.institutional_content to authenticated;
alter policy "Admins can view all learn entries" on public.learn_entries        to authenticated;
alter policy "Admin All Access Legal Docs"       on public.legal_documents      to authenticated;
alter policy "Admins can manage appeals"         on public.moderation_appeals   to authenticated;
alter policy "Admins can view all stamps"        on public.passport_stamps      to authenticated;
alter policy "promoted_banners_admin_manage"     on public.promoted_banners     to authenticated;
alter policy "Admins can manage route challenges" on public.route_challenges    to authenticated;
alter policy "Admin read all acceptances"        on public.user_legal_acceptances to authenticated;
alter policy "Admins can view sessions"          on public.user_sessions        to authenticated;

commit;
