import React, { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { ScrollArea } from '../../ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/card';
import { Button } from '../../ui/button';
import { useUserData } from '../../../contexts/UserDataContext';
import { useAuth } from '../../../contexts/AuthContext';
import { ShieldAlert, Users, Map, BookOpen, Settings, Gamepad2, Landmark, Megaphone, Activity, Info, Calendar, Smile, MessageSquare, UserX, Image, HelpCircle, User, Handshake, Award, Inbox } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../ui/dialog';
import { useI18n } from '../../../i18n';
import { AdminCuriosidades } from './AdminCuriosidades';
import { AdminRutas } from './AdminRutas';
import { AdminRutasPersonalizadas } from './AdminRutasPersonalizadas';
import { AdminAlianzas } from './AdminAlianzas';
import { AdminPropuestas } from './AdminPropuestas';
import { AdminJuegos } from './AdminJuegos';
import { AdminSitios } from './AdminSitios';
import { AdminEventos } from './AdminEventos';
import { AdminIntroModal } from './AdminIntroModal';
import { AdminNoticias } from './AdminNoticias';
import { AdminSettings } from './AdminSettings';
import { AdminUsuarios } from './AdminUsuarios';
import { AdminInstitucional } from './AdminInstitucional';
import { AdminBanners } from './AdminBanners';
import { AdminHelpContent } from './AdminHelpContent';
import { CuriousFactsManager } from './CuriousFactsManager';
import { AdminMetricas } from './AdminMetricas';
import { AdminAvatarsManager } from './AdminAvatarsManager';
import { AdminDocumentosLegales } from './AdminDocumentosLegales';
import { AdminDictionary } from './AdminDictionary';
import { AdminBadges } from './AdminBadges';
import { JuegosAnalyticsPanel } from './JuegosAnalyticsPanel';
import { AdminContentHealth } from './AdminContentHealth';
import { AdminSoporte } from './AdminSoporte';
import { AdminEmbudo } from './AdminEmbudo';
import { userService } from '../../../services/user.service';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { toast } from 'sonner';

const ADMIN_TUTORIAL_VERSION = 'admin-v1';

const AdminOverview = () => {
    const [counts, setCounts] = useState({
        users: 0, bannedUsers: 0, reviews: 0, gameSessions: 0, rutaRegistrations: 0,
        sites: 0, rutas: 0, events: 0, news: 0, games: 0, questions: 0, curiosities: 0, avatars: 0, banners: 0
    });

    useEffect(() => {
        const fetchCounts = async () => {
            try {
                const [
                    { count: usersCount },
                    { count: bannedUsersCount },
                    { count: reviewsCount },
                    { count: gameSessionsCount },
                    { count: rutaRegistrationsCount },
                    { count: sitesCount },
                    { count: rutasCount },
                    { count: eventsCount },
                    { count: newsCount },
                    { count: gamesCount },
                    { count: questionsCount },
                    { count: curiositiesCount },
                    { count: avatarsCount },
                    { count: bannersCount }
                ] = await Promise.all([
                    supabase.from('profiles').select('*', { count: 'exact', head: true }),
                    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'banned'),
                    supabase.from('reviews').select('*', { count: 'exact', head: true }),
                    supabase.from('game_sessions').select('*', { count: 'exact', head: true }),
                    supabase.from('user_route_progress').select('*', { count: 'exact', head: true }),
                    
                    supabase.from('sites').select('*', { count: 'exact', head: true }),
                    supabase.from('routes').select('*', { count: 'exact', head: true }),
                    supabase.from('events').select('*', { count: 'exact', head: true }),
                    supabase.from('feed_items').select('*', { count: 'exact', head: true }),
                    supabase.from('games').select('*', { count: 'exact', head: true }),
                    supabase.from('game_questions').select('*', { count: 'exact', head: true }),
                    supabase.from('curious_facts').select('*', { count: 'exact', head: true }),
                    supabase.from('avatar_presets').select('*', { count: 'exact', head: true }),
                    supabase.from('app_banners').select('*', { count: 'exact', head: true })
                ]);
                
                setCounts({
                    users: usersCount || 0,
                    bannedUsers: bannedUsersCount || 0,
                    reviews: reviewsCount || 0,
                    gameSessions: gameSessionsCount || 0,
                    rutaRegistrations: rutaRegistrationsCount || 0,

                    sites: sitesCount || 0,
                    rutas: rutasCount || 0,
                    events: eventsCount || 0,
                    news: newsCount || 0,
                    games: gamesCount || 0,
                    questions: questionsCount || 0,
                    curiosities: curiositiesCount || 0,
                    avatars: avatarsCount || 0,
                    banners: bannersCount || 0
                });
            } catch (err) {
                console.error("Error fetching admin overview counts:", err);
            }
        };
        fetchCounts();
    }, []);

    return (
        <div className="mt-3 space-y-4 animate-in fade-in slide-in-from-bottom-2">
            {/* Seccin de Usuarios */}
            <div className="rounded-xl border bg-background p-4 shadow-sm">
                <h3 className="mb-4 flex items-center gap-2 border-b pb-2 text-lg font-bold text-primary">
                    <Users className="h-5 w-5" /> 
                    Métricas de Usuarios y Actividad
                </h3>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Users className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.users}</div>
                            <p className="text-xs text-muted-foreground mt-1">Registrados en el sistema</p>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-destructive/5 shadow-none hover:bg-destructive/10 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <UserX className="h-6 w-6 text-destructive mb-1" />
                            <CardTitle className="text-sm font-medium text-destructive">Usuarios Suspendidos</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold text-destructive">{counts.bannedUsers}</div>
                            <p className="text-xs text-destructive/70 mt-1">Cuentas inactivadas</p>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <MessageSquare className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Reseñas Publicadas</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.reviews}</div>
                            <p className="text-xs text-muted-foreground mt-1">Opiniones de sitios</p>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Map className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Rutas Guiadas</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.rutaRegistrations}</div>
                            <p className="text-xs text-muted-foreground mt-1">Iniciadas/completadas</p>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Gamepad2 className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Sesiones de Juego</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.gameSessions}</div>
                            <p className="text-xs text-muted-foreground mt-1">Partidas jugadas</p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Seccin de Contenido */}
            <div className="rounded-xl border bg-background p-4 shadow-sm">
                <h3 className="mb-4 flex items-center gap-2 border-b pb-2 text-lg font-bold text-primary">
                    <Landmark className="h-5 w-5" />
                    Métricas de Contenido de la App
                </h3>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Landmark className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Sitios Registrados</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.sites}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Map className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Rutas Oficiales</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.rutas}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Gamepad2 className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Juegos Activos</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.games}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <HelpCircle className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Preguntas Trivia</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.questions}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Info className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Curiosidades</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.curiosities}</div>
                            <p className="text-xs text-muted-foreground mt-1">Sabías que / Pa' que sepás</p>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Calendar className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Eventos</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.events}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Megaphone className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Noticias</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.news}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Smile className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Avatares</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.avatars}</div>
                        </CardContent>
                    </Card>
                    <Card className="border-none bg-muted/30 shadow-none hover:bg-muted/50 transition-colors flex flex-col items-center text-center py-4">
                        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
                            <Image className="h-6 w-6 text-primary mb-1" />
                            <CardTitle className="text-sm font-medium">Banners Activos</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center pt-0">
                            <div className="text-3xl font-bold">{counts.banners}</div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

const AdminGeneral = ({ onGo, isAdmin }: { onGo: (tab: AdminTab) => void; isAdmin: boolean }) => (
    <Tabs defaultValue="indicadores" className="space-y-3">
        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto p-1 scrollbar-none">
            <TabsTrigger value="indicadores" className="min-w-max flex-none py-2">Indicadores</TabsTrigger>
            <TabsTrigger value="salud" className="min-w-max flex-none py-2">Salud del contenido</TabsTrigger>
            {isAdmin && <TabsTrigger value="embudo" className="min-w-max flex-none py-2">Embudo de la prueba</TabsTrigger>}
            <TabsTrigger value="inventario" className="min-w-max flex-none py-2">Inventario</TabsTrigger>
            <TabsTrigger value="juegos" className="min-w-max flex-none py-2">Analítica de juegos</TabsTrigger>
        </TabsList>
        <TabsContent value="indicadores"><AdminMetricas /></TabsContent>
        <TabsContent value="salud"><AdminContentHealth onGo={onGo} /></TabsContent>
        {isAdmin && <TabsContent value="embudo"><AdminEmbudo /></TabsContent>}
        <TabsContent value="inventario"><AdminOverview /></TabsContent>
        <TabsContent value="juegos"><JuegosAnalyticsPanel /></TabsContent>
    </Tabs>
);

type AdminTab = 'overview' | 'sabias_que' | 'paquesepas' | 'dictionary' | 'rutas' | 'rutas_personalizadas' | 'alianzas' | 'propuestas' | 'juegos' | 'insignias' | 'sitios' | 'eventos' | 'noticias' | 'usuarios' | 'soporte' | 'institucional' | 'legal' | 'settings' | 'avatares' | 'banners' | 'ayuda';

/** Las 20 secciones, agrupadas por lo que se hace en ellas (no por orden de creación). */
const ADMIN_GROUPS: { id: string; label: string; icon: React.ElementType; tabs: { id: AdminTab; label: string; icon: React.ElementType; adminOnly?: boolean }[] }[] = [
    { id: 'resumen', label: 'Resumen', icon: Activity, tabs: [
        { id: 'overview', label: 'General', icon: ShieldAlert },
    ] },
    { id: 'lugares', label: 'Lugares y agenda', icon: Landmark, tabs: [
        { id: 'sitios', label: 'Sitios', icon: Landmark },
        { id: 'eventos', label: 'Eventos', icon: Calendar },
        { id: 'noticias', label: 'Noticias', icon: Megaphone },
        { id: 'rutas', label: 'Rutas', icon: Map },
        { id: 'rutas_personalizadas', label: 'Solicitudes de rutas', icon: Map },
    ] },
    { id: 'aprender', label: 'Aprender', icon: BookOpen, tabs: [
        { id: 'paquesepas', label: "Pa' que sepás", icon: BookOpen },
        { id: 'sabias_que', label: 'Sabías que', icon: HelpCircle },
        { id: 'dictionary', label: 'Diccionario', icon: BookOpen },
    ] },
    { id: 'juego', label: 'Juego y premios', icon: Gamepad2, tabs: [
        { id: 'juegos', label: 'Juegos', icon: Gamepad2 },
        { id: 'insignias', label: 'Insignias', icon: Award },
        { id: 'avatares', label: 'Avatares', icon: User },
    ] },
    { id: 'comunidad', label: 'Comunidad', icon: Users, tabs: [
        { id: 'soporte', label: 'Soporte', icon: MessageSquare },
        { id: 'propuestas', label: 'Propuestas', icon: Inbox },
        { id: 'alianzas', label: 'Alianzas', icon: Handshake },
        { id: 'usuarios', label: 'Usuarios', icon: Users, adminOnly: true },
        { id: 'legal', label: 'Legal y moderación', icon: ShieldAlert },
    ] },
    { id: 'sitio', label: 'La app', icon: Settings, tabs: [
        { id: 'banners', label: 'Banners', icon: Image },
        { id: 'institucional', label: 'Institucional', icon: Info },
        { id: 'ayuda', label: 'Textos de ayuda', icon: HelpCircle },
        { id: 'settings', label: 'Ajustes', icon: Settings },
    ] },
];

const AdminDashboard: React.FC = () => {
    const { userProfile, setUserProfile } = useUserData();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<AdminTab>('overview');
    const [showIntroModal, setShowIntroModal] = useState(false);
    const isAdmin = userProfile?.role === 'admin';
    const hasManagementAccess = isAdmin || userProfile?.role === 'editor';
    const visibleGroups = ADMIN_GROUPS.filter(g => g.tabs.some(t => !t.adminOnly || isAdmin));
    const activeGroup = visibleGroups.find(g => g.tabs.some(t => t.id === activeTab)) ?? visibleGroups[0];
    const groupTabs = activeGroup.tabs.filter(t => !t.adminOnly || isAdmin);

    useEffect(() => {
        if (hasManagementAccess && userProfile && userProfile.admin_tutorial_version !== ADMIN_TUTORIAL_VERSION) {
            setShowIntroModal(true);
        }
    }, [hasManagementAccess, userProfile?.id, userProfile?.admin_tutorial_version]);

    const completeIntro = async () => {
        try {
            const completedAt = await userService.completeAdminTutorial(ADMIN_TUTORIAL_VERSION);
            setUserProfile((current) => current ? {
                ...current,
                admin_tutorial_version: ADMIN_TUTORIAL_VERSION,
                admin_tutorial_completed_at: completedAt
            } : current);
            setShowIntroModal(false);
        } catch (error) {
            console.error('No se pudo guardar el tutorial de gestión:', error);
            toast.error('No pudimos guardar este avance. Inténtalo nuevamente.');
        }
    };

    // Security Check: Only render if user is admin or editor
    if (!hasManagementAccess) {
        return (
            <div className="flex flex-col items-center justify-center h-[70vh] text-center p-6">
                <ShieldAlert className="h-16 w-16 text-destructive mb-4" />
                <h2 className="text-2xl font-bold mb-2">Acceso Denegado</h2>
                <p className="text-muted-foreground">
                    No tienes los permisos necesarios para ver esta página. Requiere rol de Administrador o Editor.
                </p>
            </div>
        );
    }

    return (
        <ScrollArea className="h-full bg-muted/20">
            <div className="mx-auto max-w-[96rem] p-2 sm:p-3 md:p-4">
                <AdminIntroModal isOpen={showIntroModal} isAdmin={isAdmin} onClose={() => setShowIntroModal(false)} onComplete={completeIntro} />
                <div className="mb-3">
                    <div className="mb-1.5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight md:text-3xl">
                            <ShieldAlert className="h-7 w-7 text-primary md:h-8 md:w-8" />
                            Panel de Administración
                        </h2>
                        <Button variant="outline" onClick={() => setShowIntroModal(true)}>
                            <HelpCircle className="mr-2 h-4 w-4" /> Ver tutorial
                        </Button>
                    </div>
                    <p className="text-muted-foreground">
                        Bienvenido, {userProfile?.full_name || 'Admin'}. Gestiona el contenido de Andanzas GO.
                    </p>
                </div>

                <nav aria-label="Secciones de administración" className="sticky top-0 z-20 mb-2.5 space-y-1.5 rounded-xl border bg-background/95 p-1.5 shadow-sm backdrop-blur-md">
                    <div role="tablist" aria-label="Áreas" className="flex flex-nowrap gap-1 overflow-x-auto scrollbar-none">
                        {visibleGroups.map(g => {
                            const Icon = g.icon;
                            const current = g.id === activeGroup.id;
                            return (
                                <Button
                                    key={g.id}
                                    role="tab"
                                    aria-selected={current}
                                    variant={current ? 'default' : 'outline'}
                                    onClick={() => setActiveTab(g.tabs.find(t => !t.adminOnly || isAdmin)!.id)}
                                    className="h-9 shrink-0 rounded-full px-3 text-xs whitespace-nowrap"
                                >
                                    <Icon className="mr-1.5 h-3.5 w-3.5" /> {g.label}
                                </Button>
                            );
                        })}
                    </div>
                    {groupTabs.length > 1 && (
                        <div role="tablist" aria-label={activeGroup.label} className="flex flex-nowrap gap-1 overflow-x-auto border-t pt-1.5 scrollbar-none">
                            {groupTabs.map(t => {
                                const Icon = t.icon;
                                const current = t.id === activeTab;
                                return (
                                    <Button
                                        key={t.id}
                                        role="tab"
                                        aria-selected={current}
                                        variant={current ? 'secondary' : 'ghost'}
                                        onClick={() => setActiveTab(t.id)}
                                        className={`h-8 shrink-0 rounded-full px-2.5 text-xs whitespace-nowrap ${current ? 'font-semibold ring-1 ring-primary/30' : ''}`}
                                    >
                                        <Icon className="mr-1.5 h-3.5 w-3.5" /> {t.label}
                                    </Button>
                                );
                            })}
                        </div>
                    )}
                </nav>

                <div className="ui-density-compact min-h-0">
                    {activeTab === 'overview' && <AdminGeneral onGo={setActiveTab} isAdmin={isAdmin} />}
                    {activeTab === 'avatares' && <AdminAvatarsManager />}
                    {activeTab === 'sabias_que' && <CuriousFactsManager />}
                    {activeTab === 'paquesepas' && <AdminCuriosidades />}
                    {activeTab === 'dictionary' && <AdminDictionary />}
                    {activeTab === 'rutas' && <AdminRutas />}
                    {activeTab === 'rutas_personalizadas' && <AdminRutasPersonalizadas />}
                    {activeTab === 'alianzas' && <AdminAlianzas />}
                    {activeTab === 'propuestas' && <AdminPropuestas />}
                    {activeTab === 'sitios' && <AdminSitios />}
                    {activeTab === 'eventos' && <AdminEventos />}
                    {activeTab === 'noticias' && <AdminNoticias />}
                    {activeTab === 'juegos' && <AdminJuegos />}
                    {activeTab === 'insignias' && <AdminBadges />}
                    {activeTab === 'institucional' && <AdminInstitucional />}
                    {activeTab === 'legal' && <AdminDocumentosLegales />}
                    {activeTab === 'usuarios' && <AdminUsuarios />}
                    {activeTab === 'soporte' && <AdminSoporte />}
                    {activeTab === 'banners' && <AdminBanners />}
                    {activeTab === 'ayuda' && <AdminHelpContent />}
                    {activeTab === 'settings' && <AdminSettings />}
                </div>
            </div>
        </ScrollArea>
    );
};

export default AdminDashboard;
