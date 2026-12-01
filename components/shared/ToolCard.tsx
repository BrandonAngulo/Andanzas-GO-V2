import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ToolCardProps {
    icon: LucideIcon;
    title: string;
    description: string;
    cta: string;
    onClick: () => void;
    /** Ilustración opcional a la derecha. */
    image?: string;
    className?: string;
}

/** Tarjeta de herramienta/entrada ilustrada: una sola superficie de tinta con la ilustración de fondo. */
export const ToolCard: React.FC<ToolCardProps> = ({ icon: Icon, title, description, cta, onClick, image, className }) => (
    <button
        type="button"
        onClick={onClick}
        className={cn(
            'group relative isolate min-h-[12rem] overflow-hidden rounded-2xl border bg-ink text-left text-ink-foreground shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            className
        )}
    >
        {image && (
            <img
                src={image}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
            />
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/10" />
        <div className="relative z-10 flex min-h-[12rem] max-w-[65%] flex-col items-start p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 text-gold">
                <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-heading">{title}</h3>
            <p className="mt-1 text-label text-ink-foreground/80">{description}</p>
            <span className="mt-auto inline-flex items-center gap-1 pt-3 text-label font-semibold text-gold">
                {cta}
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
        </div>
    </button>
);
