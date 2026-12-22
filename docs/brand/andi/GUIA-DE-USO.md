# Guía breve de uso de ANDI

## Identidad que debe conservarse

ANDI nace de la silueta del pin de Andanzas Go. Su carcasa es verde, la espalda es sólida y el portal frontal combina un corazón luminoso con una brújula. Tiene extremidades azul oscuro, guantes blancos, tenis blancos y naranjas con detalle verde y, en cada mejilla, un punto amarillo y otro claro o plateado.

No se deben modificar estas características al crear una nueva pose, vista o animación.

## Paleta de acompañamiento

Estos colores corresponden al sistema de interfaz de Andanzas Go y sirven para componer a ANDI en piezas digitales:

| Uso | Color |
|---|---|
| Verde principal | `#0A7A4C` |
| Tinta verde profunda | `#102A2E` |
| Verde luminoso | `#12A66A` |
| Naranja de energía | `#E8651F` |
| Dorado del portal | `#FFB020` |
| Fondo claro | `#F6F6F2` |

Las luces y materiales internos del personaje pueden contener variaciones tonales, pero no deben sustituirse por una paleta distinta.

## Tamaño y área de protección

- Tamaño mínimo del personaje completo en pantalla: **48 px de alto**.
- Tamaño recomendado en interfaz: **44–64 px** para acompañamiento y **84–96 px** para vacíos, logros y onboarding.
- En piezas editoriales debe conservarse un área libre mínima equivalente al ancho de uno de sus ojos alrededor de la silueta.
- No se deben cortar manos, punta de la carcasa ni calzado. Para avatares circulares se puede usar el `andi-app-mark-512.png`.

## Fondos

- Preferir fondos claros neutros o verde profundo con contraste suficiente.
- Sobre fotografía, colocar una placa sólida o degradada que separe el contorno.
- No ubicar el portal directamente sobre zonas blancas muy luminosas sin borde o sombra de separación.
- Usar los PNG o WebP transparentes; no eliminar el fondo mediante recortes manuales.

## Elección de poses

- `saluda`, `abierto` y `contento`: bienvenida y primer contacto.
- `senala`, `presenta` y `guia`: explicación, consejo u orientación.
- `lupa`, `mapa`, `curioso` y `mira1`: exploración y descubrimiento.
- `camina1`, `camina3` y `pin`: rutas y lugares.
- `pensando`, `consulta` y `duda`: reflexión o decisión.
- `pulgar`, `asombro`, `salta` y `celebra`: confirmación y recompensa.
- `apenado` y `cansado`: error amable, vacío o falta de conexión.

Regla general: utilizar máximo un ANDI por pantalla y elegir la pose que explique el estado sin depender del texto.

## Estados del portal

El portal tiene cinco estados oficiales: reposo, activo, éxito, advertencia y sin conexión. Cada uno combina color y símbolo, por lo que sigue siendo comprensible para personas que no distinguen todos los colores.

## Usos incorrectos

- No estirar, comprimir, rotar arbitrariamente ni reflejar poses con objetos o gestos direccionales.
- No cambiar el verde de la carcasa, los tenis, los puntos de las mejillas o la forma del portal.
- No añadir sombreros, ropa, texto, marcas o accesorios sin una aprobación de marca.
- No mezclar poses de estilos diferentes ni usar versiones preliminares descartadas.
- No utilizar una emoción intensa en mensajes rutinarios.

## Formatos

- **PNG:** maestro transparente para diseño, presentaciones y nuevas exportaciones.
- **WebP:** uso en la app y web.
- **512 px:** ilustraciones principales, modales y pantallas de bienvenida.
- **256 px:** tarjetas y componentes compactos.
- **128 px o menos:** usar el avatar frontal o app mark, no el personaje completo.

El inventario de archivos y su significado está en `manifest.json`.
