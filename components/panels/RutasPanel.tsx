import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useDesktopHeaderSlot } from '../../lib/headerSlot';
import { Bookmark, Plus, Search, Trash2, Compass, PenTool, ChevronUp, ChevronDown, Clock3, Gamepad2, Map, ChevronRight, Sparkles } from 'lucide-react';
import { Ruta, Site } from '../../types';

import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { cn } from '../../lib/utils';
import { ScrollArea } from '../ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Tabs, TabsContent } from '../ui/tabs';
import { useI18n } from '../../i18n';
import { getTranslated } from '../../lib/utils';
import { settingsService } from '../../services/settings.service';
import { userService } from '../../services/user.service';
import { useAuth } from '../../contexts/AuthContext';
import { RequestCustomRouteModal } from './RequestCustomRouteModal';
import { toast } from 'sonner';
import { RouteDiscoveryCard } from '../routes/RouteDiscoveryCard';
import { RoutesEmptyState } from '../routes/RoutesEmptyState';
import { SectionIntro } from '../ui/SectionIntro';

interface RutasPanelProps {
    rutas: Ruta[];
    suggestedRoutes: Ruta[];
    newPoints: Site[];
    allSites: Site[];
    query?: string;
    onAddPoint: (point: Site) => void;
    onRemovePoint: (id: string) => void;
    onSave: (name: string, description: string, emoji?: string) => void;
    onOpenDetail: (route: Ruta) => void;
    onTogglePrivacy: (id: string) => void;
    onDelete: (id: string) => void;
    onUpdateDetails: (id: string, newName: string, newDescription: string, newPoints?: string[], emoji?: string) => void;
    onStartRoute: (route: Ruta) => void;
    onCompleteRoute: (id: string) => void;
    routesInProgress: string[];
    routesCompleted: string[];
    onReorderPoints?: (points: Site[]) => void;
}

/** Solicitud de ruta exclusiva: una sola fila, igual en «Descubrir» y «Mis rutas». */
const CustomRouteRow: React.FC<{ es: boolean; onClick: () => void; className?: string }> = ({ es, onClick, className }) => (
    <button
        type="button"
        onClick={onClick}
        className={cn('group flex w-full items-center gap-3 rounded-2xl bg-accent p-3 text-left transition-colors hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
    >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-card text-primary"><Sparkles className="h-5 w-5" aria-hidden="true" /></span>
        <span className="min-w-0 flex-1">
            <span className="line-clamp-1 font-heading text-label font-semibold text-foreground">{es ? '¿Necesitás una ruta exclusiva?' : 'Need a private route?'}</span>
            <span className="line-clamp-1 text-caption text-muted-foreground">{es ? 'La diseñamos según tu grupo, tiempo e intereses.' : 'We design it around your group, time and interests.'}</span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
    </button>
);

const ROUTE_EMOJIS = ["🗺️", "🧭", "👣", "🚶", "🥾", "🚲", "🛴", "🚗", "🚌", "🚆", "⛵", "🏞️", "🌿", "🌳", "🌻", "🌊", "⛰️", "🏛️", "🏘️", "🌉", "⛪", "🎨", "🧱", "🎭", "🎵", "💃", "📚", "✍️", "🍲", "🍔", "☕", "🥭", "📸", "🛍️", "⚽", "🌆", "🌃", "🎡", "✨", "💡", "❤️", "⭐"];

const RutasPanel: React.FC<RutasPanelProps> = ({ rutas, suggestedRoutes, newPoints, allSites, query, onAddPoint, onRemovePoint, onSave, onOpenDetail, onTogglePrivacy, onDelete, onUpdateDetails, onStartRoute, onCompleteRoute, routesInProgress, routesCompleted, onReorderPoints }) => {
    const { t, language } = useI18n();
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedEmoji, setSelectedEmoji] = useState("🗺️");
    const [searchQuery, setSearchQuery] = useState('');
    const [editSearchQuery, setEditSearchQuery] = useState('');
    const [routeToDelete, setRouteToDelete] = useState<Ruta | null>(null);
    const [editingRoute, setEditingRoute] = useState<Ruta | null>(null);
    const [editedName, setEditedName] = useState('');
    const [editedDescription, setEditedDescription] = useState('');
    const [editedPoints, setEditedPoints] = useState<Site[]>([]);
    const [activeTab, setActiveTab] = useState("sugeridas");
    const headerSlot = useDesktopHeaderSlot();
    const [routeFilter, setRouteFilter] = useState<'all' | 'short' | 'challenges'>('all');
    
    const [enableCustomRouteRequest, setEnableCustomRouteRequest] = useState(false);
    const [showRequestModal, setShowRequestModal] = useState(false);
    const { user } = useAuth();
    const [savedRouteIds, setSavedRouteIds] = useState<string[]>([]);
    const [savingRoute, setSavingRoute] = useState(false);

    useEffect(() => {
        const fetchSettingsAndProfile = async () => {
            const val = await settingsService.getSetting('enable_custom_route_requests');
            if (val === 'true') {
                setEnableCustomRouteRequest(true);
            }
            if (user) {
                const profile = await userService.getProfile(user.id);
                if (profile?.saved_routes) {
                    setSavedRouteIds(profile.saved_routes);
                }
            }
        };
        fetchSettingsAndProfile();
    }, [user]);

    const handleToggleSaveRoute = async (routeId: string) => {
        if (!user) {
            toast.error(t('routes.debesIniciarSesion6f1'));
            return;
        }
        setSavingRoute(true);
        try {
            const isSaved = savedRouteIds.includes(routeId);
            if (isSaved) {
                const removed = await userService.unsaveRoute(user.id, routeId);
                if (!removed) throw new Error(t('routes.noSePudodc0'));
                setSavedRouteIds(prev => prev.filter(id => id !== routeId));
                toast.success(t('routes.rutaEliminadaDe4c2'));
            } else {
                const saved = await userService.saveRoute(user.id, routeId);
                if (!saved) throw new Error(t('routes.noSePudo20c'));
                setSavedRouteIds(prev => [...prev, routeId]);
                toast.success(t('routes.rutaGuardadaEnaeb'));
            }
        } catch (error) {
            console.error(error);
            toast.error(t('routes.errorAlGuardarc7b'));
        } finally {
            setSavingRoute(false);
        }
    };

    const moveUp = (index: number) => {
        if (!onReorderPoints || index === 0) return;
        const items = [...newPoints];
        [items[index - 1], items[index]] = [items[index], items[index - 1]];
        onReorderPoints(items);
    };

    const moveDown = (index: number) => {
        if (!onReorderPoints || index === newPoints.length - 1) return;
        const items = [...newPoints];
        [items[index + 1], items[index]] = [items[index], items[index + 1]];
        onReorderPoints(items);
    };

    const misRutas = useMemo(() => {
        let r = rutas.filter(r => !suggestedRoutes.some(tr => tr.id === r.id));
        if (query) {
            const lowerQuery = query.toLowerCase();
            r = r.filter(route =>
                (getTranslated(route, 'nombre', language) as string).toLowerCase().includes(lowerQuery) ||
                (getTranslated(route, 'descripcion', language) as string).toLowerCase().includes(lowerQuery)
            );
        }
        return r;
    }, [rutas, suggestedRoutes, query, language]);

    const rutasSugeridas = useMemo(() => {
        let r = suggestedRoutes;
        if (query) {
            const lowerQuery = query.toLowerCase();
            r = r.filter(route =>
                (getTranslated(route, 'nombre', language) as string).toLowerCase().includes(lowerQuery) ||
                (getTranslated(route, 'descripcion', language) as string).toLowerCase().includes(lowerQuery)
            );
        }
        return r;
    }, [suggestedRoutes, query, language]);

    const discoveryRoutes = useMemo(() => {
        if (routeFilter === 'short') {
            return rutasSugeridas.filter(route => route.duracionMin <= 90);
        }
        if (routeFilter === 'challenges') {
            return rutasSugeridas.filter(route => (route.gamificacion?.length || 0) > 0);
        }
        return rutasSugeridas;
    }, [routeFilter, rutasSugeridas]);

    const savedSuggestedRoutes = useMemo(
        () => rutasSugeridas.filter(route => savedRouteIds.includes(route.id)),
        [rutasSugeridas, savedRouteIds],
    );

    const discoveryStopCount = useMemo(
        () => new Set(suggestedRoutes.flatMap(route => route.puntos || [])).size,
        [suggestedRoutes],
    );

    useEffect(() => {
        if (editingRoute) {
            setEditedName(getTranslated(editingRoute, 'nombre', language) as string);
            setEditedDescription(getTranslated(editingRoute, 'descripcion', language) as string);
            const points = editingRoute.puntos.map(pid => allSites.find(s => s.id === pid)).filter(Boolean) as Site[];
            setEditedPoints(points);
            setSelectedEmoji(editingRoute.emoji || "🗺️");
        }
    }, [editingRoute, language, allSites]);

    const filteredSites = useMemo(() => {
        if (!searchQuery) return allSites;
        return allSites.filter(site =>
            (getTranslated(site, 'nombre', language) as string).toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, language, allSites]);

    const filteredEditSites = useMemo(() => {
        if (!editSearchQuery) return allSites;
        return allSites.filter(site =>
            (getTranslated(site, 'nombre', language) as string).toLowerCase().includes(editSearchQuery.toLowerCase())
        );
    }, [editSearchQuery, language, allSites]);

    const handleDeleteConfirm = () => {
        if (routeToDelete) {
            onDelete(routeToDelete.id);
            setRouteToDelete(null);
        }
    };

    const handleEditSave = () => {
        if (editingRoute) {
            onUpdateDetails(editingRoute.id, editedName, editedDescription, editedPoints.map(p => p.id), selectedEmoji);
            setEditingRoute(null);
        }
    };

    // La ruta que la persona empezó y aún no termina: va primero, antes de explorar.
    const currentRoute = useMemo(
        () => [...suggestedRoutes, ...rutas].find((r) => routesInProgress.includes(r.id) && !routesCompleted.includes(r.id)),
        [suggestedRoutes, rutas, routesInProgress, routesCompleted],
    );

    const openRoutePresentation = (route: Ruta) => {
        if (route.content_only || !route.puntos || route.puntos.length === 0) {
            onOpenDetail(route);
            return;
        }
        onStartRoute(route);
    };

    return (
        <div className="h-full overflow-y-auto overscroll-contain">
            <div className="mx-auto max-w-[92rem] px-3 pb-28 pt-3 sm:px-5 sm:pb-8">
                {(() => {
                    const es = language === 'es';
                    const intro = activeTab === 'por-andar'
                        ? {
                            title: es ? 'Rutas por andar' : 'Routes to walk',
                            description: es ? 'Las rutas que guardaste para hacer más adelante. Cuando quieras, abrí una y empezá.' : 'Routes you saved for later. Open one whenever you want to start.',
                        }
                        : activeTab === 'crear'
                            ? {
                                title: es ? 'Crear mi propia ruta' : 'Create my own route',
                                description: es ? 'Elegí las paradas, dale un nombre y guardala para recorrerla cuando quieras.' : 'Choose the stops, give it a name and save it to walk whenever you like.',
                            }
                        : activeTab === 'mis-rutas'
                            ? {
                                title: es ? 'Mis rutas' : 'My routes',
                                description: es ? 'Armá tu propio recorrido eligiendo paradas, o pedinos una ruta diseñada para tu grupo.' : 'Build your own route by choosing stops, or ask us for one designed for your group.',
                            }
                            : {
                                title: es ? 'Rutas para recorrer Cali' : 'Routes to explore Cali',
                                description: es
                                    ? `Cada ruta une varias paradas en un recorrido de pocas horas. Elegí una y empezala cuando quieras, a tu ritmo. Hay ${suggestedRoutes.length} rutas y ${discoveryStopCount} paradas por descubrir.`
                                    : `Each route links several stops into a walk of a few hours. Pick one and start whenever you like, at your own pace. There are ${suggestedRoutes.length} routes and ${discoveryStopCount} stops to discover.`,
                            };
                    return <SectionIntro title={intro.title} description={intro.description} />;
                })()}

                {currentRoute && (
                    <section className="mb-4" aria-label={language === 'es' ? 'Tu ruta en curso' : 'Your route in progress'}>
                        <p className="type-overline mb-1.5 text-primary">{language === 'es' ? 'Tu ruta en curso' : 'Your route in progress'}</p>
                        <RouteDiscoveryCard
                            route={currentRoute}
                            language={language}
                            inProgress
                            highlight
                            onOpen={() => openRoutePresentation(currentRoute)}
                        />
                    </section>
                )}

                {(() => {
                    const sectionTabs = (
                        <nav id="route-discovery" aria-label={language === 'es' ? 'Secciones de Rutas' : 'Route sections'} className={cn('relative z-10 scroll-mt-2', headerSlot ? '' : 'mb-5')}>
                            <div className={cn('flex gap-1 rounded-full bg-muted p-1', headerSlot ? 'w-[24rem]' : 'max-w-xl')}>
                                {([
                                    { id: 'sugeridas', label: language === 'es' ? 'Descubrir' : 'Discover', count: rutasSugeridas.length },
                                    { id: 'por-andar', label: language === 'es' ? 'Por andar' : 'To walk', count: savedSuggestedRoutes.length },
                                    { id: 'mis-rutas', label: language === 'es' ? 'Mis rutas' : 'My routes', count: misRutas.length },
                                ] as const).map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        aria-current={activeTab === tab.id ? 'page' : undefined}
                                        className={cn(
                                            'flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-label font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                            activeTab === tab.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                                        )}
                                    >
                                        {tab.label}
                                        <span className="text-caption text-muted-foreground">{tab.count}</span>
                                    </button>
                                ))}
                            </div>
                        </nav>
                    );
                    // Escritorio: el selector va en la cabecera, junto al buscador. Celular: fila propia aquí.
                    return headerSlot ? createPortal(sectionTabs, headerSlot) : sectionTabs;
                })()}

                <Tabs value={activeTab} onValueChange={setActiveTab} defaultValue="sugeridas" className="w-full">
                    <TabsContent value="sugeridas" className="mt-0 animate-in fade-in duration-300">
                        <div className="mb-3 flex gap-2" role="group" aria-label={language === 'es' ? 'Filtrar rutas' : 'Filter routes'}>
                            {([
                                { id: 'short', label: language === 'es' ? 'Hasta 90 min' : 'Up to 90 min', icon: Clock3 },
                                { id: 'challenges', label: language === 'es' ? 'Con retos' : 'With challenges', icon: Gamepad2 },
                            ] as const).map(filter => {
                                const FilterIcon = filter.icon;
                                const active = routeFilter === filter.id;
                                return (
                                    <button
                                        key={filter.id}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setRouteFilter(active ? 'all' : filter.id)}
                                        className={cn(
                                            'inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-label font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                            active ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-foreground hover:bg-muted',
                                        )}
                                    >
                                        <FilterIcon className="h-4 w-4" aria-hidden="true" />
                                        {filter.label}
                                    </button>
                                );
                            })}
                        </div>

                        {enableCustomRouteRequest && <CustomRouteRow es={language === 'es'} onClick={() => setShowRequestModal(true)} className="mb-3" />}

                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                            {discoveryRoutes.filter((route) => route.id !== currentRoute?.id).map((route) => (
                                <RouteDiscoveryCard
                                    key={route.id}
                                    route={route}
                                    language={language}
                                    saved={savedRouteIds.includes(route.id)}
                                    completed={routesCompleted.includes(route.id)}
                                    inProgress={routesInProgress.includes(route.id)}
                                    saving={savingRoute}
                                    onOpen={() => openRoutePresentation(route)}
                                    onToggleSave={() => void handleToggleSaveRoute(route.id)}
                                />
                            ))}
                        </div>
                        {discoveryRoutes.filter((route) => route.id !== currentRoute?.id).length === 0 && (
                            <RoutesEmptyState
                                language={language}
                                mode={routeFilter === 'all' ? 'catalog' : 'filtered'}
                                onReset={() => setRouteFilter('all')}
                            />
                        )}
                    </TabsContent>

                    <TabsContent value="por-andar" className="mt-0 animate-in fade-in duration-300">
                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                            {savedSuggestedRoutes.map((route) => (
                                <RouteDiscoveryCard
                                    key={route.id}
                                    route={route}
                                    language={language}
                                    saved
                                    completed={routesCompleted.includes(route.id)}
                                    inProgress={routesInProgress.includes(route.id)}
                                    saving={savingRoute}
                                    onOpen={() => openRoutePresentation(route)}
                                    onToggleSave={() => void handleToggleSaveRoute(route.id)}
                                />
                            ))}
                        </div>
                        {savedSuggestedRoutes.length === 0 && (
                            <div>
                                <RoutesEmptyState language={language} mode="saved" />
                                <Button variant="outline" className="mx-auto mt-4 flex rounded-full" onClick={() => setActiveTab("sugeridas")}>{language === 'es' ? 'Explorar rutas' : 'Explore routes'}</Button>
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="mis-rutas" className="mt-0 animate-in fade-in duration-300">
                        {enableCustomRouteRequest && <CustomRouteRow es={language === 'es'} onClick={() => setShowRequestModal(true)} className="mb-3" />}

                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h3 className="text-heading">{language === 'es' ? 'Mis creaciones' : 'My creations'}</h3>
                            <Button size="sm" variant="secondary" className="h-10 rounded-full px-4" onClick={() => setActiveTab("crear")}>
                                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /> {language === 'es' ? 'Crear mi propia ruta' : 'Create my own route'}
                            </Button>
                        </div>
                        {misRutas.length === 0 ? (
                            <div className="rounded-2xl border-2 border-dashed py-12 text-center">
                                <PenTool className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" aria-hidden="true" />
                                <p className="text-muted-foreground">{language === 'es' ? 'Todavía no creaste rutas propias.' : 'You have not created routes yet.'}</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                                {misRutas.map(route => (
                                    <RouteDiscoveryCard
                                        key={route.id}
                                        route={route}
                                        language={language}
                                        completed={routesCompleted.includes(route.id)}
                                        inProgress={routesInProgress.includes(route.id)}
                                        onOpen={() => onOpenDetail(route)}
                                        mine={{ onStart: () => onStartRoute(route), onEdit: () => setEditingRoute(route), onDelete: () => setRouteToDelete(route) }}
                                    />
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="crear" className="mt-0">
                        {/* Reuse existing logic for Create Form */}
                        <Card className="border-none shadow-sm bg-gradient-to-b from-background to-muted/20">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <PenTool className="h-5 w-5 text-primary" />
                                    {t('routes.newCustomRoute')}
                                </CardTitle>
                                <CardDescription>{t('routes.newRouteDescription')}</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Search Section */}
                                <div className="space-y-3">
                                    <label className="text-sm font-medium flex items-center gap-2">
                                        <Search className="h-4 w-4" /> {t('routes.buscarSitiosParaa8e')}
                                    </label>
                                    <div className="relative">
                                        <Input
                                            placeholder={t('routes.searchPlaceholder')}
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-4 rounded-xl border-muted-foreground/20 focus:border-primary/50"
                                        />
                                    </div>
                                    <ScrollArea className="h-40 border rounded-xl bg-background/50">
                                        <div className="p-2 space-y-1">
                                            {filteredSites.length > 0 ? (
                                                filteredSites.map((s) => (
                                                    <button
                                                        key={s.id}
                                                        className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-primary/5 hover:text-primary text-sm transition-all group"
                                                        onClick={() => onAddPoint(s)}
                                                    >
                                                        <span className="font-medium">{getTranslated(s, 'nombre', language)}</span>
                                                        <Plus className="h-4 w-4 opacity-50 group-hover:opacity-100" />
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="h-full flex items-center justify-center p-4 text-sm text-muted-foreground">
                                                    {t('routes.noSitesFound')}
                                                </div>
                                            )}
                                        </div>
                                    </ScrollArea>
                                </div>

                                {/* Added Points Section */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-sm font-medium flex items-center gap-2">
                                            <Map className="h-4 w-4" />
                                            {t('routes.addedPoints', { count: newPoints.length })}
                                        </h4>
                                        {newPoints.length > 0 && <span className="text-xs text-muted-foreground font-mono">Total est: {newPoints.length * 20} min</span>}
                                    </div>

                                    {newPoints.length === 0 ? (
                                        <div className="border border-dashed border-muted-foreground/20 rounded-xl p-8 text-center text-xs text-muted-foreground bg-muted/5">
                                            {t('routes.noPointsAdded')}
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {newPoints.map((p, index) => (
                                                <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-card border border-border/50 shadow-sm animate-in slide-in-from-left-2 fade-in duration-300">
                                                    <div className="flex items-center gap-3 overflow-hidden">
                                                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                                                            {index + 1}
                                                        </span>
                                                        <span className="text-sm font-medium truncate">{getTranslated(p, 'nombre', language)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1 ml-2">
                                                        {onReorderPoints && (
                                                            <div className="flex flex-col gap-0.5">
                                                                <Button size="icon" variant="ghost" className="h-5 w-5 hover:bg-muted" onClick={() => moveUp(index)} disabled={index === 0}>
                                                                    <ChevronUp className="h-3 w-3" />
                                                                </Button>
                                                                <Button size="icon" variant="ghost" className="h-5 w-5 hover:bg-muted" onClick={() => moveDown(index)} disabled={index === newPoints.length - 1}>
                                                                    <ChevronDown className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                        )}
                                                        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0" onClick={() => onRemovePoint(p.id)}>
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Form Details */}
                                <div className="grid gap-4 pt-4 border-t">
                                    <div className="grid gap-2">
                                        <label className="text-sm font-medium">{t('routes.routeName')}</label>
                                        <Input
                                            placeholder={t('routes.routeNamePlaceholder')}
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="rounded-lg"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <label className="text-sm font-medium">{t('routes.routeDescription')}</label>
                                        <Textarea
                                            placeholder={t('routes.routeDescriptionPlaceholder')}
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            maxLength={600}
                                            className="rounded-lg resize-none"
                                            rows={3}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <label className="text-sm font-medium flex items-center gap-2">
                                            <span>{t('routes.personalidadVisualDe0a4')}</span>
                                        </label>
                                        <div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-xl border">
                                            {ROUTE_EMOJIS.map(emoji => (
                                                <button
                                                    key={emoji}
                                                    type="button"
                                                    onClick={() => setSelectedEmoji(emoji)}
                                                    className={cn(
                                                        "w-8 h-8 flex items-center justify-center text-lg rounded-lg transition-transform hover:scale-110",
                                                        selectedEmoji === emoji ? "bg-primary text-primary-foreground shadow-md scale-110" : "hover:bg-muted"
                                                    )}
                                                >
                                                    {emoji}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <Button
                                        className="w-full font-bold shadow-lg shadow-primary/20"
                                        size="lg"
                                        onClick={() => { onSave(name, description, selectedEmoji); setName(""); setDescription(""); setSearchQuery(''); setSelectedEmoji("🗺️"); }}
                                        disabled={!name || newPoints.length === 0}
                                    >
                                        {t('routes.saveRoute')}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Modal Components Reuse */}
            <Dialog open={!!routeToDelete} onOpenChange={() => setRouteToDelete(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('routes.deleteConfirmTitle')}</DialogTitle>
                        <DialogDescription>
                            {t('routes.deleteConfirmDescription', { routeName: getTranslated(routeToDelete, 'nombre', language) })}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRouteToDelete(null)}>{t('cancel')}</Button>
                        <Button variant="destructive" onClick={handleDeleteConfirm}>{t('delete')}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!editingRoute} onOpenChange={() => setEditingRoute(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('routes.editRouteTitle')}</DialogTitle>
                        <DialogDescription>
                            {t('routes.editRouteDescription')}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <ScrollArea className="h-[60vh]">
                            <div className="grid gap-4 py-4 px-1">
                                <div className="grid gap-2">
                                    <label htmlFor="routeName" className="text-sm font-medium">{t('routes.routeName')}</label>
                                    <Input id="routeName" value={editedName} onChange={(e) => setEditedName(e.target.value)} />
                                </div>
                                <div className="grid gap-2">
                                    <label htmlFor="routeDesc" className="text-sm font-medium">{t('routes.routeDescription')}</label>
                                    <Textarea
                                        id="routeDesc"
                                        value={editedDescription}
                                        onChange={(e) => setEditedDescription(e.target.value)}
                                        maxLength={600}
                                    />
                                </div>
                                <div className="grid gap-2 mt-2">
                                    <label className="text-sm font-medium flex items-center gap-2">
                                        <span>{t('routes.personalidadVisualDe0a4')}</span>
                                    </label>
                                    <div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-xl border">
                                        {ROUTE_EMOJIS.map(emoji => (
                                            <button
                                                key={emoji}
                                                type="button"
                                                onClick={() => setSelectedEmoji(emoji)}
                                                className={cn(
                                                    "w-8 h-8 flex items-center justify-center text-lg rounded-lg transition-transform hover:scale-110",
                                                    selectedEmoji === emoji ? "bg-primary text-primary-foreground shadow-md scale-110" : "hover:bg-muted"
                                                )}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="border-t my-2" />
                                <div className="space-y-3">
                                    <h4 className="text-sm font-bold flex items-center gap-2">
                                        <Map className="h-4 w-4" />
                                        {t('routes.gestionarPuntosDe932')}
                                    </h4>
                                    <div className="space-y-2">
                                        <label className="text-xs text-muted-foreground flex items-center gap-2">
                                            <Search className="h-3 w-3" /> {t('routes.anadirNuevosPuntosfca')}
                                        </label>
                                        <Input
                                            placeholder={t('routes.buscarSitios14a')}
                                            value={editSearchQuery}
                                            onChange={(e) => setEditSearchQuery(e.target.value)}
                                            className="h-9 text-sm"
                                        />
                                        {editSearchQuery && (
                                            <ScrollArea className="h-32 border rounded-md bg-background/50">
                                                <div className="p-2 space-y-1">
                                                    {filteredEditSites.map((s) => (
                                                        <button
                                                            key={s.id}
                                                            className="w-full flex items-center justify-between p-2 rounded hover:bg-primary/10 text-xs transition-colors text-left"
                                                            onClick={() => {
                                                                if (!editedPoints.some(ep => ep.id === s.id)) {
                                                                    setEditedPoints(prev => [...prev, s]);
                                                                    setEditSearchQuery('');
                                                                } else {
                                                                    setEditedPoints(prev => [...prev, s]);
                                                                    setEditSearchQuery('');
                                                                }
                                                            }}
                                                        >
                                                            <span className="truncate pr-2">{getTranslated(s, 'nombre', language)}</span>
                                                            <Plus className="h-3 w-3 shrink-0" />
                                                        </button>
                                                    ))}
                                                </div>
                                            </ScrollArea>
                                        )}
                                    </div>
                                    <div className="space-y-2 mt-4">
                                        <label className="text-xs text-muted-foreground">Puntos actuales ({editedPoints.length})</label>
                                        <div className="space-y-2">
                                            {editedPoints.map((p, index) => (
                                                <div key={`${p.id}-${index}`} className="flex items-center justify-between p-2 rounded-md bg-muted/40 border text-sm">
                                                    <div className="flex items-center gap-2 overflow-hidden">
                                                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] font-bold">
                                                            {index + 1}
                                                        </span>
                                                        <span className="truncate">{getTranslated(p, 'nombre', language)}</span>
                                                    </div>
                                                    <Button size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => {
                                                        setEditedPoints(prev => prev.filter((_, i) => i !== index));
                                                    }}>
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                        {editedPoints.length === 0 && (
                                            <p className="text-xs text-center text-muted-foreground italic py-2">{t('routes.sinPuntosSeleccionados499')}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </ScrollArea>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditingRoute(null)}>{t('cancel')}</Button>
                        <Button onClick={handleEditSave}>{t('routes.saveChanges')}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <RequestCustomRouteModal 
                open={showRequestModal} 
                onOpenChange={setShowRequestModal} 
            />
        </div>
    );
};

export default RutasPanel;
