# Actualización integral — estado y pendientes (16-dic-2026)

Rama `feature/experiencia-integral`. `main` no tiene commits que la rama no tenga (0 atrás, 10 adelante): se puede fusionar sin conflictos cuando el dueño apruebe.

## Revisión de estabilidad de la primera capa
- `tsc --noEmit` y `vite build`: limpios (solo el aviso previo de imágenes `.jpg` dañadas).
- Recorrido a 375 px y 1280 px (Hoy, Mapa, Descubrir › Lugares/Agenda/Aprender, Rutas, Perfil): sin desbordes horizontales; consola sin errores propios del código nuevo.
- Corregido en esta revisión: ruido de consola por `get_my_economy_summary` en sesión sin cuenta (ahora no se llama sin sesión).
- Corregido antes: bucle de `App.tsx` al abrir enlaces de reto.
- No hay pruebas automáticas en el proyecto (solo `typecheck`).
- **Sin ver renderizado:** modos de juego y Aventura (piden sesión; el ingreso de invitado sigue desactivado), pines destacados sobre el mapa real (sin llave local), 768 px, modo oscuro en lo nuevo.
- Salto visual: al cargar, «Hoy» muestra 4 opciones y a los pocos segundos 6 (las de agenda y rutas dependen de datos). Falta esqueleto/espacio reservado.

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
Propuesta completa en [datos-observatorio-propuesta.md](datos-observatorio-propuesta.md).
