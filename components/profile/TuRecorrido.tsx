import React, { useEffect, useMemo, useState } from 'react';
import { Footprints, BookOpen, MessageSquareHeart, Gamepad2, ArrowRight } from 'lucide-react';
import { useI18n } from '../../i18n';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';
import { recorridoService, type RecorridoData, type RecorridoVerb } from '../../services/recorrido.service';
import type { ActivePanelType } from '../../types';

interface TuRecorridoProps {
  userId: string;
  reviewsCount: number;
  favoritesCount: number;
  onNavigate: (panel: ActivePanelType) => void;
}

const VERB_ICON: Record<RecorridoVerb, React.ElementType> = {
  recorrer: Footprints,
  aprender: BookOpen,
  participar: MessageSquareHeart,
  jugar: Gamepad2,
};

const VERB_PANEL: Record<RecorridoVerb, ActivePanelType> = {
  recorrer: 'rutas',
  aprender: 'aprender',
  participar: 'explorar',
  jugar: 'juegos',
};

/** Orden de desempate para sugerir el siguiente paso: primero lo más rápido de probar. */
const NEXT_ORDER: RecorridoVerb[] = ['aprender', 'recorrer', 'participar', 'jugar'];

/**
 * «Tu recorrido»: el crecimiento propio por verbo (recorrer, aprender, participar, jugar),
 * con la semana en curso y un siguiente paso. No compara con nadie.
 */
export const TuRecorrido: React.FC<TuRecorridoProps> = ({ userId, reviewsCount, favoritesCount, onNavigate }) => {
  const { t } = useI18n();
  const [data, setData] = useState<RecorridoData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void recorridoService.get(userId).then((result) => {
      if (!alive) return;
      setData(result);
      setLoading(false);
    });
    return () => { alive = false; };
  }, [userId, reviewsCount, favoritesCount]);

  const cards = useMemo(() => {
    if (!data) return [];
    const r = data.recorrer;
    const a = data.aprender;
    return [
      {
        verb: 'recorrer' as const,
        value: r.stopsVisited,
        label: t('recorrido.stops'),
        detail: r.routesCompleted === 1 ? t('recorrido.routesDoneOne') : t('recorrido.routesDone', { n: r.routesCompleted }),
      },
      {
        verb: 'aprender' as const,
        value: a.wordsDiscovered,
        label: t('recorrido.words'),
        detail: a.topicsPracticed === 1 ? t('recorrido.topicsOne') : t('recorrido.topics', { n: a.topicsPracticed }),
      },
      {
        verb: 'participar' as const,
        value: reviewsCount,
        label: t('recorrido.reviews'),
        detail: t('recorrido.favsAndSubs', { f: favoritesCount, s: data.participar.submissions }),
      },
      {
        verb: 'jugar' as const,
        value: data.jugar.sessions,
        label: t('recorrido.games'),
        detail: data.jugar.bestStreak > 0 ? t('recorrido.bestStreak', { n: data.jugar.bestStreak }) : t('recorrido.noStreak'),
      },
    ];
  }, [data, reviewsCount, favoritesCount, t]);

  if (loading) {
    return (
      <section aria-busy="true" className="space-y-3">
        <div className="h-5 w-40 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted/60" />)}
        </div>
      </section>
    );
  }
  if (!data) return null;

  const weekActions = Object.values(data.week).reduce((sum, n) => sum + n, 0);
  const nextVerb = [...NEXT_ORDER].sort((x, y) => {
    const vx = cards.find((c) => c.verb === x)?.value ?? 0;
    const vy = cards.find((c) => c.verb === y)?.value ?? 0;
    return vx - vy || NEXT_ORDER.indexOf(x) - NEXT_ORDER.indexOf(y);
  })[0];
  const nextCopy: Record<RecorridoVerb, { text: string; cta: string }> = {
    aprender: { text: t('recorrido.nextAprender'), cta: t('recorrido.ctaAprender') },
    recorrer: { text: t('recorrido.nextRecorrer'), cta: t('recorrido.ctaRecorrer') },
    participar: { text: t('recorrido.nextParticipar'), cta: t('recorrido.ctaParticipar') },
    jugar: { text: t('recorrido.nextJugar'), cta: t('recorrido.ctaJugar') },
  };

  return (
    <section aria-labelledby="tu-recorrido-title" className="space-y-4">
      <header>
        <h2 id="tu-recorrido-title" className="font-heading text-title font-semibold text-foreground">{t('recorrido.title')}</h2>
        <p className="mt-0.5 text-label text-muted-foreground">{t('recorrido.subtitle')}</p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-accent px-4 py-3">
        <div className="min-w-0">
          <p className="type-overline text-primary">{t('recorrido.thisWeek')}</p>
          <p className="text-label font-semibold text-foreground">
            {weekActions === 0 ? t('recorrido.weekEmpty') : weekActions === 1 ? t('recorrido.weekOne') : t('recorrido.weekMany', { n: weekActions })}
          </p>
        </div>
        {data.weekXp > 0 && (
          <span className="shrink-0 rounded-full bg-card px-3 py-1 text-label font-bold text-primary shadow-sm">{t('recorrido.xp', { n: data.weekXp })}</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((card) => {
          const Icon = VERB_ICON[card.verb];
          const weekCount = data.week[card.verb];
          return (
            <article key={card.verb} className="flex min-w-0 flex-col gap-1.5 rounded-2xl bg-card p-4 shadow-sm dark:border">
              <div className="flex items-center justify-between gap-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-primary"><Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden /></span>
                {weekCount > 0 && <span title={t('recorrido.plusWeekHint', { n: weekCount })} className="whitespace-nowrap rounded-full bg-accent px-2.5 py-0.5 text-caption font-semibold text-primary">{t('recorrido.plusWeek', { n: weekCount })}<span className="sr-only"> {t('recorrido.thisWeek')}</span></span>}
              </div>
              <p className="type-overline mt-1 text-muted-foreground">{t(`recorrido.${card.verb}`)}</p>
              <p className="font-heading text-[1.75rem] font-semibold leading-none text-foreground">{card.value}</p>
              <p className="text-label text-foreground">{card.label}</p>
              <p className="text-caption text-muted-foreground">{card.detail}</p>
            </article>
          );
        })}
      </div>

      <div className={cn('flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between')}>
        <div className="min-w-0">
          <p className="type-overline text-primary">{t('recorrido.nextTitle')}</p>
          <p className="mt-0.5 text-label text-foreground">{nextCopy[nextVerb].text}</p>
        </div>
        <Button className="shrink-0 rounded-full" onClick={() => onNavigate(VERB_PANEL[nextVerb])}>
          {nextCopy[nextVerb].cta} <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
        </Button>
      </div>
    </section>
  );
};
