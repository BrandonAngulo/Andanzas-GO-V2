import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronUp, MapPin, Navigation, Star, X } from 'lucide-react';
import type { Site } from '../../types';
import type { Imperdible } from '../../lib/imperdibles';
import { getCategoryKey, getCategoryMeta } from '../../lib/categories';
import { getTranslated, cn } from '../../lib/utils';
import { getSiteImage } from '../../lib/route-media';
import { LazyImage } from '../ui/lazy-image';
import { Button } from '../ui/button';
import { imagePositionStyle } from '../shared/ImagePositioner';

type Snap = 'peek' | 'half' | 'full';
const ORDER: Snap[] = ['peek', 'half', 'full'];

interface MapSheetProps {
  /** Imperdibles de la semana (ya filtrados por lo visible). */
  picks?: Imperdible[];
  /** Sitios visibles en el mapa (respetan filtros). */
  sites: Site[];
  /** Sitio elegido en el mapa: la hoja pasa a mostrar su ficha. */
  selected: Site | null;
  language: 'es' | 'en';
  /** Elegir un sitio de una lista: el mapa lo enfoca y la hoja muestra su ficha. */
  onPick: (site: Site) => void;
  onCloseSelected: () => void;
  onOpenDetail: (site: Site) => void;
}

const SiteRow: React.FC<{ site: Site; language: 'es' | 'en'; note?: string; onPick: (s: Site) => void }> = ({ site, language, note, onPick }) => {
  const es = language === 'es';
  const meta = getCategoryMeta(site.tipo);
  return (
    <button
      type="button"
      onClick={() => onPick(site)}
      className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <LazyImage
        src={site.logoUrl}
        tint={getCategoryKey(site.tipo)}
        alt=""
        textFallback={site.nombre}
        className="h-12 w-12 shrink-0 rounded-xl bg-muted object-cover"
        style={imagePositionStyle(site.image_position)}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-caption font-semibold" style={{ color: meta.color }}>
          <meta.icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{es ? meta.es : meta.en}</span>
        </span>
        <span className="line-clamp-1 block text-label font-semibold">{getTranslated(site, 'nombre', language)}</span>
        {note && (
          <span className="flex items-center gap-1 text-caption text-primary">
            <CalendarDays className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="line-clamp-1">{note}</span>
          </span>
        )}
      </span>
    </button>
  );
};

/**
 * Hoja única del mapa. Celular: se arrastra entre tres alturas (cerrada, media, completa). PC: panel fijo a la izquierda.
 * Sin selección muestra los imperdibles y los sitios del mapa; con un sitio elegido muestra su ficha.
 * Es la única capa inferior del mapa: nada más se abre debajo ni encima de ella.
 */
export const MapSheet: React.FC<MapSheetProps> = ({ picks, sites, selected, language, onPick, onCloseSelected, onOpenDetail }) => {
  const es = language === 'es';
  const [snap, setSnap] = useState<Snap>('peek');
  const drag = useRef<{ y: number } | null>(null);

  // Al elegir un sitio la hoja sube a media altura; al cerrarlo vuelve a la altura cerrada.
  const selectedId = selected?.id;
  useEffect(() => {
    setSnap(selectedId ? 'half' : 'peek');
  }, [selectedId]);

  const rest = useMemo(() => {
    const pickIds = new Set((picks ?? []).map((p) => p.site.id));
    return [...sites]
      .filter((s) => !pickIds.has(s.id))
      .sort((a, b) => (b.rating || 0) - (a.rating || 0) || a.nombre.localeCompare(b.nombre, 'es'))
      .slice(0, 60);
  }, [sites, picks]);

  const step = (dir: 1 | -1) => setSnap((s) => ORDER[Math.max(0, Math.min(ORDER.length - 1, ORDER.indexOf(s) + dir))]);
  const toggle = () => setSnap((s) => (s === 'peek' ? 'half' : s === 'half' ? 'peek' : 'half'));

  const dragHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if ((e.target as HTMLElement).closest('[data-nodrag]')) return;
      drag.current = { y: e.clientY };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      const d = drag.current;
      drag.current = null;
      if (!d) return;
      const dy = e.clientY - d.y;
      // Arrastrar sube o baja la hoja; un toque la abre o la cierra.
      if (Math.abs(dy) > 24) step(dy < 0 ? 1 : -1);
      else toggle();
    },
    onPointerCancel: () => {
      drag.current = null;
    },
  };
  // Con teclado el botón se activa con Enter/Espacio (detail 0); el toque con el dedo lo maneja el puntero.
  const onHeaderClick = (e: React.MouseEvent) => {
    if (e.detail === 0) toggle();
  };

  const hasPicks = !!picks?.length;
  if (!selected && !hasPicks && sites.length === 0) return null;
  const title = hasPicks ? (es ? 'Imperdibles de la semana' : 'This week’s must-sees') : es ? 'Sitios en el mapa' : 'Sites on the map';
  const count = es ? `${sites.length} sitios` : `${sites.length} sites`;
  const selMeta = selected ? getCategoryMeta(selected.tipo) : null;

  return (
    <section
      aria-label={selected ? getTranslated(selected, 'nombre', language) : title}
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-0 z-[11] flex flex-col transition-[height] duration-300 ease-out',
        'md:inset-x-auto md:bottom-auto md:left-3 md:top-[4.75rem] md:h-auto md:w-80',
        snap === 'full' ? 'md:max-h-[calc(100%-6rem)]' : 'md:max-h-[min(26rem,calc(100%-6rem))]',
        snap === 'peek' && 'h-[4.5rem]',
        snap === 'half' && 'h-[46%]',
        snap === 'full' && 'h-[calc(100%-8.5rem)]'
      )}
    >
      <div className="pointer-events-auto flex min-h-0 flex-1 flex-col rounded-t-3xl border border-b-0 bg-background/97 shadow-lg backdrop-blur md:rounded-3xl md:border-b">
        <div
          className="touch-none select-none px-4 pb-2 pt-2 md:touch-auto"
          {...dragHandlers}
        >
          <span className="mx-auto mb-2 block h-1 w-9 rounded-full bg-border md:hidden" aria-hidden="true" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onHeaderClick}
              aria-expanded={snap !== 'peek'}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {selected && selMeta ? (
                <>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-card" style={{ backgroundColor: selMeta.color }}>
                    <selMeta.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-1 block text-label font-semibold">{getTranslated(selected, 'nombre', language)}</span>
                    <span className="block text-caption text-muted-foreground">{es ? selMeta.es : selMeta.en}</span>
                  </span>
                </>
              ) : (
                <>
                  {hasPicks ? <Star className="h-4 w-4 shrink-0 fill-gold text-gold" aria-hidden="true" /> : <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-label font-semibold">{title}</span>
                  </span>
                  <span className="shrink-0 text-caption text-muted-foreground">{count}</span>
                  <ChevronUp className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', snap !== 'peek' && 'rotate-180')} aria-hidden="true" />
                </>
              )}
            </button>
            {selected && (
              <button
                type="button"
                data-nodrag
                onClick={onCloseSelected}
                aria-label={es ? 'Cerrar' : 'Close'}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4', snap === 'peek' && 'hidden')}>
          {selected ? (
            <div className="space-y-3 px-1">
              <div className="relative h-28 w-full overflow-hidden rounded-2xl bg-muted">
                <LazyImage
                  src={getSiteImage(selected)}
                  tint={getCategoryKey(selected.tipo)}
                  alt={selected.nombre}
                  textFallback={selected.nombre}
                  className="h-full w-full object-cover"
                  style={imagePositionStyle(selected.image_position)}
                />
                {!!selected.rating && (
                  <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-ink/80 px-2 py-0.5 text-caption font-semibold text-ink-foreground">
                    <Star className="h-3 w-3 fill-current text-gold" aria-hidden="true" />
                    {selected.rating}
                  </span>
                )}
              </div>
              <p className="line-clamp-3 text-label text-muted-foreground">{getTranslated(selected, 'descripcion', language)}</p>
              <div className="flex gap-2">
                <Button className="flex-1 rounded-full" onClick={() => onOpenDetail(selected)}>
                  {es ? 'Ver detalles' : 'See details'}
                </Button>
                {Number.isFinite(selected.lat) && Number.isFinite(selected.lng) && (
                  <Button asChild variant="secondary" className="rounded-full">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Navigation className="h-4 w-4" aria-hidden="true" /> {es ? 'Cómo llegar' : 'Directions'}
                    </a>
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {(picks ?? []).map(({ site, event, reason }) => (
                <SiteRow key={site.id} site={site} language={language} note={event ? `${es ? 'Esta semana: ' : 'This week: '}${reason}` : undefined} onPick={onPick} />
              ))}
              {rest.length > 0 && (
                <div className={cn(snap === 'full' ? 'block' : 'hidden')}>
                  <p className="type-overline px-2 pb-1 pt-3 text-muted-foreground">{es ? 'Más sitios en el mapa' : 'More sites on the map'}</p>
                  {rest.map((site) => (
                    <SiteRow key={site.id} site={site} language={language} onPick={onPick} />
                  ))}
                </div>
              )}
              {rest.length > 0 && snap !== 'full' && (
                <button
                  type="button"
                  onClick={() => setSnap('full')}
                  className="mt-1 w-full rounded-2xl px-3 py-2 text-center text-label font-semibold text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {es ? `Ver los ${sites.length} sitios del mapa` : `See all ${sites.length} sites on the map`}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default MapSheet;
