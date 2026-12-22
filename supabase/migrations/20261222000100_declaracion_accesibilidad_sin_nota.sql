-- 22-dic-2026 — Declaración de Accesibilidad: se quita la nota interna entre corchetes que veía el público.
-- APLICADA el 22-dic-2026 en V3, con la aprobación del dueño.
--
-- El texto publicado traía «[Confirmar/ajustar según las opciones reales…]» dentro del primer punto de
-- «Qué hemos implementado». Se reemplaza por la lista real de opciones del menú de accesibilidad
-- (idioma, tamaño del texto, espacio entre líneas, alto contraste, escala de grises y modo oscuro,
-- verificadas en components/layout/AccessibilityMenu.tsx) y se agregan dos puntos que ya existen en la app:
-- respeto por «reducir animaciones» del dispositivo (index.css) y el enlace «Saltar al contenido principal» (App.tsx).

begin;

update public.legal_documents set
  content_markdown = replace(content_markdown,
    $old$- Un **menú de accesibilidad** dentro de la App para ajustar la experiencia de lectura y navegación. *[Confirmar/ajustar según las opciones reales: p. ej., tamaño de texto, alto contraste, reducción de movimiento.]*$old$,
    $new$- Un **menú de accesibilidad** dentro de la App para ajustar la experiencia de lectura y navegación: idioma (español o inglés), tamaño del texto, espacio entre líneas, alto contraste, escala de grises y modo oscuro, con un botón para volver a los valores originales.
- **Respeto por la configuración de tu dispositivo:** si tu teléfono o computador está configurado para reducir las animaciones, la App las reduce.
- Un enlace para **saltar al contenido principal**, pensado para quienes navegan con teclado o lector de pantalla.$new$),
  updated_at = now()
where document_type = 'accessibility_statement' and status = 'published'
  and position('[Confirmar/ajustar' in content_markdown) > 0;

commit;
