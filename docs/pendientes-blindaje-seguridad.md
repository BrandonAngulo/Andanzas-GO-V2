# Pendientes de blindaje (seguridad de puntos y recompensas)

Creado el 21-dic-2026. Viene de `docs/auditoria-rls-2026-12-21.md` y del lote E (migración `20261221000500_cierra_puntos_inflados.sql`).
**Regla mientras esto siga abierto:** ninguna clasificación, premio ni canje fuera de la app puede depender del XP de partidas, de insignias ni de duelos.

**Cuándo hacerlo:** antes del piloto de enero abierto a gente de afuera, y en todo caso antes de ofrecer cualquier premio real (Andas canjeables, clasificación semanal con premio).

## 1. Que el servidor califique las partidas — PRIORIDAD ALTA

**Qué pasa hoy.** El navegador escribe directo en `game_sessions` (puntaje, respuestas acertadas, estado) y en `game_answers` (si cada respuesta fue correcta y cuántos puntos dio). El servidor, en `award_game_rewards`, se fía de ese puntaje. El lote E puso un tope diario por persona (600 XP, 60 Puntos Andanzas, 300 monedas por día de Bogotá), pero quien manipule el navegador todavía puede cobrar ese máximo cada día.

**Cómo cerrarlo del todo.**
1. Función de servidor `submit_game_answer(session_id, question_id, selected_index, tiempo)` que compare con la respuesta correcta guardada en la pregunta (la respuesta correcta nunca viaja al navegador antes de contestar), calcule los puntos y escriba la fila de `game_answers`.
2. Quitar la política que deja a la persona insertar en `game_answers` y la que le deja actualizar `total_score`, `correct_answers`, `accuracy_percent` y `status` en `game_sessions`. Cerrar la sesión con una función de servidor que calcule el puntaje desde las respuestas guardadas.
3. `award_game_rewards` paga solo con lo que el servidor calculó.
4. Que cada pregunta se sirva con una marca de «entregada a esta sesión» (la tabla ya tiene `shown_at` y `server_received_at`) y que el tiempo se mida en el servidor.
5. Revisar los modos que hoy no escriben respuestas (20 de 55 partidas completadas no tienen filas en `game_answers`): o escriben también, o no pagan.
6. Pruebas en transacción deshecha: partida falsa con puntaje enorme, respuesta repetida, respuesta a una pregunta que no se entregó, y partida legítima completa.

**Toca:** `hooks/useGameEngine.ts` (flujo de respuesta y fin de partida), `services/games.service.ts`, políticas de `game_sessions` y `game_answers`, y los modos del juego. Es un cambio de fondo: probar cada modo.

## 2. Insignias y progreso propios — MEDIO

La persona puede insertarse cualquier insignia (`user_badges`) y escribir su progreso (`user_badge_progress`); la app lo hace así desde el navegador (`unlockBadge`, `incrementFamilyProgress`). Hoy es solo cosmético, pero cualquier recompensa atada a insignias queda falsificable.

**Arreglo.** Mover el desbloqueo a una función de servidor que verifique la condición de cada insignia (ruta completada, visitas, etc.) y quitar las políticas de escritura directa. Lo que ya otorga el servidor (insignia al completar ruta dentro de `claim_verified_action_points`) se queda.

## 3. Duelos entre personas editables — MEDIO

`game_challenges` deja que cualquiera de los dos participantes actualice cualquier columna (ganador, puntajes), aunque ya existen funciones del servidor para resolver el duelo (`duel_authoritative`).

**Arreglo.** Quitar la política de actualización directa o limitarla por trigger a las columnas que sí le tocan a la persona (aceptar o rechazar). El resultado lo escribe solo la función del servidor. Va de la mano con el punto 1: los puntajes del duelo salen de partidas calificadas por el servidor.

## 4. Estados libres en entradas propias — BAJO

`content_submissions` (la actualización no limita el estado nuevo; tiene triggers), `tickets`, `custom_route_requests`, `moderation_appeals` y `alliance_requests` (inserción abierta) dependen de triggers o de buena fe para el campo `status`.

**Arreglo.** Revisar una por una: que al insertar el estado solo pueda ser el inicial, y que cambiarlo sea cosa del equipo (política o trigger). `tickets` ya tiene política de actualización solo para el equipo desde el lote D; falta fijar el estado inicial al insertar.

## 5. Cosas relacionadas que conviene revisar en la misma pasada

- **Paradas de ruta:** el servidor verifica que la parada exista en la ruta, pero que la persona esté físicamente en el sitio lo decide el navegador (GPS). Pensar si hace falta algo más (código de QR por sitio, ya previsto en las decisiones de premios) antes de que una parada pague algo canjeable.
- **Clasificación semanal (Fase B):** calcularla en el servidor y solo con acciones verificadas (paradas, rutas, reseñas), no con XP de partidas, hasta que el punto 1 esté hecho.
- **Topes de `claim_verified_action_points`:** hoy reclamar una parada o reto es una vez por persona y ruta; revisar que un registro nuevo (cuentas en masa) no sea una vía para cobrar en bloque. Considerar límites por dispositivo o verificación de correo antes de dar premios.

## Cómo se cierra cada punto

Cada arreglo se muestra primero como SQL, se prueba en una transacción deshecha, se aplica a V3 con aprobación, y se anota «APLICADA» con fecha en el encabezado de su migración y en `docs/auditoria-rls-2026-12-21.md`.
