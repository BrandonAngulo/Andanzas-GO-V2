-- Completa dirección y accesibilidad de sitios publicados con datos oficiales de Cali.
-- Fuentes: Geovisor cultural / Datos abiertos de Cali (infraestructura cultural y bibliotecas)
-- y matriz de «íconos de turismo» de la Secretaría de Turismo (consultadas el 22-dic-2026).
-- Reglas:
--   * Solo se escribe donde el campo está vacío (nunca se pisa lo ya escrito).
--   * Solo sitios publicados.
--   * Accesibilidad: únicamente los casos en que la fuente dice «Sí» y el sitio es el mismo
--     (se omiten barrios/zonas, respuestas «No» y respuestas mixtas, para que el filtro
--     «accesible» no incluya sitios que no lo son).

-- 1) Direcciones (16 sitios) -------------------------------------------------------------
with d(id, direccion) as (
  values
    ('s1',  'Carrera 1 #5-105'),
    ('s2',  'Carrera 5 #6-64'),
    ('s6',  'Carrera 5 #6-05'),
    ('s12', 'Carrera 4 #6-59'),
    ('s13', 'Carrera 2 Oeste con Calle 14 (esquina)'),
    ('s17', 'Cerro de los Cristales, corregimiento de Los Andes'),
    ('s23', 'Avenida 4 Oeste #4-59'),
    ('s26', 'Entre calles 5 y 5B y carreras 34 y 36'),
    ('s76', 'Avenida 3 con Calle 34 Norte (glorieta)'),
    ('s77', 'Calle 76 #28-20'),
    ('s78', 'Carrera 28D #70-91'),
    ('s79', 'Carrera 27 #103-71'),
    ('s81', 'Carrera 7E Bis #65-49'),
    ('s82', 'Carrera 26P #72W-31'),
    ('s90', 'Carrera 32A #49-50'),
    ('s96', 'Calle 7 #8-63')
)
update public.sites s
   set direccion = d.direccion
  from d
 where s.id = d.id
   and s.status = 'published'
   and coalesce(btrim(s.direccion), '') = '';

-- 2) Accesibilidad (20 sitios) -----------------------------------------------------------
update public.sites
   set accessibility_features = array['Accesible para personas con discapacidad (según la Secretaría de Turismo de Cali)']
 where id in ('s1','s2','s8','s9','s10','s12','s16','s17','s22','s26',
              's30','s34','s64','s77','s87','s97','s121','s125','s137','s140')
   and status = 'published'
   and (accessibility_features is null or cardinality(accessibility_features) = 0);
