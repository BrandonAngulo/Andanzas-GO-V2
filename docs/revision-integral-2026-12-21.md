# Revisión integral de Andanzas GO — 21-dic-2026

Alcance: app en producción (`andanzas-go-v2.vercel.app`) sin sesión y con la sesión de la persona administradora,
en celular (375 px, solo sin sesión) y escritorio (1150 px), más el panel de administración completo (23 secciones)
y el código de sus formularios. Todo lo de abajo se observó; lo que no pude ver lo digo.

## 1. Ya corregido durante la revisión

| Qué | Estado |
|---|---|
| Sin sesión no cargaban Términos, Privacidad ni curiosidades (efecto del cierre de `profiles`) | Corregido en V3: 15 políticas de administración pasan a `authenticated` (`20261221000200`) |
| La presentación de cada ruta decía «Parada cultural» en todas las paradas | Ahora muestra el porqué de cada parada (`RouteIntroModal.tsx`) |
| Cartelera de fin de año/enero y rutas 1, 4 y 6 | Publicado (`20261221000100`) |

## 2. App — hallazgos (ordenados por prioridad para la prueba controlada)

**Antes de invitar gente**
1. **Textos legales con marcador sin llenar.** Términos: «operado por [Nombre legal completo]»; Privacidad: «[Nombre legal completo del responsable]». Falta el nombre real (texto legal: lo aprueba el dueño).
2. **Perfil → pestaña Rutas es solo tres contadores y una tarjeta vacía.** No lista ninguna ruta. Además «Por andar» cuenta rutas propias (`rutasCount`, 0) y no las guardadas del catálogo (3 en la pantalla Rutas), y «En camino: 1» no dice cuál. Es la pantalla donde la persona espera ver «su» ruta.
3. **La ruta en curso aparece dos veces** en Rutas: arriba («Tu ruta en curso») y otra vez en el catálogo.
4. **Agenda: los eventos en curso quedan al final.** El alumbrado (7-dic al 11-ene) sale debajo de los eventos de enero, con la etiqueta «Hoy». Debería ir arriba como «En curso, hasta el 11 de enero».
5. **Sello «Valle del Cauca · Próximamente»** visible en Cuaderno. Regla del proyecto: mostrar solo lo que existe.
6. **Sitios sin foto** (placeholder): 15 de 128 (p. ej. Unidad Deportiva Alberto Galindo); `por_que_ir` vacío en 127 de 128.

**Después**
7. Sin sesión, Perfil abre el formulario de login con Configuración debajo: correcto, pero no explica qué se gana con una cuenta (rutas, sellos, ranking).
8. El mapa carga bien en producción (con clustering); en local sin llave muestra texto de desarrollo (solo `.env` local).

**Lo que funciona bien:** Hoy (carta del día), Descubrir con selector único (Lugares/Agenda/Aprender), Agenda por días con precio y hora, presentación de ruta (celular y escritorio), Cuaderno/Tu recorrido, Insignias, Guardados, Ajustes agrupados.

## 3. Panel de administración — hallazgos

Estado: 23 secciones (General, Avatares, Ajustes, Sabías que, Pa' que sepás, Rutas, Diccionario, Solicitudes Rutas,
Alianzas, Propuestas, Sitios, Eventos, Noticias, Juegos, Insignias, Institucional, Banners, Textos de Ayuda,
Legal y Moderación, Usuarios + 3 pestañas de indicadores). Funciona y tiene mucho, pero quedó atrás de la app:

**Riesgos reales (arreglar antes de editar rutas desde el panel)**
1. **El formulario de rutas puede dañar los textos por parada.** Guarda `justificaciones` como objeto por id de sitio, pero todas las rutas usan lista por posición. Resultado: el campo sale vacío para rutas existentes y al guardar se mezclan o se pierden. *Hasta arreglarlo, no editar rutas desde el panel.*
2. **Sin campos en inglés** en Eventos, Sitios, Rutas y Noticias (solo Curiosidades y Juegos los tienen). Todo lo traducido hoy solo se edita por SQL.
3. **Rutas sin editor de lo esencial:** retos con pregunta y dato curioso (`gamificacion`), introducción narrativa en inglés, estado de la ruta (`completion_status`), orden de paradas arrastrando, duración en minutos. El formulario solo tiene nombre, descripción, paradas, recomendaciones y registro.

**Navegación**
4. **23 secciones en una sola fila de chips con scroll horizontal.** No se ve qué hay. Propuesta: barra lateral agrupada en escritorio y selector de dos niveles en celular: *Contenido* (Sitios, Eventos, Noticias, Rutas, Historias, Diccionario, Curiosidades), *Juego* (Juegos, Insignias, Avatares, Aventura), *Personas* (Usuarios, Propuestas, Alianzas, Solicitudes de rutas), *Comunicación* (Banners, Textos de ayuda, Institucional), *Sistema* (Ajustes, Legal y moderación).

**Lo que falta cubrir (todo lo que ya existe en la app y no se gestiona)**
5. **Bandeja de Soporte/feedback** de la app (hoy no hay dónde leer lo que escriben las personas de la prueba).
6. **Moderación:** reportes de contenido, apelaciones y, en la fase B, alias y ranking semanal.
7. **Salud del contenido** en General: sitios sin foto o sin «por qué ir», eventos que vencen en 7 días, rutas sin completar, borradores pendientes (12 preguntas, juegos en borrador), enlaces rotos de eventos.
8. **Usuarios:** sin última actividad, filtros ni exportar; el rol Editor no tiene permisos por sección.
9. **Eventos:** el formulario no muestra «verificado el…» ni «fuente confirmada», y no tiene «duplicar» ni «archivar vencidos».
10. **Indicadores:** falta el embudo de la prueba (registro → primera parada → ruta completa) y retención a 7 días.

## 4. Plan propuesto

| Lote | Contenido | Toca BD |
|---|---|---|
| A (esta semana) | Perfil→Rutas con lista real y contadores correctos; quitar duplicado de ruta en curso; eventos en curso arriba; ocultar «Próximamente»; arreglar `justificaciones` del formulario de rutas | No |
| B | Campos en inglés en los 4 formularios + editor de retos y estado de ruta | No |
| C | Admin: navegación agrupada + panel «Salud del contenido» | No |
| D | Bandeja de soporte, moderación, usuarios con actividad, embudo de la prueba | Posible vista/RPC de solo lectura (se aprueba aparte) |
| E | Seguridad RLS hallazgos 1 y 2 de la auditoría (puntos farmeables) | Sí, con aprobación |
