import React from 'react';
import { cn } from '../../lib/utils';

interface PageHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Acción principal a la derecha (p. ej. «Crear ruta»). */
  actions?: React.ReactNode;
  className?: string;
}

/** Encabezado único de las pantallas de contenido: una línea de título y una de apoyo, sin imagen. */
export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, actions, className }) => (
  <header className={cn('mb-5 flex flex-wrap items-end justify-between gap-3', className)}>
    <div className="min-w-0">
      <h2 className="font-heading text-[1.875rem] font-semibold leading-[1.1] tracking-tight text-foreground">{title}</h2>
      {subtitle && <p className="mt-1 text-label text-muted-foreground">{subtitle}</p>}
    </div>
    {actions}
  </header>
);

export default PageHeader;
