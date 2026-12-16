-- Contrato de datos de eventos. Aprobado por el dueño el 16-dic-2026.
-- Solo agrega columnas opcionales: no modifica ni borra datos existentes, ni toca las políticas RLS.
-- Las filas actuales quedan con las columnas nuevas en NULL (= "no informado").
-- Nota: `organizer` (Andanzas GO / Andanzas Centro Cultural) NO es el organizador real; el organizador de
-- cada actividad va en `quienes_lideran`, que depende de la actividad.

alter table public.events
  -- Campos editoriales que el formulario de administración ya ofrecía y no se guardaban
  add column if not exists quienes_lideran     text,
  add column if not exists quienes_lideran_en  text,
  add column if not exists que_permiten        text,
  add column if not exists que_permiten_en     text,
  add column if not exists curiosidades        text,
  add column if not exists curiosidades_en     text,
  add column if not exists como_participar     text,
  add column if not exists como_participar_en  text,
  -- Cuándo termina (fecha ya guarda el inicio)
  add column if not exists ends_at          timestamptz,
  -- Cómo se vive
  add column if not exists modality         text,
  add column if not exists audience         text,
  add column if not exists min_age          smallint,
  add column if not exists accessibility    text,
  add column if not exists capacity         integer,
  -- Cuánto cuesta
  add column if not exists is_free          boolean,
  add column if not exists price_min        numeric(12,0),
  add column if not exists price_max        numeric(12,0),
  add column if not exists currency         text default 'COP',
  -- Enlace oficial de inscripción o compra
  add column if not exists registration_url    text,
  add column if not exists registration_label  text,
  add column if not exists tags             text[] not null default '{}',
  -- Trazabilidad: de dónde viene el dato y cuándo se verificó
  add column if not exists source_url       text,
  add column if not exists verified_at      timestamptz;

alter table public.events
  add constraint events_modality_chk     check (modality is null or modality in ('presencial','virtual','hibrido')),
  add constraint events_min_age_chk      check (min_age is null or min_age between 0 and 99),
  add constraint events_capacity_chk     check (capacity is null or capacity > 0),
  add constraint events_price_chk        check ((price_min is null or price_min >= 0) and (price_max is null or price_max >= 0) and (price_min is null or price_max is null or price_min <= price_max)),
  add constraint events_ends_after_start check (ends_at is null or fecha is null or ends_at >= fecha),
  -- Solo enlaces web normales (evita esquemas como javascript:)
  add constraint events_registration_url_chk check (registration_url is null or registration_url ~* '^https?://'),
  add constraint events_source_url_chk       check (source_url is null or source_url ~* '^https?://');
