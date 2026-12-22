# Auditoría de políticas (RLS) en V3 — 21-dic-2026

Revisión de solo lectura (más pruebas en transacciones deshechas). **No se cambió nada** salvo lo ya aplicado en `profiles` (migración `20261218000300`).

## Lo que está bien
- Todas las tablas de `public` tienen RLS activo.
- Ninguna otra política consulta su propia tabla (no hay más recursión como la de `profiles`).
- Las escrituras de contenido (diccionario, insignias, banners, ajustes, historias…) exigen admin o staff.
- Las escrituras de las personas solo alcanzan sus propias filas (`auth.uid() = user_id`).

## Hallazgos (de mayor a menor)

### 1. Puntos infinitos con rutas propias — ALTO (probado) — CERRADO el 21-dic-2026 (migración 20261221000500)
Cualquier persona puede crear una ruta publicada (`routes` acepta `is_published`, `puntos` y `gamificacion` sin restricción) y luego llamar `claim_verified_action_points` sobre ella. Prueba en transacción deshecha: una parada dio 10 puntos y un reto con `points_reward=500` dio 500 puntos. Se pueden inventar paradas y rutas sin límite.
**Arreglo propuesto:** en `claim_verified_action_points`, solo pagar rutas de staff o sin dueño (las 6 rutas oficiales de hoy no tienen dueño y están publicadas).

### 2. Puntaje de partida falsificable — ALTO — MITIGADO el 21-dic-2026 con tope diario (migración 20261221000500); falta que el servidor califique cada respuesta
`award_game_rewards` calcula XP, puntos, monedas y gemas con `game_sessions.total_score`, un campo que el navegador escribe sin límites (política de actualización propia sin restricción de columnas). Se puede crear una partida «completada» con un puntaje enorme: cada una paga el máximo (100 XP, 25 puntos, 50 monedas) y no hay tope por día.
**Arreglo propuesto:** tope diario de recompensas por partida en el servidor y validación del puntaje contra las respuestas guardadas (`game_answers`). Va con el lote «L3 recompensas» del plan de estabilización. Hasta entonces, **la clasificación semanal no debe basarse en XP de partidas sin ese tope**.

### 3. Insignias y progreso propios — MEDIO
Una persona puede insertarse cualquier insignia (`user_badges`) y escribir su progreso de familias (`user_badge_progress`); la app lo hace así desde el navegador (`unlockBadge`, `incrementFamilyProgress`). Es cosmético hoy, pero cualquier recompensa atada a insignias quedaría falsificable.
**Arreglo propuesto:** mover el desbloqueo a una función del servidor y quitar las políticas de escritura.

### 4. Retos entre personas editables — MEDIO
`game_challenges` permite que cualquiera de los dos participantes actualice cualquier columna (ganador, puntajes), aunque existen funciones autoritativas (`duel_authoritative`). **Arreglo:** quitar la política de actualización directa o limitarla por trigger.

### 5. Entradas propias con estado libre — BAJO
`content_submissions` (la política de actualización no limita el estado nuevo), `tickets`, `custom_route_requests`, `moderation_appeals` e `alliance_requests` (inserción pública abierta) dependen de triggers o de buena fe para el campo `status`. `content_submissions` tiene triggers; las demás habría que revisarlas una por una.

### 6. Política de admin por subconsulta — INFORMATIVO
Varias tablas comprueban admin con `select role from profiles …` en vez de `is_admin()`. Funciona (la fila propia siempre es legible) y ahora `role` está protegido por la guarda, pero conviene unificar con `is_admin()` para evitar sorpresas.

## Orden sugerido
1. Hallazgo 1 (una función, bajo riesgo, se puede probar en seco).
2. Hallazgo 2 junto con el lote L3 de recompensas.
3. Hallazgos 3 y 4 cuando se rediseñe el desbloqueo de insignias en servidor.
4. Alias y clasificación semanal (Fase B) **después** de 1 y 2, para que el ranking no se pueda inflar.

> Los hallazgos que siguen abiertos (2 parcial, 3, 4 y 5) tienen su plan en `docs/pendientes-blindaje-seguridad.md`.
