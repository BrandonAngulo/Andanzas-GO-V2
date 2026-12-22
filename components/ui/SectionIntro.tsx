import React from 'react';
import { cn } from '../../lib/utils';

interface SectionIntroProps {
    title: string;
    description: string;
    className?: string;
}

/**
 * Titular + una línea que explica qué es esta pantalla y qué se puede hacer aquí.
 * Es el mismo patrón de «Historias y saberes»: ayuda a quien entra por primera vez sin ocupar una portada.
 */
export const SectionIntro: React.FC<SectionIntroProps> = ({ title, description, className }) => (
    <header className={cn('mb-4', className)}>
        <h2 className="text-title">{title}</h2>
        <p className="mt-1 text-pretty text-label text-muted-foreground">{description}</p>
    </header>
);
