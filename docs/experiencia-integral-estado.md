# Actualización integral — estado y pendientes (actualizado 16-dic-2026)

Rama `feature/experiencia-integral`. `main` no tiene commits que la rama no tenga (0 atrás, 10 adelante): se puede fusionar sin conflictos cuando el dueño apruebe.

## Revisión de estabilidad de la primera capa
- `tsc --noEmit` y `vite build`: limpios (solo el aviso previo de imágenes `.jpg` dañadas).
- Recorrido a 375 px y 1280 px (Hoy, Mapa, Descubrir › Lugares/Agenda/Aprender, Rutas, Perfil): sin desbordes horizontales; consola sin errores propios del código nuevo.
- Corregido en esta revisión: ruido de consola por `get_my_economy_summary` en sesión sin cuenta (ahora no se llama sin sesión).
- Corregido antes: bucle de `App.tsx` al abrir enlaces de reto.
- No hay pruebas automáticas en el proyecto (solo `typecheck`).
- **Sin ver renderizado:** modos de juego y Aventura (piden sesión; el ingreso de invitado sigue desactivado), pines destacados sobre el mapa real (sin llave local), 768 px, modo oscuro en lo nuevo.
- Salto visual: al cargar, «Hoy» muestra 4 opciones y a los pocos segundos 6 (las de agenda y rutas dependen de datos). Falta esqueleto/espacio reservado.

## Avance de la fase 2 (rama `feature/experiencia-fase2`)
**Hecho**
- PC: el detalle de sitio, evento, ruta, historia y palabra se **acopla a la derecha** y la lista queda visible y usable (lista | detalle). Cambiar de lugar sustituye el detalle; Escape o X devuelve la lista completa. En celular sigue la hoja inferior.
- Menú: Ajustes, Ayuda, Sobre, Accesibilidad, Alianzas y Apóyanos abren igual (panel a la derecha en PC, hoja inferior en celular) con `MenuPane`.
- «Hoy»: esqueletos en las dos opciones que dependen de datos (sin saltos).
- Agenda, Rutas y Juegos: encabezado simple (`PageHeader`) en lugar de banner.
- Juegos: pestañas «Música» y «Relatos» («Próximamente») eliminadas; duelo sin morado.
- Rutas: un solo selector (Descubrir · Por andar · Mis rutas) y «Tu ruta en curso» primero.
- Perfil partido: el **perfil de la app** conserva puntos, nivel/XP, insignias, pasaporte, rutas y guardados; el **perfil de juego** (monedas, gemas, vidas, partidas, precisión, racha) es un panel propio que se abre desde Jugar («Mi perfil de juego») y desde una tarjeta del perfil. Pendiente: partir el archivo `PerfilPanel` en secciones, y probar ambos con sesión iniciada (el ingreso de invitado sigue desactivado).

## Cambios de perfil y premios, ubicados por fase
**Fase 2 · Pantallas (en curso)**
- **Perfil de la app vs perfil de juego.** `PerfilPanel` (1.614 líneas) se parte en secciones:
  - *Perfil de la app:* recorrido cultural (lugares visitados, rutas, sellos del pasaporte), guardados, reseñas, historias leídas y palabras aprendidas, intereses, reservas (cuando existan), cuenta y ajustes, nivel general (XP).
  - *Perfil de juego* (se abre desde Jugar y desde una tarjeta resumen del perfil): nivel de juego, monedas, gemas, vidas, insignias de juego, historial de partidas, retos, ranking y personajes de Andi.
  - Regla: el nivel general y las insignias de la app siguen visibles en el perfil de la app.
- Rutas: una sola fila de pestañas y «Tu ruta en curso» primero.

**Fase 3 · Invitados y cuentas** (ver `plan-cuentas-invitados-reservas.md`)
- «Guarda tu progreso»: las recompensas del invitado aparecen como «pendientes de reclamar» dentro del perfil.
- Reservas: «Mis reservas» en el perfil de la app y la próxima reserva en «Hoy».

**Fase 4 · Premios, niveles y universo narrativo (propuesta por hacer)**
- Hoy se premia sobre todo «recorrer la ciudad». La experiencia ya incluye aprender, reservar, jugar y descubrir.
- Reconocer cinco tipos de actividad: **recorrer, aprender, participar, jugar y compartir**; nivel general (XP) que suma de todas y sellos/insignias por cada tipo.
- Revisar el pasaporte, los sellos y las insignias existentes para que no dependan solo de rutas, y conectar el universo narrativo de Andi con el recorrido completo.
- Entregable: [premios-niveles-universo-propuesta.md](premios-niveles-universo-propuesta.md) (decisiones del 16-dic registradas): cinco verbos aprobados, sellos por verbo, check-in por QR, valores iniciales aprobados; pendientes el nombre de la metáfora (Cuaderno de Andanzas recomendado) y la carta semanal.

**Producto**
- «Cultura a la carta»: eslogan de «Hoy» y selección recomendada de qué hacer hoy (Aprender, Recorrer, Jugar; a futuro, Deporte). Pendiente: consulta de marca en la SIC antes de usarla como marca.

## Rediseño visual (decidido 16-dic-2026)
- **Dirección elegida: C · «Calma, mapa primero»** (blanca, un verde, mucho aire, sombras suaves; el mapa y la imagen del lugar protagonizan). Los tableros de `docs/design/direcciones/` quedan solo como archivo histórico: ya no se mantienen.
- **Metáfora del perfil:** Cuaderno de Andanzas.
- **Slogan «Tu cultura, a la carta» y la carta de planes en «Hoy»** (cada plato indica lo que da: XP, Andas, sello): aprobados; se construyen cuando el diseño C esté definido, no antes.
- **Pausa de código visual:** primero se definen el sistema de diseño de C y todas las pantallas como piezas (sin tocar la app); después se aplica por olas.

**Decisiones del 16-dic-2026 sobre el sistema C:** imágenes de sitios en **ilustración plana** (producción: ver `docs/design/guia-ilustraciones-sitios.md`; si no se logra aquí, se delega a ChatGPT/Codex); insignias **planas** con tres grados; **Andi con presencia equilibrada** (aprobado: vacíos, logros, saludo en Hoy, comentarios de aciertos, celebración de paradas y sellos). **Lote piloto de 10 ilustraciones aprobado.** **La carta de «Hoy» es una selección recomendada (no una lógica gastronómica):** la persona puede hacer una, varias o todas las recomendaciones, sin «pedir» ni elegir nada; cada fila abre su contenido directo y se marca «ya lo viste» durante el día. Para no repetirla, debajo solo quedan Sorpréndeme, Salir a un lugar y Ver qué hay. Implementado en la rama `redesign/direccion-c`.

**Tareas del rediseño, por fase**
1. *Diseño (ahora):* sistema de diseño C (colores, tipografía, tarjeta, etiqueta «Qué ganas», estados) y las pantallas restantes en C (Rutas, ruta en curso, Agenda y reserva, Jugar y pregunta, perfil de juego, diccionario, menú, invitación a registrarse, cargando/vacío/sin conexión).
2. *Lenguaje de imagen único:* decidir si las imágenes de los sitios son ilustradas (una sola familia, como las `ilus_*`), fotográficas o mixtas. **Idea del dueño: diseñar y crear nosotros las imágenes de los sitios.**
3. *Producción de imágenes de sitios (tarea del Laboratorio):* guía de estilo, orden de producción (imperdibles de la semana y los más vistos primero; luego los 84 con foto de stock y los 19 sin foto; en total 127 sitios), referencias reales para que cada imagen sea reconocible y fiel, aprobación del dueño por lote.
4. *Insignias y Andi en el nuevo lenguaje:* rediseñar insignias (hoy 3D doradas) y fijar dónde aparece Andi.
5. *Aplicación por olas en el código:* tokens y componentes base, Hoy, Mapa/Lugares, Rutas, Aprender, Perfil/Cuaderno, Jugar.

## Qué falta del plan
**Base y estructura**
- `PageShell` / `PageHeader` / `SplitView` como piezas comunes (en PC aún no hay lista | detalle; el detalle ya es panel lateral).
- `GameMoment`: disparadores de juego en contexto (tras visitar un sitio, al cerrar una ruta).
- Estados: esqueletos en las listas (existen `skeleton` y `empty-state`, falta usarlos), aviso sin conexión.

**Pantallas**
- Agenda (`EventosPanel`), Rutas (`RutasPanel`) y Juegos (`JuegosPanel`) todavía abren con héroe (`PanelBanner`).
- Rutas: dos filas de pestañas; «Tu ruta en curso» primero.
- Juegos: pestañas «Música» y «Podcasts» con «Muy pronto» visible; `DuelSession` conserva morado/índigo.
- Perfil: `PerfilPanel` de 1.614 líneas, sin partir en secciones.
- Tutorial y aviso de privacidad: confirmar que ya no tapan la barra inferior.
- Mapa: Map ID propio y estilo (pendiente del dueño), tope de cargas de Google.

**Transversal**
- Barrido de textos (voseo, sin «Muy pronto»), pasada de modo oscuro, QA a 768 px, métricas.
- Activar ingreso de invitados en Supabase (para probar el juego y medir a quien no tiene cuenta).
- Pendientes de contenido: agenda recurrente (fuentes, día, aprobador), actividades propias de Andanzas Centro Cultural, fotos de eventos.

**Fuera de esta fase (decididos):** «Qué ver y escuchar hoy», experiencias de terceros con pago/reserva, etiquetas por sitio.

## Estado de los sitios (127 publicados)
**Texto base: sólido.** Todos tienen descripción (la más corta, 192 caracteres), importancia, datos históricos y datos curiosos.

| Campo | Sitios sin dato |
|---|---|
| Accesibilidad (`accessibility_features`) | **127 (todos)** → el filtro «solo accesibles» del mapa hoy devuelve 0 resultados |
| «Por qué ir», «Qué hacer», «Ideal para», micro-reto | **126** (solo 1 completo) → alimentan los imperdibles y Hoy |
| Dirección | 47 |
| Horario y tarifa | 35 |
| Descripción en inglés | 15 |

**Fotos (clave para el Laboratorio):**
- 84 son fotos genéricas de Unsplash (no son el sitio), 19 sin foto, 17 locales (`/images/...`), 7 de páginas institucionales (Banrep, La Tertulia, Zoológico, Teatro Municipal, Bibliovalle, Wikimedia).
- Solo ~24 fotos corresponden a un sitio real. Las 103 restantes necesitan foto propia: prioridad a los **más vistos** y a los **imperdibles semanales** (hoy se ven con foto genérica o vacía).
- Categorías con más sitios sin foto: Arte y Teatro (6 de 10), Teatro, Museos, Centros recreativos.

**Propuesta de orden de relleno:** (1) accesibilidad (crítico por el filtro), (2) fotos propias de los 6 imperdibles de cada semana y de los 20 sitios más visitados, (3) «por qué ir / qué hacer / ideal para» de los sitios que entren a rotación, (4) horario, tarifa, dirección, (5) traducciones.

## Datos y Observatorio
Propuesta completa en [propuesta de datos del Observatorio (documento de Claude)](https://claude.ai/artifact/5SGbXv5wGcYFbk47FtR5Zh).
