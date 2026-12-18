import { CheckCircle2, LockKeyhole, Sparkles } from 'lucide-react';
import type { Insignia } from '../../types';
import { useI18n } from '../../i18n';
import { getTranslated } from '../../lib/utils';
import { DetailPane } from '../ui/detail-pane';
import { AchievementEmblem } from './AchievementEmblem';
import { getBadgeThreshold, getBadgeTierLabel, getBadgeVisual } from '../../lib/badge-system';

interface BadgeDetailDialogProps {
  insignia: Insignia | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  obtenida: boolean;
  progress?: number;
}

export function BadgeDetailDialog({
  insignia,
  open,
  onOpenChange,
  obtenida,
  progress,
}: BadgeDetailDialogProps): JSX.Element | null {
  const { t, language } = useI18n();

  if (!insignia) return null;

  const visual = getBadgeVisual(insignia);
  const threshold = getBadgeThreshold(insignia);
  const current = Math.max(0, progress || 0);
  const progressValue = threshold ? Math.min(current, threshold) : obtenida ? 1 : 0;
  const progressMax = threshold || 1;
  const percentage = Math.round((progressValue / progressMax) * 100);
  const tierLabel = getBadgeTierLabel(insignia.tier);
  const name = getTranslated(insignia, 'nombre', language);

  return (
    <DetailPane open={open} onClose={() => onOpenChange(false)} title="Insignia">
        <div className="flex items-center justify-center bg-accent/60 px-6 pb-6 pt-10">
          <AchievementEmblem insignia={insignia} obtained={obtenida} size={180} />
        </div>

        <div className="px-5 pb-6 pt-5 sm:px-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={obtenida
                ? 'inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-caption font-semibold text-primary'
                : 'inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-caption font-semibold text-muted-foreground'
              }>
                {obtenida ? <CheckCircle2 className="h-3.5 w-3.5" /> : <LockKeyhole className="h-3.5 w-3.5" />}
                {obtenida ? t('badge.conseguidaed3') : t('badge.porDescubrir663')}
              </span>
              {tierLabel && (
                <span className="text-caption font-semibold text-muted-foreground">
                  Nivel {insignia.tier} · {tierLabel}
                </span>
              )}
            </div>
            <h3 className="mt-3 font-heading text-2xl font-semibold leading-tight">
              {name}
            </h3>
            <p className="mt-2 text-label leading-relaxed text-muted-foreground">
              {getTranslated(insignia, 'descripcion', language)}
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="rounded-xl bg-muted p-4">
              <p className="flex items-center gap-1.5 text-caption font-semibold text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                {obtenida ? t('badge.comoLaConseguiste889') : t('badge.comoConseguirlab9d')}
              </p>
              <p className="mt-1.5 text-sm font-semibold leading-snug">{visual.ruleLabel}</p>
            </div>

            {threshold !== undefined && (
              <div className="min-w-[10rem] rounded-xl bg-muted p-4">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">{t('badge.tuProgresod13')}</span>
                  <span>{progressValue} / {threshold}</span>
                </div>
                <div
                  className="h-2.5 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-label={`Progreso para ${name}`}
                  aria-valuemin={0}
                  aria-valuemax={threshold}
                  aria-valuenow={progressValue}
                >
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${percentage}%`,
                      background: 'hsl(var(--primary))',
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
    </DetailPane>
  );
}
