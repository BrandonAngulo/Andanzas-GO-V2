import React from 'react';
import { cn } from '../../lib/utils';

/**
 * Andi como voz de la app. Reglas (presencia «equilibrada»): máximo uno por pantalla, nunca sobre el
 * contenido, pequeño (44–64 px; 84–96 solo en vacíos y logros) y sin bloquear acciones.
 */
export const AndiMark: React.FC<{ size?: number; className?: string; alt?: string }> = ({ size = 56, className, alt = '' }) => (
  <img
    src="/brand/andi/andi-frontal-512-transparent-v2.png"
    alt={alt}
    width={size}
    height={size}
    loading="lazy"
    className={cn('shrink-0 select-none object-contain', className)}
    style={{ width: size, height: size }}
    aria-hidden={alt ? undefined : true}
  />
);
