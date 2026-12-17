import React, { useState, useEffect, useRef, useMemo } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { APIProvider, Map, AdvancedMarker, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { MarkerClusterer, SuperClusterAlgorithm } from '@googlemaps/markerclusterer';
import { toast } from 'sonner';
import { Loader2, Navigation, MapPin, AlertTriangle, X, Info, Star, Filter, Search, Maximize, Route as RouteIcon, HelpCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Site, Ruta } from '../../types';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { useI18n } from '../../i18n';
import { useBackToClose } from '../../lib/backStack';
import { cn, getTranslated } from '../../lib/utils';
import { CATEGORIES, getCategoryMeta } from '../../lib/categories';
import { Switch } from '../ui/switch';
import type { Imperdible } from '../../lib/imperdibles';
import { MapSheet } from './MapSheet';
import { InfoHint } from '../shared/InfoHint';

interface MapaGoogleProps {
    sites: Site[];
    onSelect: (site: Site) => void;
    allCategories: string[];
    selectedCategories: string[];
    onCategoryChange: (category: string, checked: boolean) => void;
    onClearCategories: () => void;
    isFiltered: boolean;
    onResetFilter: () => void;
    isLoading?: boolean;
    activeRoute?: Ruta | null;
    minRating?: number;
    onRatingChange?: (rating: number) => void;
    showAccessibilityOnly?: boolean;
    onAccessibilityChange?: (val: boolean) => void;
    plannedRoutePoints?: Site[];
    activeRouteStep?: number;
    /** Imperdibles de la semana (ya calculados con todos los sitios). */
    imperdibles?: Imperdible[];
    /** Abre la ayuda de emergencia (en celular el mapa no tiene cabecera propia). */
    onSOS?: () => void;
    /** Empieza una ruta propia (en PC vive en el mapa; en celular, en Rutas). */
    onCreateRoute?: () => void;
    /** Ayuda del mapa (texto editable desde la base de datos). */
    help?: { title: string; body: string };
}

const DEFAULT_CENTER = { lat: 3.4516, lng: -76.532 };
const DEFAULT_ZOOM = 13;

/** Radio (km) alrededor del centro de los sitios dentro del cual se encuadra: Palmira, Buga, etc. no arrastran el mapa. */
const CORE_RADIUS_KM = 8;
const kmBetween = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
    const dLat = (a.lat - b.lat) * 111;
    const dLng = (a.lng - b.lng) * 111 * Math.cos((a.lat * Math.PI) / 180);
    return Math.hypot(dLat, dLng);
};
const median = (values: number[]) => {
    const sorted = [...values].sort((x, y) => x - y);
    return sorted[Math.floor(sorted.length / 2)];
};
const hasCoords = (s: Site) => Number.isFinite(s.lat) && Number.isFinite(s.lng) && !!s.lat && !!s.lng;

/** Id de mapa en la nube (estilo propio). Sin él se usa el estilo base de Google. */
const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID';

/** Color de un token (`--primary`…) como cadena válida para trazos de Google Maps. */
const tokenColor = (name: string, fallback: string) => {
    if (typeof window === 'undefined') return fallback;
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value ? `hsl(${value})` : fallback;
};

function fitToSites(map: google.maps.Map, sites: Site[], showAll = false) {
    const valid = sites.filter(hasCoords);
    const center = valid.length > 0 ? { lat: median(valid.map((s) => s.lat)), lng: median(valid.map((s) => s.lng)) } : DEFAULT_CENTER;
    const core = valid.filter((s) => kmBetween(s, center) <= CORE_RADIUS_KM);
    // Solo se recorta en la vista completa; con pocos sitios (filtros) se encuadran todos.
    const list = !showAll && valid.length > 40 && core.length > 0 ? core : valid;

    if (list.length === 0) {
        map.setCenter(DEFAULT_CENTER);
        map.setZoom(DEFAULT_ZOOM);
        return;
    }
    if (list.length === 1) {
        map.panTo({ lat: list[0].lat, lng: list[0].lng });
        map.setZoom(15);
        return;
    }
    const bounds = new google.maps.LatLngBounds();
    list.forEach((s) => bounds.extend({ lat: s.lat, lng: s.lng }));
    const wide = typeof window !== 'undefined' && window.innerWidth >= 768;
    // Deja libre lo que tapan los controles: buscador y categorías arriba, hoja abajo (celular) o a la izquierda (PC).
    map.fitBounds(bounds, wide ? { top: 130, bottom: 40, left: 350, right: 70 } : { top: 140, bottom: 110, left: 30, right: 30 });
    google.maps.event.addListenerOnce(map, 'idle', () => {
        if ((map.getZoom() ?? 0) > 16) map.setZoom(16);
    });
}

/** Pin de marca: gota con el ícono de la categoría; el color sale de los tokens `--cat-*`. */
const Pin = ({ color, Icon, number, active = false, featured = false }: { color: string; Icon: LucideIcon; number?: number; active?: boolean; featured?: boolean }) => (
    <div
        className={cn(
            'relative h-[47px] w-[38px] origin-bottom cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:scale-105',
            active && '-translate-y-1 scale-110'
        )}
        style={{ color }}
    >
        <svg width="38" height="47" viewBox="-1 -1 36 45" className="absolute inset-0 drop-shadow-md" aria-hidden="true">
            <path
                d="M17 0C7.6 0 0 7.6 0 17c0 12.75 17 25.5 17 25.5S34 29.75 34 17C34 7.6 26.4 0 17 0Z"
                fill="currentColor"
                stroke="hsl(var(--card))"
                strokeWidth="1.5"
            />
        </svg>
        <span
            className={cn(
                'absolute left-1/2 top-[6px] grid h-[26px] w-[26px] -translate-x-1/2 place-items-center rounded-full bg-card',
                active && 'ring-2 ring-warm',
                featured && 'ring-2 ring-gold'
            )}
        >
            {number ? (
                <span className="text-label font-bold tabular-nums">{number}</span>
            ) : (
                <Icon className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
            )}
        </span>
        {featured && (
            <span className="absolute -right-1.5 -top-1.5 grid h-[18px] w-[18px] place-items-center rounded-full border-2 border-card bg-gold text-ink">
                <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
            </span>
        )}
    </div>
);

const clusterElement = (count: number) => {
    const size = count < 10 ? 40 : count < 50 ? 46 : 52;
    const el = document.createElement('div');
    el.className =
        'grid place-items-center rounded-full border-2 border-card bg-ink text-ink-foreground shadow-md text-label font-bold tabular-nums cursor-pointer';
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.textContent = String(count);
    return el;
};

/** Marcadores agrupados: a escala ciudad se ven burbujas con el conteo; al acercar aparecen los pines. */
const ClusteredMarkers = ({ sites, language, onPick, featuredIds }: { sites: Site[]; language: 'es' | 'en'; onPick: (site: Site) => void; featuredIds?: Set<string> }) => {
    const map = useMap();
    const markerLib = useMapsLibrary('marker');
    const onPickRef = useRef(onPick);
    onPickRef.current = onPick;

    const sitesKey = sites.map((s) => s.id).join('|') + '#' + (featuredIds ? [...featuredIds].join(',') : '');

    useEffect(() => {
        if (!map || !markerLib) return;

        const markers = sites.filter((s) => hasCoords(s) && !featuredIds?.has(s.id)).map((site) => {
            const meta = getCategoryMeta(site.tipo);
            const content = document.createElement('div');
            content.innerHTML = renderToStaticMarkup(<Pin color={meta.color} Icon={meta.icon} />);
            const marker = new markerLib.AdvancedMarkerElement({
                position: { lat: site.lat, lng: site.lng },
                content,
                title: site.nombre,
                gmpClickable: true,
                zIndex: 20,
            });
            marker.addListener('click', () => onPickRef.current(site));
            return marker;
        });

        const clusterer = new MarkerClusterer({
            map,
            markers,
            algorithm: new SuperClusterAlgorithm({ radius: 64, maxZoom: 15 }),
            renderer: {
                render: ({ count, position }) =>
                    new markerLib.AdvancedMarkerElement({
                        position,
                        content: clusterElement(count),
                        zIndex: 10 + count,
                        title: `${count}`,
                    }),
            },
        });

        return () => {
            clusterer.clearMarkers();
            clusterer.setMap(null);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map, markerLib, sitesKey, language]);

    return null;
};

const UserLocationMarker = ({ position }: { position: google.maps.LatLngLiteral }) => (
    <AdvancedMarker position={position} zIndex={100}>
        <div className="relative flex items-center justify-center">
            <div className="z-10 box-border h-4 w-4 rounded-full border-2 border-card bg-info shadow-md" />
            <div className="absolute h-8 w-8 animate-ping rounded-full bg-info opacity-40" />
        </div>
    </AdvancedMarker>
);

const RoutePolyline = ({ points, color, dashed = false }: { points: google.maps.LatLngLiteral[]; color: string; dashed?: boolean }) => {
    const map = useMap();
    const lineRef = useRef<google.maps.Polyline | null>(null);

    useEffect(() => {
        if (!map) return;
        const line = new google.maps.Polyline({
            path: points,
            geodesic: true,
            strokeColor: color,
            strokeOpacity: dashed ? 0 : 0.85,
            strokeWeight: 4,
            icons: dashed
                ? [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 3, strokeColor: color }, offset: '0', repeat: '15px' }]
                : undefined,
            map,
        });
        lineRef.current = line;
        return () => line.setMap(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map, color, dashed]);

    useEffect(() => {
        lineRef.current?.setPath(points);
    }, [points]);

    return null;
};

const MapContent = ({
    sites,
    onPreview,
    userPos,
    language,
    activeRoute,
    activeRouteStep,
    plannedRoutePoints,
    featured,
}: {
    featured?: Imperdible[];
    sites: Site[];
    onPreview: (s: Site) => void;
    userPos: google.maps.LatLngLiteral | null;
    language: 'es' | 'en';
    activeRoute?: Ruta | null;
    plannedRoutePoints?: Site[];
    activeRouteStep?: number;
}) => {
    const map = useMap();
    const setPreviewSite = onPreview;
    const sitesKey = sites.map((s) => s.id).join('|');

    const activePath = useMemo(() => {
        if (!activeRoute) return [];
        return activeRoute.puntos
            .map((id) => sites.find((s) => s.id === id))
            .filter((s): s is Site => !!s)
            .map((s) => ({ lat: s.lat, lng: s.lng }));
    }, [activeRoute, sites]);

    const plannedPath = useMemo(() => (plannedRoutePoints ? plannedRoutePoints.map((s) => ({ lat: s.lat, lng: s.lng })) : []), [plannedRoutePoints]);

    useEffect(() => {
        if (!map || sites.length === 0) return;

        if (activeRoute && activeRouteStep !== undefined) {
            const currentSite = sites.find((s) => s.id === activeRoute.puntos[activeRouteStep]);
            if (currentSite && currentSite.lat && currentSite.lng) {
                map.panTo({ lat: currentSite.lat, lng: currentSite.lng });
                map.setZoom(16);
                return;
            }
        }
        fitToSites(map, sites);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map, sitesKey, activeRoute, activeRouteStep]);

    const featuredIds = useMemo(() => new Set((featured ?? []).map((f) => f.site.id)), [featured]);
    const routeColor = tokenColor('--success', '#1f8a5b');
    const plannedColor = tokenColor('--info', '#2563eb');
    const primaryColor = 'hsl(var(--primary))';

    return (
        <>
            {activeRoute ? (
                sites.filter(hasCoords).map((site) => {
                    const idx = activeRoute.puntos.indexOf(site.id);
                    const meta = getCategoryMeta(site.tipo);
                    return (
                        <AdvancedMarker
                            key={site.id}
                            position={{ lat: site.lat, lng: site.lng }}
                            onClick={() => setPreviewSite(site)}
                            title={site.nombre}
                            zIndex={20}
                        >
                            <Pin
                                color={idx !== -1 ? primaryColor : meta.color}
                                Icon={meta.icon}
                                number={idx !== -1 ? idx + 1 : undefined}
                                active={idx !== -1 && idx === activeRouteStep}
                            />
                        </AdvancedMarker>
                    );
                })
            ) : (
                <>
                    <ClusteredMarkers sites={sites} language={language} onPick={setPreviewSite} featuredIds={featuredIds} />
                    {(featured ?? []).filter((f) => hasCoords(f.site)).map((f) => {
                        const meta = getCategoryMeta(f.site.tipo);
                        return (
                            <AdvancedMarker key={`f-${f.site.id}`} position={{ lat: f.site.lat, lng: f.site.lng }} onClick={() => setPreviewSite(f.site)} title={f.site.nombre} zIndex={40}>
                                <Pin color={meta.color} Icon={meta.icon} featured />
                            </AdvancedMarker>
                        );
                    })}
                </>
            )}

            {userPos && <UserLocationMarker position={userPos} />}


            {activePath.length > 1 && <RoutePolyline points={activePath} color={routeColor} dashed />}
            {plannedPath.length > 1 && <RoutePolyline points={plannedPath} color={plannedColor} dashed />}
        </>
    );
};

/** Quita tildes y mayúsculas para buscar por nombre sin importar cómo se escriba. */
const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const MapSearch = ({ sites, onPick, language, onActiveChange }: { sites: Site[]; onPick: (site: Site) => void; language: 'es' | 'en'; onActiveChange?: (active: boolean) => void }) => {
    const [query, setQuery] = useState('');
    const active = query.trim().length >= 2;
    useEffect(() => {
        onActiveChange?.(active);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [active]);
    const matches = useMemo(() => {
        const q = normalize(query.trim());
        if (q.length < 2) return [];
        return sites.filter((s) => normalize(s.nombre).includes(q)).slice(0, 6);
    }, [query, sites]);

    return (
        <div className="pointer-events-auto relative z-20 min-w-0 flex-1 md:hidden" role="search">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
                aria-label={language === 'es' ? 'Buscar un lugar en el mapa' : 'Search a place on the map'}
                placeholder={language === 'es' ? 'Buscar un lugar' : 'Search a place'}
                className="h-11 w-full rounded-full bg-transparent pl-10 pr-2 text-body placeholder:text-muted-foreground focus-visible:outline-none"
            />
            {query.trim().length >= 2 && (
                <ul className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border bg-popover p-1 shadow-lg">
                    {matches.length === 0 && (
                        <li className="px-3 py-3 text-label text-muted-foreground">{language === 'es' ? 'Sin resultados' : 'No results'}</li>
                    )}
                    {matches.map((site) => {
                        const meta = getCategoryMeta(site.tipo);
                        const Icon = meta.icon;
                        return (
                            <li key={site.id}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setQuery('');
                                        onPick(site);
                                    }}
                                    className="flex min-h-[2.75rem] w-full items-center gap-2.5 rounded-xl px-3 text-left text-label hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-card" style={{ backgroundColor: meta.color }}>
                                        <Icon className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                    <span className="truncate">{site.nombre}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

const MapWrapper = (props: MapaGoogleProps) => {
    const { t, language } = useI18n();
    const map = useMap();
    const [selected, setSelected] = useState<Site | null>(null);
    const [userPos, setUserPos] = useState<google.maps.LatLngLiteral | null>(null);
    const [locating, setLocating] = useState(false);
    const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
    const watchIdRef = useRef<number | null>(null);
    const [showFilterPanel, setShowFilterPanel] = useState(false);
    // En celular el panel de filtros se abre como hoja a pantalla completa: «atrás» lo cierra (en PC es un desplegable).
    useBackToClose(showFilterPanel && window.matchMedia('(max-width: 767px)').matches, () => setShowFilterPanel(false));
    const [searching, setSearching] = useState(false);
    const isFirstLocationUpdate = useRef(true);
    const es = language === 'es';

    useEffect(() => {
        return () => {
            if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
        };
    }, []);

    const toggleLocation = () => {
        if (locating) {
            setLocating(false);
            setUserPos(null);
            setGpsAccuracy(null);
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current);
                watchIdRef.current = null;
            }
            return;
        }

        if (!navigator.geolocation) {
            toast.error(es ? 'Tu navegador no permite usar la ubicación.' : 'Geolocation is not supported by this browser.');
            return;
        }

        setLocating(true);
        isFirstLocationUpdate.current = true;

        watchIdRef.current = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude, accuracy } = position.coords;
                const newPos = { lat: latitude, lng: longitude };
                setUserPos(newPos);
                setGpsAccuracy(Math.round(accuracy));

                if (map) {
                    map.panTo(newPos);
                    if (isFirstLocationUpdate.current) {
                        isFirstLocationUpdate.current = false;
                        let targetZoom = 17;
                        if (accuracy > 2000) targetZoom = 12;
                        else if (accuracy > 1000) targetZoom = 13;
                        else if (accuracy > 500) targetZoom = 14;
                        else if (accuracy > 100) targetZoom = 15;
                        map.setZoom(targetZoom);
                    }
                }
            },
            (error) => {
                console.error('Geolocation error:', error);
                setLocating(false);
                let msg = 'No se pudo obtener la ubicación.';
                if (error.code === 1) msg = 'Permiso de ubicación denegado. Actívalo en tu navegador.';
                if (error.code === 2) msg = 'Ubicación no disponible. Verificá tu GPS.';
                if (error.code === 3) msg = 'Tiempo de espera agotado.';
                toast.error(msg);
            },
            { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 }
        );
    };

    // Los imperdibles respetan los filtros activos y se ocultan mientras hay una ruta en curso.
    const visiblePicks = useMemo(() => {
        if (props.activeRoute || !props.imperdibles?.length) return undefined;
        const visible = new Set(props.sites.map((s) => s.id));
        const list = props.imperdibles.filter((p) => visible.has(p.site.id));
        return list.length ? list : undefined;
    }, [props.imperdibles, props.sites, props.activeRoute]);

    // Elegir un sitio (pin, imperdible o búsqueda) lo enfoca en el mapa y muestra su ficha en la hoja inferior.
    const focusSite = (site: Site, zoomIn = false) => {
        setSelected(site);
        if (map && hasCoords(site)) {
            map.panTo({ lat: site.lat, lng: site.lng });
            if (zoomIn && (map.getZoom() ?? 0) < 15) map.setZoom(16);
        }
    };
    useEffect(() => {
        if (selected && !props.sites.some((s) => s.id === selected.id)) setSelected(null);
    }, [props.sites, selected]);

    // Una categoría por chip (varias etiquetas del catálogo pueden compartir categoría).
    const chipGroups = useMemo(() => {
        const groups = new globalThis.Map<string, { meta: ReturnType<typeof getCategoryMeta>; cats: string[] }>();
        props.allCategories.forEach((cat) => {
            const meta = getCategoryMeta(cat);
            const g = groups.get(meta.key);
            if (g) g.cats.push(cat);
            else groups.set(meta.key, { meta, cats: [cat] });
        });
        return [...groups.values()];
    }, [props.allCategories]);

    const extraFilters = (props.minRating && props.minRating > 0 ? 1 : 0) + (props.showAccessibilityOnly ? 1 : 0);
    const activeGroups = chipGroups.filter(({ cats }) => cats.some((c) => props.selectedCategories.includes(c)));
    const activeCount = activeGroups.length + extraFilters;
    const filtersActive = activeCount > 0;
    const iconButton = 'h-11 w-11 rounded-full border bg-card p-0 text-foreground shadow-md hover:bg-muted';
    const toolButton = 'h-11 w-11 rounded-none border-0 bg-transparent p-0 text-foreground shadow-none hover:bg-muted';

    return (
        <div className="relative h-full overflow-hidden font-sans">
            {props.isLoading && (
                <div className="absolute inset-0 z-[500] flex items-center justify-center bg-background/60 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
                        <p className="text-label font-medium">{t('loading') || 'Cargando mapa...'}</p>
                    </div>
                </div>
            )}

            <Map
                defaultCenter={DEFAULT_CENTER}
                defaultZoom={DEFAULT_ZOOM}
                mapId={MAP_ID}
                gestureHandling="greedy"
                disableDefaultUI
                fullscreenControl={false}
                className="h-full w-full"
                onClick={() => setSelected(null)}
            >
                <MapContent
                    sites={props.sites}
                    onPreview={(site) => focusSite(site)}
                    userPos={userPos}
                    language={language}
                    activeRoute={props.activeRoute}
                    plannedRoutePoints={props.plannedRoutePoints}
                    activeRouteStep={props.activeRouteStep}
                    featured={visiblePicks}
                />
            </Map>

            {/* Controles */}
            <div className={cn('pointer-events-none absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] flex flex-col gap-2', showFilterPanel ? 'z-modal' : 'z-[12]')}>
                <div className="relative flex items-center gap-2 max-md:pointer-events-auto max-md:h-12 max-md:gap-0 max-md:rounded-full max-md:border max-md:bg-card max-md:pl-1 max-md:shadow-md max-md:focus-within:ring-2 max-md:focus-within:ring-ring">
                    <MapSearch sites={props.sites} onPick={(site) => focusSite(site, true)} language={language} onActiveChange={setSearching} />

                    <div className="pointer-events-auto relative shrink-0 max-md:ml-auto max-md:mr-1 max-md:border-l max-md:pl-1 md:order-first">
                        <Button
                            variant="secondary"
                            aria-label={es ? 'Filtros' : 'Filters'}
                            aria-expanded={showFilterPanel}
                            className={cn(iconButton, 'relative max-md:h-10 max-md:w-10 max-md:border-0 max-md:bg-transparent max-md:shadow-none md:w-auto md:px-4', filtersActive && 'border-primary max-md:bg-primary/10')}
                            onClick={() => setShowFilterPanel((s) => !s)}
                        >
                            <Filter className="h-5 w-5 text-primary" aria-hidden="true" />
                            <span className="hidden font-semibold md:inline">{es ? 'Filtros' : 'Filters'}</span>
                            {activeCount > 0 && (
                                <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-caption font-bold text-primary-foreground ring-2 ring-card">
                                    {activeCount}
                                </span>
                            )}
                        </Button>

                        {showFilterPanel && (
                            <>
                                <div className="fixed inset-0 z-overlay bg-ink/50 md:hidden" onClick={() => setShowFilterPanel(false)} aria-hidden="true" />
                                <Card
                                    role="dialog"
                                    aria-label={es ? 'Filtros' : 'Filters'}
                                    className="fixed inset-x-0 bottom-0 z-modal flex max-h-[78dvh] w-full flex-col overflow-hidden rounded-b-none rounded-t-3xl border bg-popover shadow-lg animate-in fade-in slide-in-from-bottom-4 md:absolute md:inset-x-auto md:bottom-auto md:left-0 md:right-auto md:top-full md:mt-2 md:max-h-[calc(100dvh-11rem)] md:w-[27rem] md:rounded-2xl"
                                >
                                    <div className="flex items-center justify-between border-b px-4 py-3">
                                        <h3 className="flex items-center gap-2 text-heading">
                                            <Filter className="h-4 w-4 text-primary" aria-hidden="true" />
                                            {es ? 'Filtros' : 'Filters'}
                                        </h3>
                                        <Button variant="ghost" size="icon" className="rounded-full" aria-label={es ? 'Cerrar' : 'Close'} onClick={() => setShowFilterPanel(false)}>
                                            <X className="h-4 w-4" aria-hidden="true" />
                                        </Button>
                                    </div>

                                    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain border-t px-4 py-3 pb-4 md:space-y-2">
                                        <div>
                                            <p className="mb-2 text-label font-semibold text-muted-foreground">{es ? 'Categorías' : 'Categories'}</p>
                                            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                                                {chipGroups.map(({ meta, cats }) => {
                                                    const active = cats.some((c) => props.selectedCategories.includes(c));
                                                    const Icon = meta.icon;
                                                    return (
                                                        <button
                                                            key={meta.key}
                                                            type="button"
                                                            aria-pressed={active}
                                                            onClick={() => cats.forEach((c) => props.onCategoryChange(c, !active))}
                                                            className={cn(
                                                                'flex min-h-11 items-center gap-2 rounded-2xl border px-3 py-2 text-left text-label font-medium transition-colors md:gap-1.5 md:px-2 md:text-caption focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                                                active ? 'border-transparent text-card' : 'bg-card text-foreground hover:bg-muted'
                                                            )}
                                                            style={active ? { backgroundColor: meta.color } : undefined}
                                                        >
                                                            <Icon className="h-4 w-4 shrink-0" style={active ? undefined : { color: meta.color }} aria-hidden="true" />
                                                            <span className="line-clamp-2 leading-tight">{es ? meta.es : meta.en}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="mb-1 flex items-center justify-between text-label font-semibold text-muted-foreground">
                                                {es ? 'Calificación mínima' : 'Minimum rating'}
                                                <span className="text-primary">{props.minRating && props.minRating > 0 ? props.minRating : ''}</span>
                                            </p>
                                            <div className="flex gap-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        aria-label={`${star} ${es ? 'estrellas' : 'stars'}`}
                                                        aria-pressed={star <= (props.minRating || 0)}
                                                        className={cn(
                                                            'grid h-11 w-11 place-items-center rounded-full md:h-9 md:w-9 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                                            star <= (props.minRating || 0) ? 'text-gold' : 'text-muted-foreground/40'
                                                        )}
                                                        onClick={() => props.onRatingChange?.(props.minRating === star ? 0 : star)}
                                                    >
                                                        <Star className={cn('h-5 w-5', star <= (props.minRating || 0) && 'fill-current')} aria-hidden="true" />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-label font-semibold text-muted-foreground">{es ? 'Solo accesibles' : 'Accessible only'}</span>
                                            <Switch
                                                aria-label={es ? 'Solo accesibles' : 'Accessible only'}
                                                checked={props.showAccessibilityOnly || false}
                                                onChange={(e) => props.onAccessibilityChange?.(e.target.checked)}
                                            />
                                        </div>
                                        {filtersActive && (
                                            <Button variant="ghost" className="w-full text-muted-foreground" onClick={() => { props.onRatingChange?.(0); props.onAccessibilityChange?.(false); props.onClearCategories(); }}>
                                                {es ? 'Quitar filtros' : 'Clear filters'}
                                            </Button>
                                        )}
                                    </div>
                                </Card>
                            </>
                        )}
                    </div>
                    {props.onCreateRoute && !props.activeRoute && (
                        <Button onClick={props.onCreateRoute} variant="secondary" className="pointer-events-auto ml-auto hidden h-11 rounded-full border bg-card px-4 shadow-md hover:bg-muted md:inline-flex">
                            <RouteIcon className="h-4 w-4" aria-hidden="true" />
                            {es ? 'Crear ruta' : 'Create route'}
                        </Button>
                    )}
                </div>

                {/* Filtros activos: etiquetas visibles que se pueden quitar con un toque (nada oculto tras un deslizamiento) */}
                {activeGroups.length > 0 && (
                    <div className="pointer-events-auto flex flex-wrap items-center gap-2 max-md:pr-14 md:absolute md:left-[7.75rem] md:right-40 md:top-1.5" role="group" aria-label={es ? 'Categorías activas' : 'Active categories'}>
                        {activeGroups.map(({ meta, cats }) => {
                            const Icon = meta.icon;
                            return (
                                <button
                                    key={meta.key}
                                    type="button"
                                    onClick={() => cats.forEach((c) => props.onCategoryChange(c, false))}
                                    aria-label={`${es ? 'Quitar' : 'Remove'} ${es ? meta.es : meta.en}`}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-full pl-3 pr-2.5 text-label font-medium text-card shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    style={{ backgroundColor: meta.color }}
                                >
                                    <Icon className="h-4 w-4" aria-hidden="true" />
                                    {es ? meta.es : meta.en}
                                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                            );
                        })}
                        {activeGroups.length > 1 && (
                            <button type="button" onClick={props.onClearCategories} className="h-9 rounded-full bg-card px-3 text-label font-medium text-muted-foreground shadow-md hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                {es ? 'Quitar todas' : 'Clear all'}
                            </button>
                        )}
                    </div>
                )}

                <div className="flex items-start justify-between gap-2">
                    <div className="pointer-events-auto flex flex-col items-start gap-1.5">
                        {locating && gpsAccuracy !== null && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-caption font-medium shadow-md">
                                <Navigation className="h-3 w-3 text-info" aria-hidden="true" />
                                GPS ±{gpsAccuracy} m{gpsAccuracy > 1000 ? (es ? ' · ubicación aprox.' : ' · approx.') : ''}
                            </span>
                        )}
                    </div>

                    {/* Herramientas del mapa: un solo bloque, no botones sueltos */}
                    <div className="pointer-events-auto flex flex-col overflow-hidden rounded-2xl border bg-card shadow-md">
                        <Button
                            onClick={toggleLocation}
                            variant="ghost"
                            aria-label={locating ? t('locating') : t('myLocation')}
                            title={t('myLocation')}
                            aria-pressed={locating}
                            className={cn(toolButton, locating && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground')}
                        >
                            {locating ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Navigation className="h-5 w-5" aria-hidden="true" />}
                        </Button>
                        <Button
                            variant="ghost"
                            aria-label={es ? 'Ver todos los sitios' : 'See all sites'}
                            title={es ? 'Ver todo' : 'See all'}
                            className={cn(toolButton, 'border-t')}
                            onClick={() => map && fitToSites(map, props.sites, true)}
                        >
                            <Maximize className="h-5 w-5" aria-hidden="true" />
                        </Button>
                        {props.help && (
                            <InfoHint
                                title={props.help.title}
                                label={props.help.title}
                                body={props.help.body}
                                trigger={
                                    <Button variant="ghost" aria-label={props.help.title} title={props.help.title} className={cn(toolButton, 'border-t')}>
                                        <HelpCircle className="h-5 w-5" aria-hidden="true" />
                                    </Button>
                                }
                            />
                        )}
                        {props.onSOS && (
                            <Button
                                variant="ghost"
                                aria-label={es ? 'Abrir ayuda de emergencia' : 'Open emergency help'}
                                title={es ? 'Emergencia' : 'Emergency'}
                                className={cn(toolButton, 'border-t text-destructive hover:bg-destructive/10 hover:text-destructive md:hidden')}
                                onClick={props.onSOS}
                            >
                                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {!searching && (selected || !props.activeRoute) && (
                <MapSheet
                    picks={visiblePicks}
                    selected={selected}
                    language={language}
                    onPick={(site) => focusSite(site, true)}
                    onCloseSelected={() => setSelected(null)}
                    onOpenDetail={props.onSelect}
                />
            )}
        </div>
    );
};

export default function MapaGoogle(props: MapaGoogleProps) {
    const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    if (!API_KEY) {
        return (
            <div className="flex h-full items-center justify-center bg-muted">
                <div className="space-y-4 p-6 text-center">
                    <AlertTriangle className="mx-auto h-10 w-10 text-warning" aria-hidden="true" />
                    <h3 className="text-heading">El mapa no está disponible por ahora</h3>
                    <p className="mx-auto max-w-sm text-center text-label text-muted-foreground">
                        Podés seguir descubriendo Cali en Descubrir y Rutas mientras lo restablecemos.
                    </p>
                    {import.meta.env.DEV && (
                        <p className="mx-auto max-w-sm text-center text-caption text-muted-foreground">
                            Desarrollo: falta <code>VITE_GOOGLE_MAPS_API_KEY</code> en <code>.env</code>.
                        </p>
                    )}
                </div>
            </div>
        );
    }

    return (
        <APIProvider apiKey={API_KEY}>
            <MapWrapper {...props} />
        </APIProvider>
    );
}
