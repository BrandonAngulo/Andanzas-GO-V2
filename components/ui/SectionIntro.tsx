import React from 'react';
import { cn } from '../../lib/utils';

interface SectionIntroProps {
    title: string;
    description: string;
    /** Acción corta a la derecha del titular (por ejemplo, «Publicá en Andanzas»). */
    action?: React.ReactNode;
    className?: string;
}

/**
 * Titular + una línea que explica qué es esta pantalla y qué se puede hacer aquí.
 * Es el mismo patrón de «Historias y saberes»: ayuda a quien entra por primera vez sin ocupar una portada.
 */
export const SectionIntro: React.FC<SectionIntroProps> = ({ title, description, action, className }) => (
    <header className={cn('mb-4', className)}>
        <div className="flex items-start justify-between gap-3">
            <h2 className="text-title">{title}</h2>
            {action && <div className="shrink-0 pt-1">{action}</div>}
        </div>
        <p className="mt-1 text-pretty text-label text-muted-foreground">{description}</p>
    </header>
);
