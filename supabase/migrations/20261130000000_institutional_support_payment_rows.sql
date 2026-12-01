-- Cuentas de apoyo editables desde el admin. Vacías = la sección de aporte económico permanece oculta.
insert into public.institutional_content (id, content_text)
values ('support_nequi', ''), ('support_daviplata', '')
on conflict (id) do nothing;
