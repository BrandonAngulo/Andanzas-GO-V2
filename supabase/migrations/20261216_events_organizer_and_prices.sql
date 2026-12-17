-- Dos ajustes de datos de eventos. APLICADA en producción (V3) el 2026-12-16 con visto bueno del dueño.

-- ---------------------------------------------------------------------------
-- A. `organizer` pasa a ser SOLO la marca de Andanzas
--    Valores permitidos: 'Andanzas Centro Cultural' (actividad desarrollada por Andanzas) o NULL.
--    Hoy 57 eventos de la agenda dicen 'Andanzas GO' por un valor por defecto, y 7 filas guardaron ahí
--    el organizador real (Teatro Salamandra, Filarmónica, etc.).
-- ---------------------------------------------------------------------------

-- 1) Conservar los organizadores reales en `quienes_lideran` (sin pisar lo que ya haya)
update public.events
   set quienes_lideran = coalesce(nullif(quienes_lideran, ''), organizer)
 where organizer is not null
   and organizer not in ('Andanzas GO', 'Andanzas Centro Cultural');

-- 2) La marca queda solo donde corresponde
update public.events
   set organizer = null
 where organizer is distinct from 'Andanzas Centro Cultural';

alter table public.events alter column organizer drop default;
alter table public.events
  add constraint events_organizer_chk check (organizer is null or organizer = 'Andanzas Centro Cultural');

-- ---------------------------------------------------------------------------
-- B. Precio y gratuidad de los eventos próximos, tomados del texto ya publicado en cada ficha
--    (no se inventa nada: "entrada libre", "Entradas desde $…", "Entrada $20.000", etc.).
--    Se omiten los casos mixtos o sin dato: 42 (Feria: parte libre, parte con boleta),
--    58 (Salsódromo: desfile gratuito, show nocturno con boleta) y 55 (la fuente no trae precio).
-- ---------------------------------------------------------------------------
update public.events set is_free = false, price_min = 56000,  currency = 'COP' where id = 52;
update public.events set is_free = false                                        where id = 53;  -- «precios en la boletería»
update public.events set is_free = false, price_min = 106000, currency = 'COP' where id = 54;
update public.events set is_free = false, price_min = 20000, price_max = 20000, currency = 'COP' where id = 56;
update public.events set is_free = false, price_min = 70000,  currency = 'COP' where id = 57;
update public.events set is_free = true                                         where id = 59;
update public.events set is_free = false, price_min = 115000, currency = 'COP' where id = 60;
update public.events set is_free = true                                         where id in (61, 62);
update public.events set is_free = false, price_min = 107500, currency = 'COP' where id = 63;
update public.events set is_free = false, price_min = 118000, currency = 'COP' where id = 64;
