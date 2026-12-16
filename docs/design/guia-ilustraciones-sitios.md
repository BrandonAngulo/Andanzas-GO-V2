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
| Escenarios (teatro, cine) | por definir | Teatros, casas-teatro, cines |
| Deporte y recreación | por definir | Canchas, estadios, acuaparque |

## 4. Lote piloto (10 ilustraciones para aprobar el estilo)

Elegidos por variedad de categoría y por reconocimiento (id en la base):

1. Torre de Cali (`s40`) · histórico/monumento
2. Cristo Rey (`s17`) · monumento
3. Catedral de San Pedro Apóstol (`s64`) · religioso
4. Delirio (`s97`) · música y baile
5. Muros del Bulevar (`s105`) · arte urbano
6. Zoológico de Cali (`s13`) · naturaleza
7. Cerro de las Tres Cruces (`s65`) · naturaleza
8. Panaderías Tradicionales del Centro (`s104`) · gastronomía
9. Museo La Tertulia (`s1`) · saberes
10. Teatro Municipal Enrique Buenaventura (`s2`) · escenarios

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

1. ¿Quién produce: ChatGPT/Codex con este paquete (recomendado, mantiene el estilo con referencias), o se intenta aquí con SVG a mano (más control, pero menos riqueza visual que las existentes)?
2. ¿Aprobamos el lote piloto de 10 antes de seguir?
3. ¿Aceptas los dos tintes por definir (escenarios y deporte)?
