import React from 'react';
import { cn } from '../../lib/utils';

import { useI18n } from '../../i18n';
/**
 * Etiqueta «Qué ganás»: siempre igual en toda la app.
 * punto verde = XP (nivel) · dorado = Andas (canjeables) · cuadrado oscuro = sello · gris = monedas del juego.
 * Solo se muestran recompensas que existen de verdad; si una actividad no da nada, no lleva etiqueta.
 */
export type RewardKind = 'xp' | 'andas' | 'sello' | 'monedas';

export interface RewardItem {
  kind: RewardKind;
  label: string;
}

const DOT: Record<RewardKind, string> = {
  xp: 'bg-primary rounded-full',
  andas: 'bg-gold rounded-full',
  sello: 'bg-foreground rounded-[2px]',
  monedas: 'bg-muted-foreground/50 rounded-full',
};

export const RewardTags: React.FC<{ items: RewardItem[]; className?: string }> = ({ items, className }) => {
    const { t } = useI18n();
  if (!items.length) return null;
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-3 gap-y-1', className)} aria-label={t('rating.queGanas2ca')}>
      {items.map((it) => (
        <li key={`${it.kind}-${it.label}`} className="inline-flex items-center gap-1.5 text-caption font-semibold text-muted-foreground">
          <span className={cn('h-[7px] w-[7px] shrink-0', DOT[it.kind])} aria-hidden="true" />
          {it.label}
        </li>
      ))}
    </ul>
  );
};
