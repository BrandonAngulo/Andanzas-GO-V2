import React from 'react';
import { cn } from '../../lib/utils';

/** Marcador de carga: reserva el espacio del contenido y evita saltos de layout. */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-lg bg-muted', className)} {...props} />;
}
