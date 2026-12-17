-- APLICADA en producción (V3) el 16-dic-2026 con el visto bueno del dueño.
-- Publica los 9 borradores del lote editorial 2 (ya reescritos y con fuentes limpias).
update public.learn_entries
   set status = 'published'
 where status::text = 'draft'
   and title in (
     'Andrés Caicedo: el escritor que filmó a Cali con palabras',
     'Cocinas de plaza: saberes que pasan de mano en mano',
     'El Ferrocarril del Pacífico: el tren que acercó Cali al mar',
     'El río Cali: una ciudad que también se cuenta desde el agua',
     'La Hacienda El Paraíso: la casa que se volvió novela',
     'Las aves urbanas: otra banda sonora de Cali',
     'Las carátulas de salsa: memoria gráfica para mirar y escuchar',
     'Los teatros del centro y la costumbre de encontrarse',
     'Murales que cambian la forma de caminar el barrio'
   );
