import React from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock3,
  Compass,
  Footprints,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { Ruta, Site } from '../../types';
import { cn, formatDuration, getTranslated } from '../../lib/utils';
import { LazyImage } from '../ui/lazy-image';
import { imagePositionStyle } from '../shared/ImagePositioner';
import { getRouteImage, getSiteImage } from '../../lib/route-media';
import { getCategoryKey } from '../../lib/categories';
import { RewardTags } from '../ui/reward-tags';

interface RouteDiscoveryCardProps {
  route: Ruta;
  sites: Site[];
  language: 'es' | 'en';
  saved: boolean;
  completed: boolean;
  inProgress: boolean;
  featured?: boolean;
  saving?: boolean;
  onOpen: () => void;
  onToggleSave: () => void;
}

export function RouteDiscoveryCard({
  route,
  sites,
  language,
  saved,
  completed,
  inProgress,
  featured = false,
  saving = false,
  onOpen,
  onToggleSave,
}: RouteDiscoveryCardProps) {
  const routeSites = route.puntos
    .map((pointId) => sites.find((site) => site.id === pointId))
    .filter(Boolean) as Site[];
  const routeName = getTranslated(route, 'nombre', language) as string;
  const editorialImage = route.image_url || route.coverUrl;
  const routeImage = getRouteImage(route);
  const status = completed
    ? { label: language === 'es' ? 'Completada' : 'Completed', icon: CheckCircle2, tone: 'bg-gold/25 text-foreground' }
    : inProgress
      ? { label: language === 'es' ? 'En recorrido' : 'In progress', icon: Compass, tone: 'bg-primary text-primary-foreground' }
      : route.completion_status === 'fully_playable'
        ? { label: language === 'es' ? 'Historia jugable' : 'Playable story', icon: Sparkles, tone: 'bg-accent text-primary' }
        : { label: language === 'es' ? 'Lista para explorar' : 'Ready to explore', icon: Sparkles, tone: 'bg-muted text-muted-foreground' };
  const StatusIcon = status.icon;

  return (
    <article
      className={cn(
        'group relative isolate flex flex-col overflow-hidden rounded-xl bg-card shadow-sm transition-shadow duration-300 hover:shadow-md dark:border',
        'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
      )}
    >
      <button
        type="button"
        onClick={onOpen}
        className="absolute inset-0 z-10 rounded-xl focus:outline-none"
        aria-label={`${language === 'es' ? 'Ver recorrido' : 'View route'}: ${getTranslated(route, 'nombre', language)}`}
      />

      <div className={cn('relative w-full overflow-hidden', featured ? 'h-44 sm:h-52' : 'h-36 sm:h-40')}>
        <LazyImage
          src={routeImage}
          className="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]"
          alt=""
          style={editorialImage ? imagePositionStyle(route.image_position) : undefined}
        />
        <span className={cn('absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-semibold shadow-sm', status.tone)}>
          <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {status.label}
        </span>
        <button
          type="button"
          disabled={saving}
          onClick={(event) => {
            event.stopPropagation();
            onToggleSave();
          }}
          className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-card/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-card disabled:opacity-50"
          aria-label={saved
            ? (language === 'es' ? 'Quitar de Por andar' : 'Remove saved route')
            : (language === 'es' ? 'Guardar en Por andar' : 'Save route')}
        >
          {saved ? <BookmarkCheck className="h-5 w-5 text-primary" /> : <Bookmark className="h-5 w-5" />}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1.5 text-caption font-semibold text-primary">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {language === 'es' ? 'Circuito cultural' : 'Cultural circuit'}
        </p>
        <h3 className={cn('mt-0.5 font-heading font-semibold leading-tight text-foreground', featured ? 'text-[1.375rem]' : 'text-[1.1875rem]')}>
          {routeName}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-label text-muted-foreground">
          {getTranslated(route, 'intro_story', language) || getTranslated(route, 'descripcion', language)}
        </p>

        {routeSites.length > 0 && (
          <div className="mt-3 flex items-center">
            {routeSites.slice(0, 5).map((site, index) => (
              <React.Fragment key={site.id}>
                <span className="relative h-8 w-8 shrink-0 rounded-full bg-card shadow-sm ring-2 ring-card">
                  <LazyImage
                    src={getSiteImage(site, route)}
                    tint={getCategoryKey(site.tipo)}
                    alt=""
                    className="h-full w-full rounded-full object-cover"
                    textFallback={String(index + 1)}
                  />
                  <span className={cn(
                    'absolute -bottom-1 -right-1 grid h-4 w-4 place-items-center rounded-full text-[9px] font-bold ring-2 ring-card',
                    index === 0 ? 'bg-warm text-warm-foreground' : 'bg-primary text-primary-foreground',
                  )}>
                    {index + 1}
                  </span>
                </span>
                {index < Math.min(routeSites.length, 5) - 1 && <span className="h-px w-3 border-t border-dashed border-border sm:w-4" />}
              </React.Fragment>
            ))}
            {routeSites.length > 5 && <span className="ml-2 text-caption font-semibold text-muted-foreground">+{routeSites.length - 5}</span>}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" />{formatDuration(route.duracionMin, language as 'es' | 'en')}</span>
          <span className="inline-flex items-center gap-1.5"><Footprints className="h-3.5 w-3.5" aria-hidden="true" />{route.puntos.length} {language === 'es' ? 'paradas' : 'stops'}</span>
        </div>
        <RewardTags className="mt-2" items={[{ kind: 'andas', label: language === 'es' ? 'Andas por parada' : 'Andas per stop' }]} />
      </div>
    </article>
  );
}
