# Sistema visual de contenidos — Andanzas Go

## Dirección editorial

- Sitios: una ilustración única, arquitectónica y reconocible, con un solo foco principal.
- Rutas: una escena narrativa con una acción humana clara y referencias reales de Cali.
- Agenda: cubiertas por categoría como respaldo; el afiche oficial solo se usa con autorización y crédito.
- Lenguaje común: ilustración editorial pintada, textura sutil de papel, sombras verde petróleo, luz cálida, ocres, coral, crema y esmeralda apagado.
- Composición: relación 3:2, bordes seguros, detalle controlado y zona inferior legible para texto de interfaz.
- No permitido: texto dentro de la imagen, marcas, fotografías de terceros sin licencia, vector genérico, saturación excesiva o escenas que prometan algo que el contenido no ofrece.

## Activos v1

| Uso | Archivo de entrega |
| --- | --- |
| Ruta Cali de Papel | `/public/images/editorial/v1/route-cali-de-papel-v1.webp` |
| Bulevar del Río | `/public/images/editorial/v1/site-bulevar-del-rio-v1.webp` |
| Cerro de las Tres Cruces | `/public/images/editorial/v1/site-cerro-tres-cruces-v1.webp` |
| Edificio Otero | `/public/images/editorial/v1/site-edificio-otero-v1.webp` |
| Parque del Gato de Tejada | `/public/images/editorial/v1/site-gato-de-tejada-v1.webp` |
| Iglesia de La Merced | `/public/images/editorial/v1/site-iglesia-la-merced-v1.webp` |
| Loma de la Cruz | `/public/images/editorial/v1/site-loma-de-la-cruz-v1.webp` |
| Monumento a Jovita | `/public/images/editorial/v1/site-monumento-jovita-v1.webp` |
| Plaza de Cayzedo | `/public/images/editorial/v1/site-plaza-de-cayzedo-v1.webp` |
| Plazoleta Jairo Varela | `/public/images/editorial/v1/site-plazoleta-jairo-varela-v1.webp` |
| Iglesia de San Francisco y Torre Mudéjar | `/public/images/editorial/v1/site-san-francisco-torre-mudejar-v1.webp` |
| Monumento a Sebastián de Belalcázar | `/public/images/editorial/v1/site-sebastian-belalcazar-v1.webp` |
| Estadio Pascual Guerrero | `/public/images/editorial/v1/site-estadio-pascual-guerrero-v1.webp` |
| Teatro La Máscara | `/public/images/editorial/v1/site-teatro-la-mascara-v1.webp` |
| Torre de Cali | `/public/images/editorial/v1/site-torre-de-cali-v1.webp` |
| Universidad del Valle | `/public/images/editorial/v1/site-universidad-del-valle-v1.webp` |

Los PNG maestros se conservan localmente en `source/v1`, fuera de Git y de los despliegues de Vercel para no inflar cada compilación. Para reconstruir las entregas WebP cuando ese archivo local esté disponible:

```bash
npm run media:optimize
```

Los prompts finales de producción y sus imágenes de referencia están en [`prompts-v1.md`](./prompts-v1.md).
La segunda tanda de sitios está documentada en [`prompts-sites-batch-2.md`](./prompts-sites-batch-2.md).

Los trece archivos que eran HTML de Wikimedia con extensión JPG se conservaron localmente en `quarantine/wikimedia-html`, fuera de Git; no se publican.

## Plantilla de prompt

> Create a production-ready horizontal 3:2 app-card illustration for Andanzas Go. Show [lugar o experiencia] as the single unmistakable focal subject, grounded in Cali with [rasgos verificables], tropical vegetation and distant green mountains only where appropriate. Keep a calm hierarchy, crop-safe margins and an uncluttered lower third for UI overlays. Premium editorial travel illustration, hand-painted gouache/digital paint, subtle paper grain, warm late-afternoon light, deep teal shadows, warm ochre, coral, cream and muted emerald. Controlled detail, legible at mobile size. No embedded text, signs, logos, flags or watermarks. Avoid photorealism, generic flat vector art, fantasy motifs and crowded composition.

Cada producción debe añadir al prompt los rasgos arquitectónicos o culturales verificables del lugar. No se debe usar una imagen generada como prueba histórica.

## Operación y almacenamiento

- Bucket canónico: `content` en Supabase.
- Carpeta editorial publicada: `editorial/v1`; las cargas de operación usan además `events`, `banners` y `badges`.
- Cargas nuevas: nombre versionado, caché de un año y `upsert: false`.
- La URL pública se guarda en `sites.logo_url`, `routes.image_url` o `events.img`.
- La aplicación conserva un respaldo local por categoría para que una caída externa nunca deje un bloque vacío.

## Próximas tandas

1. Siete cubiertas de agenda: música, danza, teatro, cine, literatura, patrimonio y familiar.
2. Sustitución gradual de las 93 imágenes externas de sitios, priorizando las fichas más vistas.
3. Sustitución gradual de las 42 imágenes externas de eventos por arte autorizado o cubiertas de categoría.
4. Normalización de los PNG heredados que internamente contienen JPEG.
