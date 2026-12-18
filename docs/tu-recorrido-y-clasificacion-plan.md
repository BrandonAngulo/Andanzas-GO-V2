# «Tu recorrido» y clasificación semanal — plan

Borrador para aprobación (18-dic-2026). **No se ha tocado código ni base de datos.** Nace de la decisión del dueño: el ranking deja de ser un asunto solo del juego y pasa a ser **reconocimiento del propio crecimiento** (qué has conocido, aprendido, visitado, aportado), con una clasificación semanal **opcional** como complemento. Se apoya en los cinco verbos ya aprobados (recorrer, aprender, participar, jugar, compartir) de `premios-niveles-universo-propuesta.md`.

## 1. Qué hay hoy (verificado el 18-dic-2026)

| Dato | Estado |
|---|---|
| Perfiles | 5 en total; 0 con clasificación activada; 0 con alias; XP máximo 764 |
| XP registrado (`economy_transactions`, moneda `profile_xp`) | 39 por partidas, 7 por palabra del día; nada por recorrer, aprender ni participar |
| Otros datos por persona | `user_topic_mastery` 13 filas, `user_route_progress` 3, `weekly_goal_claims` 4, favoritos 1, reseñas 0, aportes 0, sellos del pasaporte 0 |
| Ranking actual (Salón de la Fama) | **roto**: lee la relación `user_profiles`, que no existe |
| Duelos (`ChallengeVerdict`, `challenges.service`) | también leen `user_profiles` → nombres de rivales no cargan |
| `profiles` | desde hoy ya no es legible por otras personas, así que nada público puede leer nombres directamente |

Consecuencia: hoy casi todo el reconocimiento sale del **juego**. Para que «Tu recorrido» cuente la experiencia completa, parte de lo que se quiere reconocer (leer una historia, asistir a un evento) todavía **no se registra**. Eso se resuelve por etapas (sección 5).

## 2. Idea central

Tres capas, de lo personal a lo colectivo. Cada una funciona sola y con pocos usuarios.

**Capa 1 — Tu recorrido (personal, para todos).** Una sección en Perfil que cuenta tu historia con Cali por verbo, con lenguaje de logro y no de tabla:
- **Recorrido:** rutas completadas, paradas, lugares conocidos.
- **Aprendido:** palabras descubiertas, temas que dominás (`user_topic_mastery`), historias leídas (cuando exista el registro).
- **Participado:** reseñas, aportes revisados, favoritos, actividades.
- **Jugado:** partidas, racha, mejor resultado.
- Una línea de **«esta semana»** (qué hiciste desde el lunes) y un **«siguiente paso»** que empuja a otro verbo ("Todavía no probaste Aprender: tu primera palabra del día te toma un minuto").
- Solo muestra recompensas y conteos que existen de verdad.

**Capa 2 — Cali entre todos (comunitaria, anónima).** Contadores colectivos sin nombres: «Esta semana, 12 personas recorrieron 31 paradas y descubrieron 40 palabras». Funciona con pocos usuarios porque son totales, no posiciones. Para proteger la privacidad no se muestra un contador de un verbo si lo hizo menos de 3 personas; en su lugar se usa el acumulado histórico.

**Capa 3 — Quienes más recorrieron esta semana (opcional).** Clasificación **por verbo**, de lunes a domingo (hora de Colombia), solo con quienes la activen:
- Entra quien lo decide en Perfil → Privacidad (`profiles.leaderboard_opt_in`), con alias y avatar; **nunca** nombre real, correo ni ciudad.
- Muestra los 10 primeros por verbo y tu propia posición aunque no estés entre ellos.
- Se calcula con función de base de datos (`SECURITY DEFINER`) que devuelve solo alias, avatar, nivel y puntaje semanal.
- Los **juegos** conservan su propio podio dentro de Trivia, reparado, porque ahí la competencia sí es el sentido.

## 3. Diseño y tono

- Voseo caleño en copys; colores de marca (nada de morado/naranja del juego anterior).
- «Tu recorrido» como pieza visual de Perfil: una tarjeta por verbo con ícono, una cifra grande y una frase corta; la semana como barra horizontal.
- La metáfora del conjunto (pasaporte u otra) sigue abierta; se usa el título de trabajo «Tu recorrido».
- Sin comparaciones humillantes: la capa 3 destaca a los de arriba y celebra tu avance, no muestra el último lugar.

## 4. Fases

**Fase A — Solo código, sin base de datos (publicable ya).**
1. Quitar el Salón de la Fama roto de `JuegosPanel` (renderizado en la línea ~309).
2. Construir «Tu recorrido» en Perfil con los datos que ya trae la app.
3. Arreglar las lecturas de `user_profiles` (`gamification.service.ts`, `ChallengeVerdict.tsx`, `challenges.service.ts`) para que no fallen en silencio; el nombre del rival queda pendiente de la Fase B.

**Fase B — Base de datos (cada SQL se muestra para aprobación antes de aplicar).**
1. `community_week_summary()` — contadores agregados, sin identidad, con el umbral de 3 personas.
2. `leaderboard_week(verb)` — solo personas con opt-in; alias, avatar, nivel, puntaje.
3. `rival_public_name(ids)` — nombre/alias mínimo para duelos, solo de quienes participan en ese duelo.
4. Reglas de alias: único, longitud, filtro de palabras; nada de nombre real por defecto.

**Fase C — Interfaz de las capas 2 y 3.** Tarjeta «Cali entre todos» en Perfil (y luego en «Hoy»), interruptor de participación y la clasificación semanal.

**Fase D — Registrar lo que hoy no cuenta** (va con el plan de premios): leer una historia hasta el final, asistir a una actividad con código QR, aportes revisados. Cada acción se verifica en el servidor y paga XP con tope diario; mientras no existan, «Aprendido» y «Participado» muestran lo que sí hay y no inventan cifras.

## 5. Decisiones abiertas para el dueño

1. **Nombre y metáfora** de «Tu recorrido» (pasaporte, cuaderno, mapa…).
2. **Alias:** ¿cada persona elige el suyo, o se asigna uno por defecto (p. ej. «Andariego 482») y puede cambiarlo?
3. **Visitantes y locales:** ¿una clasificación aparte («Visitantes del mes») o todos juntos? Recomendación: juntos al principio; la residencia es un dato privado y no se usa para clasificar.
4. **Premio semanal:** ¿solo reconocimiento (insignia de la semana) o también Andas? Recomendación: insignia, sin Andas, hasta calibrar con 4 semanas de uso.

## 6. Riesgos

- Con 5 perfiles la capa 3 estará vacía por un tiempo; por eso no es la primera ni la que sostiene la sección.
- XP por verbo hoy está casi todo en «Jugar»: la capa 3 por verbo se ve pobre hasta que la Fase D registre más acciones.
- Cualquier dato de otras personas pasa solo por funciones que devuelven lo mínimo; no se reabre la lectura pública de `profiles`.
