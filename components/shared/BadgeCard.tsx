import type { Insignia } from '../../types';
import { cn, getTranslated } from '../../lib/utils';
import { useI18n } from '../../i18n';
import { AchievementEmblem } from './AchievementEmblem';
import { getBadgeTierLabel, getBadgeVisual } from '../../lib/badge-system';

interface BadgeCardProps {
  insignia: Insignia;
  obtenida: boolean;
  compact?: boolean;
  onSelect?: (insignia: Insignia) => void;
}

export function BadgeCard({
  insignia,
  obtenida,
  compact = false,
  onSelect,
}: BadgeCardProps): JSX.Element {
  const { t, language } = useI18n();
  const visual = getBadgeVisual(insignia);
  const tierLabel = getBadgeTierLabel(insignia.tier);
  const name = getTranslated(insignia, 'nombre', language);

  if (compact) {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-card p-3 shadow-sm dark:border">
        <AchievementEmblem insignia={insignia} obtained={obtenida} size={64} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{obtenida ? t('badge.conseguidaed3') : visual.ruleLabel}</p>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect?.(insignia)}
      aria-label={`Ver detalles de la insignia ${name}`}
      className={cn(
        'group relative flex w-full flex-col items-center rounded-xl bg-card p-4 text-center shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:border',
        !obtenida && 'opacity-90',
      )}
    >
      <span className="sr-only">{obtenida ? t('badge.conseguidaed3') : t('badge.porDescubrir663')}</span>
      <AchievementEmblem insignia={insignia} obtained={obtenida} size={96} className="mb-3" />
      <h3 className="line-clamp-2 text-balance font-heading text-[0.9375rem] font-semibold leading-tight text-foreground">{name}</h3>
      <p className="mt-1 text-caption text-muted-foreground">
        {tierLabel ? `Nivel ${insignia.tier} · ${tierLabel}` : visual.groupLabel}
      </p>
      {!obtenida && <p className="mt-0.5 text-caption text-muted-foreground">{visual.ruleLabel}</p>}
    </button>
  );
}
