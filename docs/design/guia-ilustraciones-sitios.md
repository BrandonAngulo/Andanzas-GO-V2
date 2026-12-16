# Guía de ilustraciones de los sitios (dirección C)

Estado: propuesta para aprobar (16-dic-2026). Decisión del dueño: **ilustración plana**, en el estilo de las cinco ya existentes. Si no se puede producir aquí con calidad, se delega a ChatGPT (Codex) usando este paquete.

## 1. Qué hay y qué falta

- Hoy hay **5 ilustraciones** con este estilo (La Ermita, Capilla San Antonio, Gato de Tejada, Casa de la salsa, Zona de juegos). Están en `docs/design/direcciones/assets/` como referencia.
- Hay **~125 sitios** en la base. Faltan unas 120 ilustraciones.
- Los archivos originales (PNG sobre blanco) salen de `public/images/ilus_*.png`; se usan como **imágenes de referencia de estilo**.

## 2. Reglas de estilo (lo que hace que se vean de la misma familia)

1. **Ilustración vectorial plana**, sin degradados fuertes ni brillos, sin contornos negros gruesos. Sombras solo como una segunda tonalidad plana.
2. **Paleta tropical**: verdes profundos y claros, naranjas, amarillos, rojos cálidos, azules de cielo y río; el sitio mantiene sus colores reales (por ejemplo, La Ermita azul y blanca).
3. **Composición cuadrada (1:1)**: el sitio al centro, ocupando cerca del 60 % del cuadro; vegetación o fauna a los lados (hojas de platanillo, palmas, guacamayas, mariposas, colibríes).
4. **Fondo blanco liso**. La app lo mezcla con un tinte pastel de la categoría; no se pinta cielo ni suelo de fondo.
5. **Sin texto, logos ni letreros legibles** dentro de la imagen.
6. **Reconocible y fiel**: se parte de referencias reales del lugar (fachada, silueta, colores). No se inventan detalles; si hay duda, se simplifica.
7. **Sin personas con rostros detallados**; si el sitio lo pide (salsa, deporte), siluetas planas y estilizadas.
8. Salida: PNG de 1024 × 1024 px, fondo blanco; luego se reduce a WebP de 600 px para la app.

## 3. Tintes por categoría (fondo de las tarjetas)

| Categoría | Tinte | Ejemplos |
|---|---|---|
| Histórico y religioso | `#F1EAD9` | Iglesias, plazas, monumentos, haciendas |
| Arte y calle | `#F6E2DA` | Murales, esculturas, galerías |
| Música y baile | `#FBECD0` | Salsotecas, escuelas, espectáculos |
| Naturaleza | `#E1F0E5` | Parques, ríos, cerros, jardín botánico |
| Gastronomía | `#FBE6D6` | Mercados, panaderías, barrios gastronómicos |
| Saberes | `#DCEBEA` | Museos, bibliotecas, archivos, universidades |
| Escenarios (teatro, cine) | `#EBE3F0` (aprobado, reservado: hoy los teatros usan el tinte de Arte) | Cuando exista la categoría «Escenarios» |
| Deporte y recreación | `#DDEBF5` (aprobado 16-dic-2026) | Canchas, estadios, acuaparque |

## 4. Lote piloto (aprobado el 16-dic-2026): 10 fichas listas

Elegidos por variedad de categoría y por reconocimiento. Los rasgos visuales salen de la descripción publicada de cada sitio; **quien produce debe confirmarlos con 2 o 3 fotos reales** antes de dibujar (no inventar detalles). Marcado con «verificar» lo que la base no precisa.

| # | Sitio (id) | Tinte | Rasgos visuales (de la base) | Acompañamiento sugerido | Verificar con fotos |
|---|---|---|---|---|---|
| 1 | Torre de Cali (`s40`) | Histórico/monumento | Torre muy alta y esbelta, 45 pisos (≈186 m) con antena en la punta; a orillas del río Cali | Palmas reales, guacamayas | Color y acabado de la fachada |
| 2 | Cristo Rey (`s17`) | Histórico/monumento | Estatua de Cristo con los brazos abiertos sobre un pedestal, en la cima de un cerro; detrás, la muralla verde de los Farallones | Cerro con vegetación, cóndor o aves | Color de la estatua, forma del pedestal |
| 3 | Catedral de San Pedro Apóstol (`s64`) | Histórico/religioso | Templo frente a la Plaza de Cayzedo, estilo neoclásico, fachada de 1930 | Palmas reales de la plaza | Forma de las torres y colores |
| 4 | Delirio (`s97`) | Música y baile | Espectáculo de salsa bajo una carpa, con circo y orquesta en vivo; acróbatas y bailarines | Siluetas de bailarines, instrumentos (trompeta, timbal), mariposas | Forma y color de la carpa |
| 5 | Muros del Bulevar (`s105`) | Arte y calle | Muros de contención del río Cali cubiertos de murales: retratos y fauna del Valle (pato careto) | Río, hojas, aves | Qué murales representar (basta evocarlos) |
| 6 | Zoológico de Cali (`s13`) | Naturaleza | Selva tropical con animales: jaguar, cóndor de los Andes, nutrias gigantes; el río Cali lo atraviesa | Jaguar, cóndor, nutria, vegetación densa | Entrada y símbolos (evitar logotipos) |
| 7 | Cerro de las Tres Cruces (`s65`) | Naturaleza | Cerro con tres grandes cruces de concreto (la central ≈26 m), sendero empinado y la ciudad a los pies | Senderistas en silueta, vegetación seca de cerro | Proporción de las cruces |
| 8 | Panaderías Tradicionales del Centro (`s104`) | Gastronomía | Estantes de madera, vitrinas, pandebono, pan de yuca, buñuelos; avena y café | Pandebono, buñuelos, taza de café | Fachada típica (si se incluye) |
| 9 | Museo La Tertulia (`s1`) | Saberes | Edificio a orillas del río con columnas de piedra de canto rodado y techos geométricos; jardines con iguanas | Iguanas, palmas, río | Forma exacta del complejo |
| 10 | Teatro Municipal Enrique Buenaventura (`s2`) | Arte y calle (tinte de Arte; decisión del 16-dic-2026) | Fachada neoclásica monumental, inaugurado en 1927; interior en herradura con frescos | Máscaras de teatro, telón, palmas | Columnas, colores de la fachada |

Tintes aprobados el 16-dic-2026: «Deporte y recreación» `#DDEBF5` (azul claro) y «Escenarios» `#EBE3F0` (lavanda suave), este último reservado: en la app los teatros están dentro de «Arte y teatro», así que el Teatro Municipal usa el tinte de Arte.

**Cómo se revisa cada ilustración:** (1) ¿se reconoce el sitio?, (2) ¿mismos trazos, paleta y composición que las cinco existentes?, (3) ¿sin texto ni logos?, (4) ¿fondo blanco liso y 1:1?

## 5. Orden de producción del resto

1. Los 12 más visitados y los «imperdibles de la semana».
2. Sitios históricos y religiosos del centro (alimentan las rutas).
3. Música y baile, arte y calle.
4. Parques y naturaleza.
5. Museos, bibliotecas, teatros.
6. El resto (barrios, centros comunitarios, deportivos).

Lotes de 10 a 15; el dueño aprueba cada lote antes de publicarlo. Cada ilustración aprobada se sube al bucket público `content` (Supabase) y se asigna a `sites.logo_url`.

## 6. Plantilla de instrucción (para ChatGPT / Codex o cualquier generador)

Adjuntar siempre 2 o 3 de las ilustraciones de referencia y decir:

> Haz una ilustración vectorial plana, estilo cartel tropical, igual al estilo de las imágenes adjuntas (formas planas, paleta cálida y saturada, vegetación tropical alrededor). Formato cuadrado 1:1, fondo blanco liso, sin texto ni logotipos. El protagonista es **{NOMBRE DEL SITIO}**, en **{CIUDAD, PAÍS}**: {DESCRIPCIÓN VISUAL: forma, colores y rasgos reconocibles, en una o dos frases}. Acompáñalo de {ELEMENTOS: palmas, guacamayas, mariposas, hojas de platanillo…}. Mantén fidelidad con el sitio real; no inventes detalles. Sin degradados fuertes, sin brillos, sin contornos negros gruesos.

**Ficha por sitio** (la completa quien produce; la aprueba el dueño):

| Campo | Ejemplo (Torre de Cali) |
|---|---|
| Nombre | Torre de Cali |
| Descripción visual | Rascacielos alto y esbelto, de vidrio azulado, con una antena en la punta, en un cielo despejado |
| Elementos de acompañamiento | Palmas reales, guacamayas, hojas grandes |
| Categoría (tinte) | Histórico/monumento |
| Referencias | 2 a 3 fotos reales (enlaces) |

## 7. Qué decidir

1. ~~Lote piloto de 10~~ **Aprobado.**
2. ¿Quién produce? Recomendado: ChatGPT/Codex con este paquete (adjuntar 2 o 3 ilustraciones de referencia de `docs/design/direcciones/assets/`).
3. ¿Aceptas los tintes propuestos para escenarios y deporte?

## 7. Entrega técnica (ChatGPT trabaja directo sobre producción)

Acordado el 16-dic-2026: ChatGPT genera las ilustraciones y las deja **listas en el almacenamiento**, sin publicarlas en las fichas hasta que el dueño apruebe cada lote.

1. **Dónde:** bucket público `content` de Supabase (proyecto V3), carpeta **`illustrations/sites/`**. La carpeta importa: la app solo aplica el tinte pastel de la categoría si la ruta contiene `illustrations/` (o `ilus_`); fuera de esa carpeta la imagen se vería con fondo blanco liso.
2. **Nombre del archivo:** el id del sitio y nada más, por ejemplo `illustrations/sites/s40.webp`. Si se rehace una, se sube con el mismo nombre (no `s40-v2`).
3. **Formato:** WebP cuadrado de 600 × 600 px, fondo blanco liso, sin texto ni logos (ver sección 2). Guardar también el PNG de 1024 en `illustrations/sites/originals/s40.png`.
4. **Qué NO se toca:** `sites.logo_url` (ni ninguna otra columna de `sites`) **no se modifica** al subir. La asignación la hace Claude después de que el dueño apruebe el lote, mostrando antes la lista id → URL.
5. **Aviso de lote:** al terminar cada lote, ChatGPT deja la lista de ids subidos y, por cada uno, qué fotos reales usó como referencia, para que el dueño revise con esa información.
6. **Lote 1:** los 10 sitios de la sección 4, en ese orden.

Tintes aprobados el 16-dic-2026: «Deporte y recreación» (`#DDEBF5`) y «Escenarios» (`#EBE3F0`, reservado; el Teatro Municipal usa el tinte de Arte).
