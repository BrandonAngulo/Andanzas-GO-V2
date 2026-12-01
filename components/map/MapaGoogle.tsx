import React, { useState, useEffect, useRef } from 'react';
import { APIProvider, Map, AdvancedMarker, useMap, InfoWindow } from '@vis.gl/react-google-maps';
import { toast } from 'sonner';
import { Layers, Loader2, Navigation, MapPin, AlertTriangle, X, Info, Star, Filter } from 'lucide-react';
import { Site, Ruta } from '../../types';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { useI18n } from '../../i18n';
import { cn, getTranslated, getCategoryIcon, getCategoryColor } from '../../lib/utils';
import { LazyImage } from '../ui/lazy-image';
import { Switch } from '../ui/switch';
import { getSiteImage } from '../../lib/route-media';

// ... (Rest of imports and interfaces same as before)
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
}

const DEFAULT_CENTER = { lat: 3.4516, lng: -76.5320 };
const DEFAULT_ZOOM = 13;



const MapLegend = ({ language }: { language: 'es' | 'en' }) => {
    const [isOpen, setIsOpen] = useState(false);

    // Simplificamos las categorías para la leyenda
    const categories = [
        { label: language === 'es' ? 'Parques y Naturaleza' : 'Parks & Nature', color: '#10B981', icon: '🌳' },
        { label: language === 'es' ? 'Museos y Cultura' : 'Museums & Culture', color: '#3B82F6', icon: '🏛️' },
        { label: language === 'es' ? 'Arte y Teatro' : 'Art & Theater', color: '#8B5CF6', icon: '🎨' },
        { label: language === 'es' ? 'Salsa y Música' : 'Salsa & Music', color: '#E11D48', icon: '💃' },
        { label: language === 'es' ? 'Gastronomía' : 'Gastronomy', color: '#F97316', icon: '🍽️' },
        { label: language === 'es' ? 'Deportes y Recreación' : 'Sports & Recreation', color: '#06B6D4', icon: '🏟️' },
        { label: language === 'es' ? 'Institucional' : 'Institutional', color: '#64748B', icon: '🏫' },
        { label: language === 'es' ? 'Sitios Históricos / Otros' : 'Historic / Other', color: '#F59E0B', icon: '⛪' },
    ];

    return (
        <div className="absolute bottom-6 left-3 z-[40] pointer-events-auto flex flex-col items-start gap-2">
            {isOpen && (
                <Card className="w-52 shadow-xl border-none bg-background/95 backdrop-blur animate-in slide-in-from-bottom-2 fade-in mb-2">
                    <CardHeader className="p-3 pb-2 border-b">
                        <CardTitle className="text-xs font-bold flex items-center justify-between">
                            {language === 'es' ? 'Leyenda del Mapa' : 'Map Legend'}
                            <Info className="h-3 w-3 text-muted-foreground" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-3 space-y-2.5">
                        {categories.map((cat, i) => (
                            <div key={i} className="flex items-center gap-2.5 text-xs">
                                <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] shadow-sm bg-background border border-border">
                                    {cat.icon}
                                </div>
                                <div className="flex-1">
                                    <span className="font-medium block leading-none">{cat.label}</span>
                                    <div className="h-0.5 w-full mt-1 rounded-full opacity-60" style={{ backgroundColor: cat.color }}></div>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}
            <Button
                variant="secondary"
                size="sm"
                className={cn(
                    "shadow-lg text-xs font-semibold h-9 transition-all border border-muted",
                    isOpen ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-background/90 hover:bg-background"
                )}
                onClick={() => setIsOpen(!isOpen)}
            >
                <Info className="h-4 w-4 mr-1.5" />
                {isOpen ? (language === 'es' ? 'Ocultar Leyenda' : 'Hide Legend') : (language === 'es' ? 'Ver Leyenda' : 'Show Legend')}
            </Button>
        </div>
    );
};

const CustomPin = ({ color, icon, number, active = false }: { color: string, icon: string, number?: number, active?: boolean }) => (
    <div className={cn(
        "relative group cursor-pointer transform origin-bottom transition-all duration-300 hover:scale-110 hover:-translate-y-1",
        active && "scale-110 -translate-y-1"
    )}>
        {active && <div className="absolute -inset-2 rounded-full bg-orange-300/35 blur-md" />}
        <div className="absolute top-[34px] left-1/2 -translate-x-1/2 w-3 h-1.5 bg-black/20 rounded-full blur-[1px]"></div>
        <svg width="38" height="47" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg" className="relative drop-shadow-lg transition-opacity">
            <path d="M17 0C7.61116 0 0 7.61116 0 17C0 29.75 17 42.5 17 42.5C17 42.5 34 29.75 34 17C34 7.61116 26.3888 0 17 0Z" fill={color} />
            <circle cx="17" cy="17" r="13" fill="white" fillOpacity={active ? "0.72" : "0.48"} />
            <circle cx="17" cy="17" r="15" stroke="white" strokeWidth="1.5" strokeOpacity="0.9" />
        </svg>
        <div className="absolute top-0 left-0 w-[38px] h-[38px] flex items-center justify-center text-[18px] leading-none select-none pointer-events-none" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.16)' }}>
            {number ? <span className={cn("text-sm font-black", active ? "text-orange-950" : "text-white")}>{number}</span> : icon}
        </div>
    </div>
);

const UserLocationMarker = ({ position }: { position: google.maps.LatLngLiteral }) => {
    return (
        <AdvancedMarker position={position} zIndex={100} className="custom-marker-host">
            <div className="relative flex items-center justify-center">
                <div className="w-4 h-4 bg-blue-500 rounded-full border-[2px] border-white shadow-md z-10 box-border"></div>
                <div className="absolute w-8 h-8 bg-blue-500 rounded-full animate-ping opacity-75"></div>
            </div>
        </AdvancedMarker>
    );
};

const RoutePolyline = ({ points, color = "#FF0000", dashed = false }: { points: google.maps.LatLngLiteral[], color?: string, dashed?: boolean }) => {
    const map = useMap();
    const lineRef = useRef<google.maps.Polyline | null>(null);

    // Init
    useEffect(() => {
        if (!map) return;

        const line = new google.maps.Polyline({
            path: points,
            geodesic: true,
            strokeColor: color,
            strokeOpacity: dashed ? 0 : 0.8,
            strokeWeight: 4,
            icons: dashed ? [{
                icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 3, strokeColor: color },
                offset: '0',
                repeat: '15px'
            }] : undefined,
            map: map
        });
        lineRef.current = line;

        return () => {
            line.setMap(null);
        };
    }, [map, color, dashed]);

    // Update path
    useEffect(() => {
        if (lineRef.current) {
            lineRef.current.setPath(points);
        }
    }, [points]);

    return null;
};

const MapContent = ({
    sites,
    onSelect,
    userPos,
    language,
    activeRoute,
    activeRouteStep,
    plannedRoutePoints
}: {
    sites: Site[],
    onSelect: (s: Site) => void,
    userPos: google.maps.LatLngLiteral | null,
    language: 'es' | 'en',
    activeRoute?: Ruta | null,
    plannedRoutePoints?: Site[],
    activeRouteStep?: number
}) => {
    const map = useMap();
    const [previewSite, setPreviewSite] = useState<Site | null>(null);

    const activePath = React.useMemo(() => {
        if (!activeRoute) return [];
        // Sort sites by order in activeRoute.puntos
        return activeRoute.puntos
            .map(id => sites.find(s => s.id === id))
            .filter((s): s is Site => !!s)
            .map(s => ({ lat: s.lat, lng: s.lng }));
    }, [activeRoute, sites]);

    const plannedPath = React.useMemo(() => {
        if (!plannedRoutePoints) return [];
        return plannedRoutePoints.map(s => ({ lat: s.lat, lng: s.lng }));
    }, [plannedRoutePoints]);


    useEffect(() => {
        if (!map || sites.length === 0) return;

        // If active route and step exist, center on that step's point instead of fitting bounds
        if (activeRoute && activeRouteStep !== undefined) {
            const currentPointId = activeRoute.puntos[activeRouteStep];
            const currentSite = sites.find(s => s.id === currentPointId);
            if (currentSite && currentSite.lat && currentSite.lng) {
                map.panTo({ lat: currentSite.lat, lng: currentSite.lng });
                map.setZoom(16);
                return;
            }
        }

        // Auto-fit bounds logic
        const bounds = new google.maps.LatLngBounds();
        let hasPoints = false;
        sites.forEach(site => {
            if (site.lat && site.lng) {
                bounds.extend({ lat: site.lat, lng: site.lng });
                hasPoints = true;
            }
        });

        if (hasPoints && !bounds.isEmpty()) {
            map.fitBounds(bounds, 50);
        }
    }, [map, sites.length, activeRoute, activeRouteStep]); // Re-fit when list or step changes

    return (
        <>
            {sites.map((site) => {
                const type = getTranslated(site, 'tipo', language) as string;
                const icon = getCategoryIcon(type);
                let color = getCategoryColor(type);

                let number: number | undefined;
                let isActiveStop = false;
                if (activeRoute) {
                    const idx = activeRoute.puntos.indexOf(site.id);
                    if (idx !== -1) {
                        number = idx + 1;
                        isActiveStop = idx === activeRouteStep;
                        const routePalette = ['#fb923c', '#10b981', '#0ea5e9', '#8b5cf6', '#ec4899', '#eab308'];
                        color = routePalette[idx % routePalette.length];
                    }
                }

                return (
                    <AdvancedMarker
                        key={site.id}
                        position={{ lat: site.lat, lng: site.lng }}
                        onClick={() => setPreviewSite(site)}
                        title={site.nombre}
                        zIndex={20}
                        className="custom-marker-host"
                    >
                        <CustomPin color={color} icon={icon} number={number} active={isActiveStop} />
                    </AdvancedMarker>
                );
            })}

            {userPos && <UserLocationMarker position={userPos} />}

            {previewSite && (
                <InfoWindow
                    position={{ lat: previewSite.lat, lng: previewSite.lng }}
                    onCloseClick={() => setPreviewSite(null)}
                    pixelOffset={[0, -42]}
                    headerContent={
                        <div className="font-bold text-sm text-foreground flex items-center pr-4">
                            {getTranslated(previewSite, 'nombre', language)}
                        </div>
                    }
                >
                    <div className="min-w-[200px] max-w-[240px] p-0 font-sans">
                        <div className="relative w-full h-24 mb-2 rounded-md overflow-hidden bg-muted">
                            <LazyImage
                                src={getSiteImage(previewSite, activeRoute || undefined)}
                                alt={previewSite.nombre}
                                textFallback={previewSite.nombre}
                                className="w-full h-full object-cover"
                            />
                            <Badge className="absolute top-1 right-1 text-[10px] px-1.5 h-5 backdrop-blur-sm bg-black/50 text-white border-none">
                                ⭐ {previewSite.rating}
                            </Badge>
                        </div>
                        <p className="text-xs text-secondary-foreground line-clamp-2 mb-3 leading-relaxed">
                            {getTranslated(previewSite, 'descripcion', language)}
                        </p>
                        <Button
                            size="sm"
                            className="w-full h-8 text-xs font-semibold shadow-sm"
                            onClick={() => {
                                onSelect(previewSite);
                                setPreviewSite(null);
                            }}
                        >
                            {language === 'es' ? 'Ver Detalles Completos' : 'See Full Details'}
                        </Button>
                    </div>
                </InfoWindow>
            )}

            {activePath.length > 1 && <RoutePolyline points={activePath} color="#10b981" dashed />}
            {plannedPath.length > 1 && <RoutePolyline points={plannedPath} color="#3b82f6" dashed />}
        </>
    );
};

const MapWrapper = (props: MapaGoogleProps) => {
    const { t, language } = useI18n();
    const map = useMap();
    const [userPos, setUserPos] = useState<google.maps.LatLngLiteral | null>(null);
    const [locating, setLocating] = useState(false);
    const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
    const watchIdRef = useRef<number | null>(null);
    const [showFilterPanel, setShowFilterPanel] = useState(false);
    const isFirstLocationUpdate = useRef(true);

    // Cleanup geolocation on unmount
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
            toast.error("Geolocation is not supported by this browser.");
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
                console.error("Geolocation error:", error);
                setLocating(false);
                let msg = "No se pudo obtener la ubicación.";
                if (error.code === 1) msg = "Permiso de ubicación denegado. Actívalo en tu navegador.";
                if (error.code === 2) msg = "Ubicación no disponible. Verifica tu GPS.";
                if (error.code === 3) msg = "Tiempo de espera agotado.";
                toast.error(msg);
            },
            { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 }
        );
    };

    return (
        <div className="group relative h-full overflow-hidden rounded-b-xl font-sans">
            {props.isLoading && (
                <div className="absolute inset-0 z-[500] bg-background/50 backdrop-blur-sm flex items-center justify-center">
                    <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm font-medium text-foreground">{t('loading') || 'Cargando mapa...'}</p>
                    </div>
                </div>
            )}

            <Map
                defaultCenter={DEFAULT_CENTER}
                defaultZoom={DEFAULT_ZOOM}
                mapId="DEMO_MAP_ID"
                gestureHandling={'greedy'}
                disableDefaultUI={true}
                fullscreenControl={false}
                className="h-full w-full"
            >
                <MapContent
                    sites={props.sites}
                    onSelect={props.onSelect}
                    userPos={userPos}
                    language={language}
                    activeRoute={props.activeRoute}
                    plannedRoutePoints={props.plannedRoutePoints}
                    activeRouteStep={props.activeRouteStep}
                />
            </Map>

            {/* UI Overlay */}
            <div className="absolute inset-0 z-[10] pointer-events-none p-3">
                <div className="absolute top-3 left-3 pointer-events-auto flex flex-col gap-2 items-start">
                    <Badge variant="secondary" className="shadow-md bg-background/90 backdrop-blur border-none px-3 py-1.5 text-sm font-medium flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        <span className="hidden xs:inline">{t('mappedSites', { count: props.sites.length })}</span>
                        <span className="xs:hidden font-bold">{props.sites.length}</span>
                    </Badge>
                    {locating && gpsAccuracy !== null && (
                        <div className="flex flex-col gap-1 items-start animate-in slide-in-from-left-2">
                            <Badge variant={gpsAccuracy > 100 ? (gpsAccuracy > 1000 ? "destructive" : "secondary") : "default"} className="shadow-md backdrop-blur border-none px-3 py-1 text-xs font-medium flex items-center gap-1.5">
                                <Navigation className="h-3 w-3" />
                                <span className="hidden xs:inline">GPS: ±{gpsAccuracy}m</span>
                            </Badge>
                            {gpsAccuracy > 1000 && (
                                <Badge variant="outline" className="bg-background/90 text-[10px] text-muted-foreground border-none shadow-sm px-2 py-0.5">
                                    {language === 'es' ? "Ubicación aprox." : "Approx location"}
                                </Badge>
                            )}
                        </div>
                    )}
                </div>

                <div className="absolute top-3 right-3 flex flex-col items-end gap-2 pointer-events-auto">
                    {props.isFiltered && (
                        <Button onClick={props.onResetFilter} size="sm" variant="secondary" className="shadow-md h-10 w-auto px-3 rounded-full md:rounded-md bg-background/90 text-primary border border-primary/20">
                            <X className="h-4 w-4 mr-1" />
                            <span className="text-xs font-semibold">{t('showAll')}</span>
                        </Button>
                    )}

                    <Button
                        onClick={toggleLocation}
                        size="sm"
                        className={cn(
                            "shadow-md transition-all h-10 w-10 p-0 md:h-9 md:w-auto md:px-3 rounded-full md:rounded-md",
                            locating ? "bg-blue-600 animate-pulse text-white border-blue-500" : "bg-background/90 text-foreground hover:bg-background"
                        )}
                        variant={locating ? 'default' : 'outline'}
                    >
                        {locating ? <Loader2 className="h-5 w-5 md:h-4 md:w-4 animate-spin md:mr-2" /> : <Navigation className="h-5 w-5 md:h-4 md:w-4 md:mr-2" />}
                        <span className="hidden md:inline">{locating ? t('locating') : t('myLocation')}</span>
                    </Button>

                    <div className="relative">
                        <Button
                            variant={props.selectedCategories.length > 0 ? "default" : "secondary"}
                            size="sm"
                            className={cn("bg-background/95 backdrop-blur shadow-lg h-10 w-10 p-0 md:h-10 md:w-auto md:px-4 rounded-full md:rounded-xl border border-border/50 text-foreground hover:bg-background/80")}
                            onClick={() => setShowFilterPanel(s => !s)}
                        >
                            <Filter className="h-5 w-5 md:h-4 md:w-4 md:mr-2 text-primary" />
                            <span className="hidden md:inline font-semibold">{language === 'es' ? 'Filtros' : 'Filters'}</span>
                            {props.selectedCategories.length > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground md:static md:ml-1.5 ring-2 ring-white">
                                    {props.selectedCategories.length}
                                </span>
                            )}
                        </Button>

                        {showFilterPanel && (
                            <>
                            {/* Fondo para cerrar en móvil (la hoja inferior cubre parte de la pantalla). */}
                            <div className="fixed inset-0 z-[999] bg-black/40 md:hidden" onClick={() => setShowFilterPanel(false)} aria-hidden />
                            {/* Móvil: hoja inferior a lo ancho; escritorio: dropdown anclado al botón. */}
                            <Card className="fixed inset-x-0 bottom-0 z-[1000] w-full max-h-[78vh] rounded-t-2xl shadow-2xl border-border/50 bg-card/95 backdrop-blur animate-in fade-in slide-in-from-bottom-4 overflow-hidden md:absolute md:inset-x-auto md:bottom-auto md:top-full md:right-0 md:mt-3 md:w-64 md:max-h-none md:rounded-2xl md:slide-in-from-top-2">
                                <div className="p-3 border-b bg-muted/20 flex items-center justify-between w-full">
                                    <h3 className="text-sm font-bold text-foreground flex items-center gap-2 m-0">
                                        <Filter className="h-4 w-4 text-primary" />
                                        {language === 'es' ? 'Filtros' : 'Filters'}
                                    </h3>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full bg-background shadow-sm border hover:bg-muted flex-shrink-0" onClick={() => setShowFilterPanel(false)}><X className="h-3.5 w-3.5" /></Button>
                                </div>
                                <div className="p-0 flex flex-col">
                                    <ScrollArea className="h-[36vh] p-2 md:h-[200px]">
                                        <div className="space-y-1">
                                            {props.allCategories.map(cat => (
                                                <label key={cat} className="flex items-center gap-2 p-2 hover:bg-muted/50 rounded-md cursor-pointer text-sm">
                                                    <input type="checkbox" className="rounded border-gray-300" checked={props.selectedCategories.includes(cat)} onChange={(e) => props.onCategoryChange(cat, e.target.checked)} />
                                                    <span className="flex-1 truncate flex items-center gap-1.5">
                                                        <span>{getCategoryIcon(cat)}</span>
                                                        <span>{cat}</span>
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </ScrollArea>

                                    <div className="p-3 pb-5 border-t space-y-3 bg-muted/10">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                                                {language === 'es' ? 'Calificación Mínima' : 'Min Rating'}
                                                <span className="text-primary font-bold">{props.minRating && props.minRating > 0 ? props.minRating : ''}</span>
                                            </label>
                                            <div className="flex gap-1 justify-between px-1">
                                                {[1, 2, 3, 4, 5].map(star => (
                                                    <Button
                                                        key={star}
                                                        variant="ghost"
                                                        size="icon"
                                                        className={cn("h-6 w-6 hover:bg-transparent p-0", star <= (props.minRating || 0) ? "text-yellow-500" : "text-muted-foreground/30")}
                                                        onClick={() => props.onRatingChange?.(props.minRating === star ? 0 : star)}
                                                    >
                                                        <Star className={cn("h-5 w-5", star <= (props.minRating || 0) && "fill-current")} />
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <label className="text-xs font-semibold text-muted-foreground flex items-center gap-2">
                                                {language === 'es' ? 'Solo Accesibles' : 'Accessible Only'}
                                            </label>
                                            <Switch
                                                checked={props.showAccessibilityOnly || false}
                                                onChange={(e) => props.onAccessibilityChange?.(e.target.checked)}
                                                className="scale-75 origin-right"
                                            />
                                        </div>
                                    </div>

                                    {(props.selectedCategories.length > 0 || (props.minRating && props.minRating > 0) || props.showAccessibilityOnly) && (
                                        <div className="p-2 border-t bg-muted/20">
                                            <Button variant="ghost" size="sm" className="w-full h-7 text-xs text-muted-foreground hover:text-destructive" onClick={props.onClearCategories}>{t('clearFilters')}</Button>
                                        </div>
                                    )}
                                </div>
                            </Card>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Map Legend */}
            {!props.activeRoute && <MapLegend language={language} />}

        </div>
    );
};

export default function MapaGoogle(props: MapaGoogleProps) {
    const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    // useEffect(() => {
    //      console.log("MapaGoogle mounted. API Key present:", !!API_KEY);
    // }, [API_KEY]);

    if (!API_KEY) {
        return (
            <div className="flex h-full items-center justify-center rounded-xl border-2 border-dashed bg-muted">
                <div className="text-center p-6 space-y-4">
                    <AlertTriangle className="mx-auto h-10 w-10 text-warning" aria-hidden="true" />
                    <h3 className="text-heading">El mapa no está disponible por ahora</h3>
                    <p className="mx-auto max-w-sm text-center text-label text-muted-foreground">
                        Puedes seguir descubriendo Cali en Descubrir y Rutas mientras lo restablecemos.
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
