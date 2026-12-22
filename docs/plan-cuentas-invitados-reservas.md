# Plan: acceso abierto, invitados, cuentas y reservas

Borrador de trabajo (16-dic-2026). Nada de esto está construido salvo lo indicado en «Lo que ya existe».

## Regla de diseño
**Sin cuenta se lee y se prueba. Con cuenta se guarda, se gana, se canjea, se compite y se reserva.**
La cuenta se pide cuando la persona ya tiene algo que perder o algo concreto que obtener, nunca antes de ver el contenido.

## Tres niveles de acceso
| | Sin sesión (visitante) | Invitado (sesión anónima) | Cuenta (correo / Google) |
|---|---|---|---|
| Lugares, agenda, imperdibles, mapa, rutas (ver) | ✔ | ✔ | ✔ |
| Historias y «Aprender» | ✔ | ✔ | ✔ |
| Diccionario | ficha abierta (muestra) | ficha abierta | todas las fichas |
| Palabra del día | ✔ ver | ✔ ver | ✔ + racha |
| Pregunta del día y partidas | — | ✔ (progreso provisional) | ✔ |
| XP, insignias, racha | — | se acumulan, **se conservan al registrarse** | ✔ |
| Andas canjeables, ranking, Salón de la Fama | — | **no** | ✔ |
| Crear / aceptar retos | ver el reto | **no** | ✔ |
| Favoritos, reseñas, rutas guardadas | — | — | ✔ |
| Reservar un cupo | ver cupos | **no** | ✔ (correo verificado) |
| Enlaces a boletería de terceros | ✔ | ✔ | ✔ |

## Lo que ya existe (verificado en el código)
- `AuthContext`: `startGuestSession`, `isGuest`, `hasGameAccess` y `signInAsGuest`.
- **`upgradeGuestWithEmail` y `linkGoogleToGuest`: convierten la misma cuenta de invitado y conservan el avance.** No hace falta migrar datos: el `user_id` no cambia.
- `AuthRequiredDialog` (correo + contraseña, confirmación de edad y términos) y `signInWithGoogle`.
- Rutas con inscripción: `route_registrations` (con estado y cancelación) y RPC `cancel_route_registration`. Es el antecedente de las reservas.
- `reward_catalog` / `reward_redemptions` (canje) y `user_legal_acceptances`.
- Falta: el ingreso anónimo **no está activado en Supabase** (última verificación); `events` no tiene cupos ni reservas.

## Fases

### F0 · Decisiones (dueño) — antes de construir
Ver sección «Decisiones pendientes».

### F1 · Activar y endurecer el modo invitado (M)
- Activar ingreso anónimo en Supabase y proteger con CAPTCHA (p. ej. Turnstile) + límite de creación por IP.
- Revisar RLS y RPC para sesiones anónimas (`auth.jwt()->>'is_anonymous'`): permitir jugar y acumular XP; **bloquear** canje, ranking, crear/aceptar retos, reseñas, reservas. Hoy `get_my_economy_summary` ya rechaza a quien no tiene sesión (corregido el ruido en el cliente).
- Excluir invitados de ranking y Salón de la Fama.
- Limpieza programada de invitados inactivos > 30 días.
- **Aceptación:** un invitado completa una partida; no puede canjear ni entrar al ranking; con 30 días sin uso se borra.

### F2 · Puente invitado → cuenta (M)
- Pantalla «Guarda tu progreso» (correo, **enlace mágico sin contraseña** como nueva opción, y Google en un toque). Reutiliza `upgradeGuestWithEmail`.
- Recompensas del invitado visibles como «pendientes de reclamar»; al registrarse se activan las canjeables.
- Si el invitado ya tenía una cuenta existente con ese correo: flujo de inicio de sesión que **fusione** (decisión de producto, ver abajo).
- **Aceptación:** invitado con XP y racha se registra y todo sigue ahí; no se pierde nada al cerrar sesión y volver.

### F3 · Momentos de invitación (S–M)
Un solo componente (sobre `DialogHeading`) con textos por momento, máximo una invitación por sesión y nunca bloqueando lo ya hecho:
1. Tras la primera partida o la primera palabra: «Guarda tu racha de 1 día».
2. Al ganar algo canjeable: «Reclama tus Andas».
3. Al crear o aceptar un reto, o mirar el ranking.
4. Al guardar un favorito o dejar una reseña.
5. **Al reservar un cupo** (el momento de mayor intención).
- Si la persona lo descarta, no se vuelve a mostrar ese momento por 7 días.
- **Aceptación:** cada momento abre el diálogo correcto, se puede cerrar y no se repite en la sesión.

### F4 · Reservas de actividades (L)
**Alcance v1:** actividades gratuitas con cupo (Andanzas Centro Cultural, rutas guiadas). Pagos y terceros quedan fuera (decisión legal/pagos pendiente).

Modelo de datos (propuesta):
- En `events`: `booking_mode` (`none` | `external` | `internal`), `capacity`, `booking_opens_at`, `booking_closes_at`, `cancellation_deadline`, `external_url`.
- `activity_bookings`: `id`, `event_id`, `user_id`, `status` (`confirmed` | `waitlist` | `cancelled` | `attended` | `no_show`), `party_size`, `code` (para el QR), `created_at`, `cancelled_at`, `checked_in_at`.
- RPC (atómicas): `book_activity` (revisa cupo, un cupo por persona o el límite definido, correo verificado, no invitado), `cancel_booking`, `my_bookings`, `promote_waitlist`.
- RLS: cada persona ve y cancela solo lo suyo; el admin ve y exporta todo.

Producto:
- En el detalle del evento: cupos disponibles, «Reservar» (invita a registrarse si hace falta, vuelve y completa la reserva), «Cancelar».
- «Mis reservas» en Perfil y la próxima reserva como tarjeta en «Hoy».
- Admin: crear cupos, lista de inscritos, exportar, **check-in con código/QR**, marcar asistencia.
- Avisos con la tabla `notifications` existente + correo: confirmación, recordatorio a las 24 h y 2 h, aviso de cupo liberado desde lista de espera.
- Política de inasistencia suave (p. ej. 2 inasistencias → pausa temporal de reservas), a decidir.
- **Aceptación:** con 1 cupo disponible y 2 personas reservando a la vez solo una queda confirmada; la otra pasa a lista de espera; si la primera cancela, la segunda se promueve y recibe aviso.

### F5 · Fidelización (M, continuo)
- Ritmo semanal: palabra del día, historia de la semana, imperdibles de los lunes, meta semanal.
- Notificaciones (app y correo) **con consentimiento por separado**, máximo 2 por semana: racha en peligro, tu reserva, el evento de la semana.
- Retos entre amigos como puerta de entrada y de retorno.
- Coleccionables ya existentes: insignias, pasaporte, personajes de Andi.

### F6 · Medición (S, junto a F1 del Observatorio)
Eventos anónimos del embudo (ver [propuesta de datos del Observatorio (documento de Claude)](https://claude.ai/artifact/5SGbXv5wGcYFbk47FtR5Zh)): `guest_started`, `first_game_completed`, `signup_prompt_shown/accepted/dismissed` (con el momento), `signup_completed`, `booking_started/completed/cancelled/no_show`.
- 4 semanas de línea base antes de fijar metas de conversión o retención (D1, D7, D30 por cohorte de entrada).

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| Fabricar puntos para canjear | Invitados sin canje; límites por cuenta; revisión de `economy_transactions`. |
| Bots con ingreso anónimo | CAPTCHA, límite por IP, limpieza de inactivos. |
| Reservas fantasma (no asisten) | Recordatorios, cancelación fácil, lista de espera, política suave. |
| Doble reserva a la vez | RPC atómica con bloqueo de fila. |
| Perder el progreso del invitado | Conversión sobre la misma cuenta; aviso de «guarda tu progreso». |
| Fricción excesiva al registrarse | Enlace mágico + Google; un campo; no pedir datos extra. |
| Datos personales (Ley 1581) | Aviso claro, correo solo para lo que se promete, consentimiento separado para promociones. |
| Menores de edad | Ya se pide confirmación de edad; revisar actividades con menores. |

## Decisiones tomadas (dueño, 16-dic-2026)
1. **Invitado: 3 partidas.** Suficiente para engancharse; la pregunta del día cuenta como partida. A la tercera se invita a registrarse (se puede cerrar, pero no se juega una cuarta sin cuenta). *Se cuenta en el servidor, no en el navegador* (tabla de partidas del usuario anónimo), para que borrar datos del navegador no reinicie el contador.
2. **Recompensas del invitado: «pendientes de reclamar».** Se acumulan (XP, insignias, Andas) y se activan al registrarse; nada canjeable sale antes. Hasta entonces se muestran como «guardado en tu cuenta de invitado».
3. **Correo ya registrado: no se crea una cuenta nueva.** Se avisa «ya existe una cuenta con este correo», se invita a iniciar sesión y, al hacerlo, **se suma el avance del invitado a esa cuenta**. Además, opción «Mantener sesión iniciada» (activada por defecto) para evitar olvidos y que no se pierda el avance.
4. **Reservas v1: probar con actividades de Andanzas Centro Cultural.** La oferta permanente de aliados es una estrategia aparte (conversaciones y alianzas), a construir después. Crea y aprueba los cupos el equipo de Andanzas desde el admin.

### Consecuencias técnicas de estas decisiones
- **Fusión al iniciar sesión (decisión 3):** iniciar sesión con una cuenta existente reemplaza la sesión de invitado, así que el avance quedaría huérfano. Solución: antes de iniciar sesión se guarda el token del invitado; justo después se llama a una **función de servidor** (Edge Function) que recibe *ambos* tokens, verifica que el invitado es anónimo y lo fusiona (partidas, XP, insignias, rachas, recompensas pendientes, favoritos) en la cuenta, sin duplicar. Nunca se fusiona con solo un `user_id` enviado desde el navegador (cualquiera podría robar progreso). Es la pieza más delicada: requiere pruebas con cuentas de verdad y un registro de auditoría.
- **Sesión mantenida:** confirmar `persistSession` y `autoRefreshToken` en el cliente de Supabase (lib/supabaseClient.ts) y la duración de sesión/refresh en Supabase Auth; casilla «Mantener sesión iniciada» en el diálogo de ingreso.
- **Contador de 3 partidas (decisión 1):** RPC `guest_games_remaining()` + comprobación en el inicio de partida (en el servidor, con RLS/RPC), y texto «Te queda 1 partida de invitado».
- **Recompensas pendientes (decisión 2):** columna o estado `claimed_at` / `pending` en las transacciones del invitado; al conversión/fusión se marcan como reclamadas.
- **Reservas (decisión 4):** el modelo de F4 se mantiene, pero v1 solo muestra «Reservar» en eventos con `booking_mode = 'internal'` creados desde el admin; el resto sigue con enlace externo o sin reserva.

## Pendientes menores (dueño)
- Límites de reserva: personas por reserva, ventana de cancelación y política de inasistencia.
- Canales de aviso: correo transaccional (proveedor) y notificaciones de la app.
- Pagos y terceros (teatros, aliados): fuera hasta definir lo legal y la pasarela, y hasta tener la estrategia de alianzas.
- Revisión jurídica del aviso de privacidad y de los consentimientos.
- **Acción en Supabase (solo la puedes hacer tú):** activar «Allow anonymous sign-ins» y el CAPTCHA en Authentication; el asistente no cambia la configuración de Auth de producción.

## Orden y dependencias
F1 → F2 → F3 (los tres, juntos, forman «Invitados y cuentas»). F4 puede empezar en paralelo desde el modelo de datos, pero su interfaz usa F3. F6 se instala con la primera tanda de F1. F5 es continuo.
Tamaños: S ≈ 1–2 días, M ≈ 3–5 días, L ≈ 1–2 semanas de trabajo.
