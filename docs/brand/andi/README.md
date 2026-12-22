# Andi — paquete oficial aprobado

Este directorio reúne los archivos de Andi que fueron revisados y aprobados para Andanzas GO y TRIVIA GO.

## Criterios vigentes

- Silueta basada en el pin de ubicación de Andanzas GO.
- Personaje sin sexo específico.
- Carcasa posterior sólida.
- Núcleo frontal tipo portal, con profundidad, corazón y brújula integrados.
- Tenis blancos y naranjas, con detalles verdes y suela definida.
- En cada mejilla: un punto amarillo y otro claro o plateado.
- Personalidad: explorador joven, curioso, alegre y ocurrente; aprende culturas y construye amistades durante sus viajes.

## Organización

- `referencia/`: concepto visual principal aprobado.
- `png/`: exportaciones frontales, tamaños de uso y versiones positivas/negativas en escala de grises.
- `expresiones/`: emociones y gestos básicos.
- `acciones/`: acciones funcionales y movimiento.
- `vistas/`: frontal, laterales, posterior sólido, superior e inferior.
- `portal-estados/`: reposo, activo, éxito, advertencia y sin conexión.
- `exports/`: poses y recursos optimizados en PNG y WebP.
- `integracion/`: notas técnicas para incorporar los recursos a la app y al juego.
- `manifest.json`: inventario legible por personas y herramientas.
- `GUIA-DE-USO.md`: reglas breves de marca, tamaños, fondos y elección de poses.

## Uso en la aplicación

Los archivos de trabajo permanecen aquí como documentación de marca. Solo los recursos optimizados que se usan realmente en la interfaz deben copiarse a `public/brand/andi/`.

## Paquete estático 1.1

El paquete incorpora dos vistas ¾ transparentes, cinco estados semánticos del portal y exportaciones individuales de las 25 poses en PNG y WebP. Las vistas y estados optimizados que puede consumir la aplicación están en `public/brand/andi/vistas/` y `public/brand/andi/portal/`.

## Poses en la app (desde 21-dic-2026)

Las poses salen de las cuatro hojas de `expresiones/` y `acciones/`, recortadas con fondo transparente y guardadas en `public/brand/andi/poses/` (WebP, ~420 px de alto). Se usan con `<AndiMark pose="…" />` (`components/layout/AndiMark.tsx`, lista de poses y su sentido en el tipo `AndiPose`). Cada momento cuenta lo que pasa en la pantalla:

| Momento | Pose |
|---|---|
| Elegir idioma | `abierto` |
| Tutorial, primer paso | `saluda` |
| Bienvenida (onboarding) | `contento` |
| Hoy (encabezado) | `mira1` |
| Jugar sin cuenta | `presenta` |
| Premio o desbloqueo | `celebra` |
| Propuesta enviada | `pulgar` |
| Guía de XP en Perfil | `pin` |
| Cómo jugar | `senala` |
| Ruta en curso (barra) | `camina1` |
| Introducción de una ruta | `camina3` |
| Rutas sin resultados / catálogo / guardadas | `lupa` / `mapa` / `curioso` |
| Modo Clásico / modo Vocabulario | `decidido` / `pensando` |

Regla: una pose distinta por momento, máximo un Andi por pantalla. Para estados nuevos, elegir primero una pose existente; solo si ninguna sirve, recortar otra de las hojas. Los recortes de `error` y `revela` no quedaron limpios y no se usan.

Actualmente Andi aparece en:

- la tarjeta de presentación de TRIVIA GO;
- la experiencia de “Cómo jugar”.

## Exclusiones

No se incluye la prueba de espalda con portal pasante, porque se aprobó la espalda sólida. Tampoco se incluyen conceptos preliminares anteriores a la versión oficial.

