import React from 'react';
import { cn } from '../../lib/utils';
import { AndiMark, type AndiPose } from '../layout/AndiMark';

interface EmptyStateProps {
  icon?: React.ElementType;
  /** Andi acompaña el vacío (en lugar del icono). */
  andi?: boolean;
  /** Pose de Andi (por defecto, curioso). */
  andiPose?: AndiPose;
  title: string;
  description?: string;
  /** Acción principal para salir del estado vacío (botón, enlace…). */
  action?: React.ReactNode;
  className?: string;
}

/** Estado vacío estándar: qué pasó y qué puede hacer la persona ahora. */
export function EmptyState({ icon: Icon, andi, andiPose, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-3 rounded-xl bg-card px-6 py-10 text-center shadow-sm', className)}>
      {andi && <AndiMark size={88} pose={andiPose ?? 'curioso'} />}
      {!andi && Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-primary">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <div className="space-y-1">
        <p className="text-heading">{title}</p>
        {description && <p className="mx-auto max-w-sm text-label text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
