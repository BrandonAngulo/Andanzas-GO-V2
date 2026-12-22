# Datos no personales para el Observatorio y las alianzas — propuesta

Borrador de trabajo (16-dic-2026). Objetivo: definir qué datos **no personales** puede recoger Andanzas GO para alimentar el Observatorio y abrir líneas de alianza y financiación. Nada de esto está construido todavía.

## 1. Qué se recoge hoy (revisado en la base)

| Fuente | Qué guarda | Límite |
|---|---|---|
| `analytics_events` (1.469 filas, jul–dic 2026) | `panel_view`, `session_start`, eventos de juego (`game_started`, `question_answered`, `game_completed`, `reward_granted`), pregunta del día, rutas (`route_started`, `route_abandoned`…) | **Solo con sesión iniciada** (`trackEvent` sale sin `user_id`), 4 usuarios distintos. Es dato *de personas*, no agregado. |
| `user_sessions` | sesión + `device_type` = los primeros 255 caracteres del user-agent | El user-agent completo es más de lo necesario. |
| `game_answers`, `question_performance_metrics`, `game_sessions` | aciertos por pregunta, tiempos, dificultad real | Muy buen dato de *qué sabe la gente de Cali*; hoy con pocas respuestas (175). |
| `favorites`, `reviews`, `route_registrations`, `user_route_progress`, `point_logs`, `reward_redemptions` | acciones con cuenta | Agregables por sitio/ruta sin exponer personas. |
| `dictionary_access_log` | consultas del diccionario | Existe por control de acceso, no por analítica. |

**No se mide nada de:** sitios, eventos, historias o palabras vistas; búsquedas y filtros; clics en el mapa o en los imperdibles; «cómo llegar»; compartir; instalación de la PWA; uso sin conexión; ninguna acción de quien juega o navega sin cuenta.

Advertencia honesta: hoy hay 5 perfiles. Antes de que estos datos «digan» algo hay que tener volumen; lo que sí podemos hacer ahora es **dejar la instrumentación lista** para que cada visita cuente desde el primer día.

## 2. Principios (para que sean realmente no personales)

1. **Tabla aparte y anónima** (`usage_events`): sin `user_id`, sin IP, sin user-agent completo. La actual `analytics_events` queda para producto/premios con cuenta.
2. **Sesión anónima de corta vida**: id aleatorio por pestaña, sin cookie persistente ni huella del dispositivo.
3. **Territorio grueso**: comuna o zona (nunca coordenadas del usuario). El lugar visto sí es preciso (es el sitio, no la persona).
4. **Solo agregados salen**: consulta mediante vistas/RPC con umbral mínimo (k ≥ 10 por celda) y redondeo en celdas pequeñas. La tabla cruda no se lee desde fuera (RLS: `insert` para todos, `select` solo admin).
5. **Aviso y base legal** (Ley 1581 de 2012): texto claro en el aviso de privacidad ya existente (`legal_documents`) diciendo qué se mide y que es anónimo; sin consentimiento adicional si de verdad es anónimo, con revisión jurídica.
6. **Decirlo siempre**: los datos describen a quien usa Andanzas GO, no a toda la ciudad (sesgo de muestra).

## 3. Catálogo de datos posibles

### A. Demanda: qué busca y qué ve la gente
- `search` (término normalizado, nº de resultados — incluye búsquedas **sin resultado**), `filter_used` (categoría, accesibilidad, calificación), `mood_selected` (ánimo en Hoy).
- `site_view`, `event_view`, `route_view`, `story_read`, `word_lookup` (con id del contenido).
- Interés profundo: `favorite_toggle` (agregado por sitio), `directions_click`, `share`, `external_link_click` (solo host: boletería, web del lugar).
- Entradas: `imperdible_click`, `map_pin_click`, `surprise_used`, ruta de entrada (Hoy, Mapa, Descubrir, enlace compartido).

### B. Oferta: qué hay y qué falta (sale de nuestro propio inventario)
- Sitios por categoría, barrio/comuna, completitud (horario, tarifa, accesibilidad, foto propia).
- Eventos por semana, categoría, gratis/pago, sede, organizador; semanas «vacías».
- **Brecha oferta–demanda**: búsquedas sin resultado y categorías muy vistas con poca oferta o poca información.

### C. Territorio y tiempo
- Mapa de calor de sitios más abiertos y guardados por comuna; horas y días de mayor uso; estacionalidad (Feria de Cali, Semana Santa, vacaciones).
- Rutas: iniciadas / completadas / abandonadas, **en qué parada se abandona**, tiempo medio por parada.
- Perfil de público sin identificar a nadie: idioma, tipo de dispositivo, PWA instalada, local/visitante (solo si la persona lo declara en un campo opcional).

### D. Conocimiento y lengua (observatorio cultural propiamente dicho)
- Palabras más consultadas del diccionario y las que no encuentran; jergas por zona.
- **Preguntas más falladas**: qué no sabe la gente de su propia ciudad (ya existe en `question_performance_metrics`).
- Historias más leídas, tiempo de lectura; temas que enganchan.

### E. Economía cultural y alianzas
- Embudo por aliado o evento: vista → guardado → clic a boletería/web → (si hay cupón) canje (`reward_redemptions`).
- Beneficios canjeados por aliado; recorridos que pasan por sus sitios.
- Reseñas: calificación agregada y temas (sin texto de personas identificables).

### F. Calidad y accesibilidad
- Uso del filtro accesible y cuántas veces devuelve cero resultados.
- Reportes de «información incorrecta» en sitios/eventos (hoy solo existen para preguntas).
- Uso sin conexión y errores de carga (salud del servicio).

## 4. Qué se puede ofrecer con esos datos

| Producto | Para quién | Contenido |
|---|---|---|
| **Tablero público «Observatorio cultural de Cali»** (mensual) | Ciudadanía, prensa, academia | Lo más visto, lo que más se busca, palabras del mes, preguntas más falladas. Licencia abierta (CC BY) en agregados. |
| **Informe trimestral de demanda cultural** | Secretaría de Cultura y de Turismo, Comfandi, cámaras de comercio, fundaciones | Tendencias, brechas oferta–demanda, estacionalidad, zonas con poca oferta. |
| **Panel para aliados** (sitios, teatros, organizadores) | Quien tiene un espacio o evento | Vistas, guardados, clics a su boletería, comparación con su categoría. Base para un servicio pago de destacado. |
| **Indicadores de impacto** | Convocatorias y cooperación (alimenta el Radar de financiación) | Alcance, retención, diversidad de oferta visitada, contenido educativo consumido, participación por zona. |
| **Insumos para el Laboratorio** | Interno | Qué sitios necesitan foto propia primero (los más vistos), qué contenido producir. |

## 5. Riesgos y cuidados
- **Reidentificación**: umbral k ≥ 10, nada por hora/barrio con pocas personas, sin cruzar con perfil.
- **Calidad con poca gente**: publicar solo cuando haya volumen; mientras tanto, panel interno.
- **Costo**: guardar eventos crudos 90 días y conservar solo resúmenes diarios (`rollups`).
- **Confianza**: página «Qué datos medimos» visible desde Sobre/Privacidad.
- **Un solo propietario de la verdad**: los resúmenes se calculan en la base (vistas/RPC), no en el navegador.

## 6. Fases sugeridas
1. **F1 · Instrumentar (≈1 semana):** tabla `usage_events` anónima + RLS; `usageService.track()` con los ~12 eventos esenciales (`site_view`, `event_view`, `route_view`, `story_read`, `word_lookup`, `search`, `filter_used`, `mood_selected`, `imperdible_click`, `map_pin_click`, `directions_click`, `external_link_click`); aviso de privacidad actualizado; recorte del user-agent en `user_sessions`.
2. **F2 · Resúmenes y panel interno:** rollups diarios, vistas agregadas, y una sección «Observatorio» en el admin (extiende `AdminMetricas`).
3. **F3 · Salida:** tablero público y panel para aliados, cuando haya volumen y revisión jurídica.
4. **F4 · Productos:** informe trimestral y paquetes para financiadores y alianzas.

Dependencias: activar el ingreso de invitados (para medir a quien no tiene cuenta) y crecer el uso real; sin eso, F1 se construye pero no «habla».

---

## 7. Adenda (22-dic-2026): el Observatorio ya tiene datos, sin lanzar la app

Al cruzar nuestro inventario de sitios con las fuentes oficiales de Cali (ver `contraste-fuentes-oficiales-2026-12-22.md`) apareció una **segunda línea de datos que no depende de usuarios**: la **oferta cultural del territorio**. No necesita analítica, ni consentimiento, ni volumen; solo geografía abierta, bien cruzada. Es un producto que ya existe y puede crecer desde hoy.

### Primeros hallazgos (aproximados; zonas por distancia a la Plaza de Cayzedo y orientación, no por comuna)

| Zona | Andanzas GO (128) | Infraestructura cultural oficial (76) | Bibliotecas públicas (63) | Recursos turísticos oficiales (59) | Monumentos (85) |
|---|---|---|---|---|---|
| Centro histórico (≤1,5 km) | 58 | 33 | 4 | 35 | 47 |
| Norte | 8 | 4 | 11 | 4 | 8 |
| Centro-sur y oeste cercano | 9 | 6 | 2 | 7 | 7 |
| Oeste y ladera | 9 | 7 | 3 | 4 | 7 |
| Oriente (Aguablanca) | 20 | 10 | 28 | **0** | 7 |
| Sur y ladera sur | 17 | 15 | 12 | 8 | 9 |
| Fuera del área urbana | 7 | 1 | 3 | 1 | 0 |

Lecturas que ya se pueden defender (con la salvedad de que son un primer corte):
- **Cultura y patrimonio se concentran en el centro**: ~45 % de lo nuestro y de lo oficial cae a 1,5 km de la Plaza de Cayzedo.
- **El oriente casi no aparece como destino turístico oficial (0 de 59 recursos), pero sí concentra el 44 % de las bibliotecas públicas (28 de 63).** La oferta cultural del oriente existe, sobre todo como red de bibliotecas y centros comunitarios; no está en el relato turístico.
- **Nuestra app refleja el sesgo oficial del centro**, y la mitad del oriente que mostramos son bibliotecas. Hay un hueco claro de teatros, museos y espacios de memoria en laderas y oriente.
- **El mapa dice dónde falta información, no solo oferta**: accesibilidad en 0/128 hasta hoy; horarios y tarifas vacíos en el 28 %.

### Ideas para explorar (banco de ideas del Observatorio)

1. **Mapa de brechas culturales por comuna**: sitios, bibliotecas, teatros y BIC por cada 10.000 habitantes (cruzar con población del DANE). Pregunta guía: ¿dónde vive más gente con menos oferta cultural a pie?
2. **«Cali a 15 minutos»**: cuántos sitios culturales hay a 15 minutos a pie y en MIO desde cada barrio, usando las rutas MIO que ya trae la matriz de turismo.
3. **Centro vs. barrio**: comparar la oferta turística oficial con la oferta comunitaria (bibliotecas, teatrinos, colectivos) y documentar qué no sale en el relato oficial.
4. **Patrimonio en riesgo y sin uso**: BIC municipales (9.655 lotes) frente a los que hoy tienen uso cultural o visita; San Nicolás y La Flora concentran lotes patrimoniales con casi nada cerca.
5. **Accesibilidad real**: auditoría ciudadana de los sitios con «Sí» oficial; publicar el primer mapa de accesibilidad cultural verificada de Cali.
6. **Música y salsa**: escuelas, bares, museos y festivales sobre un solo mapa; ¿dónde se baila y dónde se enseña?
7. **Calidad del dato oficial**: qué porcentaje de sitios oficiales tiene dirección, horario, precio y accesibilidad (la matriz de turismo trae precios que ya no coinciden con los de 2026).
8. **Manifestaciones del patrimonio inmaterial en el territorio**: Carnaval del Cali Viejo en 17 comunas, Macetas de Alfeñique, Rogativas: cartografía de lo que no es un edificio.
9. **Cruce oferta–demanda cuando haya uso**: lo que la gente busca y no encuentra (F1 de este documento) sobre el mapa de brechas anterior.
10. **Gobernación del Valle**: ampliar a municipios cercanos (Yumbo, Jamundí, Palmira, El Cerrito) donde ya tenemos 3 sitios fuera de Cali.

### Cómo se conecta con lo ya propuesto
- Es el **lado oferta (B)** de la sección 3, pero sale de fuentes abiertas, no de nuestros usuarios; se puede publicar sin riesgo de reidentificación.
- Da insumos al **tablero público**, al **informe trimestral** y al **Radar de financiación** (indicadores de brecha territorial para convocatorias).
- Para que sea reproducible: guardar la fecha de descarga de cada fuente, el método de cruce y los scripts; las cifras de este primer corte salen de un cruce automático y deben revalidarse antes de publicarse.
