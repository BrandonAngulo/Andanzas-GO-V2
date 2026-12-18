import React from 'react';
import { Palette } from 'lucide-react';
import { useI18n } from '../../i18n';
import { cn } from '../../lib/utils';
import { isArtisticRecreation } from '../../lib/tints';

interface RecreationBadgeProps {
  /** Texto de crédito de la imagen (columna image_credit). El aviso solo aparece si indica ilustración/recreación. */
  credit?: string | null;
  /** 'full': aviso completo con aclaración (detalle). 'compact': etiqueta corta para tarjetas. */
  variant?: 'full' | 'compact';
  className?: string;
}

/**
 * Aviso sobre las imágenes que son recreaciones artísticas y no fotos reales del lugar,
 * para que nadie las confunda con cómo se ve hoy el sitio.
 */
export const RecreationBadge: React.FC<RecreationBadgeProps> = ({ credit, variant = 'compact', className }) => {
  const { t } = useI18n();
  if (!isArtisticRecreation(credit)) return null;
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1 rounded-full bg-ink/80 px-2 py-0.5 text-caption font-semibold text-ink-foreground',
        className,
      )}
      title={credit ? `${t('art.notRealPhoto')} · ${credit}` : t('art.notRealPhoto')}
    >
      <Palette className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{variant === 'full' ? t('art.recreationFull') : t('art.recreation')}</span>
    </span>
  );
};
