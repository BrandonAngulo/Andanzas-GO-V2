import React, { useMemo, useState, useEffect } from 'react';
import { Site, Evento, CuriousFact, Ruta } from '../../types';
import { curiositiesService } from '../../services/curiosities.service';
import { promotedBannerService, PromotedBanner } from '../../services/banner.service';
import { ScrollArea } from '../ui/scroll-area';
import { StickyToolbar } from '../ui/sticky-toolbar';
import { useI18n } from '../../i18n';
import { getTranslated, getMacroCategory, cn } from '../../lib/utils';
import { LazyImage } from '../ui/lazy-image';
import { RecreationBadge } from '../shared/RecreationBadge';
import { imagePositionStyle } from '../shared/ImagePositioner';
import { FilterButton, ActiveFilterTags, FilterTag } from '../shared/FilterToolbar';
import { Search, X, Accessibility, Ear, Eye, Music, Utensils, Paintbrush, BookOpen, Trees, Landmark, ArrowRight, Sparkles, Library, Route, CalendarDays, Gamepad2, Star } from 'lucide-react';
import { useUserData } from '../../contexts/UserDataContext';
import type { Imperdible } from '../../lib/imperdibles';
import PublicaCta, { PublicaPill } from '../shared/PublicaCta';
import { SectionIntro } from '../ui/SectionIntro';
import { getCategoryMetaByKey, getCategoryKey, getCategoryMeta } from '../../lib/categories';
import { likedCategories } from '../../lib/hoy';

// --- Reusable Card Components for the Feed ---

/** Tarjeta compacta para la cuadrícula de 2 columnas: foto, nombre, categoría y valoración. Toda la tarjeta es el botón. */
const SiteCard: React.FC<{ site: Site; onOpenSite: (site: Site) => void; featured?: boolean; selected?: boolean }> = ({ site, onOpenSite, featured, selected }) => {
  const { language } = useI18n();
  const es = language === 'es';
  const meta = getCategoryMeta(site.tipo);
  const features = site.accessibility_features ?? [];
  return (
    <button
      type="button"
      onClick={() => onOpenSite(site)}
      aria-current={selected ? 'true' : undefined}
      className={cn('group flex h-full flex-col overflow-hidden rounded-2xl bg-card text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border', selected && 'ring-2 ring-primary')}
    >
      <span className="relative block aspect-[3/2] w-full overflow-hidden bg-muted">
        <LazyImage
          src={site.logoUrl} tint={getCategoryKey(site.tipo)}
          alt=""
          textFallback={getTranslated(site, 'nombre', language) as string}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          style={imagePositionStyle(site.image_position)}
        />
        <RecreationBadge credit={site.image_credit} className="absolute bottom-2 left-2 z-10" />
        {featured && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-ink/80 px-2 py-0.5 text-caption font-semibold text-ink-foreground">
            <Star className="h-3 w-3 fill-current text-gold" aria-hidden="true" />
            {es ? 'Imperdible' : 'Must-see'}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-0.5 p-2.5 sm:p-3">
        <span className="flex items-center gap-1.5 text-caption font-semibold" style={{ color: meta.color }}>
          <meta.icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{es ? meta.es : meta.en}</span>
        </span>
        <span className="line-clamp-2 font-heading text-label font-semibold leading-snug">{getTranslated(site, 'nombre', language)}</span>
        <span className="mt-auto flex items-center gap-2 pt-1 text-caption text-muted-foreground">
          {!!site.rating && (
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-current text-gold" aria-hidden="true" /> {site.rating}
            </span>
          )}
          {features.length > 0 && (() => {
            const label = features.includes('wheelchair')
              ? (es ? 'Acceso para silla de ruedas' : 'Wheelchair access')
              : (es ? 'Accesible, según fuente oficial' : 'Accessible, per official source');
            return <Accessibility className="h-3.5 w-3.5 text-primary" role="img" aria-label={label}><title>{label}</title></Accessibility>;
          })()}
          {features.includes('audio_guide') && <Ear className="h-3.5 w-3.5 text-primary" aria-label={es ? 'Audioguía disponible' : 'Audio guide available'} />}
          {features.includes('braille') && <Eye className="h-3.5 w-3.5 text-primary" aria-label={es ? 'Señalización en Braille' : 'Braille signage'} />}
        </span>
      </span>
    </button>
  );
};

const TARGET_TYPE_ICON: Record<string, React.ElementType> = {
  route: Route,
  event: CalendarDays,
  game: Gamepad2,
  url: ArrowRight,
};

const PROMOTED_BANNER_FALLBACK: Partial<Record<NonNullable<PromotedBanner['target_type']>, string>> = {
  route: '/images/imperdibles/banner_ruta_colonial.png',
  event: '/images/imperdibles/banner_evento_cali.png',
  game: '/images/imperdibles/banner_juego_trivia.png',
};

interface ExplorarPanelProps {
  sites: Site[];
  imperdibles?: Imperdible[];
  query: string;
  onOpenSite: (site: Site) => void;
  /** Sitio abierto en el panel de detalle (PC: lista | detalle): se marca en la lista. */
  selectedId?: string;
  onNavigateToRoutes?: () => void;
  onOpenRoute?: (route: Ruta) => void;
  onNavigateToAprende?: () => void;
  onOpenLearnEntry?: (entryId: string) => void;
  rutasTematicas: Ruta[];
  onNavigateToTab?: (tab: string, itemId?: string) => void;
  /** Abre «Publicá en Andanzas». */
  onPublish?: () => void;
}

const ExplorarPanel: React.FC<ExplorarPanelProps> = ({ sites, imperdibles = [], query, onOpenSite, selectedId, onNavigateToRoutes, onOpenRoute, onNavigateToAprende, onOpenLearnEntry, rutasTematicas, onNavigateToTab, onPublish }) => {
  const { t, language } = useI18n();
  const { markMatchingAsConsulted, userProfile } = useUserData();

  // Abre la historia de "Pa' que sepás" ligada al dato curioso; si no hay vínculo,
  // (o la historia ya no existe) cae a la vista general de Pa' que sepás.
  const openRelatedStory = () => {
    if (randomFact) {
      const notificationTarget = randomFact.related_entry_id
        || randomFact.related_route_id
        || randomFact.related_game_id
        || randomFact.id;
      markMatchingAsConsulted('daily_fact', notificationTarget);
    }
    if (randomFact?.related_entry_id && onOpenLearnEntry) onOpenLearnEntry(randomFact.related_entry_id);
    else onNavigateToAprende?.();
  };

  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  // En celular no hay buscador en el encabezado: Lugares trae el suyo. En PC se sigue usando el del encabezado (`query`).
  const [search, setSearch] = useState('');
  const term = (search || query || '').trim();
  const [randomFact, setRandomFact] = useState<CuriousFact | null>(null);
  const [promotedBanners, setPromotedBanners] = useState<PromotedBanner[]>([]);
  const [bannersLoaded, setBannersLoaded] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [facts, banners] = await Promise.all([
          curiositiesService.getDailyFact(),
          promotedBannerService.getAll()
        ]);
        setRandomFact(facts);
        setPromotedBanners(banners);
      } catch (err) {
        console.error("Failed to load ExplorarPanel data", err);
      } finally {
        setBannersLoaded(true);
      }
    };
    loadData();
  }, []);

  const handleBannerClick = (banner: PromotedBanner) => {
    if (!banner.target_type) return;
    if (banner.target_type === 'route') {
      if (banner.target_id && onOpenRoute) {
        const route = rutasTematicas.find(item => item.id === banner.target_id);
        if (route) onOpenRoute(route);
        else onNavigateToRoutes?.();
      } else if (onNavigateToRoutes) {
        onNavigateToRoutes();
      }
    } else if (banner.target_type === 'event') {
      if (onNavigateToTab) onNavigateToTab('eventos', banner.target_id);
    } else if (banner.target_type === 'game') {
      if (onNavigateToTab) onNavigateToTab('juegos', banner.target_id);
    } else if (banner.target_type === 'url' && banner.target_id) {
      window.open(banner.target_id, '_blank', 'noopener');
    }
  };

  const CATEGORY_TAGS = useMemo(() => [
    { id: 'salsa', filter: 'Salsa y Música', label: language === 'es' ? 'Salsa y Música' : 'Salsa & Music', icon: Music },
    { id: 'sabores', filter: 'Gastronomía', label: language === 'es' ? 'Gastronomía' : 'Gastronomy', icon: Utensils },
    { id: 'arte', filter: 'Arte y Teatro', label: language === 'es' ? 'Arte y Teatro' : 'Art & Theater', icon: Paintbrush },
    { id: 'naturaleza', filter: 'Parques y Naturaleza', label: language === 'es' ? 'Parques y Naturaleza' : 'Parks & Nature', icon: Trees },
    { id: 'cultura', filter: 'Museos y Cultura', label: language === 'es' ? 'Museos y Cultura' : 'Museums & Culture', icon: BookOpen },
    { id: 'bibliotecas', filter: 'Bibliotecas y Librerías', label: language === 'es' ? 'Bibliotecas y Librerías' : 'Libraries & Bookstores', icon: Library },
    { id: 'historicos', filter: 'Sitios Históricos / Otros', label: language === 'es' ? 'Sitios Históricos' : 'Historic Sites', icon: Landmark },
  ], [language]);

  const feedItems = useMemo(() => {
    const norm = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const normalizedQuery = norm(term);
    let filteredSites = sites;
    if (categoryFilter) {
      filteredSites = filteredSites.filter(s => getMacroCategory(getTranslated(s, 'tipo', 'es') as string, 'es') === categoryFilter);
    }
    if (normalizedQuery) {
      filteredSites = filteredSites.filter(s => {
        const name = norm((getTranslated(s, 'nombre', language) as string) ?? '');
        const type = norm(getMacroCategory(getTranslated(s, 'tipo', language) as string, language));
        const desc = norm((getTranslated(s, 'descripcion', language) as string) ?? '');
        return name.includes(normalizedQuery) || type.includes(normalizedQuery) || desc.includes(normalizedQuery);
      });
    }
    const sitesWithType = filteredSites.map(s => ({ type: 'site' as const, data: s, id: s.id }));
    const combined = [...sitesWithType];
    if (!normalizedQuery) {
      // Sin búsqueda el orden es al azar; los gustos de la persona inclinan la balanza (no filtran nada):
      // lo que le gusta tiende a salir antes, pero todo sigue apareciendo y mezclado.
      const liked = likedCategories(userProfile?.interests);
      return combined
        .map(c => ({ c, k: Math.random() + (liked.has(getCategoryKey(c.data.tipo)) ? 0.45 : 0) }))
        .sort((a, b) => b.k - a.k)
        .map(x => x.c);
    }
    return combined;
  }, [sites, term, language, categoryFilter, userProfile?.interests]);

  const es = language === 'es';
  const featuredIds = useMemo(() => new Set(imperdibles.map(i => i.site.id)), [imperdibles]);
  const activeFilterCount = categoryFilter ? 1 : 0;
  const filtering = !!term || !!categoryFilter;
  const activeTag = CATEGORY_TAGS.find(tag => tag.filter === categoryFilter);
  const tags: FilterTag[] = activeTag
    ? [{ key: 'cat', label: activeTag.label, color: getCategoryMetaByKey(getCategoryKey(activeTag.filter)).color, onRemove: () => setCategoryFilter(null) }]
    : [];

  // Sin filtros, los imperdibles de la semana abren la lista (marcados) y el resto sigue mezclado.
  const orderedItems = useMemo(() => {
    if (filtering) return feedItems;
    const featured = imperdibles.map(i => feedItems.find(f => f.id === i.site.id)).filter(Boolean) as typeof feedItems;
    return [...featured, ...feedItems.filter(f => !featuredIds.has(f.id))];
  }, [feedItems, imperdibles, featuredIds, filtering]);

  return (
    <ScrollArea className="h-full">
      <div className="mx-auto max-w-[92rem] px-4 pb-12 md:px-6">
        <SectionIntro
          className="pt-3 md:pt-4"
          action={onPublish ? <PublicaPill onOpen={onPublish} /> : undefined}
          title={es ? 'Lugares para visitar' : 'Places to visit'}
          description={es
            ? 'Museos, teatros, murales, bibliotecas y rincones con historia en Cali. Tocá uno para ver cómo llegar, el horario y qué lo hace especial.'
            : 'Museums, theaters, murals, libraries and corners full of history in Cali. Tap one to see how to get there, opening hours and what makes it special.'}
        />
        {/* Buscador y filtros pegados arriba: no se pierde la búsqueda al recorrer la lista. */}
        <StickyToolbar>
        {/* Buscador propio solo en celular (en PC busca el del encabezado). */}
        <div className="relative mb-2 md:hidden">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={es ? 'Buscar lugares' : 'Search places'}
            placeholder={es ? 'Buscar museos, teatros, murales…' : 'Search museums, theaters, murals…'}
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

        {/* Barra única: conteo y filtros. Las categorías se ven completas en el panel, sin deslizar. */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-label text-muted-foreground">
            {orderedItems.length} {es ? 'lugares' : 'places'}
          </p>
          <FilterButton label={es ? 'Categorías' : 'Categories'} count={activeFilterCount} open={showFilters} onClick={() => setShowFilters(v => !v)} />
        </div>
        </StickyToolbar>

        {showFilters && (
          <div className="mt-3 rounded-2xl border bg-card p-4 shadow-sm">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {CATEGORY_TAGS.map(tag => {
                const active = categoryFilter === tag.filter;
                const meta = getCategoryMetaByKey(getCategoryKey(tag.filter));
                return (
                  <button
                    key={tag.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => { setCategoryFilter(active ? null : tag.filter); setShowFilters(false); }}
                    className={cn(
                      'flex min-h-11 items-center gap-2 rounded-2xl border px-3 py-2 text-left text-label font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      active ? 'border-transparent text-card' : 'bg-card hover:bg-muted'
                    )}
                    style={active ? { backgroundColor: meta.color } : undefined}
                  >
                    <tag.icon className="h-4 w-4 shrink-0" style={active ? undefined : { color: meta.color }} aria-hidden="true" />
                    <span className="line-clamp-2 leading-tight">{tag.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tags.length > 0 && (
          <div className="mt-3">
            <ActiveFilterTags tags={tags} clearLabel={es ? 'Quitar filtros' : 'Clear filters'} removeLabel={es ? 'Quitar' : 'Remove'} />
          </div>
        )}

        {/* Para empezar: contenidos destacados por el equipo, en filas compactas (sin carruseles). */}
        {!filtering && promotedBanners.length > 0 && (
          <section className="mt-4 grid gap-2 md:grid-cols-2" aria-label={es ? 'Para empezar' : 'Start here'}>
            {promotedBanners.slice(0, 2).map(banner => {
              const Icon = banner.target_type ? TARGET_TYPE_ICON[banner.target_type] : null;
              return (
                <button
                  type="button"
                  key={banner.id}
                  onClick={() => handleBannerClick(banner)}
                  className="flex w-full items-center gap-3 rounded-2xl bg-accent p-2.5 text-left transition-colors hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <LazyImage
                    src={banner.image_url}
                    alt=""
                    fallbackSrc={banner.target_type ? PROMOTED_BANNER_FALLBACK[banner.target_type] : undefined}
                    textFallback={banner.title}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                    style={imagePositionStyle(banner.image_position)}
                  />
                  <span className="min-w-0 flex-1">
                    {banner.tag && (
                      <span className="flex items-center gap-1.5 text-caption font-semibold text-primary">
                        {Icon && React.createElement(Icon, { className: 'h-3.5 w-3.5', 'aria-hidden': true })}
                        {banner.tag}
                      </span>
                    )}
                    <span className="line-clamp-1 font-heading text-label font-semibold">{banner.title}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </button>
              );
            })}
          </section>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4 2xl:grid-cols-5 [html[data-docked-pane]_&]:lg:grid-cols-3 [html[data-docked-pane]_&]:2xl:grid-cols-4">
          {orderedItems.length > 0 ? (
            orderedItems.map((item) => (
              <SiteCard key={`site-${item.id}`} site={item.data} onOpenSite={onOpenSite} selected={selectedId === item.id} featured={!filtering && featuredIds.has(item.id)} />
            ))
          ) : (
            <div className="col-span-full py-10 text-center text-muted-foreground">
              {term ? `No se encontraron resultados para "${term}"` : 'No hay lugares en esta categoría'}
            </div>
          )}
        </div>

        {onPublish && !filtering && (
          <PublicaCta className="mt-6" onOpen={onPublish} text={t('publica.proponeUnLugarbf4')} />
        )}
      </div>
    </ScrollArea>
  );
};

export default ExplorarPanel;
