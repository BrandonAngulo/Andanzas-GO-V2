import React from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock3,
  Compass,
  Edit,
  Footprints,
  MapPin,
  PenTool,
  Play,
  Trash2,
} from 'lucide-react';
import { Ruta } from '../../types';
import { cn, formatDuration, getTranslated } from '../../lib/utils';
import { LazyImage } from '../ui/lazy-image';
import { Button } from '../ui/button';
import { imagePositionStyle } from '../shared/ImagePositioner';
import { getRouteFallbackImage, getRouteImage } from '../../lib/route-media';

interface RouteCardProps {
  route: Ruta;
  language: 'es' | 'en';
  saved?: boolean;
  completed?: boolean;
  inProgress?: boolean;
  /** Ruta en curso: lleva un borde de color para que se vea primero. */
  highlight?: boolean;
  saving?: boolean;
  onOpen: () => void;
  /** Si se pasa, aparece el marcador «Por andar». */
  onToggleSave?: () => void;
  /** Rutas creadas por la persona: añade Comenzar / Editar / Eliminar con la misma ficha. */
  mine?: { onStart: () => void; onEdit: () => void; onDelete: () => void };
}

/**
 * Ficha única de ruta: la misma estructura y tamaño en el catálogo, «Por andar», la ruta en curso y «Mis rutas».
 * Miniatura a la izquierda; estado, nombre y datos a la derecha. Lo único que cambia es el estado y, en las propias, la fila de acciones.
 */
export function RouteDiscoveryCard({
  route,
  language,
  saved = false,
  completed = false,
  inProgress = false,
  highlight = false,
  saving = false,
  onOpen,
  onToggleSave,
  mine,
}: RouteCardProps) {
  const es = language === 'es';
  const routeName = getTranslated(route, 'nombre', language) as string;
  const ownImage = route.image_url || route.coverUrl;
  const showEmoji = !!mine && !ownImage;

  // Un solo renglón de estado, siempre en el mismo lugar.
  const status = completed
    ? { label: es ? 'Completada' : 'Completed', icon: CheckCircle2, className: 'text-gold' }
    : inProgress
      ? { label: es ? 'En recorrido' : 'In progress', icon: Compass, className: 'text-primary' }
      : mine
        ? { label: es ? 'Creada por vos' : 'Created by you', icon: PenTool, className: 'text-primary' }
        : { label: es ? 'Circuito cultural' : 'Cultural circuit', icon: MapPin, className: 'text-primary' };
  const StatusIcon = status.icon;

  return (
    <article
      className={cn(
        'group relative isolate flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm transition-shadow duration-300 hover:shadow-md dark:border',
        'focus-within:ring-2 focus-within:ring-ring',
        highlight && 'ring-2 ring-primary',
      )}
    >
      <div className="relative flex items-center gap-3 p-2.5">
        <button
          type="button"
          onClick={onOpen}
          className="absolute inset-0 z-10 rounded-2xl focus:outline-none"
          aria-label={`${es ? 'Ver recorrido' : 'View route'}: ${routeName}`}
        />

        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
          {showEmoji ? (
            <span className="grid h-full w-full place-items-center bg-accent text-4xl">{route.emoji || <PenTool className="h-8 w-8 text-primary" aria-hidden="true" />}</span>
          ) : (
            <LazyImage
              src={mine ? (ownImage as string) : getRouteImage(route)}
              fallbackSrc={getRouteFallbackImage(route)}
              className="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.05]"
              alt=""
              style={ownImage ? imagePositionStyle(route.image_position) : undefined}
              textFallback={routeName}
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className={cn('flex items-center gap-1.5 text-caption font-semibold', status.className)}>
            <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{status.label}</span>
          </p>
          <h3 className="line-clamp-2 font-heading text-label font-semibold leading-snug text-foreground">{routeName}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-caption font-medium text-muted-foreground">
            {!!route.duracionMin && (
              <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" />{formatDuration(route.duracionMin, language)}</span>
            )}
            <span className="inline-flex items-center gap-1"><Footprints className="h-3.5 w-3.5" aria-hidden="true" />{route.puntos.length} {es ? 'paradas' : 'stops'}</span>
          </p>
        </div>

        {onToggleSave && (
          <button
            type="button"
            disabled={saving}
            onClick={(event) => {
              event.stopPropagation();
              onToggleSave();
            }}
            className="relative z-20 grid h-11 w-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-muted disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={saved ? (es ? 'Quitar de Por andar' : 'Remove saved route') : (es ? 'Guardar en Por andar' : 'Save route')}
          >
            {saved ? <BookmarkCheck className="h-5 w-5 text-primary" /> : <Bookmark className="h-5 w-5" />}
          </button>
        )}
      </div>

      {mine && (
        <div className="relative z-20 flex items-center gap-1 border-t border-border/60 px-2.5 py-1.5">
          <Button type="button" size="sm" className="h-9 rounded-full px-3 text-label" onClick={mine.onStart}>
            <Play className="mr-1.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {es ? 'Comenzar' : 'Start'}
          </Button>
          <div className="ml-auto flex gap-1">
            <Button type="button" size="icon" variant="ghost" className="h-9 w-9 rounded-full" onClick={mine.onEdit} aria-label={es ? 'Editar ruta' : 'Edit route'}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button type="button" size="icon" variant="ghost" className="h-9 w-9 rounded-full text-destructive" onClick={mine.onDelete} aria-label={es ? 'Eliminar ruta' : 'Delete route'}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}
