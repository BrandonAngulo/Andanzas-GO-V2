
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
import { Heart, MessageSquare, Route as RouteIcon, Flag, Trophy, Award, LogIn, UserCircle, UserPlus, Loader2, Chrome, Settings, MapPin, Share2, Map, Star, Trash2, Camera, Edit2, Info, ImageIcon, Coins, Gem, Sparkles, Flame, Target, Gamepad2, Calendar, Gift, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { BadgeCard } from '../shared/BadgeCard';
import { BadgeDetailDialog } from '../shared/BadgeDetailDialog';
import { UserAvatar } from '../shared/UserAvatar';
import { InfoHint } from '../shared/InfoHint';
import { AjustesYAndanzas, type MoreActions } from '../profile/AjustesYAndanzas';
import { useHelpContent } from '../../hooks/useHelpContent';
import { gamificationService } from '../../services/gamification.service';
import { useI18n } from '../../i18n';
import { useAuth } from '../../contexts/AuthContext';
import { useUserData } from '../../contexts/UserDataContext';
import { getAuthErrorMessage } from '../../services/auth.service';
import { userService, ResidenceType } from '../../services/user.service';
import { countryOptions } from '../../lib/countries';
import OnboardingModal from '../panels/OnboardingModal';
import { UserProfile, Insignia, Review, Site, PassportStamp, ActivePanelType, Ruta } from '../../types';
import { RouteDiscoveryCard } from '../routes/RouteDiscoveryCard';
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
import { TuRecorrido } from '../profile/TuRecorrido';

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
    /** Rutas conocidas (temáticas + propias) e ids en curso / terminadas, para listar «Tus rutas» con datos reales. */
    routes?: Ruta[];
    routesInProgressIds?: string[];
    routesCompletedIds?: string[];
    onOpenRoute?: (route: Ruta) => void;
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
    points: { title: 'econ.points', body: 'econ.pointsBody' },
    coins: { title: 'econ.coins', body: 'econ.coinsBody' },
    gems: { title: 'econ.gems', body: 'econ.gemsBody' },
    lives: { title: 'econ.lives', body: 'econ.livesBody' }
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
        meaningEn: 'You are creating your first footprints: you know the essential features and are starting to save places, play and explore.',
    },
    {
        min: 3,
        max: 5,
        title: 'Caminante Urbano',
        titleEn: 'Urban Trekker',
        meaning: 'Ya explorás con constancia. Tu perfil empieza a reunir rutas, hallazgos y aportes que cuentan cómo vivís la ciudad.',
        meaningEn: 'You explore consistently. Your profile is starting to gather routes, finds and contributions that tell how you live the city.',
    },
    {
        min: 6,
        max: 9,
        title: 'Maestro Cultural',
        titleEn: 'Culture Master',
        meaning: 'Has conectado recorridos, saberes y experiencias. Tu trayectoria demuestra una relación amplia con la cultura local.',
        meaningEn: 'You have connected routes, knowledge and experiences. Your path shows a broad relationship with local culture.',
    },
    {
        min: 10,
        max: Number.POSITIVE_INFINITY,
        title: 'Leyenda de Cali',
        titleEn: 'Legend of Cali',
        meaning: 'Tu memoria de ciudad es extensa y diversa. Este nivel reconoce una trayectoria sostenida de exploración y participación.',
        meaningEn: 'Your memory of the city is extensive and diverse. This level recognizes a sustained path of exploration and participation.',
    },
] as const;

const rb = (s: string, cls: string) => s.split('**').map((p, i) => (i % 2 ? <strong key={i} className={cls}>{p}</strong> : <React.Fragment key={i}>{p}</React.Fragment>));

const getLevelTier = (level: number) => LEVEL_TIERS.find(tier => level >= tier.min && level <= tier.max) ?? LEVEL_TIERS[0];

function LevelGuide({ currentLevel }: { currentLevel: number }) {
    const { t, language } = useI18n();
    const currentTier = getLevelTier(currentLevel);
    return (
        <div className="space-y-3">
            <p className="text-sm leading-relaxed text-foreground/80">
                {t('level.intro')}
            </p>
            <div className="space-y-2">
                {LEVEL_TIERS.map((tier) => {
                    const isCurrent = tier.title === currentTier.title;
                    const range = Number.isFinite(tier.max) ? t('level.rangeLevels', { a: tier.min, b: tier.max }) : t('level.fromLevel', { n: tier.min });
                    return (
                        <div
                            key={tier.title}
                            className={cn(
                                'rounded-2xl border p-3 transition-colors',
                                isCurrent ? 'border-primary/35 bg-primary/10' : 'border-border/70 bg-muted/25',
                            )}
                        >
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-sm font-bold text-foreground">{language === 'es' ? tier.title : tier.titleEn}</p>
                                <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', isCurrent ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground')}>
                                    {isCurrent ? t('level.yourStage', { n: currentLevel }) : range}
                                </span>
                            </div>
                            <p className="mt-1 text-xs leading-snug text-muted-foreground">{language === 'es' ? tier.meaning : tier.meaningEn}</p>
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
    const { t } = useI18n();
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
                            aria-label={t('econ.ariaExplain', { title: t(help.title), value: values[key] })}
                            onMouseEnter={desktop ? () => setActiveKey(key) : undefined}
                            onFocus={() => setActiveKey(key)}
                            onClick={() => selectResource(key)}
                        >
                            <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-lg ring-1 ring-border/40', meta.ring)}>
                                <Icon className={cn('h-4 w-4', meta.color, meta.hoverAnim)} />
                            </span>
                            <span className="min-w-0 leading-tight">
                                <strong className="block text-[15px] leading-none text-foreground">{values[key]}</strong>
                                <span className="mt-0.5 block truncate text-[10px] font-medium text-muted-foreground">{key === 'points' ? t('econ.pointsShort') : t(help.title)}</span>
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
                            <p className="font-bold text-foreground">{t(activeItem.title)}</p>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t(activeItem.body)}</p>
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
                                        {t(activeItem.title)}
                                    </DialogTitle>
                                </DialogHeader>
                                <p className="text-sm leading-relaxed text-muted-foreground">{t(activeItem.body)}</p>
                            </>
                        )}
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}

// Guía animada de recursos usada dentro del diálogo "¿Cómo funcionan los puntos?".
function EconomyResourceCards({ only }: { only?: (keyof typeof ECONOMY_HELP)[] }) {
    const { t } = useI18n();
    return (
        <div className="grid gap-3 sm:grid-cols-2">
            {(only ?? (Object.keys(ECONOMY_HELP) as (keyof typeof ECONOMY_HELP)[])).map(key => {
                const meta = ECONOMY_META[key];
                const item = ECONOMY_HELP[key];
                const Icon = meta.icon;
                return (
                    <div key={key} className="group relative overflow-hidden rounded-xl bg-card shadow-sm dark:border p-4 shadow-sm transition-shadow hover:shadow-md">
                        <div className={cn('absolute inset-x-0 top-0 h-1', meta.ring)} />
                        <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl', meta.ring)}>
                            <Icon className={cn('h-5 w-5', meta.color, meta.anim)} />
                        </span>
                        <h4 className="mt-3 font-bold text-foreground">{t(item.title)}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t(item.body)}</p>
                    </div>
                );
            })}
        </div>
    );
}

// Formas de sumar puntos y recompensas (diálogo "Tu progreso en Andanzas").
const EARN_WAYS = [
    { icon: RouteIcon, label: 'econ.earn1' },
    { icon: Star, label: 'econ.earn2' },
    { icon: Gamepad2, label: 'econ.earn3' },
    { icon: Calendar, label: 'econ.earn4' },
    { icon: Heart, label: 'econ.earn5' },
    { icon: Share2, label: 'econ.earn6' },
] as const;

// Guía completa de progreso: reemplaza el bloque de texto denso por secciones claras.
function EconomyGuide() {
    const { t } = useI18n();
    return (
        <div className="space-y-4">
            <div className="relative flex items-center gap-3 overflow-hidden rounded-xl bg-accent p-5">
                <div className="min-w-0 flex-1">
                    <p className="type-overline text-primary">{t('play.andiWithYou')}</p>
                    <h4 className="mt-1.5 font-heading text-xl font-semibold leading-tight">{t('guide.everyExperience')}</h4>
                    <p className="mt-1.5 text-label text-muted-foreground">
                        {t('guide.xpIntro')}
                    </p>
                </div>
                <img
                    src="/brand/andi/poses/andi-pin.webp"
                    alt={t('guide.andiAlt')}
                    className="h-28 w-auto shrink-0 object-contain"
                />
            </div>

            <div className="flex gap-3 rounded-xl bg-card p-4 shadow-sm dark:border">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"><TrendingUp className="h-5 w-5" /></span>
                <div className="min-w-0">
                    <h4 className="font-semibold text-foreground">{t('guide.levelXp')}</h4>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{rb(t('guide.xpLevels'), 'font-semibold text-foreground')}</p>
                </div>
            </div>

            <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('guide.yourResources')}</p>
                <EconomyResourceCards only={['points', 'coins']} />
            </div>

            <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('guide.howToEarn')}</p>
                <ul className="grid gap-1.5 sm:grid-cols-2">
                    {EARN_WAYS.map(w => {
                        const Icon = w.icon;
                        return (
                            <li key={t(w.label)} className="flex items-center gap-2 rounded-lg border bg-muted/30 px-2.5 py-2 text-xs font-medium">
                                <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                                <span className="leading-tight">{t(w.label)}</span>
                            </li>
                        );
                    })}
                </ul>
            </div>


            <div className="flex items-start gap-2.5 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-3 text-xs leading-snug">
                <Gift className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{rb(t('guide.redeemSoon'), 'font-semibold')}</span>
            </div>
        </div>
    );
}

// Qué guarda el perfil: contenido del diálogo «Tu memoria de ciudad».
const CITY_MEMORY_ITEMS = [
    { icon: MapPin, tone: 'text-primary bg-primary/10', title: 'city.stamps', text: 'city.stampsText' },
    { icon: RouteIcon, tone: 'text-primary bg-primary/10', title: 'city.routes', text: 'city.routesText' },
    { icon: Award, tone: 'text-yellow-600 bg-yellow-500/10', title: 'city.badges', text: 'city.badgesText' },
    { icon: Heart, tone: 'text-red-500 bg-red-500/10', title: 'city.contrib', text: 'city.contribText' },
    { icon: Sparkles, tone: 'text-primary bg-primary/10', title: 'city.avatar', text: 'city.avatarText' },
] as const;

function CityMemoryGuide() {
    const { t } = useI18n();
    return (
        <div className="space-y-4">
            <p className="text-sm leading-relaxed text-foreground/90">
                {rb(t('guide.cityIntro'), 'font-semibold text-foreground')}
            </p>
            <ul className="space-y-2">
                {CITY_MEMORY_ITEMS.map(item => {
                    const Icon = item.icon;
                    return (
                        <li key={t(item.title)} className="flex items-start gap-3">
                            <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', item.tone)}>
                                <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold leading-tight text-foreground">{t(item.title)}</p>
                                <p className="text-xs leading-snug text-muted-foreground">{t(item.text)}</p>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <p className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs leading-snug text-foreground/80">
                {t('guide.cityOutro')}
            </p>
        </div>
    );
}

/**
 * Perfil de JUEGO: lo que se gana y se mide jugando (monedas, gemas, vidas, partidas, precisión, rachas).
 * El perfil de la app recoge el recorrido cultural; este se abre desde Jugar o desde una tarjeta del perfil.
 */
export const GameProfilePane: React.FC<{ open: boolean; onClose: () => void; onGoPlay?: () => void }> = ({ open, onClose, onGoPlay }) => {
    const { t } = useI18n();
    const { user } = useAuth();
    const { economy } = useLiveEconomy();
    const [summary, setSummary] = useState({ sessions: 0, score: 0, questions: 0, correct: 0, accuracy: 0, bestStreak: 0 });
    useEffect(() => {
        if (!open || !user) return;
        gamificationService.getUserGameSummary(user.id).then(setSummary).catch((error) => console.error('Error loading game summary', error));
    }, [open, user]);
    return (
        <DetailPane open={open} onClose={onClose} title={t('prof.gameProfile')}>
            <div className="space-y-6 p-4 pb-8">
                {!user ? (
                    <p className="rounded-xl border bg-card p-4 text-label text-muted-foreground">{t('prof.gameProfileGuest')}</p>
                ) : (
                    <>
                        <section>
                            <p className="type-overline mb-2 text-muted-foreground">{t('prof.gameResources')}</p>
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
                            <p className="type-overline mb-2 text-muted-foreground">{t('prof.performance')}</p>
                            <div className="grid grid-cols-2 gap-3">
                                <StatItem icon={Gamepad2} label={t('prof.games')} value={summary.sessions} />
                                <StatItem icon={Trophy} label={t('prof.gamePoints')} value={summary.score} />
                                <StatItem icon={Target} label={t('prof.accuracy')} value={`${summary.accuracy}%`} />
                                <StatItem icon={Flame} label={t('prof.bestStreak')} value={summary.bestStreak} />
                            </div>
                            <p className="mt-3 text-label text-muted-foreground">{t('prof.statsGameSummary', { q: summary.questions, c: summary.correct })}</p>
                        </section>
                        {onGoPlay && <Button className="w-full rounded-full" onClick={onGoPlay}>{t('prof.goPlay')}</Button>}
                    </>
                )}
            </div>
        </DetailPane>
    );
};

// Resumen de juego dentro del perfil general (el «perfil de juego» completo vive dentro de Juegos).
function GameSummarySection({ onGoPlay }: { onGoPlay: () => void }) {
    const { t } = useI18n();
    const { user } = useAuth();
    const [summary, setSummary] = useState<{ sessions: number; score: number; questions: number; correct: number; accuracy: number; bestStreak: number } | null>(null);
    useEffect(() => {
        if (!user) return;
        let alive = true;
        gamificationService.getUserGameSummary(user.id).then(r => { if (alive) setSummary(r); }).catch((error) => console.error('Error loading game summary', error));
        return () => { alive = false; };
    }, [user]);
    if (!user || !summary) return null;
    return (
        <div className="space-y-3">
            <h3 className="font-semibold text-sm flex items-center gap-2"><Gamepad2 className="h-4 w-4 text-primary" /> {t('prof.gameSection')}</h3>
            {summary.sessions === 0 ? (
                <Card className="border-none shadow-sm bg-card">
                    <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                        <p className="text-xs leading-relaxed text-muted-foreground">{t('prof.gameSectionEmpty')}</p>
                        <Button variant="outline" size="sm" className="rounded-full" onClick={onGoPlay}>{t('prof.goPlay')}</Button>
                    </CardContent>
                </Card>
            ) : (
                <>
                    <div className="grid grid-cols-2 gap-3">
                        <StatItem icon={Gamepad2} label={t('prof.games')} value={summary.sessions} />
                        <StatItem icon={Trophy} label={t('prof.gamePoints')} value={summary.score} />
                        <StatItem icon={Target} label={t('prof.accuracy')} value={`${summary.accuracy}%`} />
                        <StatItem icon={Flame} label={t('prof.bestStreak')} value={summary.bestStreak} />
                    </div>
                    <p className="text-label text-muted-foreground">{t('prof.statsGameSummary', { q: summary.questions, c: summary.correct })}</p>
                </>
            )}
        </div>
    );
}

const PerfilPanel: React.FC<PerfilPanelProps> = ({ favCount, reviewsCount, rutasCount, insigniasCount, onOpenInsigniasModal, routesInProgressCount, routesCompletedCount, routes = [], routesInProgressIds = [], routesCompletedIds = [], onOpenRoute, favoriteSiteIds, sites, toggleFav, onOpenSite, onNavigate, more }) => {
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
                            title_en: db.title_en || b.title_en,
                            unlock_condition_en: db.subtitle_en || b.unlock_condition_en,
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
    const [editResidence, setEditResidence] = useState<ResidenceType | ''>('');
    const [editCountry, setEditCountry] = useState('');
    const [editNationality, setEditNationality] = useState('');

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
            userService.getPrivateProfile(user.id).then((priv) => {
                if (!priv) return;
                setEditResidence(priv.residence_type || '');
                setEditCountry(priv.country || '');
                setEditNationality(priv.nationality || '');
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
                setUnlockData({ type: 'banner', name: first.name, description: first.description || t('prof.unlockedIllustration') });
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
        toast(t('deleteConfirm'), {
            action: {
                label: t('delete'),
                onClick: async () => {
                    const success = await reviewsService.deleteReview(reviewId);
                    if (success) {
                        setMyReviews(prev => prev.filter(r => r.id !== reviewId));
                        toast.success(t('perfil.reviewDeleted'));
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
            toast.success(t('prof.avatarUpdated'));
            setShowAvatarModal(false);
            
            // To update auth session metadata we must force a refresh (workaround for local state)
            // But since we use userProfile state mostly, it should be enough for the UI.
        } catch (e) {
            console.error(e);
            toast.error(t('prof.avatarError'));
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
            await userService.savePrivateProfile(user!.id, {
                residence_type: editResidence || null,
                country: editCountry || null,
                nationality: editNationality || null,
            });
            const updatedProfile = await userService.getProfile(user!.id);
            setUserProfile(updatedProfile);
            toast.success(t('prof.dataUpdated'));
            setIsEditingProfile(false);
        } catch (e) {
            console.error(e);
            toast.error(t('prof.dataError'));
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
                setSuccessMsg(t('prof.resetSent'));
            } else if (isRegistering) {
                await signUp(formEmail, formPassword, formName, {
                    city: formCity,
                    travel_style: formTravelStyle,
                    birth_date: formBirthDate
                });
                setSuccessMsg(t('prof.accountCreated'));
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
            setErrorMsg(t('prof.googleError'));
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
                                {isResetting ? t('prof.recoverPassword') : (isRegistering ? t('prof.createAccount') : t('prof.signIn'))}
                            </CardTitle>
                            <p className="text-muted-foreground mt-2 text-sm">
                                {isResetting ? t('prof.enterEmail') : (isRegistering ? t('prof.joinCommunity') : t('prof.accessRoutes'))}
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
                                            <label className="text-sm font-medium">{t('prof.name')}</label>
                                            <Input
                                                placeholder={t('prof.yourName')}
                                                value={formName}
                                                onChange={(e) => setFormName(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">{t('prof.cityCountry')}</label>
                                            <Input
                                                placeholder={t('prof.cityExample')}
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
                                            <label className="text-sm font-medium">{t('prof.birthDate')}</label>
                                            <Input
                                                type="date"
                                                value={formBirthDate}
                                                onChange={(e) => setFormBirthDate(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">{t('prof.travelStyle')}</label>
                                            <select
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                value={formTravelStyle}
                                                onChange={(e) => setFormTravelStyle(e.target.value)}
                                            >
                                                <option value="explorador">{t('prof.styleExplorer')}</option>
                                                <option value="gastronomico">{t('prof.styleFood')}</option>
                                                <option value="cultural">{t('prof.styleCultural')}</option>
                                                <option value="aventura">{t('prof.styleAdventure')}</option>
                                                <option value="fiesta">{t('prof.styleParty')}</option>
                                            </select>
                                        </div>
                                    </>
                                )}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{t('prof.email')}</label>
                                    <Input
                                        type="email"
                                        placeholder={t('prof.emailPlaceholder')}
                                        value={formEmail}
                                        onChange={(e) => setFormEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                {!isResetting && (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label className="text-sm font-medium">{t('prof.password')}</label>
                                            {!isRegistering && <button type="button" onClick={() => { setIsResetting(true); setErrorMsg(''); setSuccessMsg(''); }} className="text-xs text-primary hover:underline">{t('prof.forgotPassword')}</button>}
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
                                    {isResetting ? t('prof.sendLink') : (isRegistering ? 'Registrarse' : 'Entrar')}
                                </Button>
                            </form>

                            {!isResetting && (
                                <>
                                    <div className="relative my-4">
                                        <div className="absolute inset-0 flex items-center">
                                            <span className="w-full border-t" />
                                        </div>
                                        <div className="relative flex justify-center text-xs uppercase">
                                            <span className="bg-background px-2 text-muted-foreground">{t('prof.orContinue')}</span>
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
                                        {t('prof.backToSignIn')}
                                    </button>
                                ) : (
                                    <>
                                        <span className="text-muted-foreground">{isRegistering ? t('prof.haveAccount') : t('prof.noAccount')}</span>{' '}
                                        <button
                                            type="button"
                                            className="text-primary font-medium hover:underline"
                                            onClick={() => { setIsRegistering(!isRegistering); setErrorMsg(''); setSuccessMsg(''); }}
                                        >
                                            {isRegistering ? t('prof.signInShort') : t('prof.signUp')}
                                        </button>
                                    </>
                                )}
                            </div>
                            <div className="text-center px-4 space-y-2 border-t pt-3 w-full">
                                <p className="text-xs text-muted-foreground">
                                    {t('prof.continueAccept')} <a href="/terms" className="underline hover:text-foreground">{t('prof.terms')}</a> {t('prof.and')} <a href="/privacy" className="underline hover:text-foreground">{t('prof.privacy')}</a>.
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
    const xpRemaining = Math.max(0, xpNeededThisLevel - xpWithinLevel);
    const nextLevelTier = getLevelTier(currentLevel + 1);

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
                                <h4 className="font-bold text-warning-ink text-sm">{t('prof.incomplete')}</h4>
                                <p className="text-xs text-warning-ink mt-1">
                                    {t('prof.incompleteBody')}
                                    {!userProfile.full_name && ` ${t('prof.missingData')}`}
                                    {!currentAvatarUrl && ` ${t('prof.missingAvatar')}`}
                                    {!userProfile.interests?.length && ` ${t('prof.missingInterests')}`}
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
                        title={t('prof.changeBackground')}
                        aria-label={t('prof.changeBackground')}
                    >
                        <ImageIcon className="h-4 w-4 text-foreground" />
                    </Button>
                    <Button
                        variant="secondary"
                        size="icon"
                        className="absolute right-16 top-4 z-20 rounded-full border border-border/50 bg-background/60 shadow-md backdrop-blur-md hover:bg-background/90"
                        onClick={() => setShowSettingsModal(true)}
                        title={t('prof.profileSettings')}
                        aria-label={t('prof.profileSettings')}
                    >
                        <Settings className="h-4 w-4 text-foreground" />
                    </Button>
                    <InfoHint
                        title={t('prof.cityMemory')}
                        trigger={
                            <button
                                type="button"
                                aria-label={t('prof.whatProfileHolds')}
                                title={t('prof.whatProfileHolds')}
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
                            <p className="text-left text-[11px] font-bold uppercase tracking-[0.16em] text-primary">{t('prof.yourPoints')}</p>
                            <p className="mt-0.5 text-[10px] text-muted-foreground">{t('prof.pointsHow')}</p>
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
                    </aside>

                    <div className="relative z-10 flex flex-col items-center p-6 pt-12 text-center xl:min-h-[300px] xl:justify-center">
                        <button
                            type="button"
                            className="group relative mb-4"
                            onClick={() => setShowAvatarModal(true)}
                            aria-label={t('prof.changeAvatar')}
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
                                {t('prof.lvl')} {currentLevel}
                            </div>
                        </button>

                        <h2 className="text-2xl font-bold mb-1 mt-2">{displayName}</h2>
                        <InfoHint
                            title={t('prof.yourLevel', { title: language === 'es' ? currentLevelTier.title : currentLevelTier.titleEn })}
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
                            {nextLevelTier.title !== currentLevelTier.title
                                ? t('guide.nextLevelTier', { n: xpRemaining, level: currentLevel + 1, tier: language === 'es' ? nextLevelTier.title : nextLevelTier.titleEn })
                                : t('guide.nextLevel', { n: xpRemaining, level: currentLevel + 1 })}
                        </p>

                        <div className="flex gap-4 w-full max-w-sm justify-center">
                            <button type="button" className="flex flex-1 flex-col items-center rounded-xl border bg-background/50 p-3 shadow-sm backdrop-blur-sm transition-colors hover:bg-background/80" onClick={() => setActiveTab('badges')}>
                                <span className="text-xl font-bold text-foreground">{insigniasCount}</span>
                                <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">{t('profile.badges')}</span>
                            </button>
                            <button type="button" className="flex flex-1 flex-col items-center rounded-xl border bg-background/50 p-3 shadow-sm backdrop-blur-sm transition-colors hover:bg-background/80" onClick={() => setActiveTab('activity')}>
                                <span className="text-xl font-bold text-foreground">{myReviews.length + myFavorites.length}</span>
                                <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">{t('prof.contribs')}</span>
                            </button>
                        </div>
                        <div className="mt-4 w-full max-w-md rounded-2xl border border-white/50 bg-background/55 p-3 shadow-sm backdrop-blur-sm xl:hidden">
                            <div className="mb-2 flex items-center justify-between gap-2">
                                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{t('prof.yourPoints')}</p>
                                <p className="text-[10px] text-muted-foreground">{t('prof.tapToKnow')}</p>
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
                        <TabsList aria-label={t('prof.sections')} className="inline-flex h-auto gap-1 rounded-full bg-muted p-1">
<TabsTrigger value="overview" className="h-9 flex-none rounded-full px-4 text-label font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">{t('prof.tabNotebook')}</TabsTrigger>
<TabsTrigger value="rutas" className="h-9 flex-none rounded-full px-4 text-label font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">{t('prof.tabRoutes')}</TabsTrigger>
<TabsTrigger value="badges" className="h-9 flex-none rounded-full px-4 text-label font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">{t('prof.tabBadges')}</TabsTrigger>
<TabsTrigger value="activity" className="h-9 flex-none rounded-full px-4 text-label font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">{t('prof.tabSaved')}</TabsTrigger>
{more && <TabsTrigger value="more" className="h-9 flex-none rounded-full px-4 text-label font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">{t('prof.tabSettings')}</TabsTrigger>}
                        </TabsList>,
                        headerSlot,
                    ) : (
                    <ScrollArea className="relative w-full whitespace-nowrap mb-6">
                        <TabsList className="inline-flex h-12 w-full justify-start rounded-xl bg-muted/50 p-1">
<TabsTrigger value="overview" className="rounded-lg px-4 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm flex-shrink-0">{t('prof.tabNotebook')}</TabsTrigger>
<TabsTrigger value="rutas" className="rounded-lg px-4 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm flex-shrink-0">{t('prof.tabRoutes')}</TabsTrigger>
<TabsTrigger value="badges" className="rounded-lg px-4 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm flex-shrink-0">{t('prof.tabBadges')}</TabsTrigger>
<TabsTrigger value="activity" className="rounded-lg px-4 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm flex-shrink-0">{t('prof.tabSaved')}</TabsTrigger>
{more && <TabsTrigger value="more" className="rounded-lg px-4 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm flex-shrink-0">{t('prof.tabSettings')}</TabsTrigger>}
                        </TabsList>
                        <div className="hidden sm:block absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background pointer-events-none" />
                    </ScrollArea>
                    )}
                    <p className={cn(headerSlot ? "mb-6" : "-mt-4 mb-6", "px-2 text-sm text-muted-foreground")}>
                        {activeTab === 'overview' && t('prof.descNotebook')}
                        {activeTab === 'rutas' && t('prof.descRoutes')}
                        {activeTab === 'badges' && t('prof.descBadges')}
                        {activeTab === 'activity' && t('prof.descActivity')}
                        {activeTab === 'more' && t('prof.descMore')}
                    </p>

                    <TabsContent value="overview" className="space-y-6 mt-0">
                        {/* Tu recorrido: crecimiento propio por verbo (sin compararte con nadie) */}
                        {user?.id && (
                            <TuRecorrido userId={user.id} reviewsCount={myReviews.length} favoritesCount={myFavorites.length} onNavigate={onNavigate} />
                        )}

                        {/* Sellos: viven dentro del Cuaderno para mantener la coherencia del concepto */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-sm flex items-center gap-2">
                                    <Map className="h-4 w-4 text-primary" /> {t('prof.myStamps')}
                                </h3>
                                <span className="text-xs text-muted-foreground">{t('prof.collected', { n: stamps.length + (routesCompletedCount > 0 ? 1 : 0) })}</span>
                            </div>
                            <Card className="border-2 border-border bg-card overflow-hidden relative shadow-sm">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10" />
                                <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '16px 16px' }}></div>
                                <CardContent className="p-5 flex gap-4 overflow-x-auto snap-x hide-scrollbar">
                                    
                                    {/* Cali Stamp (Dynamic) */}
                                    {(() => {
                                        // Calculate total experiences dynamically based on user stats
                                        const totalExperiences = routesCompletedCount + (myReviews?.length || 0);
                                        // If no experiences, show a faded «Próximamente» state or early state.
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
                                                        {t('prof.gold')}
                                                    </div>
                                                )}
                                                
                                                {/* Sello postal: doble borde (externo sólido + interno punteado) sobre esquinas redondeadas */}
                                                <div className={`w-24 h-28 relative flex flex-col items-center justify-center p-1.5 rounded-lg border-2 overflow-hidden transition-transform group-hover:scale-105 duration-300 ${getStampStyle()}`}>

                                                    <div className={`w-full h-full border border-dashed rounded-sm flex flex-col items-center justify-center overflow-hidden p-1 ${isLevel3 ? 'border-yellow-500/50' : 'border-border'}`}>
                                                        <div className={`mb-1 h-1/2 w-full overflow-hidden rounded-sm ${getInnerStyle()} ${!hasAnyExperience ? 'grayscale opacity-40' : ''}`}>
                                                            <img src="/images/rewards/sello-cali-v2.webp" alt={t('prof.stampAlt')} className="h-full w-full object-cover" />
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
                                                        {isLevel3 ? t('prof.stampLegend') : (isLevel2 ? t('prof.stampFrequent') : (isLevel1 ? t('prof.stampStarting') : t('prof.toDiscover')))}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                    
                                    {/* Sello del Valle del Cauca: se mostrará cuando exista; no se anuncia como «próximamente». */}
                                    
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
                                                        <span className="text-[10px] font-black uppercase drop-shadow-sm rotate-[-15deg] opacity-80 text-primary">{stamp.city || t('prof.stamped')}</span>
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

                    {/* Rutas Tab: las rutas reales de la persona, no solo contadores */}
                    <TabsContent value="rutas" className="space-y-6 mt-0">
                        {(() => {
                            const es = language === 'es';
                            const savedIds = userProfile?.saved_routes || [];
                            const completed = routes.filter(r => routesCompletedIds.includes(r.id));
                            const inProgress = routes.filter(r => routesInProgressIds.includes(r.id) && !routesCompletedIds.includes(r.id));
                            const toWalk = routes.filter(r => savedIds.includes(r.id) && !routesInProgressIds.includes(r.id) && !routesCompletedIds.includes(r.id));
                            const groups = [
                                { key: 'progress', label: t('prof.inProgress'), items: inProgress },
                                { key: 'walk', label: t('prof.toWalk'), items: toWalk },
                                { key: 'done', label: t('prof.completed'), items: completed },
                            ];
                            const total = inProgress.length + toWalk.length + completed.length;
                            return (
                                <>
                                    <div className="grid grid-cols-3 gap-3">
                                        {groups.map((g) => (
                                            <div key={g.key} className="rounded-xl bg-card p-4 text-center shadow-sm dark:border">
                                                <p className="font-heading text-[1.75rem] font-semibold leading-none text-foreground">{g.items.length}</p>
                                                <p className="mt-1.5 text-caption text-muted-foreground">{g.label}</p>
                                            </div>
                                        ))}
                                    </div>
                                    {total === 0 ? (
                                        <EmptyState
                                            icon={RouteIcon}
                                            title={t('prof.noRoutes')}
                                            description={t('prof.noRoutesB')}
                                            action={<Button className="rounded-full" onClick={() => onNavigate('rutas')}>{t('prof.seeRoutes')}</Button>}
                                        />
                                    ) : (
                                        <>
                                            {groups.filter(g => g.items.length > 0).map((g) => (
                                                <section key={g.key} aria-label={g.label}>
                                                    <p className="type-overline mb-1.5 text-primary">{g.label}</p>
                                                    <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
                                                        {g.items.map((route) => (
                                                            <RouteDiscoveryCard
                                                                key={route.id}
                                                                route={route}
                                                                language={language}
                                                                inProgress={g.key === 'progress'}
                                                                completed={g.key === 'done'}
                                                                highlight={g.key === 'progress'}
                                                                onOpen={() => (onOpenRoute ? onOpenRoute(route) : onNavigate('rutas'))}
                                                            />
                                                        ))}
                                                    </div>
                                                </section>
                                            ))}
                                            <div className="flex justify-center">
                                                <Button variant="outline" className="rounded-full" onClick={() => onNavigate('rutas')}>
                                                    {es ? 'Ver todas las rutas' : 'See all routes'}
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </>
                            );
                        })()}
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
                                    {t('prof.loadingBadges')}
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
                                <Share2 className="h-4 w-4 text-primary" /> {t('prof.recentActivity')}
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
                                                        <p className="text-xs text-muted-foreground mb-1">{t('prof.youReviewed')}</p>
                                                        <h4 className="font-semibold text-sm cursor-pointer hover:text-primary transition-colors" onClick={() => site && onOpenSite(site)}>
                                                            {site ? getTranslated(site, 'nombre', language) : t('prof.unknownSite')}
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
                                    title={t('prof.noActivity')}
                                    description={t('prof.noActivityBody')}
                                    action={<Button className="rounded-full" onClick={() => onNavigate('explorar')}>{t('prof.discoverSites')}</Button>}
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
                                        <p className="text-sm font-semibold text-foreground mb-1">{t('prof.noFavs')}</p>
                                        <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{t('prof.noFavsBody')}</p>
                                        <Button variant="outline" size="sm" className="rounded-full" onClick={() => onNavigate('explorar')}>{t('prof.findFavs')}</Button>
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
                                                                {site ? getTranslated(site, 'nombre', language) : t('prof.unknownSite')}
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
                                        <p className="text-sm font-semibold text-foreground mb-1">{t('prof.noReviews')}</p>
                                        <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{t('prof.noReviewsBody')}</p>
                                        <Button variant="outline" size="sm" className="rounded-full" onClick={() => onNavigate('explorar')}>{t('prof.writeReview')}</Button>
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        <GameSummarySection onGoPlay={() => onNavigate('juegos')} />
                    </TabsContent>

                    {more && (
                        <TabsContent value="more" className="mt-0 max-w-4xl">
                            <AjustesYAndanzas actions={more} wide />
                        </TabsContent>
                    )}
                </Tabs>

                {/* Avatar Selection Modal */}
                <Dialog open={showAvatarModal} onOpenChange={setShowAvatarModal}>
                    <DialogContent className="max-w-xs sm:max-w-sm rounded-2xl p-6 max-h-[85vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="text-center font-bold text-xl">{t('prof.chooseAvatar')}</DialogTitle>
                        </DialogHeader>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                            {/* Current Google Avatar if exists */}
                            {user?.user_metadata?.avatar_url && !user?.user_metadata?.avatar_url.includes('/avatars/') && (
                                <div 
                                    className={`relative cursor-pointer flex flex-col items-center gap-2 group p-2 rounded-xl transition-all ${currentAvatarUrl === user.user_metadata.avatar_url ? 'bg-primary/10 ring-2 ring-primary' : 'hover:bg-muted'}`}
                                    onClick={() => handleSelectAvatar({ id: 'google', image_url: user.user_metadata.avatar_url })}
                                >
                                    <div className="w-16 h-16 rounded-full overflow-hidden shadow-md group-hover:scale-105 transition-transform">
                                        <img src={user.user_metadata.avatar_url} alt={t('prof.googleAvatar')} className="w-full h-full object-cover" />
                                    </div>
                                    <span className="text-xs font-semibold text-center">{t('prof.googlePhoto')}</span>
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
                                    {t('prof.settings')}
                                    <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{t('prof.settingsSub')}</span>
                                </span>
                            </DialogTitle>
                        </DialogHeader>
                        
                        <div className="space-y-3 p-5">
                            {isEditingProfile ? (
                                <div className="space-y-3 rounded-xl bg-accent p-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium">{t('prof.alias')}</label>
                                        <Input value={editName} onChange={e => setEditName(e.target.value)} className="h-9" placeholder={t('prof.yourAlias')} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium">{t('prof.city')}</label>
                                        <Input value={editCity} onChange={e => setEditCity(e.target.value)} className="h-9" placeholder={t('prof.cityEx')} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium">{t('origin.residenceType')}</label>
                                        <select
                                            value={editResidence}
                                            onChange={e => {
                                                const v = e.target.value as ResidenceType | '';
                                                setEditResidence(v);
                                                if (v === 'local' || v === 'colombia_visitor') setEditCountry('CO');
                                            }}
                                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            <option value="">{t('origin.notSpecified')}</option>
                                            <option value="local">{t('origin.local')}</option>
                                            <option value="colombia_visitor">{t('origin.colombiaVisitor')}</option>
                                            <option value="international_visitor">{t('origin.international')}</option>
                                        </select>
                                    </div>
                                    {editResidence === 'international_visitor' && (
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium">{t('origin.country')}</label>
                                            <select
                                                value={editCountry}
                                                onChange={e => setEditCountry(e.target.value)}
                                                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            >
                                                <option value="">{t('origin.choose')}</option>
                                                {countryOptions(language).map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                                            </select>
                                        </div>
                                    )}
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium">{t('origin.nationality')}</label>
                                        <select
                                            value={editNationality}
                                            onChange={e => setEditNationality(e.target.value)}
                                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            <option value="">{t('origin.notSpecified')}</option>
                                            {countryOptions(language).map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                                        </select>
                                        <p className="text-xs text-muted-foreground">{t('origin.private')}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-muted-foreground">{t('prof.emailReadOnly')}</label>
                                        <Input value={userProfile?.email || user?.email || ""} disabled className="h-9 bg-muted/50 cursor-not-allowed" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-muted-foreground">{t('prof.birthReadOnly')}</label>
                                        <Input value={user?.user_metadata?.birth_date || t('prof.notRegistered')} disabled className="h-9 bg-muted/50 cursor-not-allowed" />
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <Button variant="outline" size="sm" className="flex-1" onClick={() => setIsEditingProfile(false)}>{t('prof.cancel')}</Button>
                                        <Button size="sm" className="flex-1" onClick={handleSaveProfile} disabled={loading}>
                                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Guardar"}
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 rounded-xl bg-accent p-4">
                                    <UserAvatar userProfile={userProfile} className="h-12 w-12 shrink-0 border-2 border-background shadow-sm" />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{t('prof.explorerData')}</p>
                                        <h4 className="mt-0.5 truncate text-sm font-bold">{editName || displayName}</h4>
                                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                            {editCity || userProfile?.city || t('prof.cityPending')} · {userProfile?.email || user?.email}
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
                                            ? t(userProfile.interests.length === 1 ? 'prof.interestsOne' : 'prof.interestsMany', { n: userProfile.interests.length })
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
                                    <p className="text-xs text-muted-foreground mt-0.5">{t('prof.alertsDesc')}</p>
                                </div>
                                <Switch defaultChecked id="notifications-switch" />
                            </div>
                            
                            <div className="flex items-center justify-between rounded-xl bg-card shadow-sm dark:border p-3.5">
                                <div>
                                    <h4 className="text-sm font-semibold">{t('prof.accessibleProfile')}</h4>
                                    <p className="text-xs text-muted-foreground mt-0.5">{t('prof.saveA11y')}</p>
                                </div>
                                <Switch 
                                    checked={userProfile?.accessibility_preferences?.persist || false} 
                                    onChange={async (e) => {
                                        const checked = e.target.checked;
                                        if (user) {
                                            const updatedPrefs = { ...userProfile?.accessibility_preferences, persist: checked };
                                            await userService.updateProfileData(user.id, { accessibility_preferences: updatedPrefs });
                                            setUserProfile(prev => prev ? { ...prev, accessibility_preferences: updatedPrefs } : prev);
                                            toast.success(t('prof.prefsSaved'));
                                        }
                                    }} 
                                    id="accessibility-persist-switch" 
                                />
                            </div>

                            <div className="flex flex-col gap-2 rounded-xl bg-card shadow-sm dark:border p-3.5">
                                <h4 className="text-sm font-semibold">{t('prof.privacyDocs')}</h4>
                                <div className="flex gap-4 mt-1">
                                    <a href="/terms" className="text-xs text-primary hover:underline">{t('prof.terms')}</a>
                                    <a href="/privacy" className="text-xs text-primary hover:underline">{t('prof.privacy')}</a>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-1">{userProfile?.legal_accepted_at ? t('prof.dateAccepted', { date: new Date(userProfile.legal_accepted_at).toLocaleDateString(language === 'es' ? 'es-CO' : 'en-US') }) : t('prof.acceptedAtSignup')}</p>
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
        </ScrollArea>
    );
};

export default PerfilPanel;
