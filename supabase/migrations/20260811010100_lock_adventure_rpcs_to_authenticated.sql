-- Los RPC de Aventura requieren sesión: auth.uid() ya lo valida y los permisos
-- dejan de exponerlos al rol anónimo en PostgREST.
revoke all on function public.get_chapter_map(uuid) from public, anon;
revoke all on function public.start_chapter_level(uuid) from public, anon;
revoke all on function public.submit_chapter_level(uuid, jsonb) from public, anon;

grant execute on function public.get_chapter_map(uuid) to authenticated;
grant execute on function public.start_chapter_level(uuid) to authenticated;
grant execute on function public.submit_chapter_level(uuid, jsonb) to authenticated;
