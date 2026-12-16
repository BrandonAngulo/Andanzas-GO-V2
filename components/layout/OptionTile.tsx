import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface OptionTileProps {
  icon: LucideIcon;
  title: string;
  hint: string;
  onClick: () => void;
  tone?: 'ink';
  active?: boolean;
  className?: string;
}

/**
 * Opción grande de una pantalla de decisión («Hoy», «Aprender»…): una acción y una línea de adelanto
 * con datos reales. Mismo patrón en toda la app.
 */
export const OptionTile: React.FC<OptionTileProps> = ({ icon: Icon, title, hint, onClick, tone, active, className }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      'group flex min-h-[8.5rem] flex-col justify-between rounded-[1.25rem] p-4 text-left transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:min-h-[7rem]',
      tone === 'ink' ? 'bg-ink text-ink-foreground' : 'border border-transparent bg-card text-foreground shadow-sm hover:shadow-md dark:border-border',
      active && 'ring-2 ring-primary ring-offset-2',
      className,
    )}
  >
    <span className={cn('grid h-11 w-11 place-items-center rounded-full', tone === 'ink' ? 'bg-white/15 text-ink-foreground' : 'bg-accent text-primary')}>
      <Icon className="h-5 w-5" aria-hidden />
    </span>
    <span className="mt-4 block">
      <span className="block font-heading text-[1.0625rem] font-semibold leading-tight">{title}</span>
      <span className={cn('mt-1 line-clamp-2 block text-caption', tone === 'ink' ? 'text-ink-foreground/75' : 'text-muted-foreground')}>{hint}</span>
    </span>
  </button>
);
