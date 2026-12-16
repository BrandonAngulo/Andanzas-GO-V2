import React, { useState } from 'react';
import { CalendarDays, ChevronDown, Star } from 'lucide-react';
import type { Site } from '../../types';
import type { Imperdible } from '../../lib/imperdibles';
import { getCategoryMetaByKey, getCategoryKey } from '../../lib/categories';
import { getTranslated } from '../../lib/utils';
import { LazyImage } from '../ui/lazy-image';
import { imagePositionStyle } from '../shared/ImagePositioner';

interface ImperdiblesStripProps {
  picks: Imperdible[];
  language: 'es' | 'en';
  onPick: (site: Site) => void;
  /** Avisa si la lista lateral está abierta (para que otros controles del mapa se aparten). */
  onOpenChange?: (open: boolean) => void;
}

/**
 * «Imperdibles de la semana» sobre el mapa. Celular: fila de tarjetas abajo. PC: lista en el costado izquierdo.
 * Tocar una tarjeta lleva el mapa al lugar y abre su detalle.
 */
export const ImperdiblesStrip: React.FC<ImperdiblesStripProps> = ({ picks, language, onPick, onOpenChange }) => {
  const [open, setOpen] = useState(true);
  React.useEffect(() => { onOpenChange?.(open); }, [open, onOpenChange]);
  const es = language === 'es';
  if (!picks.length) return null;
  const title = es ? 'Imperdibles de la semana' : 'This week’s must-sees';

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="pointer-events-auto absolute bottom-4 left-3 z-[11] hidden items-center gap-2 rounded-full border bg-card px-4 py-2.5 text-label font-semibold shadow-md hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-md:flex md:bottom-auto md:top-[7rem] md:flex"
      >
        <Star className="h-4 w-4 fill-gold text-gold" aria-hidden="true" /> {title}
      </button>
    );
  }

  return (
    <section
      aria-label={title}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[11] md:inset-x-auto md:bottom-16 md:left-3 md:top-[7rem] md:w-72"
    >
      <div className="pointer-events-auto flex h-full flex-col rounded-t-3xl border border-b-0 bg-background/95 pb-3 pt-2 shadow-lg backdrop-blur md:rounded-3xl md:border-b md:pb-2">
        <div className="flex items-center justify-between gap-2 px-4 pb-2">
          <h3 className="flex items-center gap-2 text-label font-semibold">
            <Star className="h-4 w-4 fill-gold text-gold" aria-hidden="true" /> {title}
          </h3>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={es ? 'Ocultar imperdibles' : 'Hide must-sees'}
            className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronDown className="h-4 w-4 md:-rotate-90" aria-hidden="true" />
          </button>
        </div>
        <ul className="flex snap-x snap-mandatory gap-2 overflow-x-auto px-3 pb-1 scrollbar-none md:flex-1 md:snap-none md:flex-col md:overflow-y-auto md:overflow-x-hidden">
          {picks.map(({ site, categoryKey, event, reason }) => {
            const meta = getCategoryMetaByKey(categoryKey);
            return (
              <li key={site.id} className="w-[15.5rem] shrink-0 snap-start md:w-auto md:shrink">
                <button
                  type="button"
                  onClick={() => onPick(site)}
                  className="flex w-full items-center gap-3 rounded-2xl border bg-card p-2 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <LazyImage
                    src={site.logoUrl} tint={getCategoryKey(site.tipo)}
                    alt=""
                    textFallback={site.nombre}
                    className="h-16 w-16 shrink-0 rounded-xl bg-muted object-cover"
                    style={imagePositionStyle(site.image_position)}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-caption font-semibold" style={{ color: meta.color }}>
                      <meta.icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="truncate">{es ? meta.es : meta.en}</span>
                    </span>
                    <span className="line-clamp-1 block text-label font-semibold">{getTranslated(site, 'nombre', language)}</span>
                    {event ? (
                      <span className="flex items-center gap-1 text-caption text-primary">
                        <CalendarDays className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="line-clamp-1">{es ? 'Esta semana: ' : 'This week: '}{reason}</span>
                      </span>
                    ) : (
                      reason && <span className="line-clamp-2 block text-caption text-muted-foreground max-md:hidden">{reason}</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default ImperdiblesStrip;
