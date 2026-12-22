-- 22-dic-2026 — Ayuda «economy»: se quita la sigla XP del texto largo (coherente con la app, que ya dice «experiencia»).
-- APLICADA el 22-dic-2026 en V3, con la aprobación del dueño.
--
-- Solo cambia la frase del nivel, en español e inglés, dentro de public.app_help_content (key = 'economy').
-- El resto del texto no se toca.

begin;

update public.app_help_content set
  body_es = replace(body_es,
    'Nivel y XP: ganás experiencia (XP) con tu actividad y subís de nivel',
    'Tu nivel: ganás experiencia con lo que hacés y subís de nivel'),
  body_en = replace(body_en,
    'Level & XP: you earn experience (XP) through your activity and level up',
    'Your level: you earn experience through what you do and level up'),
  updated_at = now()
where key = 'economy';

commit;
