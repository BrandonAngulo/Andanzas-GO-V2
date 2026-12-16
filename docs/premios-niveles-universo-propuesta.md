# Premios, niveles y universo narrativo — propuesta

Borrador para aprobación (16-dic-2026). **No se ha tocado la base de datos ni el código.** Parte de lo que existe hoy y propone cómo ampliarlo para que reconozca *toda* la experiencia de la app, no solo «recorrer la ciudad».

## 1. Cómo funciona hoy (verificado en el código y en la base)

**Recursos** (modelo ya decidido, ver memoria «economía»): XP = nivel permanente (nunca se gasta); Andas = fidelidad canjeable fuera del juego; monedas, gemas y vidas = juego.

**Qué se premia hoy en la app** (función `claim_verified_action_points`, con verificación en el servidor):

| Acción | Puntos | Notas |
|---|---|---|
| Guardar un favorito | 5 | verifica que exista el favorito |
| Publicar una reseña | 20 | verifica que sea suya |
| Visitar una parada de ruta | 10 (ajustable en admin) | |
| Reto de parada de ruta | según la ruta | manual = la mitad |
| Completar una ruta | +50 % de lo ganado en la ruta (ajustable) | + insignia de la ruta |
| Palabra del día | variable | + racha; insignia «Caleñólogo» a los 7 días |
| Pregunta del día y partidas | XP + monedas (+ Andas, gemas raras) | economía de juego |
| Meta semanal | monedas | tabla `weekly_goal_claims` |

**Niveles:** `XP = 100 × (nivel − 1)²` (nivel 2 = 100 XP; 5 = 1.600; 10 = 8.100). Cuatro rangos con nombre: Explorador Novato (1–2), Caminante Urbano (3–5), Maestro Cultural (6–9), Leyenda de Cali (10+). El texto de los rangos habla de rutas y exploración.

**Insignias (23):** 12 en cuatro familias de tres niveles (favoritos, reseñas, rutas completadas, rutas creadas); 10 temáticas que se ganan al completar rutas (comida, salsa, literatura, afro, arquitectura, deporte, ecología, teatro, historia, arte); y «Caleñólogo». **Sellos del pasaporte:** la tabla existe y tiene 0 registros. **Personajes:** ANDI y el Pandebono de Cali (se desbloquea con el capítulo Sabores de Cali).

**Hallazgos**
1. Casi todo premio depende de **recorrer** o de **jugar**. Aprender (historias, diccionario), asistir a eventos, reservar y compartir no dan nada, salvo la palabra del día.
2. Las insignias temáticas solo se obtienen por rutas: si alguien aprende sobre salsa pero no hace la ruta, nada lo reconoce.
3. Los **sellos del pasaporte** no se otorgan nunca (0 filas): el concepto más cercano a «universo» no está vivo.
4. Los rangos de nivel describen a un caminante; la persona que viene a aprender o a una actividad no se ve reflejada.
5. Uso real muy bajo (81 movimientos de economía y 1 insignia ganada en total): conviene calibrar con datos nuevos, no asumir.
6. Buena noticia: `award_points` (que permitía pedir puntos desde el navegador) ya está bloqueado; todo premio nuevo debe seguir el modelo de **verificación en el servidor**.

## 2. Principios

1. **El nivel (XP) es de toda la app.** Se gana con cualquier tipo de actividad; no se gasta.
2. **Cinco verbos** para reconocer la experiencia: **Recorrer · Aprender · Participar · Jugar · Compartir.**
3. **Valor proporcional a lo verificable.** Lo que el servidor puede comprobar (reseña, favorito, reserva, asistencia con código) paga más; lo que solo se puede inferir (leer una historia) paga poco y con tope diario.
4. **Sin atajos:** topes por día y por semana; cada acción se cobra una sola vez por entidad.
5. **Recompensa con sentido:** cada insignia o sello cuenta algo de Cali, no es un contador.
6. **Invitados** acumulan «pendientes» y se activan al registrarse (ver plan de cuentas).
7. **Las Andas** (canjeables) siguen saliendo solo de acciones verificadas, nunca de leer o abrir pantallas.

## 3. Los cinco verbos

| Verbo | Qué cuenta | Cómo se verifica | XP | Andas | Tope |
|---|---|---|---|---|---|
| **Recorrer** | parada de ruta, completar ruta, visitar un lugar (check-in) | servidor + proximidad o código QR en sitios aliados | 10 / 50 / 15 | 10 / bono 50 % / 5 | 3 lugares/día |
| **Aprender** | leer una historia hasta el final, descubrir una palabra, ficha del diccionario, respuesta con explicación | tiempo mínimo + una vez por entidad | 8 / 5 / 3 | 0–3 | 40 XP/día |
| **Participar** | reservar, asistir a una actividad (check-in con código), reseña, aporte revisado | reserva y check-in en servidor | 15 / 40 / 20 / 30 | 10 / 30 / 20 / 20 | 1 asistencia/día |
| **Jugar** | partidas, pregunta del día, retos, aventura | ya existe | (actual) | (actual) | (actual) |
| **Compartir** | invitar a alguien que se registra, aceptar un reto de un amigo | el invitado debe crear cuenta y completar una partida | 20 | 20 | 3 invitaciones/semana |

Las cifras son **punto de partida** para calibrar con 4 semanas de uso real, y quedan en `economy_settings` para ajustarlas desde el admin sin publicar código.

## 4. Niveles

- **Se mantiene la fórmula** `100 × (nivel − 1)²` (no hay razón para cambiar una curva ya integrada en la base y en la interfaz).
- **Ritmo objetivo** (supuesto, a medir): persona activa ≈ 150–250 XP por semana → nivel 2 el primer día, nivel 3 en 1–2 semanas, nivel 5 en ~2 meses, nivel 10 en ~1 año.
- **Rangos reescritos** (menos «caminante», más «universo»):

| Niveles | Hoy | Propuesta |
|---|---|---|
| 1–2 | Explorador Novato | **Curioso/a** de Cali |
| 3–5 | Caminante Urbano | **Andariego/a** |
| 6–9 | Maestro Cultural | **Conocedor/a** |
| 10–14 | Leyenda de Cali (10+) | **Maestro/a Cultural** |
| 15+ | — | **Leyenda de Cali** |

  (Nombres abiertos a tu criterio; deben sonar a Cali y servir para quien aprende, participa o juega.)

## 5. Sendas y pasaporte: el universo narrativo

**Sendas (una por verbo).** Cada verbo tiene su progreso propio en tres grados (bronce, plata, oro), con su propia insignia. Así alguien que solo aprende también avanza: *Senda del Caminante*, *del Saber*, *de la Comunidad*, *del Juego*, *del Tejido* (compartir). El nivel general suma todas.

**Pasaporte con sellos de territorio y tema.** El sello ya existe en el modelo pero no se otorga. Propuesta: un **sello** por barrio/territorio o por tema (salsa, afro, historia, gastronomía…) que se gana **combinando al menos tres verbos distintos** relacionados con ese territorio o tema (por ejemplo: visitar un lugar + leer su historia + responder una pregunta). Es la forma de convertir «recorrido por la ciudad» en «conocer Cali de varias maneras» y reemplaza a las 10 insignias temáticas atadas solo a rutas (que se conservan, ahora también alcanzables por otros caminos).

**ANDI y los personajes.**
- ANDI, guía principal: comenta los hitos (primer sello, subir de nivel) en su voz de pin-brújula.
- Personajes secundarios (como el Pandebono de Cali): se desbloquean al **completar un sello temático**, no solo un capítulo de juego. Un personaje por tema (gastronomía, música, etc.).
- Temporadas cortas (mes): un tema o territorio destacado, coherente con los imperdibles semanales.

**«Cultura a la carta» como ritual semanal.** Cada semana, una **carta** con tres platos: *entrada* (aprender), *plato fuerte* (recorrer o participar) y *postre* (jugar). Completarla da una meta semanal con premio (monedas + Andas) y avanza el sello del tema de la semana. Reemplaza la meta semanal actual, que es solo de juego.

## 6. Insignias nuevas (primera tanda, ~20)

Se conservan las 23 existentes. Se agregan, por ejemplo:
- **Aprender:** «Lector de Cali» (3 / 10 / 25 historias), «Palabrero» (10 / 30 / 100 palabras).
- **Participar:** «De Aplausos» (1 / 5 / 15 actividades asistidas), «Madrugador» (primera reserva), «Reseñador atento» (reseñas útiles).
- **Compartir:** «Anfitrión» (1 / 3 / 10 personas que se unieron).
- **Constancia:** «Racha de 7 / 30 / 100 días» (la racha ya existe en la palabra del día; se vuelve general).
- **Sellos:** «Sello de [territorio/tema]» (uno por cada sello ganado) y «Pasaporte lleno» (5 / 10 sellos).
- **Mixtas:** «Una carta completa», «Cuatro cartas seguidas».

## 7. Impacto técnico (cuando se apruebe)

1. **Catálogo de acciones** `activity_catalog` (acción, verbo, XP, Andas, tope diario/semanal, activa): fuente única de la tabla de la sección 3; se edita desde el admin.
2. Ampliar `claim_verified_action_points` con las acciones nuevas (`story_read`, `word_learned`, `booking`, `attendance`, `share_join`, `site_checkin`), siempre con reclamación única por entidad (`economy.user_action_claims`).
3. **Sendas:** vista que cuenta acciones por verbo y otorga insignias por grado (extiende `user_badge_progress`).
4. **Sellos:** función que otorga el sello cuando se cumplen 3 verbos en un territorio/tema (usa `passport_stamps`).
5. Personajes: relación sello → personaje en `characters` / `user_characters`.
6. Meta semanal «carta»: ampliar `weekly_goal_claims`.
7. Interfaz: perfil de la app con Sendas y Pasaporte; perfil de juego sin cambios; mensajes de ANDI.
8. Migraciones: todas se muestran antes de aplicarlas a la base de producción.

## 8. Fases

| Fase | Contenido | Dependencias |
|---|---|---|
| A | Catálogo de acciones + premios de **Aprender** (historia, palabra, ficha) y **Compartir** | ninguna |
| B | **Sellos** y pasaporte vivo; reescritura de rangos | A |
| C | **Participar** (reservas y asistencia) | plan de reservas (fase de cuentas) |
| D | **Sendas** con insignias por grados y personajes por sello | A, B |
| E | **«Carta» semanal** y temporadas | A, B, D |

Con A y B ya se ve el cambio: la persona que lee y aprende sube de nivel y llena su pasaporte.

## 9. Riesgos

- **Inflación y abuso:** topes diarios, reclamación única por entidad, Andas solo por acciones verificadas; revisar `economy_transactions` cada semana en el arranque.
- **Check-in de lugares:** la ubicación del dispositivo no se puede verificar del todo en el servidor; se acepta como señal débil (poco valor) y QR en sitios aliados (más valor).
- **Datos personales:** la proximidad se evalúa en el dispositivo y no se guarda la posición (ver propuesta del Observatorio).
- **Saldos previos:** hay saldos acumulados antes de que existiera en qué gastar (decisión L4.3 pendiente en el backlog de juego).
- **Complejidad:** son muchos frentes; por eso las fases A–E, con la A y la B como mínimo viable.

## 10. Decisiones que necesito de ti
1. ¿Te gusta el marco de **cinco verbos** y los **nombres de rangos** propuestos, o prefieres otros?
2. ¿**Sellos por combinación de tres verbos** (en un territorio o tema) como eje del pasaporte?
3. ¿La **«carta» semanal** reemplaza la meta semanal actual?
4. Valores iniciales de la tabla de la sección 3 (¿los dejamos como punto de partida y calibramos a las 4 semanas?).
5. Check-in de lugares: ¿empezamos solo con QR en aliados y rutas, y dejamos la proximidad para después?
