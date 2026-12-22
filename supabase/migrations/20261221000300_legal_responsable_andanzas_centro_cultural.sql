-- 21-dic-2026 — Textos legales: responsable = «Andanzas Centro Cultural» (decisión del dueño, provisional).
-- PROPUESTA: NO aplicada. Se aplica en V3 solo con la aprobación del dueño.
--
-- Los Términos y la Política de Privacidad publicados tenían el marcador «[Nombre legal completo]».
-- Se deja el responsable como «Andanzas Centro Cultural», sin nombre de persona. Se quita «(persona natural)»
-- porque contradice ese nombre. Cuando haya razón social o NIT, se actualiza desde el panel (Legal y Moderación).

begin;

update public.legal_documents set
  content_markdown = replace(content_markdown,
    'es un proyecto de **Andanzas Centro Cultural**, operado por **[Nombre legal completo]** (persona natural), con sede en',
    'es un proyecto de **Andanzas Centro Cultural**, con sede en'),
  updated_at = now()
where document_type = 'terms_of_service' and status = 'published'
  and position('[Nombre legal completo]' in content_markdown) > 0;

update public.legal_documents set
  content_markdown = replace(content_markdown,
    'es un proyecto de **Andanzas Centro Cultural**, operado por **[Nombre legal completo del responsable]**, quien actúa como persona natural responsable del tratamiento de los datos.',
    'es un proyecto de **Andanzas Centro Cultural**, que actúa como responsable del tratamiento de los datos.'),
  updated_at = now()
where document_type = 'privacy_policy' and status = 'published'
  and position('[Nombre legal completo del responsable]' in content_markdown) > 0;

commit;
