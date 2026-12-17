
import { createPortal } from 'react-dom';
import { useDesktopHeaderSlot } from '../../lib/headerSlot';
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../ui/card';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Heart, MessageSquare, Route as RouteIcon, Flag, Trophy, Award, LogIn, UserCircle, UserPlus, Loader2, Chrome, Settings, MapPin, Share2, Map, Star, Trash2, Camera, Edit2, Info, ImageIcon, Coins, Gem, Sparkles, Flame, Target, Gamepad2, Calendar, Gift, TrendingUp, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { BadgeCard } from '../shared/BadgeCard';
import { BadgeDetailDialog } from '../shared/BadgeDetailDialog';
import { GameMascot } from '../views/GameMascot';
import { UserAvatar } from '../shared/UserAvatar';
import { InfoHint } from '../shared/InfoHint';
import { AjustesYAndanzas, type MoreActions } from '../profile/AjustesYAndanzas';
import { useHelpContent } from '../../hooks/useHelpContent';
import { gamificationService } from '../../services/gamification.service';
import { useI18n } from '../../i18n';
import { useAuth } from '../../contexts/AuthContext';
import { useUserData } from '../../contexts/UserDataContext';
import { getAuthErrorMessage } from '../../services/auth.service';
import { userService } from '../../services/user.service';
import OnboardingModal from '../panels/OnboardingModal';
import { UserProfile, Insignia, Review, Site, PassportStamp, ActivePanelType } from '../../types';
import { reviewsService } from '../../services/reviews.service';
import { bannerService } from '../../services/banner.service';
import { BannerGalleryModal, AVAILABLE_BANNERS } from './BannerGalleryModal';
import { RewardUnlockModal } from './RewardUnlockModal';
import { imagePositionStyle, normalizeImagePosition } from '../shared/ImagePositioner';

import { getTranslated, getMacroCategory, cn } from '../../lib/utils';
import { getCategoryKey } from '../../lib/categories';
import { LazyImage } from '../ui/lazy-image';
import { EmptyState } from '../ui/empty-state';
import { COLOMBIAN_CITIES } from '../../lib/locations';
import { useLiveEconomy } from '../../hooks/useLiveEconomy';
import { DetailPane } from '../ui/detail-pane';

// Hardcoded avatars for immediate rendering in UI
const HARDCODED_AVATARS = [
    {
        id: 'gata_callejera',
        name: 'La Gata Callejera',
        personality_title: 'Independiente e intuitiva',
        phrase: 'Por aquí hay algo que no sale en los mapas.',
        image_url: '/images/avatars/gato.png'
    },
    {
        id: 'caleño_salsero',
        name: 'El Caleño Salsero',
        personality_title: 'Festivo y rítmico',
        phrase: 'Si escuchás bien, Cali también camina en clave.',
        image_url: '/images/avatars/salsero.png'
    },
    {
        id: 'ave_curiosa',
        name: 'El Ave Curiosa (Bichofué)',
        personality_title: 'Observadora y ligera',
        phrase: 'Mirá dos veces: la ciudad siempre deja pistas.',
        image_url: '/images/avatars/bichofue.png'
    },
    {
        id: 'barranquero',
        name: 'El Barranquero',
        personality_title: 'Misterioso y colorido',
        phrase: 'Entre la selva de cemento, mi canto es un secreto.',
        image_url: '/images/avatars/barranquero.png'
    },
    {
        id: 'maceta',
        name: 'La Dulce Maceta',
        personality_title: 'Tradicional y alegre',
        phrase: 'Endulzo cada paso que das por Cali.',
        image_url: '/images/avatars/maceta.png'
    },
    {
        id: 'exploradora',
        name: 'La Exploradora Urbana',
        personality_title: 'Curiosa y atenta',
        phrase: 'Cada callejón tiene una historia que contar.',
        image_url: '/images/avatars/exploradora.png'
    },
    {
        id: 'poeta',
        name: 'El Poeta del Barrio',
        personality_title: 'Reflexivo y profundo',
        phrase: 'Las paredes hablan si sabés leerlas.',
        image_url: '/images/avatars/poeta.png'
    },
    {
        id: 'estudiante',
        name: 'El Alma Joven',
        personality_title: 'Energético y neutro',
        phrase: 'La cultura se mueve y yo me muevo con ella.',
        image_url: '/images/avatars/estudiante.png'
    },
    {
        id: 'chontaduro',
        name: 'El Chontaduro Poderoso',
        personality_title: 'Enérgico y vital',
        phrase: 'Conmigo nunca te falta la energía.',
        image_url: '/images/avatars/chontaduro.png'
    }
];

interface PerfilPanelProps {
    favCount: number;
    reviewsCount: number;
    rutasCount: number;
    insigniasCount: number;
    onOpenInsigniasModal: () => void;
    routesInProgressCount: number;
    routesCompletedCount: number;
    // New props for management
    favoriteSiteIds: string[];
    sites: Site[];
    toggleFav: (id: string) => void;
    onOpenSite: (site: Site) => void;
    onNavigate: (panel: ActivePanelType) => void;
    /** Ajustes, ayuda y «Sobre»: antes vivían en el menú ☰, ahora son una sección de Perfil. */
    more?: MoreActions;
}

const StatItem = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: number | string }) => (
    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
        <Icon className="h-6 w-6 text-primary flex-shrink-0" />
        <div>
            <div className="text-lg font-bold">{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
        </div>
    </div>
);

const ECONOMY_HELP = {
    points: { title: 'Puntos Andanzas', body: 'Son tu puntaje principal como explorador. Se ganan al recorrer, aprender, jugar y aportar, y con ellos podrás canjear beneficios y experiencias exclusivas.' },
    coins: { title: 'Monedas', body: 'Son la recompensa de uso frecuente. Podrás canjearlas por cosas dentro de la app, como recuperar vidas o acceder a ayudas y beneficios en los juegos.' },
    gems: { title: 'Gemas', body: 'Son recompensas poco frecuentes y de mayor valor. Una gema equivale a varias monedas y sirve para canjear beneficios especiales dentro de la app.' },
    lives: { title: 'Vidas', body: 'Permiten continuar en modos de juego que tienen riesgo. Tenés un máximo de 3; se recargan automáticamente o pueden recuperarse con monedas o gemas.' }
} as const;

// Metadatos visuales por recurso: icono, color y micro-animación (keyframes en index.css).
const ECONOMY_META = {
    points: { icon: Sparkles, color: 'text-primary', ring: 'bg-primary/10', hoverAnim: 'group-hover:animate-[sparkle_1.6s_ease-in-out_infinite] motion-reduce:animate-none', anim: 'animate-[sparkle_2.4s_ease-in-out_infinite] motion-reduce:animate-none' },
    coins: { icon: Coins, color: 'text-gold', ring: 'bg-gold/15', hoverAnim: 'group-hover:animate-[coinBob_1.4s_ease-in-out_infinite] motion-reduce:animate-none', anim: 'animate-[coinBob_1.8s_ease-in-out_infinite] motion-reduce:animate-none' },
    gems: { icon: Gem, color: 'text-primary', ring: 'bg-primary/10', hoverAnim: 'group-hover:animate-[floaty_2.4s_ease-in-out_infinite] motion-reduce:animate-none', anim: 'animate-[floaty_3s_ease-in-out_infinite] motion-reduce:animate-none' },
    lives: { icon: Heart, color: 'text-destructive', ring: 'bg-destructive/10', hoverAnim: 'group-hover:animate-[heartbeat_1.4s_ease-in-out_infinite] motion-reduce:animate-none', anim: 'animate-[heartbeat_1.8s_ease-in-out_infinite] motion-reduce:animate-none' },
} as const;

const LEVEL_TIERS = [
    {
        min: 1,
        max: 2,
        title: 'Explorador Novato',
        titleEn: 'Novice Explorer',
        meaning: 'Estás creando tus primeras huellas: conocés las funciones esenciales y comenzás a guardar lugares, jugar y recorrer.',
    },
    {
        min: 3,
        max: 5,
        title: 'Caminante Urbano',
        titleEn: 'Urban Trekker',
        meaning: 'Ya explorás con constancia. Tu perfil empieza a reunir rutas, hallazgos y aportes que cuentan cómo vivís la ciudad.',
    },
    {
        min: 6,
        max: 9,
        title: 'Maestro Cultural',
        titleEn: 'Culture Master',
        meaning: 'Has conectado recorridos, saberes y experiencias. Tu trayectoria demuestra una relación amplia con la cultura local.',
    },
    {
        min: 10,
        max: Number.POSITIVE_INFINITY,
        title: 'Leyenda de Cali',
        titleEn: 'Legend of Cali',
        meaning: 'Tu memoria de ciudad es extensa y diversa. Este nivel reconoce una trayectoria sostenida de exploración y participación.',
    },
] as const;

const getLevelTier = (level: number) => LEVEL_TIERS.find(tier => level >= tier.min && level <= tier.max) ?? LEVEL_TIERS[0];

function LevelGuide({ currentLevel }: { currentLevel: number }) {
    const currentTier = getLevelTier(currentLevel);
    return (
        <div className="space-y-3">
            <p className="text-sm leading-relaxed text-foreground/80">
                Tu nivel resume la experiencia que has acumulado en Andanzas GO. No mide qué tan “bueno” sos: muestra cuánto has explorado, aprendido, jugado y aportado.
            </p>
            <div className="space-y-2">
                {LEVEL_TIERS.map((tier) => {
                    const isCurrent = tier.title === currentTier.title;
                    const range = Number.isFinite(tier.max) ? `Niveles ${tier.min}–${tier.max}` : `Desde el nivel ${tier.min}`;
                    return (
                        <div
                            key={tier.title}
                            className={cn(
                                'rounded-2xl border p-3 transition-colors',
                                isCurrent ? 'border-primary/35 bg-primary/10' : 'border-border/70 bg-muted/25',
                            )}
                        >
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-sm font-bold text-foreground">{tier.title}</p>
                                <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', isCurrent ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground')}>
                                    {isCurrent ? `Tu etapa · nivel ${currentLevel}` : range}
                                </span>
                            </div>
                            <p className="mt-1 text-xs leading-snug text-muted-foreground">{tier.meaning}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

type EconomyResourceKey = keyof typeof ECONOMY_HELP;

interface EconomyResourcesProps {
    values: Record<EconomyResourceKey, string | number>;
    desktop?: boolean;
    /** Si se indica, solo se muestran esos recursos (el perfil de la app muestra solo los puntos). */
    only?: EconomyResourceKey[];
}

export function EconomyResources({ values, desktop = false, only }: EconomyResourcesProps) {
    const [activeKey, setActiveKey] = useState<EconomyResourceKey | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const keys = (only ?? (Object.keys(ECONOMY_HELP) as EconomyResourceKey[]));
    const activeItem = activeKey ? ECONOMY_HELP[activeKey] : null;
    const activeMeta = activeKey ? ECONOMY_META[activeKey] : null;
    const ActiveIcon = activeMeta?.icon;

    const selectResource = (key: EconomyResourceKey) => {
        setActiveKey(key);
        if (!desktop) setDialogOpen(true);
    };

    return (
        <div
            className="relative"
            onMouseLeave={desktop ? () => setActiveKey(null) : undefined}
        >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2">
                {keys.map((key) => {
                    const help = ECONOMY_HELP[key];
                    const meta = ECONOMY_META[key];
                    const Icon = meta.icon;
                    return (
                        <button
                            key={key}
                            type="button"
                            className={cn(
                                'group flex min-h-12 w-full items-center gap-2 rounded-xl border bg-background/80 p-2 text-left shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                activeKey === key ? 'border-primary/50 bg-background shadow-md' : 'border-border/70 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-background hover:shadow-md',
                            )}
                            aria-label={`${help.title}: ${values[key]}. Ver explicación`}
                            onMouseEnter={desktop ? () => setActiveKey(key) : undefined}
                            onFocus={() => setActiveKey(key)}
                            onClick={() => selectResource(key)}
                        >
                            <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-lg ring-1 ring-border/40', meta.ring)}>
                                <Icon className={cn('h-4 w-4', meta.color, meta.hoverAnim)} />
                            </span>
                            <span className="min-w-0 leading-tight">
                                <strong className="block text-[15px] leading-none text-foreground">{values[key]}</strong>
                                <span className="mt-0.5 block truncate text-[10px] font-medium text-muted-foreground">{key === 'points' ? 'Puntos' : help.title}</span>
                            </span>
                        </button>
                    );
                })}
            </div>

            {desktop && activeItem && activeMeta && ActiveIcon && (
                <div className="absolute right-[calc(100%+0.75rem)] top-1/2 z-30 w-72 -translate-y-1/2 rounded-2xl border border-primary/15 bg-popover p-4 text-left shadow-2xl animate-in fade-in-0 slide-in-from-right-2">
                    <div className="flex items-start gap-3">
                        <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', activeMeta.ring)}>
                            <ActiveIcon className={cn('h-5 w-5', activeMeta.color)} />
                        </span>
                        <div>
                            <p className="font-bold text-foreground">{activeItem.title}</p>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{activeItem.body}</p>
                        </div>
                    </div>
                </div>
            )}

            {!desktop && (
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogContent className="max-w-[calc(100vw-2rem)] rounded-2xl sm:max-w-sm">
                        {activeItem && activeMeta && ActiveIcon && (
                            <>
                                <DialogHeader>
                                    <DialogTitle className="flex items-center gap-3">
                                        <span className={cn('grid h-11 w-11 place-items-center rounded-2xl', activeMeta.ring)}>
                                            <ActiveIcon className={cn('h-5 w-5', activeMeta.color)} />
                                        </span>
                                        {activeItem.title}
                                    </DialogTitle>
                                </DialogHeader>
                                <p className="text-sm leading-relaxed text-muted-foreground">{activeItem.body}</p>
                            </>
                        )}
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}

// Guía animada de recursos usada dentro del diálogo "¿Cómo funcionan los puntos?".
function EconomyResourceCards() {
    return (
        <div className="grid gap-3 sm:grid-cols-2">
            {(Object.keys(ECONOMY_HELP) as (keyof typeof ECONOMY_HELP)[]).map(key => {
                const meta = ECONOMY_META[key];
                const item = ECONOMY_HELP[key];
                const Icon = meta.icon;
                return (
                    <div key={key} className="group relative overflow-hidden rounded-xl bg-card shadow-sm dark:border p-4 shadow-sm transition-shadow hover:shadow-md">
                        <div className={cn('absolute inset-x-0 top-0 h-1', meta.ring)} />
                        <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl', meta.ring)}>
                            <Icon className={cn('h-5 w-5', meta.color, meta.anim)} />
                        </span>
                        <h4 className="mt-3 font-bold text-foreground">{item.title}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.body}</p>
                    </div>
                );
            })}
        </div>
    );
}

// Formas de sumar puntos y recompensas (diálogo "Tu progreso en Andanzas").
const EARN_WAYS = [
    { icon: RouteIcon, label: 'Completar rutas guiadas' },
    { icon: Star, label: 'Dejar reseñas en los sitios' },
    { icon: Gamepad2, label: 'Jugar trivias y retos' },
    { icon: Calendar, label: 'Asistir a eventos culturales' },
    { icon: Heart, label: 'Guardar sitios en favoritos' },
    { icon: Share2, label: 'Compartir tus descubrimientos' },
] as const;

// Guía completa de progreso: reemplaza el bloque de texto denso por secciones claras.
function EconomyGuide() {
    return (
        <div className="space-y-4">
            <div className="relative flex items-center gap-3 overflow-hidden rounded-xl bg-accent p-5">
                <div className="min-w-0 flex-1">
                    <p className="type-overline text-primary">Andi te acompaña</p>
                    <h4 className="mt-1.5 font-heading text-xl font-semibold leading-tight">Cada experiencia impulsa tu recorrido</h4>
                    <p className="mt-1.5 text-label text-muted-foreground">
                        Explorar, aprender, jugar y aportar te da XP y recursos distintos. Cada uno cumple una función en tu aventura.
                    </p>
                </div>
                <img
                    src="/brand/andi/andi-frontal-512-transparent-v2.png"
                    alt="Andi presenta los recursos del perfil"
                    className="h-28 w-auto shrink-0 object-contain"
                />
            </div>

            <div className="flex gap-3 rounded-xl bg-card p-4 shadow-sm dark:border">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"><TrendingUp className="h-5 w-5" /></span>
                <div className="min-w-0">
                    <h4 className="font-semibold text-foreground">Nivel y experiencia (XP)</h4>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">La XP hace avanzar tu nivel, desde <strong className="font-semibold text-foreground">Explorador Novato</strong> hasta <strong className="font-semibold text-foreground">Leyenda de Cali</strong>. Los puntos, monedas, gemas y vidas son recursos diferentes: no reemplazan la XP.</p>
                </div>
            </div>

            <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Tus recursos</p>
                <EconomyResourceCards />
            </div>

            <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Cómo sumar puntos y recompensas</p>
                <ul className="grid gap-1.5 sm:grid-cols-2">
                    {EARN_WAYS.map(w => {
                        const Icon = w.icon;
                        return (
                            <li key={w.label} className="flex items-center gap-2 rounded-lg border bg-muted/30 px-2.5 py-2 text-xs font-medium">
                                <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                                <span className="leading-tight">{w.label}</span>
                            </li>
                        );
                    })}
                </ul>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs leading-snug">
                <Gamepad2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>En los juegos, las <strong className="font-semibold">vidas</strong> son intentos; las <strong className="font-semibold">monedas</strong> cubren compras frecuentes y las <strong className="font-semibold">gemas</strong>, beneficios de mayor valor. Tu máximo actual es de 3 vidas.</span>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-3 text-xs leading-snug">
                <Gift className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span><strong className="font-semibold">Próximamente:</strong> vas a poder canjear tus <strong className="font-semibold">Puntos</strong> por beneficios y experiencias exclusivas, y usar tus <strong className="font-semibold">Monedas y Gemas</strong> para canjes dentro de la app.</span>
            </div>
        </div>
    );
}

// Qué guarda el perfil: contenido del diálogo "Tu memoria de ciudad".
const CITY_MEMORY_ITEMS = [
    { icon: MapPin, tone: 'text-primary bg-primary/10', title: 'Cuaderno y sellos', text: 'Los territorios que vas explorando quedan marcados, sello a sello.' },
    { icon: RouteIcon, tone: 'text-primary bg-primary/10', title: 'Rutas y andanzas', text: 'Lo que ya caminaste, lo que está en progreso y lo que te espera.' },
    { icon: Award, tone: 'text-yellow-600 bg-yellow-500/10', title: 'Insignias y nivel', text: 'Reconocen tu curiosidad y tu constancia como explorador.' },
    { icon: Heart, tone: 'text-red-500 bg-red-500/10', title: 'Tus aportes', text: 'Reseñas, fotos y hallazgos que dejás para toda la comunidad.' },
    { icon: Sparkles, tone: 'text-primary bg-primary/10', title: 'Tu avatar', text: 'Le pone rostro y personalidad a toda esta experiencia.' },
] as const;

function CityMemoryGuide() {
    return (
        <div className="space-y-4">
            <p className="text-sm leading-relaxed text-foreground/90">
                No es una cuenta más: es la <strong className="font-semibold text-foreground">memoria de tu ciudad</strong>. Aquí queda viva la huella de lo que recorrés, descubrís y compartís en Cali.
            </p>
            <ul className="space-y-2">
                {CITY_MEMORY_ITEMS.map(item => {
                    const Icon = item.icon;
                    return (
                        <li key={item.title} className="flex items-start gap-3">
                            <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', item.tone)}>
                                <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold leading-tight text-foreground">{item.title}</p>
                                <p className="text-xs leading-snug text-muted-foreground">{item.text}</p>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <p className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs leading-snug text-foreground/80">
                Cada cosa que hacés en Andanzas suma a esta memoria: mientras más recorrés, más rica se vuelve tu historia con la ciudad.
            </p>
        </div>
    );
}

/**
 * Perfil de JUEGO: lo que se gana y se mide jugando (monedas, gemas, vidas, partidas, precisión, rachas).
 * El perfil de la app recoge el recorrido cultural; este se abre desde Jugar o desde una tarjeta del perfil.
 */
export const GameProfilePane: React.FC<{ open: boolean; onClose: () => void; onGoPlay?: () => void }> = ({ open, onClose, onGoPlay }) => {
    const { user } = useAuth();
    const { economy } = useLiveEconomy();
    const [summary, setSummary] = useState({ sessions: 0, score: 0, questions: 0, correct: 0, accuracy: 0, bestStreak: 0 });
    useEffect(() => {
        if (!open || !user) return;
        gamificationService.getUserGameSummary(user.id).then(setSummary).catch((error) => console.error('Error loading game summary', error));
    }, [open, user]);
    return (
        <DetailPane open={open} onClose={onClose} title="Perfil de juego">
            <div className="space-y-6 p-4 pb-8">
                {!user ? (
                    <p className="rounded-xl border bg-card p-4 text-label text-muted-foreground">Creá tu cuenta para guardar tu progreso de juego: monedas, gemas, vidas y tus mejores partidas.</p>
                ) : (
                    <>
                        <section>
                            <p className="type-overline mb-2 text-muted-foreground">Recursos de juego</p>
                            <EconomyResources
                                only={['coins', 'gems', 'lives']}
                                values={{
                                    points: economy?.app_points ?? 0,
                                    coins: economy?.coins ?? 0,
                                    gems: economy?.gems ?? 0,
                                    lives: `${economy?.lives ?? 0}/${economy?.max_lives ?? 3}`,
                                }}
                            />
                        </section>
                        <section>
                            <p className="type-overline mb-2 text-muted-foreground">Tu rendimiento</p>
                            <div className="grid grid-cols-2 gap-3">
                                <StatItem icon={Gamepad2} label="Partidas" value={summary.sessions} />
                                <StatItem icon={Trophy} label="Puntos en juegos" value={summary.score} />
                                <StatItem icon={Target} label="Precisión" value={`${summary.accuracy}%`} />
                                <StatItem icon={Flame} label="Mejor racha" value={summary.bestStreak} />
                            </div>
                            <p className="mt-3 text-label text-muted-foreground">Has respondido {summary.questions} preguntas y acertado {summary.correct}.</p>
                        </section>
                        {onGoPlay && <Button className="w-full rounded-full" onClick={onGoPlay}>Ir a Jugar</Button>}
                    </>
                )}
            </div>
        </DetailPane>
    );
};

const PerfilPanel: React.FC<PerfilPanelProps> = ({ favCount, reviewsCount, rutasCount, insigniasCount, onOpenInsigniasModal, routesInProgressCount, routesCompletedCount, favoriteSiteIds, sites, toggleFav, onOpenSite, onNavigate, more }) => {
    const { t, language } = useI18n();
    const { getHelp } = useHelpContent();
    const { user, signIn, signUp, logout, isAuthenticated, resetPassword, signInWithGoogle } = useAuth();
    const { addNotification } = useUserData();

    const [isRegistering, setIsRegistering] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [formName, setFormName] = useState('');
    const [formEmail, setFormEmail] = useState('');

    const [formPassword, setFormPassword] = useState('');
    const [formCity, setFormCity] = useState('');
    const [formTravelStyle, setFormTravelStyle] = useState('explorador');
    const [formBirthDate, setFormBirthDate] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const { economy } = useLiveEconomy();
    const [showGameProfile, setShowGameProfile] = useState(false);
    const [showInterestsModal, setShowInterestsModal] = useState(false);
    const [allBadges, setAllBadges] = useState<Insignia[]>([]);
    const [earnedBadgeIds, setEarnedBadgeIds] = useState<string[]>([]);
    const [badgeProgress, setBadgeProgress] = useState<Record<string, number>>({});
    const [selectedBadge, setSelectedBadge] = useState<Insignia | null>(null);
    const [stamps, setStamps] = useState<PassportStamp[]>([]);
    const [dynamicBanners, setDynamicBanners] = useState(AVAILABLE_BANNERS);
    const [myReviews, setMyReviews] = useState<Review[]>([]);
    const [activeTab, setActiveTab] = useState("overview");
    const headerSlot = useDesktopHeaderSlot();

    useEffect(() => {
        const loadBanners = async () => {
            const dbBanners = await bannerService.getProfileBanners();
            if (dbBanners.length > 0) {
                const merged = AVAILABLE_BANNERS.map(b => {
                    const db = dbBanners.find(dbb => dbb.section_key === `profile_banner_${b.id}`);
                    if (db) {
                        return {
                            ...b,
                            image_url: db.image_url || b.image_url,
                            title: db.title || b.title,
                            unlock_condition: db.content_text || b.unlock_condition,
                            image_position: (db as any).image_position ?? undefined,
                        };
                    }
                    return b;
                });
                setDynamicBanners(merged);
            }
        };
        loadBanners();
    }, []);
    const [showAvatarModal, setShowAvatarModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);
    
    // Gamification Modals
    const [showBannerGallery, setShowBannerGallery] = useState(false);
    const [showUnlockModal, setShowUnlockModal] = useState(false);
    const [unlockData, setUnlockData] = useState({ type: 'banner' as 'banner' | 'badge', name: '', description: '' });

    // Profile Edit State
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [editName, setEditName] = useState("");
    const [editCity, setEditCity] = useState("");

    const [availableAvatars, setAvailableAvatars] = useState<any[]>([]);

    React.useEffect(() => {
        if (user) {
            userService.getProfile(user.id).then((profile) => {
                setUserProfile(profile);
                if (profile) {
                    setEditName(profile.full_name || user.user_metadata?.full_name || "");
                    setEditCity(profile.city || user.user_metadata?.city || "");
                }
            });

            // Load badges
            const loadBadges = async () => {
                try {
                    const all = await gamificationService.getAllBadges();
                    setAllBadges(all);
                    const earnedIds = await gamificationService.getUserBadgeIds(user.id);
                    setEarnedBadgeIds(earnedIds);
                    const progress = await gamificationService.getUserBadgeProgress(user.id);
                    setBadgeProgress(progress);
                    const userStamps = await gamificationService.getUserPassportStamps(user.id);
                    setStamps(userStamps);
                    const reviews = await reviewsService.getByUserId(user.id);
                    setMyReviews(reviews);
                } catch (err) {
                    console.error("Error loading profile data", err);
                }
            };
            const loadAvatars = async () => {
                const databaseAvatars = await userService.getAvatarPresets();
                setAvailableAvatars(databaseAvatars.length > 0 ? databaseAvatars : HARDCODED_AVATARS);
            };
            loadBadges();
            loadAvatars();
        }
    }, [user, showInterestsModal]); // Refresh when modal closes (interests might change)

    // Desbloqueo de banners: las reglas viven en el PROPIO banner (app_banners.unlock_rule) y
    // el servidor las evalúa contra las métricas, persiste y devuelve los nuevos. Única fuente
    // de verdad: agregar/editar banners no requiere tocar este código.
    React.useEffect(() => {
        if (!userProfile) return;
        const level = economy?.level || userProfile.level || 1;
        const stats = {
            reviews: myReviews.length,
            saved_routes: userProfile.saved_routes?.length || 0,
            level,
            routes_completed: routesCompletedCount,
            badges: insigniasCount,
        };
        bannerService.syncProfileBannerUnlocks(stats).then(res => {
            if (res.newly_unlocked && res.newly_unlocked.length > 0) {
                setUserProfile(prev => prev ? { ...prev, unlocked_banners: res.unlocked_banners } : null);
                const first = res.newly_unlocked[0];
                setUnlockData({ type: 'banner', name: first.name, description: first.description || '¡Desbloqueaste una ilustración exclusiva para tu perfil!' });
                setShowUnlockModal(true);
                addNotification({
                    titulo: '¡Nuevo fondo de perfil!',
                    titulo_en: 'New profile background!',
                    descripcion: first.name,
                    descripcion_en: first.name,
                    leida: false,
                    icono: ImageIcon,
                    icono_name: 'Sparkles',
                    tipo: 'reward',
                    dedupe_key: `profile-banner:${first.id}`,
                    target_type: 'profile',
                    target_id: first.id,
                });
            }
        }).catch(() => { /* silencioso: no bloquea el perfil */ });
    }, [myReviews.length, userProfile?.saved_routes?.length, economy?.level, routesCompletedCount, insigniasCount, addNotification]);

    const handleDeleteReview = async (reviewId: string) => {
        toast((t('deleteConfirm') || "¿Estás seguro de eliminar esta reseña?"), {
            action: {
                label: (t('delete') || 'Eliminar'),
                onClick: async () => {
                    const success = await reviewsService.deleteReview(reviewId);
                    if (success) {
                        setMyReviews(prev => prev.filter(r => r.id !== reviewId));
                        toast.success("Reseña eliminada");
                    }
                }
            },
        });
    };

    const handleSelectAvatar = async (url: { id: string, image_url: string }) => {
        setLoading(true);
        try {
            await userService.updateProfileData(user!.id, { avatar_url: url.image_url, selected_avatar_id: url.id });
            // Force refresh user profile
            const updatedProfile = await userService.getProfile(user!.id);
            setUserProfile(updatedProfile);
            toast.success("¡Avatar actualizado!");
            setShowAvatarModal(false);
            
            // To update auth session metadata we must force a refresh (workaround for local state)
            // But since we use userProfile state mostly, it should be enough for the UI.
        } catch (e) {
            console.error(e);
            toast.error("Error al actualizar el avatar");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        setLoading(true);
        try {
            await userService.updateProfileData(user!.id, {
                full_name: editName,
                city: editCity
            });
            const updatedProfile = await userService.getProfile(user!.id);
            setUserProfile(updatedProfile);
            toast.success("¡Datos actualizados!");
            setIsEditingProfile(false);
        } catch (e) {
            console.error(e);
            toast.error("Error al actualizar datos");
        } finally {
            setLoading(false);
        }
    };

    const myFavorites = sites.filter(s => favoriteSiteIds.includes(s.id));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');
        setLoading(true);

        try {
            if (isResetting) {
                await resetPassword(formEmail);
                setSuccessMsg("Si el correo existe, recibirás un enlace de recuperación.");
            } else if (isRegistering) {
                await signUp(formEmail, formPassword, formName, {
                    city: formCity,
                    travel_style: formTravelStyle,
                    birth_date: formBirthDate
                });
                setSuccessMsg("Cuenta creada. Por favor verificá tu correo electrónico.");
            } else {
                await signIn(formEmail, formPassword);
            }
        } catch (err: unknown) {
            console.error(err);
            setErrorMsg(getAuthErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            await signInWithGoogle();
        } catch (error) {
            console.error("Google login error:", error);
            setErrorMsg("Error al iniciar con Google");
        }
    };

    if (!isAuthenticated) {
        return (
            <ScrollArea className="h-full">
                <div className="flex min-h-full flex-col items-center justify-center gap-6 p-6">
                    <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary">
                        <CardHeader className="text-center pb-2">
                            <UserCircle className="w-16 h-16 mx-auto text-primary mb-4" />
                            <CardTitle className="text-2xl">
                                {isResetting ? 'Recuperar Contraseña' : (isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión')}
                            </CardTitle>
                            <p className="text-muted-foreground mt-2 text-sm">
                                {isResetting ? 'Ingresá tu email para recibir un enlace de recuperación.' : (isRegistering ? 'Unite a la comunidad de exploradores.' : 'Accedé a tus rutas y progresos.')}
                            </p>
                        </CardHeader>
                        <CardContent>
                            {errorMsg && (
                                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md mb-4 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                                    <span>⚠️</span> {errorMsg}
                                </div>
                            )}
                            {successMsg && (
                                <div className="bg-green-100 text-green-800 text-sm p-3 rounded-md mb-4 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                                    <span>✅</span> {successMsg}
                                </div>
                            )}
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {isRegistering && !isResetting && (
                                    <>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Nombre</label>
                                            <Input
                                                placeholder="Tu nombre"
                                                value={formName}
                                                onChange={(e) => setFormName(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Ciudad / País</label>
                                            <Input
                                                placeholder="Ej: Cali, Valle del Cauca"
                                                value={formCity}
                                                onChange={(e) => setFormCity(e.target.value)}
                                                list="city-options"
                                            />
                                            <datalist id="city-options">
                                                {COLOMBIAN_CITIES.map((city) => (
                                                    <option key={city} value={city} />
                                                ))}
                                            </datalist>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Fecha de Nacimiento</label>
                                            <Input
                                                type="date"
                                                value={formBirthDate}
                                                onChange={(e) => setFormBirthDate(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Estilo de Viaje</label>
                                            <select
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                value={formTravelStyle}
                                                onChange={(e) => setFormTravelStyle(e.target.value)}
                                            >
                                                <option value="explorador">Explorador (Me gusta ver de todo)</option>
                                                <option value="gastronomico">Gastronómico (Amante de la comida)</option>
                                                <option value="cultural">Cultural (Museos e historia)</option>
                                                <option value="aventura">Aventura (Naturaleza y caminatas)</option>
                                                <option value="fiesta">Fiesta (Salsa y vida nocturna)</option>
                                            </select>
                                        </div>
                                    </>
                                )}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Email</label>
                                    <Input
                                        type="email"
                                        placeholder="hola@ejemplo.com"
                                        value={formEmail}
                                        onChange={(e) => setFormEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                {!isResetting && (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label className="text-sm font-medium">Contraseña</label>
                                            {!isRegistering && <button type="button" onClick={() => { setIsResetting(true); setErrorMsg(''); setSuccessMsg(''); }} className="text-xs text-primary hover:underline">¿Olvidaste tu contraseña?</button>}
                                        </div>
                                        <Input
                                            type="password"
                                            placeholder="••••••••"
                                            value={formPassword}
                                            onChange={(e) => setFormPassword(e.target.value)}
                                            required
                                            minLength={6}
                                        />
                                    </div>
                                )}
                                <Button type="submit" className="w-full h-11 text-base" disabled={loading}>
                                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {isResetting ? 'Enviar Enlace' : (isRegistering ? 'Registrarse' : 'Entrar')}
                                </Button>
                            </form>

                            {!isResetting && (
                                <>
                                    <div className="relative my-4">
                                        <div className="absolute inset-0 flex items-center">
                                            <span className="w-full border-t" />
                                        </div>
                                        <div className="relative flex justify-center text-xs uppercase">
                                            <span className="bg-background px-2 text-muted-foreground">O continuá con</span>
                                        </div>
                                    </div>
                                    <Button variant="outline" type="button" className="w-full" onClick={handleGoogleLogin}>
                                        <Chrome className="mr-2 h-4 w-4" />
                                        Google
                                    </Button>
                                </>
                            )}
                        </CardContent>
                        <CardFooter className="flex-col gap-3 pt-0">
                            <div className="text-sm text-center">
                                {isResetting ? (
                                    <button
                                        type="button"
                                        className="text-primary font-medium hover:underline"
                                        onClick={() => { setIsResetting(false); setErrorMsg(''); setSuccessMsg(''); }}
                                    >
                                        Volver al inicio de sesión
                                    </button>
                                ) : (
                                    <>
                                        <span className="text-muted-foreground">{isRegistering ? '¿Ya tenés cuenta?' : '¿No tenés cuenta?'}</span>{' '}
                                        <button
                                            type="button"
                                            className="text-primary font-medium hover:underline"
                                            onClick={() => { setIsRegistering(!isRegistering); setErrorMsg(''); setSuccessMsg(''); }}
                                        >
                                            {isRegistering ? 'Iniciá sesión' : 'Registrate'}
                                        </button>
                                    </>
                                )}
                            </div>
                            <div className="text-center px-4 space-y-2 border-t pt-3 w-full">
                                <p className="text-xs text-muted-foreground">
                                    Al continuar, aceptas nuestros <a href="/terms" className="underline hover:text-foreground">Términos de Servicio</a> y <a href="/privacy" className="underline hover:text-foreground">Política de Privacidad</a>.
                                </p>
                            </div>
                        </CardFooter>
                    </Card>
                    {more && (
                        <div className="w-full max-w-md">
                            <AjustesYAndanzas actions={more} showSession={false} />
                        </div>
                    )}
                </div>
            </ScrollArea >
        );
    }

    const displayName = userProfile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || "Explorador";
    const economyHelp = getHelp('economy');

    // Gamification Progress Math
    const currentLevel = economy?.level || userProfile?.level || 1;
    const currentLevelTier = getLevelTier(currentLevel);
    const currentXp = economy?.experience_points || userProfile?.experience_points || 0;
    const levelStartXp = economy?.level_start_xp || (100 * Math.pow(currentLevel - 1, 2));
    const nextLevelXp = economy?.next_level_xp || (100 * Math.pow(currentLevel, 2));
    const xpWithinLevel = Math.max(0, currentXp - levelStartXp);
    const xpNeededThisLevel = Math.max(1, nextLevelXp - levelStartXp);
    const progressPercent = Math.min(100, Math.round((xpWithinLevel / xpNeededThisLevel) * 100));

    const currentAvatarUrl = userProfile?.selected_avatar_id || userProfile?.avatar_url || user?.user_metadata?.avatar_url;
    
    // Get active banner image URL
    const activeBanner = userProfile?.selected_banner_id
        ? dynamicBanners.find(b => b.id === userProfile.selected_banner_id)
        : undefined;
    const activeBannerUrl = activeBanner?.image_url ?? null;
    // El encuadre del usuario manda; si no reposicionó, hereda el encuadre por defecto del catálogo.
    const bannerPosition = normalizeImagePosition((userProfile as any)?.banner_position ?? (activeBanner as any)?.image_position);

    return (
        <ScrollArea className="h-full w-full">
            <div className="mx-auto w-full max-w-[92rem] space-y-4 overflow-x-hidden p-3 pb-12 pr-5 sm:pr-6 md:p-5 md:pb-12">

                {/* Incomplete Profile Banner */}
                {userProfile && (!userProfile.full_name || !currentAvatarUrl || !userProfile.interests?.length) && (
                    <div className="bg-warning-soft border rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2">
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-card rounded-full text-warning-ink mt-0.5">
                                <Info className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="font-bold text-warning-ink text-sm">Perfil Incompleto</h4>
                                <p className="text-xs text-warning-ink mt-1">
                                    Terminá de completar tu perfil para guardar rutas, recibir sellos y personalizar tu experiencia.
                                    {!userProfile.full_name && " Faltan tus datos."}
                                    {!currentAvatarUrl && " Falta tu avatar."}
                                    {!userProfile.interests?.length && " Faltan tus intereses."}
                                </p>
                            </div>
                        </div>
                        <Button 
                            variant="default" 
                            size="sm" 
                            className="w-full sm:w-auto shrink-0"
                            onClick={() => setShowSettingsModal(true)}
                        >
                            Completar perfil
                        </Button>
                    </div>
                )}

                {/* Header Profile Section */}
                <div className="relative rounded-2xl overflow-hidden bg-muted/30 border border-border/50">
                    {activeBannerUrl ? (
                        <div className="absolute inset-0">
                            <img src={activeBannerUrl} alt="" className="absolute inset-0 h-full w-full" style={imagePositionStyle(bannerPosition)} />
                            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm sm:backdrop-blur-none sm:bg-gradient-to-t sm:from-background/90 sm:via-background/60 sm:to-transparent" />
                        </div>
                    ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5 opacity-50" />
                    )}

                    <Button
                        variant="secondary"
                        size="icon"
                        className="absolute right-4 top-4 z-20 rounded-full border border-border/50 bg-background/60 shadow-md backdrop-blur-md hover:bg-background/90"
                        onClick={() => setShowBannerGallery(true)}
                        title="Cambiar fondo y ajustar encuadre"
                        aria-label="Cambiar fondo y ajustar encuadre"
                    >
                        <ImageIcon className="h-4 w-4 text-foreground" />
                    </Button>
                    <Button
                        variant="secondary"
                        size="icon"
                        className="absolute right-16 top-4 z-20 rounded-full border border-border/50 bg-background/60 shadow-md backdrop-blur-md hover:bg-background/90"
                        onClick={() => setShowSettingsModal(true)}
                        title="Ajustes del perfil"
                        aria-label="Ajustes del perfil"
                    >
                        <Settings className="h-4 w-4 text-foreground" />
                    </Button>
                    <InfoHint
                        title="Tu memoria de ciudad"
                        trigger={
                            <button
                                type="button"
                                aria-label="Qué reúne tu perfil"
                                title="Qué reúne tu perfil"
                                className="absolute left-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/50 bg-background/60 text-foreground shadow-md backdrop-blur-md transition-colors hover:bg-background/90"
                            >
                                <Info className="h-4 w-4" />
                            </button>
                        }
                    >
                        <CityMemoryGuide />
                    </InfoHint>

                    <aside className="absolute right-6 top-1/2 z-10 hidden w-64 -translate-y-1/2 rounded-2xl border border-white/60 bg-background/85 p-3.5 shadow-lg backdrop-blur-md xl:block">
                        <div className="mb-2.5">
                            <p className="text-left text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Tus puntos</p>
                            <p className="mt-0.5 text-[10px] text-muted-foreground">Se ganan al recorrer, aprender, participar y jugar.</p>
                        </div>
                        <EconomyResources
                            desktop
                            only={['points']}
                            values={{
                                points: economy?.app_points ?? userProfile?.points ?? 0,
                                coins: economy?.coins ?? 0,
                                gems: economy?.gems ?? 0,
                                lives: `${economy?.lives ?? 0}/${economy?.max_lives ?? 3}`,
                            }}
                        />
                        <button type="button" onClick={() => setShowGameProfile(true)} className="mt-2 flex w-full items-center justify-between gap-2 rounded-xl border bg-background/80 px-3 py-2 text-left text-xs font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <span className="inline-flex items-center gap-2"><Gamepad2 className="h-4 w-4" aria-hidden="true" /> Tu perfil de juego</span>
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </aside>

                    <div className="relative z-10 flex flex-col items-center p-6 pt-12 text-center xl:min-h-[300px] xl:justify-center">
                        <button
                            type="button"
                            className="group relative mb-4"
                            onClick={() => setShowAvatarModal(true)}
                            aria-label="Cambiar avatar"
                        >
                            {/* Circular Progress SVG */}
                            <svg className="absolute -inset-2 w-[112px] h-[112px] -rotate-90">
                                <circle 
                                    cx="56" cy="56" r="52" 
                                    className="stroke-muted fill-none" 
                                    strokeWidth="4"
                                />
                                <circle 
                                    cx="56" cy="56" r="52" 
                                    className="stroke-primary fill-none transition-all duration-1000 ease-out" 
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                    strokeDasharray="326.72"
                                    strokeDashoffset={326.72 - (326.72 * progressPercent) / 100}
                                />
                            </svg>

                            <div className="w-24 h-24 rounded-full relative bg-background border-4 border-background overflow-hidden grid place-items-center shadow-lg group-hover:brightness-90 transition-all">
                                <UserAvatar userProfile={userProfile} className="w-full h-full border-0" />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Camera className="w-8 h-8 text-white" />
                                </div>
                            </div>
                            <div className="absolute -bottom-2 transform left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-0.5 rounded-full shadow-sm whitespace-nowrap z-10">
                                Lvl {currentLevel}
                            </div>
                        </button>

                        <h2 className="text-2xl font-bold mb-1 mt-2">{displayName}</h2>
                        <InfoHint
                            title={`Tu nivel: ${language === 'es' ? currentLevelTier.title : currentLevelTier.titleEn}`}
                            icon={<TrendingUp className="h-5 w-5" />}
                            trigger={
                                <button
                                    type="button"
                                    className="mb-2 inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-1 text-sm font-medium text-muted-foreground transition-colors hover:bg-background/70 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    {language === 'es' ? currentLevelTier.title : currentLevelTier.titleEn}
                                    <Info className="h-3.5 w-3.5" />
                                </button>
                            }
                        >
                            <LevelGuide currentLevel={currentLevel} />
                        </InfoHint>
                        <p className="text-xs text-primary font-medium flex items-center justify-center gap-1.5 mb-5 bg-primary/10 px-3 py-1 rounded-full">
                            {xpWithinLevel} / {xpNeededThisLevel} XP para el siguiente nivel
                        </p>

                        <div className="flex gap-4 w-full max-w-sm justify-center">
                            <button type="button" className="flex flex-1 flex-col items-center rounded-xl border bg-background/50 p-3 shadow-sm backdrop-blur-sm transition-colors hover:bg-background/80" onClick={() => setActiveTab('badges')}>
                                <span className="text-xl font-bold text-foreground">{insigniasCount}</span>
                                <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">{t('profile.badges')}</span>
                            </button>
                            <button type="button" className="flex flex-1 flex-col items-center rounded-xl border bg-background/50 p-3 shadow-sm backdrop-blur-sm transition-colors hover:bg-background/80" onClick={() => setActiveTab('activity')}>
                                <span className="text-xl font-bold text-foreground">{myReviews.length + myFavorites.length}</span>
                                <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">Aportes</span>
                            </button>
                        </div>
                        <div className="mt-4 w-full max-w-md rounded-2xl border border-white/50 bg-background/55 p-3 shadow-sm backdrop-blur-sm xl:hidden">
                            <div className="mb-2 flex items-center justify-between gap-2">
                                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">Tus puntos</p>
                                <p className="text-[10px] text-muted-foreground">Tocá para saber más</p>
                            </div>
                            <EconomyResources
                                only={['points']}
                                values={{
                                    points: economy?.app_points ?? userProfile?.points ?? 0,
                                    coins: economy?.coins ?? 0,
                                    gems: economy?.gems ?? 0,
                                    lives: `${economy?.lives ?? 0}/${economy?.max_lives ?? 3}`,
                                }}
                            />
                            <button type="button" onClick={() => setShowGameProfile(true)} className="mt-2 flex w-full items-center justify-between gap-2 rounded-xl border bg-background/80 px-3 py-2 text-left text-xs font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                <span className="inline-flex items-center gap-2"><Gamepad2 className="h-4 w-4" aria-hidden="true" /> Tu perfil de juego</span>
                                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>

                        <InfoHint
                            title={economyHelp.title}
                            contentClassName="sm:max-w-[720px]"
                            trigger={
                                <button type="button" className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
                                    <Info className="w-3.5 h-3.5" /> {language === 'es' ? '¿Cómo funcionan los puntos?' : 'How do points work?'}
                                </button>
                            }
                        >
                            <EconomyGuide />
                        </InfoHint>
                    </div>
                </div>

                {/* Tabs Navigation */}
                <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="w-full">
                    {headerSlot ? createPortal(
                        <TabsList aria-label="Secciones del perfil" className="inline-flex h-auto gap-1 rounded-full bg-muted p-1">
<TabsTrigger value="overview" className="h-9 flex-none rounded-full px-4 text-label font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">Cuaderno</TabsTrigger>
<TabsTrigger value="rutas" className="h-9 flex-none rounded-full px-4 text-label font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">Rutas</TabsTrigger>
<TabsTrigger value="badges" className="h-9 flex-none rounded-full px-4 text-label font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">Insignias</TabsTrigger>
<TabsTrigger value="activity" className="h-9 flex-none rounded-full px-4 text-label font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">Guardados</TabsTrigger>
{more && <TabsTrigger value="more" className="h-9 flex-none rounded-full px-4 text-label font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">Ajustes</TabsTrigger>}
                        </TabsList>,
                        headerSlot,
                    ) : (
                    <ScrollArea className="relative w-full whitespace-nowrap mb-6">
                        <TabsList className="inline-flex h-12 w-full justify-start rounded-xl bg-muted/50 p-1">
<TabsTrigger value="overview" className="rounded-lg px-4 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm flex-shrink-0">Cuaderno</TabsTrigger>
<TabsTrigger value="rutas" className="rounded-lg px-4 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm flex-shrink-0">Rutas</TabsTrigger>
<TabsTrigger value="badges" className="rounded-lg px-4 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm flex-shrink-0">Insignias</TabsTrigger>
<TabsTrigger value="activity" className="rounded-lg px-4 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm flex-shrink-0">Guardados</TabsTrigger>
{more && <TabsTrigger value="more" className="rounded-lg px-4 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm flex-shrink-0">Ajustes</TabsTrigger>}
                        </TabsList>
                        <div className="hidden sm:block absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background pointer-events-none" />
                    </ScrollArea>
                    )}
                    <p className={cn(headerSlot ? "mb-6" : "-mt-4 mb-6", "px-2 text-sm text-muted-foreground")}>
                        {activeTab === 'overview' && 'Tu cuaderno reúne la memoria de tus recorridos y los sellos que representan territorios explorados.'}
                        {activeTab === 'rutas' && 'Consultá las rutas que guardaste, empezaste o completaste y elegí tu próxima andanza.'}
                        {activeTab === 'badges' && 'Las insignias reconocen acciones y constancia; algunas evolucionan de bronce a plata y oro.'}
                        {activeTab === 'activity' && 'Tus aportes conservan reseñas, favoritos y otras huellas que compartís con la comunidad.'}
                        {activeTab === 'more' && 'Ajustes, ayuda y todo sobre Andanzas.'}
                    </p>

                    <TabsContent value="overview" className="space-y-6 mt-0">
                        {/* Experiencias Vividas */}
                        <div className="grid grid-cols-2 gap-3">
                            <Card className="overflow-hidden bg-card border shadow-sm">
                                <CardContent className="p-4 flex flex-col gap-2">
                                    <Map className="h-5 w-5 text-primary" />
                                    <span className="text-2xl font-bold">{routesCompletedCount}</span>
                                    <span className="text-xs opacity-70">Rutas Completadas</span>
                                </CardContent>
                            </Card>
                            <Card className="overflow-hidden bg-card border-none shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('badges')}>
                                <CardContent className="p-4 flex flex-col gap-2">
                                    <Award className="h-5 w-5 text-gold" />
                                    <span className="text-2xl font-bold">{insigniasCount}</span>
                                    <span className="text-xs opacity-70">Insignias Ganadas</span>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sellos: viven dentro del Cuaderno para mantener la coherencia del concepto */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-sm flex items-center gap-2">
                                    <Map className="h-4 w-4 text-primary" /> Mis Sellos
                                </h3>
                                <span className="text-xs text-muted-foreground">{stamps.length + (routesCompletedCount > 0 ? 1 : 0)} coleccionados</span>
                            </div>
                            <Card className="border-2 border-border bg-card overflow-hidden relative shadow-sm">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10" />
                                <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '16px 16px' }}></div>
                                <CardContent className="p-5 flex gap-4 overflow-x-auto snap-x hide-scrollbar">
                                    
                                    {/* Cali Stamp (Dynamic) */}
                                    {(() => {
                                        // Calculate total experiences dynamically based on user stats
                                        const totalExperiences = routesCompletedCount + (myReviews?.length || 0);
                                        // If no experiences, show a faded "Próximamente" state or early state.
                                        // But requirements said "aparecerá si tiene al menos 1 experiencia". 
                                        // However, providing a faded placeholder motivates them.
                                        
                                        // Stamp styles logic
                                        const isLevel1 = totalExperiences >= 1 && totalExperiences <= 4;
                                        const isLevel2 = totalExperiences >= 5 && totalExperiences <= 9;
                                        const isLevel3 = totalExperiences >= 10;
                                        const hasAnyExperience = totalExperiences > 0;
                                        
                                        const getStampStyle = () => {
                                            if (isLevel3) return 'border-yellow-400 bg-yellow-100/50 shadow-[0_0_15px_rgba(250,204,21,0.5)]';
                                            if (isLevel2) return 'border-primary bg-primary/10 shadow-sm';
                                            if (isLevel1) return 'border-border bg-background shadow-sm';
                                            return 'border-dashed border-border bg-muted/20 opacity-50 grayscale'; // Level 0
                                        };
                                        
                                        const getInnerStyle = () => {
                                            if (isLevel3) return 'bg-yellow-400/20 text-yellow-700';
                                            if (isLevel2) return 'bg-primary/20 text-primary-foreground';
                                            return 'bg-muted text-muted-foreground';
                                        };

                                        return (
                                            <div className="flex flex-col items-center gap-2 snap-center shrink-0 w-32 group cursor-pointer relative">
                                                {isLevel3 && (
                                                    <div className="absolute -top-3 right-0 bg-yellow-400 text-yellow-900 text-[10px] font-bold px-2 py-0.5 rounded-full z-10 shadow-md">
                                                        Oro
                                                    </div>
                                                )}
                                                
                                                {/* Sello postal: doble borde (externo sólido + interno punteado) sobre esquinas redondeadas */}
                                                <div className={`w-24 h-28 relative flex flex-col items-center justify-center p-1.5 rounded-lg border-2 overflow-hidden transition-transform group-hover:scale-105 duration-300 ${getStampStyle()}`}>

                                                    <div className={`w-full h-full border border-dashed rounded-sm flex flex-col items-center justify-center overflow-hidden p-1 ${isLevel3 ? 'border-yellow-500/50' : 'border-border'}`}>
                                                        <div className={`mb-1 h-1/2 w-full overflow-hidden rounded-sm ${getInnerStyle()} ${!hasAnyExperience ? 'grayscale opacity-40' : ''}`}>
                                                            <img src="/images/rewards/sello-cali-v2.webp" alt="Ilustración del sello de Santiago de Cali" className="h-full w-full object-cover" />
                                                        </div>
                                                        <span className={`text-[12px] font-black uppercase drop-shadow-sm tracking-widest mt-1 ${isLevel3 ? 'text-yellow-600' : (hasAnyExperience ? 'text-foreground' : 'text-muted-foreground')}`}>
                                                            Cali
                                                        </span>
                                                        <span className="text-[8px] font-mono opacity-60">
                                                            {hasAnyExperience ? `${totalExperiences} EXP` : '0 EXP'}
                                                        </span>
                                                    </div>
                                                </div>
                                                
                                                <div className="text-center mt-1 w-32 px-1">
                                                    <span className="text-xs font-bold leading-tight block w-full">
                                                        Santiago de Cali
                                                    </span>
                                                    <span className="text-[10px] text-muted-foreground block w-full leading-tight">
                                                        {isLevel3 ? 'Leyenda Urbana' : (isLevel2 ? 'Explorador Frecuente' : (isLevel1 ? 'Iniciando Viaje' : 'Por descubrir'))}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                    
                                    {/* Future region placeholder */}
                                    <div className="flex flex-col items-center gap-2 snap-center shrink-0 w-32 opacity-40 grayscale">
                                        <div className="w-24 h-28 rounded-lg border-2 border-muted border-dashed bg-muted/20 overflow-hidden flex flex-col items-center justify-center p-2">
                                            <div className="w-full h-full border border-dashed border-muted rounded-sm flex items-center justify-center">
                                                <GameMascot icon="leaf" accent="#1F9E5A" size={36} />
                                            </div>
                                        </div>
                                        <div className="text-center mt-1">
                                            <span className="text-xs font-bold leading-tight block">Valle del Cauca</span>
                                            <span className="text-[10px] text-muted-foreground block">Próximamente</span>
                                        </div>
                                    </div>
                                    
                                    {stamps.filter(s => s.stamp_type !== 'city' && s.city !== 'Cali').map((stamp, idx) => (
                                        <div key={stamp.id} className="flex flex-col items-center gap-2 snap-center shrink-0 w-32 group cursor-pointer relative">
                                            {/* Sellos adicionales: color de acento del tema aplicado por estilo inline
                                                (las clases Tailwind dinámicas se purgan en build, por eso no se usaban colores por clase) */}
                                            <div
                                                className="w-24 h-28 rounded-lg border-2 overflow-hidden flex flex-col items-center justify-center p-1.5 bg-primary/5 transition-transform group-hover:scale-105 duration-300"
                                                style={{ borderColor: stamp.color_theme || 'hsl(var(--primary) / 0.6)' }}
                                            >
                                                <div className="w-full h-full border border-dashed border-border rounded-sm flex flex-col items-center justify-center overflow-hidden">
                                                    {stamp.image_url ? (
                                                        <img src={stamp.image_url} alt={stamp.title} className="w-full h-full object-cover opacity-90" />
                                                    ) : (
                                                        <span className="text-[10px] font-black uppercase drop-shadow-sm rotate-[-15deg] opacity-80 text-primary">{stamp.city || 'Sellado'}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-center mt-1 w-32 px-1">
                                                <span className="text-xs font-bold leading-tight block w-full line-clamp-2">{stamp.title}</span>
                                                {stamp.subtitle && <span className="text-[10px] text-muted-foreground block w-full leading-tight line-clamp-1">{stamp.subtitle}</span>}
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* Rutas Tab */}
                    <TabsContent value="rutas" className="space-y-6 mt-0">
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { label: 'Por andar', value: rutasCount },
                                { label: 'En camino', value: routesInProgressCount },
                                { label: 'Terminadas', value: routesCompletedCount },
                            ].map((item) => (
                                <div key={item.label} className="rounded-xl bg-card p-4 text-center shadow-sm dark:border">
                                    <p className="font-heading text-[1.75rem] font-semibold leading-none text-foreground">{item.value}</p>
                                    <p className="mt-1.5 text-caption text-muted-foreground">{item.label}</p>
                                </div>
                            ))}
                        </div>
                        <EmptyState
                            icon={RouteIcon}
                            title={rutasCount + routesInProgressCount + routesCompletedCount > 0 ? 'Seguí tu camino' : 'Todavía no tenés rutas'}
                            description={rutasCount + routesInProgressCount + routesCompletedCount > 0 ? 'Retomá una ruta en curso o elegí otra para sumar sellos a tu cuaderno.' : 'Guardá una ruta para andarla cuando quieras: acá vas a ver las que tenés por andar, en camino y terminadas.'}
                            action={<Button className="rounded-full" onClick={() => onNavigate('rutas')}>Ver rutas</Button>}
                        />
                    </TabsContent>

                    <TabsContent value="badges" className="mt-0">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                            {allBadges.length > 0 ? (
                                allBadges.map(badge => (
                                    <BadgeCard
                                        key={badge.id}
                                        insignia={badge}
                                        obtenida={earnedBadgeIds.includes(String(badge.id))}
                                        onSelect={setSelectedBadge}
                                    />
                                ))
                            ) : (
                                <div className="col-span-full py-8 text-center text-muted-foreground">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                                    Cargando insignias...
                                </div>
                            )}
                        </div>
                        <BadgeDetailDialog
                            insignia={selectedBadge}
                            open={selectedBadge !== null}
                            onOpenChange={(detailOpen) => {
                                if (!detailOpen) setSelectedBadge(null);
                            }}
                            obtenida={selectedBadge ? earnedBadgeIds.includes(String(selectedBadge.id)) : false}
                            progress={selectedBadge?.family_key ? badgeProgress[selectedBadge.family_key] : undefined}
                        />
                    </TabsContent>

                    <TabsContent value="activity" className="mt-0 space-y-6">
                        {/* Recent Activity Feed */}
                        <div className="space-y-3">
                            <h3 className="font-semibold text-sm flex items-center gap-2">
                                <Share2 className="h-4 w-4 text-primary" /> Actividad reciente
                            </h3>
                            {myReviews.length > 0 ? (
                                <div className="space-y-3 pl-2 border-l-2 border-muted ml-2">
                                    {myReviews.slice(0, 3).map(review => {
                                        const site = sites.find(s => s.id === review.siteId);
                                        return (
                                            <div key={review.id} className="relative pl-4">
                                                <div className="absolute w-3 h-3 bg-primary rounded-full -left-[23px] top-1.5 ring-4 ring-background" />
                                                <Card className="border-none shadow-sm bg-muted/20 hover:bg-muted/40 transition-colors">
                                                    <CardContent className="p-3">
                                                        <p className="text-xs text-muted-foreground mb-1">Escribiste una reseña en</p>
                                                        <h4 className="font-semibold text-sm cursor-pointer hover:text-primary transition-colors" onClick={() => site && onOpenSite(site)}>
                                                            {site ? getTranslated(site, 'nombre', language) : 'Sitio desconocido'}
                                                        </h4>
                                                        <div className="flex items-center gap-1 text-xs text-yellow-600 mt-1">
                                                            <Star className="h-3 w-3 fill-current" />
                                                            <span>{review.rating}/5</span>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </div>
                                        )
                                    })}
                                </div>
                            ) : (
                                <EmptyState
                                    icon={MapPin}
                                    title="Aún no hay actividad reciente"
                                    description="Empezá a explorar la ciudad y dejá tu huella: tus reseñas y descubrimientos aparecerán acá."
                                    action={<Button className="rounded-full" onClick={() => onNavigate('explorar')}>Descubrir sitios</Button>}
                                />
                            )}
                        </div>

                        {/* Favorites Section */}
                        <div className="space-y-3">
                            <h3 className="font-semibold text-sm flex items-center gap-2">
                                <Heart className="h-4 w-4 text-primary" /> {t('profile.favorites')} ({myFavorites.length})
                            </h3>
                            {myFavorites.length > 0 ? (
                                <div className="grid gap-2">
                                    {myFavorites.map(site => (
                                        <Card
                                            key={site.id}
                                            className="group overflow-hidden border-none shadow-sm bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer"
                                            onClick={() => onOpenSite(site)}
                                        >
                                            <CardContent className="flex p-3 gap-3">
                                                <div className="h-16 w-16 rounded-xl bg-muted flex-shrink-0 overflow-hidden">
                                                    <LazyImage src={site.logoUrl ?? ''} alt="" tint={getCategoryKey(site.tipo)} className="h-full w-full object-cover" />
                                                </div>
                                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                    <h4 className="font-semibold truncate">{getTranslated(site, 'nombre', language)}</h4>
                                                    <p className="text-xs text-muted-foreground truncate">{getMacroCategory(getTranslated(site, 'tipo', language) as string, language)}</p>
                                                </div>
                                                <div className="flex flex-col justify-center gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            toggleFav(site.id);
                                                        }}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <Card className="border-none shadow-sm bg-card hover:shadow-md transition-colors cursor-pointer">
                                    <CardContent className="p-6 text-center flex flex-col items-center">
                                        <div className="p-3 bg-accent rounded-full mb-3">
                                            <Heart className="h-8 w-8 text-primary" />
                                        </div>
                                        <p className="text-sm font-semibold text-foreground mb-1">Aún no tenés favoritos</p>
                                        <p className="text-xs text-muted-foreground mb-3 leading-relaxed">Guardá los sitios que más te gusten tocando el corazón. Así armarás tu propia ruta personal.</p>
                                        <Button variant="outline" size="sm" className="rounded-full" onClick={() => onNavigate('explorar')}>Encontrar favoritos</Button>
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        {/* Reviews Section */}
                        <div className="space-y-3">
                            <h3 className="font-semibold text-sm flex items-center gap-2">
                                <MessageSquare className="h-4 w-4 text-primary" /> {t('profile.reviews')} ({myReviews.length})
                            </h3>
                            {myReviews.length > 0 ? (
                                <div className="grid gap-2">
                                    {myReviews.map(review => {
                                        const site = sites.find(s => s.id === review.siteId);
                                        return (
                                            <Card
                                                key={review.id}
                                                className="border-none shadow-sm bg-muted/20 cursor-pointer hover:bg-muted/40 transition-colors"
                                                onClick={() => site && onOpenSite(site)}
                                            >
                                                <CardContent className="p-3 space-y-2">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-semibold text-sm">
                                                                {site ? getTranslated(site, 'nombre', language) : 'Sitio desconocido'}
                                                            </h4>
                                                            <div className="flex items-center gap-1 text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                                                                <Star className="h-3 w-3 fill-current" />
                                                                <span>{review.rating}/5</span>
                                                                <span className="text-muted-foreground mx-1">•</span>
                                                                <span className="text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</span>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-6 w-6 text-destructive hover:bg-destructive/10 -mt-1 -mr-1"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDeleteReview(review.id);
                                                            }}
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                    {review.text && (
                                                        <p className="text-xs text-muted-foreground line-clamp-2">"{review.text}"</p>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        );
                                    })}
                                </div>
                            ) : (
                                <Card className="border-none shadow-sm bg-card hover:shadow-md transition-colors cursor-pointer">
                                    <CardContent className="p-6 text-center flex flex-col items-center">
                                        <div className="p-3 bg-accent rounded-full mb-3">
                                            <MessageSquare className="h-8 w-8 text-primary" />
                                        </div>
                                        <p className="text-sm font-semibold text-foreground mb-1">Sin reseñas</p>
                                        <p className="text-xs text-muted-foreground mb-3 leading-relaxed">Tus aportes ayudan a que la comunidad crezca. Deja tu opinión en los sitios que visites.</p>
                                        <Button variant="outline" size="sm" className="rounded-full" onClick={() => onNavigate('explorar')}>Escribir una reseña</Button>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </TabsContent>

                    {more && (
                        <TabsContent value="more" className="mt-0 max-w-xl">
                            <AjustesYAndanzas actions={more} />
                        </TabsContent>
                    )}
                </Tabs>

                {/* Avatar Selection Modal */}
                <Dialog open={showAvatarModal} onOpenChange={setShowAvatarModal}>
                    <DialogContent className="max-w-xs sm:max-w-sm rounded-2xl p-6 max-h-[85vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="text-center font-bold text-xl">Elige tu Avatar</DialogTitle>
                        </DialogHeader>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                            {/* Current Google Avatar if exists */}
                            {user?.user_metadata?.avatar_url && !user?.user_metadata?.avatar_url.includes('/avatars/') && (
                                <div 
                                    className={`relative cursor-pointer flex flex-col items-center gap-2 group p-2 rounded-xl transition-all ${currentAvatarUrl === user.user_metadata.avatar_url ? 'bg-primary/10 ring-2 ring-primary' : 'hover:bg-muted'}`}
                                    onClick={() => handleSelectAvatar({ id: 'google', image_url: user.user_metadata.avatar_url })}
                                >
                                    <div className="w-16 h-16 rounded-full overflow-hidden shadow-md group-hover:scale-105 transition-transform">
                                        <img src={user.user_metadata.avatar_url} alt="Google Avatar" className="w-full h-full object-cover" />
                                    </div>
                                    <span className="text-xs font-semibold text-center">Foto de Google</span>
                                </div>
                            )}

                            {/* Custom Avatars */}
                            {availableAvatars.map(avatar => (
                                <div 
                                    key={avatar.id} 
                                    className={`relative cursor-pointer flex flex-col items-center gap-2 group p-3 rounded-xl transition-all border ${currentAvatarUrl === avatar.image_url ? 'bg-primary/10 border-primary shadow-sm' : 'border-transparent hover:bg-muted'}`}
                                    onClick={() => handleSelectAvatar({ id: avatar.id, image_url: avatar.image_url })}
                                >
                                    <div className="w-16 h-16 rounded-full overflow-hidden shadow-md group-hover:scale-105 transition-transform bg-muted border-2 border-background">
                                        <img src={avatar.image_url} alt={avatar.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="text-center">
                                        <span className="block text-sm font-bold leading-none mb-1">{avatar.name}</span>
                                        {avatar.personality_title && (
                                            <span className="block text-[10px] text-primary font-medium">{avatar.personality_title}</span>
                                        )}
                                        {avatar.phrase && (
                                            <span className="block text-[9px] text-muted-foreground mt-1 italic leading-tight">"{avatar.phrase}"</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Settings Modal */}
                <Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
                    <DialogContent className="max-h-[90dvh] max-w-md overflow-y-auto rounded-2xl border-primary/10 p-0">
                        <DialogHeader className="relative overflow-hidden border-b bg-accent p-6 pb-5">
                            <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
                            <DialogTitle className="relative flex items-center gap-3 text-xl font-bold">
                                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/15">
                                    <Settings className="h-5 w-5" />
                                </span>
                                <span>
                                    Configuración
                                    <span className="mt-0.5 block text-xs font-normal text-muted-foreground">Tu identidad, preferencias y privacidad.</span>
                                </span>
                            </DialogTitle>
                        </DialogHeader>
                        
                        <div className="space-y-3 p-5">
                            {isEditingProfile ? (
                                <div className="space-y-3 rounded-xl bg-accent p-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium">Alias o Seudónimo</label>
                                        <Input value={editName} onChange={e => setEditName(e.target.value)} className="h-9" placeholder="Tu alias" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium">Ciudad</label>
                                        <Input value={editCity} onChange={e => setEditCity(e.target.value)} className="h-9" placeholder="Ej: Cali" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-muted-foreground">Correo Electrónico (Solo Lectura)</label>
                                        <Input value={userProfile?.email || user?.email || ""} disabled className="h-9 bg-muted/50 cursor-not-allowed" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-muted-foreground">Fecha de Nacimiento (Solo Lectura)</label>
                                        <Input value={user?.user_metadata?.birth_date || "No registrada"} disabled className="h-9 bg-muted/50 cursor-not-allowed" />
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <Button variant="outline" size="sm" className="flex-1" onClick={() => setIsEditingProfile(false)}>Cancelar</Button>
                                        <Button size="sm" className="flex-1" onClick={handleSaveProfile} disabled={loading}>
                                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Guardar"}
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 rounded-xl bg-accent p-4">
                                    <UserAvatar userProfile={userProfile} className="h-12 w-12 shrink-0 border-2 border-background shadow-sm" />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">Datos del explorador</p>
                                        <h4 className="mt-0.5 truncate text-sm font-bold">{editName || displayName}</h4>
                                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                            {editCity || userProfile?.city || 'Ciudad por completar'} · {userProfile?.email || user?.email}
                                        </p>
                                    </div>
                                    <Button size="sm" variant="outline" onClick={() => setIsEditingProfile(true)} className="h-8 shrink-0 rounded-full">
                                        <Edit2 className="h-3.5 w-3.5 mr-1.5" />
                                        {t('edit')}
                                    </Button>
                                </div>
                            )}

                            <div className="flex items-center justify-between rounded-xl bg-card shadow-sm dark:border p-3.5">
                                <div>
                                    <h4 className="text-sm font-semibold">{language === 'es' ? 'Preferencias de viaje' : 'Travel preferences'}</h4>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {userProfile?.interests && userProfile.interests.length > 0
                                            ? `${userProfile.interests.length} ${userProfile.interests.length === 1 ? 'interés configurado' : 'intereses configurados'}`
                                            : (language === 'es' ? 'Configura tu perfil' : 'Setup your profile')}
                                    </p>
                                </div>
                                <Button size="sm" onClick={() => setShowInterestsModal(true)} className="rounded-full h-8">
                                    <Edit2 className="h-3.5 w-3.5 mr-1.5" />
                                    {t('edit')}
                                </Button>
                            </div>
                            
                            <div className="flex items-center justify-between rounded-xl bg-card shadow-sm dark:border p-3.5">
                                <div>
                                    <h4 className="text-sm font-semibold">{t('profile.enableNotifications')}</h4>
                                    <p className="text-xs text-muted-foreground mt-0.5">Alertas de rutas y logros</p>
                                </div>
                                <Switch defaultChecked id="notifications-switch" />
                            </div>
                            
                            <div className="flex items-center justify-between rounded-xl bg-card shadow-sm dark:border p-3.5">
                                <div>
                                    <h4 className="text-sm font-semibold">Perfil accesible</h4>
                                    <p className="text-xs text-muted-foreground mt-0.5">Guardar preferencias de accesibilidad en tu cuenta</p>
                                </div>
                                <Switch 
                                    checked={userProfile?.accessibility_preferences?.persist || false} 
                                    onChange={async (e) => {
                                        const checked = e.target.checked;
                                        if (user) {
                                            const updatedPrefs = { ...userProfile?.accessibility_preferences, persist: checked };
                                            await userService.updateProfileData(user.id, { accessibility_preferences: updatedPrefs });
                                            setUserProfile(prev => prev ? { ...prev, accessibility_preferences: updatedPrefs } : prev);
                                            toast.success("Preferencias guardadas");
                                        }
                                    }} 
                                    id="accessibility-persist-switch" 
                                />
                            </div>

                            <div className="flex flex-col gap-2 rounded-xl bg-card shadow-sm dark:border p-3.5">
                                <h4 className="text-sm font-semibold">Privacidad y documentos</h4>
                                <div className="flex gap-4 mt-1">
                                    <a href="/terms" className="text-xs text-primary hover:underline">Términos de Servicio</a>
                                    <a href="/privacy" className="text-xs text-primary hover:underline">Política de Privacidad</a>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-1">{userProfile?.legal_accepted_at ? `Aceptados el ${new Date(userProfile.legal_accepted_at).toLocaleDateString()}` : 'Aceptados al crear tu cuenta'}</p>
                            </div>
                            
                            <Button 
                                variant="outline" 
                                onClick={() => {
                                    setShowSettingsModal(false);
                                    logout();
                                }} 
                                className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/20 h-11 rounded-xl mt-4 font-semibold"
                            >
                                <LogIn className="h-4 w-4 mr-2 rotate-180" />
                                {t('logOutButton')}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

            </div>
            <OnboardingModal isOpen={showInterestsModal} onClose={() => setShowInterestsModal(false)} isEditing={true} />
            <BannerGalleryModal 
                open={showBannerGallery}
                onOpenChange={setShowBannerGallery}
                unlockedBanners={userProfile?.unlocked_banners || []}
                selectedBannerId={userProfile?.selected_banner_id}
                selectedPosition={(userProfile as any)?.banner_position}
                onBannerSelected={(id, position) => {
                    setUserProfile(prev => prev ? ({ ...prev, selected_banner_id: id, banner_position: position } as any) : null);
                }}
                dynamicBanners={dynamicBanners}
            />

            <RewardUnlockModal
                open={showUnlockModal}
                onOpenChange={setShowUnlockModal}
                rewardType={unlockData.type}
                rewardName={unlockData.name}
                description={unlockData.description}
                onActionClick={() => setShowBannerGallery(true)}
            />
        <GameProfilePane open={showGameProfile} onClose={() => setShowGameProfile(false)} onGoPlay={() => { setShowGameProfile(false); onNavigate('juegos'); }} />
        </ScrollArea>
    );
};

export default PerfilPanel;
