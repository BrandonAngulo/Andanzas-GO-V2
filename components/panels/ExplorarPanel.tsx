import React, { useMemo, useState, useEffect } from 'react';
import { Site, Evento, CuriousFact, Ruta } from '../../types';
import { curiositiesService } from '../../services/curiosities.service';
import { promotedBannerService, PromotedBanner } from '../../services/banner.service';
import { Button } from '../ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { useI18n } from '../../i18n';
import { getTranslated, getMacroCategory } from '../../lib/utils';
import { PanelBanner } from './shared/PanelBanner';
import { LazyImage } from '../ui/lazy-image';
import { imagePositionStyle } from '../shared/ImagePositioner';
import { Badge } from '../ui/badge';
import { CategoryCarousel } from '../shared/CategoryCarousel';
import { Accessibility, Ear, Eye, Music, Utensils, Paintbrush, BookOpen, Trees, Landmark, ArrowRight, Sparkles, Library, Route, CalendarDays, Gamepad2, Star } from 'lucide-react';
import { useUserData } from '../../contexts/UserDataContext';
import type { Imperdible } from '../../lib/imperdibles';
import { getCategoryMetaByKey } from '../../lib/categories';

// --- Reusable Card Components for the Feed ---

const SiteCard: React.FC<{ site: Site; onOpenSite: (site: Site) => void }> = ({ site, onOpenSite }) => {
  const { t, language } = useI18n();
  const features = site.accessibility_features ?? [];
  return (
    <Card interactive className="group flex h-full min-h-0 flex-col overflow-hidden rounded-2xl sm:min-h-[14rem]">
      <LazyImage
        src={site.logoUrl}
        alt={getTranslated(site, 'nombre', language) as string}
        textFallback={getTranslated(site, 'nombre', language) as string}
        className="h-32 w-full bg-muted object-cover"
        style={imagePositionStyle(site.image_position)}
      />
      <CardHeader className="px-4 pb-1.5 pt-3">
        <CardTitle className="truncate text-heading">{getTranslated(site, 'nombre', language)}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow space-y-1.5 px-4 text-label text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <span>{getMacroCategory(getTranslated(site, 'tipo', language) as string, language)}</span>
          {!!site.rating && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-current text-gold" aria-hidden="true" /> {site.rating}
              </span>
            </>
          )}
        </div>
        {features.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {features.includes('wheelchair') && (
              <Badge variant="secondary" className="px-1.5 py-0.5" title={language === 'es' ? 'Acceso para silla de ruedas' : 'Wheelchair access'}>
                <Accessibility className="h-3.5 w-3.5 text-primary" aria-label={language === 'es' ? 'Acceso para silla de ruedas' : 'Wheelchair access'} />
              </Badge>
            )}
            {features.includes('audio_guide') && (
              <Badge variant="secondary" className="px-1.5 py-0.5" title={language === 'es' ? 'Audioguía disponible' : 'Audio guide available'}>
                <Ear className="h-3.5 w-3.5 text-primary" aria-label={language === 'es' ? 'Audioguía disponible' : 'Audio guide available'} />
              </Badge>
            )}
            {features.includes('braille') && (
              <Badge variant="secondary" className="px-1.5 py-0.5" title={language === 'es' ? 'Señalización en Braille' : 'Braille signage'}>
                <Eye className="h-3.5 w-3.5 text-primary" aria-label={language === 'es' ? 'Señalización en Braille' : 'Braille signage'} />
              </Badge>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="mt-auto px-4 pb-3 pt-2">
        <Button size="sm" variant="outline" onClick={() => onOpenSite(site)}>{t('seeMore')}</Button>
      </CardFooter>
    </Card>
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
  onNavigateToRoutes?: () => void;
  onOpenRoute?: (route: Ruta) => void;
  onNavigateToAprende?: () => void;
  onOpenLearnEntry?: (entryId: string) => void;
  rutasTematicas: Ruta[];
  onNavigateToTab?: (tab: string, itemId?: string) => void;
}

const ExplorarPanel: React.FC<ExplorarPanelProps> = ({ sites, imperdibles = [], query, onOpenSite, onNavigateToRoutes, onOpenRoute, onNavigateToAprende, onOpenLearnEntry, rutasTematicas, onNavigateToTab }) => {
  const { language } = useI18n();
  const { markMatchingAsConsulted } = useUserData();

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
    const normalizedQuery = query.toLowerCase().trim();
    let filteredSites = sites;
    if (categoryFilter) {
      filteredSites = filteredSites.filter(s => getMacroCategory(getTranslated(s, 'tipo', 'es') as string, 'es') === categoryFilter);
    }
    if (normalizedQuery) {
      filteredSites = filteredSites.filter(s => {
        const name = (getTranslated(s, 'nombre', language) as string).toLowerCase();
        const type = getMacroCategory(getTranslated(s, 'tipo', language) as string, language).toLowerCase();
        const desc = (getTranslated(s, 'descripcion', language) as string).toLowerCase();
        return name.includes(normalizedQuery) || type.includes(normalizedQuery) || desc.includes(normalizedQuery);
      });
    }
    const sitesWithType = filteredSites.map(s => ({ type: 'site' as const, data: s, id: s.id }));
    const combined = [...sitesWithType];
    if (!normalizedQuery) {
      for (let i = combined.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [combined[i], combined[j]] = [combined[j], combined[i]];
      }
    }
    return combined;
  }, [sites, query, language, categoryFilter]);

  return (
    <ScrollArea className="h-full">
      {!query && (
        <div className="px-4 pb-4 pt-5 md:px-6">
          <h2 className="text-display">{language === 'es' ? 'Lugares para vivir Cali' : 'Places to experience Cali'}</h2>
          <p className="mt-1 text-label text-muted-foreground">
            {language === 'es' ? 'Elige una categoría o mira lo imperdible de esta semana.' : 'Pick a category or see this week’s must-sees.'}
          </p>
          <CategoryCarousel
            categories={CATEGORY_TAGS.map(tag => ({
              id: tag.filter,
              label: tag.label,
              icon: <tag.icon className="w-4 h-4" />
            }))}
            activeCategoryId={categoryFilter || ''}
            onSelectCategory={(id) => setCategoryFilter(categoryFilter === id ? null : id)}
            className="mb-0 mt-4"
          />
        </div>
      )}

      {/* Imperdibles de la semana: los mismos lugares que se destacan en el mapa */}
      {!query && !categoryFilter && imperdibles.length > 0 && (
        <div className="mb-6 px-4 md:px-6">
          <h3 className="mb-1 flex items-center gap-2 text-title">
            <Star className="h-5 w-5 fill-gold text-gold" aria-hidden="true" />
            {language === 'es' ? 'Imperdibles de la semana' : 'This week’s must-sees'}
          </h3>
          <p className="mb-4 text-caption text-muted-foreground">{language === 'es' ? 'Cambian cada lunes. También los ves marcados en el mapa.' : 'They change every Monday. You also see them marked on the map.'}</p>
          <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
            {imperdibles.map(({ site, categoryKey, event, reason }) => {
              const meta = getCategoryMetaByKey(categoryKey);
              return (
                <button
                  type="button"
                  key={site.id}
                  onClick={() => onOpenSite(site)}
                  className="group relative h-44 w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto sm:shrink"
                >
                  <LazyImage
                    src={site.logoUrl}
                    alt={getTranslated(site, 'nombre', language) as string}
                    textFallback={site.nombre}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    style={imagePositionStyle(site.image_position)}
                  />
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/90 via-ink/30 to-transparent p-4">
                    <Badge className="mb-1.5 w-fit border-none bg-primary text-primary-foreground">
                      {event ? <CalendarDays className="mr-1 inline h-3 w-3" /> : <meta.icon className="mr-1 inline h-3 w-3" />}
                      {event ? (language === 'es' ? 'Esta semana' : 'This week') : (language === 'es' ? meta.es : meta.en)}
                    </Badge>
                    <h4 className="text-heading text-ink-foreground">{getTranslated(site, 'nombre', language)}</h4>
                    {reason && <p className="line-clamp-2 text-caption text-ink-foreground/80">{reason}</p>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Imperdibles Banners — dynamic, grid layout */}
      {!query && !categoryFilter && (
        <div className="px-4 md:px-6 mb-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between mb-4">
            <h3 className="flex items-center gap-2 text-title">
              <Sparkles className="h-5 w-5 text-gold" aria-hidden="true" />
              {language === 'es' ? 'Para empezar' : 'Start here'}
            </h3>
          </div>
          {/* Grid uniforme: todas las tarjetas del mismo tamaño y alineadas. */}
          {/* Móvil: carrusel horizontal con snap; escritorio: grid uniforme. */}
          {promotedBanners.length === 0 && !bannersLoaded ? (
            <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
              {[1,2,3].map(i => (
                <div key={i} className="h-40 w-[78%] shrink-0 snap-start rounded-2xl bg-muted animate-pulse sm:w-auto sm:shrink" />
              ))}
            </div>
          ) : promotedBanners.length === 0 ? null : (
            <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
              {promotedBanners.map(banner => {
                const Icon = banner.target_type ? TARGET_TYPE_ICON[banner.target_type] : null;
                return (
                  <button
                    type="button"
                    key={banner.id}
                    className="group relative h-40 w-[78%] shrink-0 cursor-pointer snap-start overflow-hidden rounded-2xl text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto sm:shrink"
                    onClick={() => handleBannerClick(banner)}
                  >
                    <LazyImage
                      src={banner.image_url}
                      alt={banner.title}
                      fallbackSrc={banner.target_type ? PROMOTED_BANNER_FALLBACK[banner.target_type] : undefined}
                      textFallback={banner.title}
                      className="w-full h-full object-cover absolute inset-0 transition-transform duration-700 group-hover:scale-105"
                      style={imagePositionStyle(banner.image_position)}
                    />
                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/90 via-ink/30 to-transparent p-4">
                      {banner.tag && (
                        <Badge className="mb-1.5 w-fit border-none bg-primary text-primary-foreground">
                          {Icon && React.createElement(Icon, { className: 'w-3 h-3 inline mr-1' })}
                          {banner.tag}
                        </Badge>
                      )}
                      <h4 className="mb-0.5 text-heading text-ink-foreground">{banner.title}</h4>
                      {banner.subtitle && (
                        <p className="line-clamp-2 text-caption text-ink-foreground/80">{banner.subtitle}</p>
                      )}
                      <div className="mt-2 flex items-center text-caption font-semibold text-ink-foreground/80 transition-colors group-hover:text-ink-foreground">
                        {language === 'es' ? 'Ver más' : 'Learn more'} <ArrowRight className="w-3 h-3 ml-1" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="px-4 pb-12 md:px-6 md:pb-12">
        {(query || categoryFilter) && (
          <div className="flex items-center justify-between mb-3 ml-1">
            <h3 className="text-heading text-muted-foreground">Resultados de búsqueda</h3>
            {categoryFilter && (
               <Button variant="ghost" size="sm" onClick={() => setCategoryFilter(null)} className="text-muted-foreground">Limpiar filtro</Button>
            )}
          </div>
        )}
        {!query && !categoryFilter && (
          <h3 className="mb-3 ml-1 text-title">{language === 'es' ? 'Lugares' : 'Places'}</h3>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
        {feedItems.length > 0 ? (
          feedItems.map((item) => {
            if (item.type === 'site') {
              return <SiteCard key={`site-${item.id}`} site={item.data} onOpenSite={onOpenSite} />;
            }
            return null;
          })
        ) : (
          <div className="col-span-full text-center py-10 text-muted-foreground">
            No se encontraron resultados para "{query}"
          </div>
        )}
        </div>
      </div>
    </ScrollArea>
  );
};

export default ExplorarPanel;
