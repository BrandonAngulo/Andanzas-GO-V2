import React, { useState, useMemo } from 'react';
import { Evento, Site } from '../../types';
import { imagePositionStyle } from '../shared/ImagePositioner';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { StickyToolbar } from '../ui/sticky-toolbar';
import { useI18n } from '../../i18n';
import { getTranslated, cn, getMacroCategory } from '../../lib/utils';
import { getCategoryMeta, getCategoryKey } from '../../lib/categories';
import { likedCategories } from '../../lib/hoy';
import { useUserData } from '../../contexts/UserDataContext';
import { formatEventPrice } from '../../lib/event-price';
import { Calendar, MapPin, Search, X } from 'lucide-react';
import { LazyImage } from '../ui/lazy-image';
import { DEFAULT_EVENT_IMAGE } from '../../lib/route-media';
import { FilterButton, ActiveFilterTags, FilterTag } from '../shared/FilterToolbar';
import PublicaCta, { PublicaPill } from '../shared/PublicaCta';
import { SectionIntro } from '../ui/SectionIntro';
import { isEventOver, eventOverlapsDays } from '../../lib/event-time';

interface EventosPanelProps {
  eventos: Evento[];
  query: string;
  sites: Site[];
  onOpenEvent: (event: Evento) => void;
  /** Evento abierto en el panel de detalle (PC: lista | detalle): se marca en la lista. */
  selectedId?: string;
  onQueryChange?: (q: string) => void;
  /** Abre «Publicá en Andanzas». */
  onPublish?: () => void;
}

const ALL_TYPES = 'Todos los tipos';

const getEventCategory = (event: Evento, sites: Site[], language: 'es' | 'en'): string => {
  let site = sites.find(s => s.id === event.siteId);
  if (!site && event.lugar) {
    site = sites.find(s => s.nombre === event.lugar || s.nombre_en === event.lugar_en);
  }
  return site ? getMacroCategory(getTranslated(site, 'tipo', language) as string, language) : (language === 'es' ? 'Evento' : 'Event');
};

const startOfDay = (d: Date) => {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/** Una actividad en una fila compacta: hora, título, lugar, precio y miniatura. El día lo da el encabezado del grupo. */
const EventRow: React.FC<{ event: Evento; sites: Site[]; onOpenEvent: (event: Evento) => void; selected?: boolean }> = ({ event, sites, onOpenEvent, selected }) => {
  const { language } = useI18n();
  const es = language === 'es';
  const dateObj = new Date(event.fecha);
  const locale = es ? 'es-CO' : 'en-US';
  const [time, period] = dateObj
    .toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', hour12: true })
    .replace(/\s?([ap])\.?\s?m\.?/i, ' $1m')
    .split(' ');
  const category = getEventCategory(event, sites, language);
  const meta = getCategoryMeta(category);
  const price = formatEventPrice(event, language);
  const isPast = isEventOver(event);
  const fromAndanzas = event.organizer === 'Andanzas Centro Cultural';

  return (
    <button
      type="button"
      onClick={() => onOpenEvent(event)}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'group flex w-full items-center gap-3 rounded-2xl p-2.5 text-left shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border',
        'bg-card',
        selected && 'ring-2 ring-primary',
        isPast && 'opacity-70'
      )}
    >
      <span className="flex w-12 shrink-0 flex-col items-center leading-tight" aria-label={dateObj.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}>
        <span className="text-heading font-bold tabular-nums">{time}</span>
        <span className="text-caption font-medium uppercase text-muted-foreground">{period}</span>
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-caption font-semibold" style={{ color: meta.color }}>
          <meta.icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{category}</span>
          {fromAndanzas && <span className="shrink-0 rounded-full bg-gold/25 px-2 py-0.5 text-foreground">Centro Cultural</span>}
          {isPast && <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-muted-foreground">{es ? 'Pasado' : 'Past'}</span>}
        </span>
        <span className="line-clamp-2 font-heading text-label font-semibold leading-snug group-hover:text-primary">{getTranslated(event, 'titulo', language)}</span>
        <span className="mt-0.5 flex items-center gap-x-2 text-caption text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/70" aria-hidden="true" />
          <span className="line-clamp-1">{getTranslated(event, 'lugar', language)}</span>
          {price && (
            <span className={cn('shrink-0 font-semibold', event.is_free ? 'text-success' : 'text-foreground')}>· {price}</span>
          )}
        </span>
      </span>

      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-muted">
        {event.img ? (
          <LazyImage src={event.img} fallbackSrc={DEFAULT_EVENT_IMAGE} alt="" className="h-full w-full object-cover" style={imagePositionStyle(event.image_position)} />
        ) : (
          <span className="grid h-full w-full place-items-center bg-primary/10 text-primary/40">
            <Calendar className="h-6 w-6" aria-hidden="true" />
          </span>
        )}
      </span>
    </button>
  );
};

const EventosPanel: React.FC<EventosPanelProps> = ({ eventos, query, sites, onOpenEvent, selectedId, onPublish }) => {
  const { t, language } = useI18n();
  const es = language === 'es';
  const { userProfile } = useUserData();
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL_TYPES);
  const [specificDate, setSpecificDate] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [showPast, setShowPast] = useState(false); // los eventos vencidos no se muestran salvo que se pida
  // En celular no hay buscador en el encabezado: la Agenda trae el suyo. En PC se sigue usando el del encabezado (`query`).
  const [search, setSearch] = useState('');
  const term = (search || query || '').trim();
  const activeFilterCount = (specificDate ? 1 : 0) + (categoryFilter !== ALL_TYPES ? 1 : 0);

  // Un evento vence al terminar su día: los de hoy siguen visibles hasta medianoche.
  const isExpired = (e: Evento) => isEventOver(e);
  // El conteo respeta la búsqueda, para que «Ver eventos pasados (N)» coincida con lo que aparece al abrirlo.
  const matchesTerm = (e: Evento) => {
    if (!term) return true;
    const q = term.toLowerCase();
    return (getTranslated(e, 'titulo', language) as string)?.toLowerCase().includes(q) ||
      (getTranslated(e, 'lugar', language) as string)?.toLowerCase().includes(q) ||
      (getTranslated(e, 'descripcion', language) as string)?.toLowerCase().includes(q) ||
      (e.organizer ?? '').toLowerCase().includes(q);
  };
  const expiredCount = useMemo(() => eventos.filter(e => isExpired(e) && matchesTerm(e)).length, [eventos, term, language]);
  const hasUpcoming = useMemo(() => eventos.some(e => !isExpired(e)), [eventos]);

  const eventCategories = useMemo(() => {
    const categories = new Set<string>();
    eventos.forEach(event => categories.add(getEventCategory(event, sites, language)));
    return Array.from(categories).sort();
  }, [eventos, sites, language]);

  const filteredEvents = useMemo(() => {
    let result = [...eventos];
    const now = new Date();
    const todayStart = startOfDay(now);
    const nextWeek = new Date(todayStart);
    nextWeek.setDate(nextWeek.getDate() + 7);

    if (term) {
      const q = term.toLowerCase();
      result = result.filter(e =>
        (getTranslated(e, 'titulo', language) as string)?.toLowerCase().includes(q) ||
        (getTranslated(e, 'lugar', language) as string)?.toLowerCase().includes(q) ||
        (getTranslated(e, 'descripcion', language) as string)?.toLowerCase().includes(q) ||
        (e.organizer ?? '').toLowerCase().includes(q)
      );
    }

    // Los eventos vencidos se ocultan por defecto (la agenda vieja hace más daño que no tener agenda).
    // Se pueden ver con «Ver eventos pasados» o al buscar una fecha concreta.
    if (!showPast && !specificDate) result = result.filter(e => !isExpired(e));

    if (specificDate) {
      const parts = specificDate.split('-');
      if (parts.length === 3) {
        const specD = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        result = result.filter(e => eventOverlapsDays(e, specD));
      }
    } else if (dateFilter === 'today') {
      // «Hoy» incluye lo que ya empezó y sigue en curso (el alumbrado, una feria, una muestra).
      result = result.filter(e => eventOverlapsDays(e, todayStart));
    } else if (dateFilter === 'week') {
      result = result.filter(e => eventOverlapsDays(e, todayStart, nextWeek));
    }

    if (categoryFilter !== ALL_TYPES) {
      result = result.filter(e => getEventCategory(e, sites, language) === categoryFilter);
    }

    // Próximos primero (el más cercano arriba); los pasados al final (el más reciente primero).
    // Los que ya empezaron y siguen vigentes (el alumbrado, una muestra de varias semanas) van primero.
    const todayMs = startOfDay(now).getTime();
    const rank = (e: Evento) => {
      if (isEventOver(e)) return 2;
      return new Date(e.fecha).getTime() < todayMs ? 0 : 1;
    };
    result.sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      const dateA = new Date(a.fecha).getTime();
      const dateB = new Date(b.fecha).getTime();
      return ra === 2 ? dateB - dateA : dateA - dateB;
    });
    return result;
  }, [eventos, term, dateFilter, categoryFilter, specificDate, language, sites, showPast]);

  // Vitrina: las próximas actividades de Andanzas Centro Cultural van primero cuando no hay filtros.
  const noFilters = !term && dateFilter === 'all' && categoryFilter === ALL_TYPES && !specificDate && !showPast;
  const andanzasEvents = useMemo(
    () => (noFilters ? filteredEvents.filter(e => e.organizer === 'Andanzas Centro Cultural').slice(0, 3) : []),
    [filteredEvents, noFilters],
  );
  const listEvents = useMemo(
    () => (andanzasEvents.length ? filteredEvents.filter(e => !andanzasEvents.includes(e)) : filteredEvents),
    [filteredEvents, andanzasEvents],
  );

  // Agrupa por día: «Hoy», «Mañana» o «jueves 18 de diciembre». Los vencidos van en un solo grupo al final.
  const groups = useMemo(() => {
    const today = startOfDay(new Date());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const locale = es ? 'es-CO' : 'en-US';
    const out: { key: string; label: string; events: Evento[] }[] = [];
    listEvents.forEach(e => {
      const past = isEventOver(e);
      // Una muestra de varios días que ya empezó y sigue vigente va en su propio grupo, «En curso», arriba.
      const start = new Date(e.fecha);
      const ongoing = !past && startOfDay(start).getTime() < today.getTime();
      const d = start;
      const key = past ? 'past' : ongoing ? 'ongoing' : dayKey(d);
      let g = out.find(x => x.key === key);
      if (!g) {
        let label: string;
        if (past) label = es ? 'Eventos pasados' : 'Past events';
        else if (ongoing) label = es ? 'En curso' : 'Happening now';
        else if (dayKey(d) === dayKey(today)) label = es ? 'Hoy' : 'Today';
        else if (dayKey(d) === dayKey(tomorrow)) label = es ? 'Mañana' : 'Tomorrow';
        else {
          label = d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
          label = label.charAt(0).toUpperCase() + label.slice(1);
        }
        g = { key, label, events: [] };
        out.push(g);
      }
      g.events.push(e);
    });
    // Los gustos solo desempatan dentro del MISMO día: lo que le gusta a la persona va antes que lo demás de ese día.
    // El orden entre días (y «En curso» / «Pasados») no cambia nunca; el ordenamiento es estable, así que el resto
    // conserva su hora.
    const liked = likedCategories(userProfile?.interests);
    if (liked.size) {
      const likes = (e: Evento) => {
        const site = sites.find(s => s.id === e.siteId) ?? (e.lugar ? sites.find(s => s.nombre === e.lugar) : undefined);
        return site && liked.has(getCategoryKey(site.tipo)) ? 1 : 0;
      };
      out.forEach(g => {
        if (g.key === 'past' || g.key === 'ongoing') return;
        g.events.sort((a, b) => likes(b) - likes(a));
      });
    }
    return out;
  }, [listEvents, es, userProfile?.interests, sites]);

  const tags: FilterTag[] = [];
  if (categoryFilter !== ALL_TYPES) tags.push({ key: 'cat', label: categoryFilter, color: getCategoryMeta(categoryFilter).color, onRemove: () => setCategoryFilter(ALL_TYPES) });
  if (specificDate) {
    const [y, m, d] = specificDate.split('-').map(Number);
    tags.push({ key: 'date', label: new Date(y, m - 1, d).toLocaleDateString(es ? 'es-CO' : 'en-US', { day: 'numeric', month: 'short' }), onRemove: () => setSpecificDate('') });
  }
  const clearAll = () => { setCategoryFilter(ALL_TYPES); setSpecificDate(''); };

  const rangeOptions: { id: 'all' | 'today' | 'week'; label: string }[] = [
    { id: 'all', label: es ? 'Todos' : 'All' },
    { id: 'today', label: es ? 'Hoy' : 'Today' },
    { id: 'week', label: es ? 'Semana' : 'Week' },
  ];

  return (
    <ScrollArea className="h-full">
      <div className="mx-auto max-w-[92rem] px-4 pb-10 md:px-6">
        <SectionIntro
          className="pt-3 md:pt-4"
          action={onPublish ? <PublicaPill onOpen={onPublish} /> : undefined}
          title={es ? 'Agenda cultural' : 'Cultural agenda'}
          description={es
            ? 'Lo que pasa en Cali en los próximos días: conciertos, obras, exposiciones y encuentros. Filtrá por fecha para ver qué hay y dónde.'
            : 'What is happening in Cali in the coming days: concerts, plays, exhibitions and gatherings. Filter by date to see what is on and where.'}
        />
        {/* Buscador y filtros pegados arriba: no se pierde la búsqueda al recorrer la agenda. */}
        <StickyToolbar>
        {/* Buscador propio solo en celular (en PC busca el del encabezado). */}
        <div className="relative mb-2 md:hidden">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={es ? 'Buscar en la agenda' : 'Search the agenda'}
            placeholder={es ? 'Buscar eventos, lugares u organizadores' : 'Search events, places or organizers'}
            className="h-11 w-full rounded-full border border-transparent bg-muted pl-10 pr-10 text-label text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:appearance-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={es ? 'Borrar búsqueda' : 'Clear search'}
              className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Barra única: rango de fechas + filtros. Nada de portada ni barra lateral. */}
        <div className="flex items-center gap-2">
          <div role="group" aria-label={es ? 'Cuándo' : 'When'} className="flex min-w-0 flex-1 gap-1 rounded-full bg-muted p-1 md:max-w-md">
            {rangeOptions.map(opt => {
              const active = dateFilter === opt.id && !specificDate;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => { setDateFilter(opt.id); setSpecificDate(''); }}
                  className={cn(
                    'h-9 min-w-0 flex-1 whitespace-nowrap rounded-full px-2 text-label font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <FilterButton label={es ? 'Filtros' : 'Filters'} count={activeFilterCount} open={showFilters} onClick={() => setShowFilters(v => !v)} />
        </div>
        </StickyToolbar>

        {showFilters && (
          <div className="mt-3 rounded-2xl border bg-card p-4 shadow-sm">
            <p className="mb-2 text-label font-semibold text-muted-foreground">{es ? 'Tipo de evento' : 'Event type'}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {eventCategories.map(cat => {
                const active = categoryFilter === cat;
                const meta = getCategoryMeta(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategoryFilter(active ? ALL_TYPES : cat)}
                    className={cn(
                      'flex min-h-11 items-center gap-2 rounded-2xl border px-3 py-2 text-left text-label font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      active ? 'border-transparent text-card' : 'bg-card hover:bg-muted'
                    )}
                    style={active ? { backgroundColor: meta.color } : undefined}
                  >
                    <meta.icon className="h-4 w-4 shrink-0" style={active ? undefined : { color: meta.color }} aria-hidden="true" />
                    <span className="line-clamp-2 leading-tight">{cat}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label htmlFor="agenda-fecha" className="text-label font-semibold text-muted-foreground">{es ? 'Un día en particular' : 'A specific day'}</label>
              <input
                id="agenda-fecha"
                type="date"
                value={specificDate}
                onChange={(e) => { setSpecificDate(e.target.value); setDateFilter('all'); }}
                className="h-11 rounded-xl border border-input bg-muted/50 px-3 text-label focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>
        )}

        {tags.length > 0 && (
          <div className="mt-3">
            <ActiveFilterTags tags={tags} clearLabel={es ? 'Quitar filtros' : 'Clear filters'} removeLabel={es ? 'Quitar' : 'Remove'} onClear={clearAll} />
          </div>
        )}

        {andanzasEvents.length > 0 && (
          <section className="mt-4 rounded-2xl bg-accent p-3" aria-label="Actividades de Andanzas Centro Cultural">
            <h3 className="mb-2 px-1 text-heading">{es ? 'De Andanzas Centro Cultural' : 'From Andanzas Centro Cultural'}</h3>
            <div className="grid grid-cols-1 gap-2 lg:grid-cols-2 2xl:grid-cols-3 [html[data-docked-pane]_&]:grid-cols-1">
              {andanzasEvents.map(event => (
                <EventRow key={event.id} event={event} sites={sites} onOpenEvent={onOpenEvent} selected={selectedId === event.id} />
              ))}
            </div>
          </section>
        )}

        {groups.length > 0 ? (
          groups.map(group => (
            <section key={group.key} className="mt-5" aria-label={group.label}>
              <h3 className="mb-2 px-1 font-heading text-heading font-semibold">{group.label}</h3>
              <div className="grid grid-cols-1 gap-2 lg:grid-cols-2 2xl:grid-cols-3 [html[data-docked-pane]_&]:grid-cols-1">
                {group.events.map(event => (
                  <EventRow key={event.id} event={event} sites={sites} onOpenEvent={onOpenEvent} selected={selectedId === event.id} />
                ))}
              </div>
            </section>
          ))
        ) : andanzasEvents.length === 0 && (
          <div className="mt-6 flex flex-col items-center justify-center space-y-4 rounded-2xl bg-card py-16 text-center text-muted-foreground shadow-sm dark:border">
            <Calendar className="h-14 w-14 text-muted-foreground/30" aria-hidden="true" />
            <div className="space-y-1 px-4">
              {noFilters && !hasUpcoming ? (
                <>
                  <p className="text-lg font-semibold text-foreground">{t('agenda.laAgendaDed5e')}</p>
                  <p className="text-label">{t('agenda.mientrasTantoExploraaed')}</p>
                </>
              ) : (
                <>
                  <p className="text-lg font-semibold text-foreground">{t('agenda.noHayEventosfe9')}</p>
                  <p className="text-label">{t('agenda.intentaCambiandoLas841')}</p>
                </>
              )}
            </div>
            {!(noFilters && !hasUpcoming) && (
              <Button variant="default" className="rounded-xl" onClick={() => { setDateFilter('all'); setCategoryFilter(ALL_TYPES); setSpecificDate(''); }}>
                {t('agenda.limpiarTodosLos3c5')}
              </Button>
            )}
          </div>
        )}

        {expiredCount > 0 && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setShowPast(v => !v)}
              className="text-label font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {showPast ? t('agenda.ocultarEventosPasadosf59') : t('agenda.seePast', { n: expiredCount })}
            </button>
          </div>
        )}

        {onPublish && (
          <PublicaCta className="mt-6" onOpen={onPublish} text={t('publica.proponeUnEvento162')} />
        )}
      </div>
    </ScrollArea>
  );
};

export default EventosPanel;
