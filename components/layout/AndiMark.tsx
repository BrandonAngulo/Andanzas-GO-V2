import React from 'react';
import { cn } from '../../lib/utils';

/**
 * Poses de Andi disponibles (recortadas de las hojas oficiales de gestos, emociones, acciones y movimiento
 * en docs/brand/andi/). Cada momento de la app usa la pose que cuenta lo que pasa en esa pantalla;
 * sin `pose` se muestra la frontal de reposo.
 */
export type AndiPose =
  | 'saluda'    // bienvenida, primer contacto
  | 'abierto'   // brazos abiertos: «adelante, elegí»
  | 'senala'    // indica algo, explica
  | 'pulgar'    // todo bien, confirmación
  | 'presenta'  // presenta una opción o una idea
  | 'pensando'  // piensa, duda amable
  | 'curioso'   // curiosidad, pregunta
  | 'contento'  // alegría tranquila
  | 'asombro'   // sorpresa buena, logro
  | 'salta'     // salta de alegría
  | 'celebra'   // celebra con brillo (premio, desbloqueo)
  | 'mapa'      // con el mapa: rutas y recorridos
  | 'lupa'      // busca, explora
  | 'pin'       // sostiene un pin dorado: puntos, lugares
  | 'camina1'   // en marcha (ruta en curso)
  | 'camina3'   // en marcha, paso largo
  | 'guia'      // camina y señala: guía del recorrido
  | 'apenado'   // «no encontré», error amable
  | 'decidido'  // listo para el reto
  | 'mira1'     // mira al horizonte: «¿qué hacemos hoy?»
  | 'sorpresa'  // saluda sorprendido
  | 'duda'      // se encoge de hombros
  | 'quieto'    // reposo con brazos sueltos
  | 'consulta'  // consulta su portal
  | 'cansado';  // descansa (sin energía, sin conexión)

export const andiPoseSrc = (pose?: AndiPose) =>
  pose ? `/brand/andi/poses/andi-${pose}.webp` : '/brand/andi/andi-frontal-512-transparent-v2.png';

/**
 * Andi como voz de la app. Reglas (presencia «equilibrada»): máximo uno por pantalla, nunca sobre el
 * contenido, pequeño (44–64 px; 84–96 solo en vacíos y logros) y sin bloquear acciones.
 */
export const AndiMark: React.FC<{ size?: number; className?: string; alt?: string; pose?: AndiPose }> = ({ size = 56, className, alt = '', pose }) => (
  <img
    src={andiPoseSrc(pose)}
    alt={alt}
    width={size}
    height={size}
    loading="lazy"
    className={cn('shrink-0 select-none object-contain', className)}
    style={{ width: size, height: size }}
    aria-hidden={alt ? undefined : true}
  />
);
