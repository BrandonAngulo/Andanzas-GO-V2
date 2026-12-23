import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  BookOpen,
  Dices,
  Gamepad2,
  Languages,
  MapPin,
  MapPinned,
  Megaphone,
  NotebookPen,
  Route as RouteIcon,
  Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ActivePanelType, DictionaryEntry, Evento, LearnEntry, Ruta, Site } from '../../types';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { OptionTile } from '../layout/OptionTile';
import { LazyImage } from '../ui/lazy-image';
import { useI18n } from '../../i18n';
import { useAuth } from '../../contexts/AuthContext';
import { useUserData } from '../../contexts/UserDataContext';
import { cn, getTranslated } from '../../lib/utils';
import { getCategoryMeta, getCategoryMetaByKey, getCategoryKey, type CategoryKey } from '../../lib/categories';
import { getRouteImage } from '../../lib/route-media';
import { MOODS, suggestPlan, upcomingEvents, type MoodId, type Suggestion } from '../../lib/hoy';
import { WordOfTheDayCard } from '../dictionary/WordOfTheDayCard';
import { DictionaryDetail } from '../dictionary/DictionaryDetail';
import { DailyQuestion } from '../views/DailyQuestion';
import PublicaCta from '../shared/PublicaCta';
import { AndiMark } from '../layout/AndiMark';
import { CartaDeHoy, type Plato } from './hoy/CartaDeHoy';

interface HoyPanelProps {
  sites: Site[];
  eventos: Evento[];
  rutas: Ruta[];
  learnEntries: LearnEntry[];
  routesInProgress: string[];
  routesCompleted: string[];
  dictionaryVisible: boolean;
  isLoading?: boolean;
  onOpenSite: (site: Site) => void;
  onOpenEvent: (event: Evento) => void;
  onOpenRoute: (route: Ruta) => void;
  onOpenLearnEntry: (id: string) => void;
  onNavigate: (panel: ActivePanelType) => void;
}

type HoyView = 'sorpresa' | 'lugar' | 'agenda' | 'ruta' | 'aprender' | 'jugar';

const rnd = () => Math.floor(Math.random() * 1e9);

/** Semana del año: la historia de la semana rota sola. */
const weekOfYear = (d = new Date()) => {
  const start = new Date(d.getFullYear(), 0, 1);
  return Math.floor((d.getTime() - start.getTime()) / (7 * 24 * 60 * 60 * 1000));
};

/** Ánimo por defecto según la hora: de noche, plan nocturno; si no, algo tranquilo. */
const defaultMood = (): MoodId => (new Date().getHours() >= 18 ? 'noche' : 'tranqui');

const greeting = (es: boolean) => {
  const h = new Date().getHours();
  if (es) return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  return h < 12 ? 'Good morning' : h < 19 ? 'Good afternoon' : 'Good evening';
};

/* ────────────────────────── Piezas pequeñas ────────────────────────── */

const Row: React.FC<{
  image?: string | null;
  title: string;
  subtitle: string;
  icon?: React.ReactNode;
  tint?: CategoryKey;
  onOpen: () => void;
}> = ({ image, title, subtitle, icon, tint, onOpen }) => (
  <button
    type="button"
    onClick={onOpen}
    className="flex w-full min-h-[4.5rem] items-center gap-3 rounded-xl bg-card p-2.5 text-left shadow-sm transition-shadow hover:shadow-md dark:border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <LazyImage src={image ?? ''} alt="" tint={tint} className="h-14 w-14 shrink-0 rounded-xl bg-muted object-cover" />
    <span className="min-w-0 flex-1">
      <span className="line-clamp-2 text-label font-semibold text-foreground">{title}</span>
      <span className="mt-0.5 flex items-center gap-1.5 text-caption text-muted-foreground">
        {icon}
        <span className="truncate">{subtitle}</span>
      </span>
    </span>
    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
  </button>
);

const MoreLink: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex min-h-[2.75rem] items-center gap-1 text-label font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    {label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
  </button>
);

const AnotherButton: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <Button variant="outline" className="w-full" onClick={onClick}>
    <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" /> {label}
  </Button>
);

/** Reserva el sitio de una opción que depende de datos aún no cargados, para que nada salte al llegar. */
const TileSkeleton: React.FC = () => (
  <div className="min-h-[8.5rem] animate-pulse rounded-3xl border bg-muted/60 md:min-h-[7rem]" aria-hidden="true" />
);

/* ────────────────────────── Panel ────────────────────────── */

const HoyPanel: React.FC<HoyPanelProps> = ({
  sites,
  eventos,
  rutas,
  learnEntries,
  routesInProgress,
  routesCompleted,
  dictionaryVisible,
  isLoading,
  onOpenSite,
  onOpenEvent,
  onOpenRoute,
  onOpenLearnEntry,
  onNavigate,
}) => {
  const { language } = useI18n();
  const { hasGameAccess } = useAuth();
  const { userProfile } = useUserData();
  const es = language === 'es';

  const [view, setView] = useState<HoyView | null>(null);
  // Con el detalle acoplado a la derecha (html[data-docked-pane]) el panel pierde ~650 px: dos columnas no caben.
  // Se apila (solo la columna de contenido) salvo que la pantalla sea muy ancha, donde la izquierda se estrecha.
  const [layoutMode, setLayoutMode] = useState<'full' | 'slim' | 'stacked'>('full');
  // La tira de ideas se adapta al ancho que realmente tiene (no al de la pantalla): angosta = icono + título, sin descripción.
  const stripRef = useRef<HTMLDivElement>(null);
  const [stripCompact, setStripCompact] = useState(false);
  useEffect(() => {
    const el = stripRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => setStripCompact(entry.contentRect.width < 560));
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);
  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      const docked = root.dataset.dockedPane !== undefined;
      setLayoutMode(!docked ? 'full' : window.innerWidth >= 1720 ? 'slim' : 'stacked');
    };
    update();
    const mo = new MutationObserver(update);
    mo.observe(root, { attributes: true, attributeFilter: ['data-docked-pane'] });
    window.addEventListener('resize', update);
    return () => { mo.disconnect(); window.removeEventListener('resize', update); };
  }, []);
  const [mood, setMood] = useState<MoodId>(defaultMood);
  const [seed, setSeed] = useState(rnd);
  const [wordEntry, setWordEntry] = useState<DictionaryEntry | null>(null);
  const [showDaily, setShowDaily] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [view]);

  // En escritorio hay dos paneles (opciones + contenido): siempre hay una opción abierta.
  useEffect(() => {
    if (view === null && typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) setView('lugar');
  }, [view]);

  const todayRaw = new Date().toLocaleDateString(es ? 'es-CO' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' });
  const today = todayRaw.charAt(0).toUpperCase() + todayRaw.slice(1);

  /* Datos ya cargados: son la «precarga» que se ve en cada opción. */
  const agenda = useMemo(() => upcomingEvents(eventos, 14), [eventos]);

  const route = useMemo(() => {
    const inProgress = rutas.find((r) => routesInProgress.includes(r.id));
    if (inProgress) return { ruta: inProgress, continuing: true };
    const pending = rutas.filter((r) => !routesCompleted.includes(r.id) && r.puntos.length > 0);
    const pool = pending.length ? pending : rutas;
    const best = [...pool].sort((a, b) => Number(b.completion_status === 'fully_playable') - Number(a.completion_status === 'fully_playable'))[0];
    return best ? { ruta: best, continuing: false } : null;
  }, [rutas, routesInProgress, routesCompleted]);

  const story = useMemo(() => {
    const published = learnEntries.filter((e) => e.title);
    return published.length ? published[weekOfYear() % published.length] : null;
  }, [learnEntries]);

  const plan = useMemo(
    () => (view === 'lugar' && sites.length ? suggestPlan(mood, sites, eventos, seed, es ? 'es' : 'en', userProfile?.interests ?? []) : []),
    [view, mood, sites, eventos, seed, es, userProfile?.interests],
  );

  /** Una sola sorpresa: un lugar, una ruta o una historia. */
  const surprise = useMemo(() => {
    if (view !== 'sorpresa') return null;
    const r = (n: number) => Math.floor(((Math.sin(seed + n) + 1) / 2) * 0.999999 * 1e6) / 1e6;
    const kinds: Array<'site' | 'route' | 'story'> = [];
    if (sites.length) kinds.push('site', 'site');
    if (rutas.length) kinds.push('route');
    if (learnEntries.length) kinds.push('story');
    if (!kinds.length) return null;
    const kind = kinds[Math.floor(r(1) * kinds.length)];
    if (kind === 'site') {
      const pool = sites.filter((s) => !/fuera de cali/i.test(s.direccion ?? ''));
      return { kind, site: pool[Math.floor(r(2) * pool.length)] } as const;
    }
    if (kind === 'route') return { kind, ruta: rutas[Math.floor(r(2) * rutas.length)] } as const;
    return { kind, entry: learnEntries[Math.floor(r(2) * learnEntries.length)] } as const;
  }, [view, seed, sites, rutas, learnEntries]);

  /** Carta de hoy: solo se anuncian recompensas que existen (hoy: Andas por parada de ruta y monedas de la pregunta del día). */
  const platos = useMemo<Plato[]>(() => {
    const out: Plato[] = [];
    if (story) out.push({
      id: 'entrada',
      course: es ? 'Aprender' : 'Learn',
      title: getTranslated(story, 'title', language) as string,
      meta: es ? 'Historia de la semana' : 'Story of the week',
      rewards: [],
      onOpen: () => onOpenLearnEntry(story.id),
    });
    if (route) out.push({
      id: 'fuerte',
      course: es ? 'Recorrer' : 'Walk',
      title: getTranslated(route.ruta, 'nombre', language) as string,
      meta: `${route.continuing ? (es ? 'Seguís en esta ruta · ' : 'You are on this route · ') : ''}${route.ruta.puntos.length} ${es ? 'paradas' : 'stops'}${route.ruta.duracionMin ? ` · ${Math.round(route.ruta.duracionMin / 60) || 1} h` : ''}`,
      rewards: [{ kind: 'andas', label: es ? 'Andas por parada' : 'Andas per stop' }],
      onOpen: () => onOpenRoute(route.ruta),
    });
    out.push({
      id: 'postre',
      course: es ? 'Jugar' : 'Play',
      title: es ? 'Una pregunta sobre Cali' : 'A question about Cali',
      meta: es ? 'La pregunta del día · 1 minuto' : 'Question of the day · 1 minute',
      rewards: [{ kind: 'monedas', label: es ? 'Monedas y racha' : 'Coins and streak' }],
      onOpen: () => (hasGameAccess ? setShowDaily(true) : onNavigate('juegos')),
    });
    return out;
  }, [story, route, es, language, hasGameAccess, onOpenLearnEntry, onOpenRoute, onNavigate]);

  const openSuggestion = (s: Suggestion) => {
    if (s.kind === 'event' && s.event) onOpenEvent(s.event);
    else if (s.site) onOpenSite(s.site);
  };

  const go = (v: HoyView) => {
    if (v === 'sorpresa') setSeed(rnd());
    setView(v);
  };

  const titleByView: Record<HoyView, string> = {
    sorpresa: es ? 'Descubrí algo nuevo' : 'Discover something new',
    lugar: es ? 'Un lugar para ir' : 'A place to go',
    agenda: es ? 'Qué hay en la agenda' : 'What is on',
    ruta: es ? 'Una ruta para recorrer' : 'A route to walk',
    aprender: es ? 'Algo para aprender' : 'Something to learn',
    jugar: es ? 'Un momento de juego' : 'A moment of play',
  };

  /** Opciones para explorar por cuenta propia; las usan la portada del celular y la fila del escritorio. */
  const exploreOptions: Array<{ id: HoyView; icon: LucideIcon; title: string; hint: string; onClick: () => void; active: boolean }> = [
    {
      id: 'sorpresa',
      icon: Dices,
      title: es ? 'Sorpréndeme' : 'Surprise me',
      hint: es ? 'Un lugar, una ruta o una historia que quizá no conocés.' : 'A place, route or story you may not know.',
      onClick: () => go('sorpresa'),
      active: view === 'sorpresa',
    },
    {
      id: 'lugar',
      icon: MapPinned,
      title: es ? 'Salir a un lugar' : 'Go somewhere',
      hint: es ? 'Tres planes según tu ánimo.' : 'Three plans based on your mood.',
      onClick: () => go('lugar'),
      active: view === 'lugar',
    },
    ...(agenda.length > 0
      ? [{
          id: 'agenda' as HoyView,
          icon: CalendarDays,
          title: es ? 'Ver qué hay' : 'See what is on',
          hint: es ? `${agenda.length} ${agenda.length === 1 ? 'evento' : 'eventos'} en los próximos días.` : `${agenda.length} upcoming ${agenda.length === 1 ? 'event' : 'events'}.`,
          onClick: () => go('agenda'),
          active: view === 'agenda',
        }]
      : []),
  ];

  /** Atajos de «Todo Andanzas». */
  const shortcuts: Array<{ id: string; icon: LucideIcon; label: string; panel: ActivePanelType }> = [
    { id: 'lugares', icon: MapPinned, label: es ? 'Lugares' : 'Places', panel: 'explorar' },
    { id: 'agenda', icon: CalendarDays, label: es ? 'Agenda' : 'Events', panel: 'eventos' },
    { id: 'rutas', icon: RouteIcon, label: es ? 'Rutas' : 'Routes', panel: 'rutas' },
    { id: 'historias', icon: BookOpen, label: es ? 'Historias' : 'Stories', panel: 'paquesepas' },
    ...(dictionaryVisible ? [{ id: 'palabras', icon: Languages, label: es ? 'Diccionario caleño' : 'Cali dictionary', panel: 'diccionario' as ActivePanelType }] : []),
    { id: 'trivia', icon: Gamepad2, label: 'Trivia', panel: 'juegos' },
    { id: 'cuaderno', icon: NotebookPen, label: es ? 'Cuaderno' : 'Notebook', panel: 'perfil' },
    { id: 'publica', icon: Megaphone, label: es ? 'Publicá en Andanzas' : 'Publish with us', panel: 'publica' },
  ];

  /* ────────── Portada: una pregunta y pocas opciones ────────── */
  const home = (
    <>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-label text-muted-foreground">{today}</p>
          <h1 className="mt-1 font-heading text-[2rem] font-semibold leading-[1.05] tracking-tight text-foreground">{greeting(es)}</h1>
          <p className="mt-1.5 font-heading text-[1.1875rem] text-muted-foreground">
            {es ? 'Tu cultura, ' : 'Your culture, '}<span className="font-semibold text-primary">{es ? 'a la carta' : 'à la carte'}</span>
          </p>
        </div>
        <AndiMark size={60} pose="mira1" className="mt-1" />
      </header>

      {!isLoading && <div className="mt-5"><CartaDeHoy platos={platos} es={es} /></div>}

      {/* Todo Andanzas: atajos a cada sección, cuatro por fila. */}
      <section className="mt-6" aria-label={es ? 'Todo Andanzas' : 'All of Andanzas'}>
        <h2 className="mb-2.5 font-heading text-[1.0625rem] font-semibold text-foreground">{es ? 'Todo Andanzas' : 'All of Andanzas'}</h2>
        <div className="grid grid-cols-4 gap-2">
          {shortcuts.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onNavigate(s.panel)}
              className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl bg-card px-1 py-3 text-center shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-primary"><s.icon className="h-5 w-5" aria-hidden="true" /></span>
              <span className="w-full text-balance text-caption font-semibold leading-tight text-foreground">{s.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Celular: las opciones van bajo la carta. En escritorio suben encima del panel derecho (ver `optionStrip`). */}
      <div className="md:hidden">
        <h2 className="mb-3 mt-7 font-heading text-[1.0625rem] font-semibold text-foreground">{es ? 'O explorá por tu cuenta' : 'Or explore on your own'}</h2>

        <div className="grid grid-cols-2 gap-3 [&>button:last-child:nth-child(even)]:col-span-2">
          <OptionTile
            icon={Dices}
            title={exploreOptions[0].title}
            hint={exploreOptions[0].hint}
            onClick={exploreOptions[0].onClick}
            active={exploreOptions[0].active}
            className="col-span-2 min-h-[7.5rem]"
          />
          <OptionTile
            icon={exploreOptions[1].icon}
            title={exploreOptions[1].title}
            hint={exploreOptions[1].hint}
            onClick={exploreOptions[1].onClick}
            active={exploreOptions[1].active}
          />
          {isLoading && agenda.length === 0 && <TileSkeleton />}
          {exploreOptions[2] && (
            <OptionTile
              icon={exploreOptions[2].icon}
              title={exploreOptions[2].title}
              hint={exploreOptions[2].hint}
              onClick={exploreOptions[2].onClick}
              active={exploreOptions[2].active}
            />
          )}
        </div>
      </div>
    </>
  );

  /** Escritorio: las mismas opciones, en fila sobre el panel que controlan, visibles en el primer vistazo. */
  const optionStrip = (
    <div ref={stripRef} role="group" aria-label={es ? 'Explorá por tu cuenta' : 'Explore on your own'} className={cn("mb-6 hidden md:grid md:grid-cols-3", stripCompact ? "gap-2" : "gap-3")}>
      {exploreOptions.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={o.onClick}
          aria-pressed={o.active}
          className={cn(
            'flex min-w-0 flex-col rounded-xl border border-transparent bg-card text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:border-border',
            stripCompact ? 'items-center gap-1.5 p-2.5 text-center' : 'gap-2 p-3.5',
            o.active && 'ring-2 ring-primary ring-offset-2',
          )}
        >
          <span className={cn("flex items-center", stripCompact ? "flex-col gap-1.5" : "gap-2.5")}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-primary"><o.icon className="h-[1.125rem] w-[1.125rem]" aria-hidden /></span>
            <span className={cn("min-w-0 font-heading font-semibold leading-tight text-foreground", stripCompact ? "text-[0.9375rem]" : "text-[1rem]")}>{o.title}</span>
          </span>
          <span className={cn("line-clamp-2 text-caption text-muted-foreground", stripCompact && "sr-only")}>{o.hint}</span>
        </button>
      ))}
    </div>
  );

  /* ────────── Pantallas de cada opción ────────── */
  const surpriseBody = !surprise ? (
    <p className="text-label text-muted-foreground">{isLoading ? (es ? 'Cargando…' : 'Loading…') : (es ? 'Aún no hay nada para sorprenderte.' : 'Nothing to surprise you with yet.')}</p>
  ) : (
    <div className="space-y-4">
      {surprise.kind === 'site' && (() => {
        const meta = getCategoryMeta(surprise.site.tipo);
        return (
          <FeatureCard
            image={surprise.site.logoUrl}
            tint={getCategoryKey(surprise.site.tipo)}
            overline={es ? meta.es : meta.en}
            title={language === 'en' && surprise.site.nombre_en ? surprise.site.nombre_en : surprise.site.nombre}
            text={surprise.site.direccion ?? ''}
            cta={es ? 'Ver el lugar' : 'See the place'}
            onClick={() => onOpenSite(surprise.site)}
          />
        );
      })()}
      {surprise.kind === 'route' && (
        <FeatureCard
          image={getRouteImage(surprise.ruta)}
          overline={`${surprise.ruta.puntos.length} ${es ? 'paradas' : 'stops'}`}
          title={getTranslated(surprise.ruta, 'nombre', language) as string}
          text=""
          cta={es ? 'Ver la ruta' : 'See the route'}
          onClick={() => onOpenRoute(surprise.ruta)}
        />
      )}
      {surprise.kind === 'story' && (
        <FeatureCard
          overline={es ? 'Historia' : 'Story'}
          title={getTranslated(surprise.entry, 'title', language) as string}
          text=""
          cta={es ? 'Leer' : 'Read'}
          onClick={() => onOpenLearnEntry(surprise.entry.id)}
        />
      )}
      <AnotherButton label={es ? 'Otra sorpresa' : 'Another surprise'} onClick={() => setSeed(rnd())} />
    </div>
  );

  const placeBody = (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label={es ? 'Ánimo' : 'Mood'}>
        {MOODS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => { if (mood === m.id) setSeed(rnd()); setMood(m.id); }}
            aria-pressed={mood === m.id}
            className={cn(
              'min-h-[2.75rem] rounded-full border px-4 text-label font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              mood === m.id ? 'border-transparent bg-primary text-primary-foreground' : 'bg-card text-foreground hover:bg-accent',
            )}
          >
            {es ? m.es : m.en}
          </button>
        ))}
      </div>
      <div className="space-y-2" aria-live="polite">
        {plan.length > 0 ? (
          plan.map((s) => {
            const meta = getCategoryMetaByKey(s.categoryKey);
            const Icon = meta.icon;
            return (
              <Row
                key={s.key}
                image={s.image}
                tint={s.categoryKey}
                title={s.title}
                subtitle={s.subtitle}
                icon={s.kind === 'event' ? <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: meta.color }} aria-hidden="true" />}
                onOpen={() => openSuggestion(s)}
              />
            );
          })
        ) : (
          <p className="text-label text-muted-foreground">{isLoading ? (es ? 'Cargando…' : 'Loading…') : (es ? 'No encontramos un plan con ese ánimo. Probá con otro.' : 'No plan for that mood. Try another.')}</p>
        )}
      </div>
      {plan.length > 0 && <AnotherButton label={es ? 'Otro plan' : 'Another plan'} onClick={() => setSeed(rnd())} />}
      <PublicaCta onOpen={() => onNavigate('publica')} text={es ? 'Proponé un lugar que la ciudad debería conocer.' : 'Suggest a place the city should know.'} />
    </div>
  );

  const agendaBody = (
    <div className="space-y-2">
      {agenda.slice(0, 8).map((e) => {
        const d = new Date(e.fecha);
        const when = d.toLocaleDateString(es ? 'es-CO' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' });
        const place = getTranslated(e, 'lugar', language) as string;
        return (
          <Row
            key={e.id}
            image={e.img}
            title={getTranslated(e, 'titulo', language) as string}
            subtitle={`${when}${place ? ` · ${place}` : ''}`}
            icon={e.organizer === 'Andanzas Centro Cultural' ? <span className="rounded bg-warning-soft px-1.5 text-caption font-bold uppercase text-warning-ink">Centro Cultural</span> : <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            onOpen={() => onOpenEvent(e)}
          />
        );
      })}
      <MoreLink label={es ? 'Ver toda la agenda' : 'See the full agenda'} onClick={() => onNavigate('eventos')} />
      <PublicaCta className="mt-2" onOpen={() => onNavigate('publica')} text={es ? 'Proponé un evento, con su afiche o piezas oficiales.' : 'Suggest an event, with its poster or official pieces.'} />
    </div>
  );

  const routeBody = route && (
    <div className="space-y-3">
      <FeatureCard
        image={getRouteImage(route.ruta)}
        overline={`${route.ruta.puntos.length} ${es ? 'paradas' : 'stops'}${route.ruta.duracionMin ? ` · ${Math.round(route.ruta.duracionMin / 60)} h` : ''}`}
        title={getTranslated(route.ruta, 'nombre', language) as string}
        text=""
        cta={route.continuing ? (es ? 'Seguir la ruta' : 'Continue') : (es ? 'Ver la ruta' : 'See the route')}
        onClick={() => onOpenRoute(route.ruta)}
      />
      <MoreLink label={es ? 'Ver todas las rutas' : 'See all routes'} onClick={() => onNavigate('rutas')} />
    </div>
  );

  const learnBody = (
    <div className="space-y-5">
      {story && (
        <FeatureCard
          overline={es ? 'Historia de la semana' : 'Story of the week'}
          title={getTranslated(story, 'title', language) as string}
          text=""
          cta={es ? 'Leer' : 'Read'}
          onClick={() => onOpenLearnEntry(story.id)}
        />
      )}
      {dictionaryVisible && (
        <div>
          <p className="type-overline mb-2 text-muted-foreground">{es ? 'Palabra del día' : 'Word of the day'}</p>
          <WordOfTheDayCard onOpen={setWordEntry} />
        </div>
      )}
      <div className="flex flex-wrap gap-x-5">
        <MoreLink label={es ? 'Más historias' : 'More stories'} onClick={() => onNavigate('paquesepas')} />
        {dictionaryVisible && <MoreLink label={es ? 'Diccionario' : 'Dictionary'} onClick={() => onNavigate('diccionario')} />}
      </div>
    </div>
  );

  const playBody = (
    <div className="space-y-3">
      <Card className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl p-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-primary"><Gamepad2 className="h-6 w-6" aria-hidden="true" /></span>
        <div className="min-w-[9rem] flex-1">
          <p className="text-label font-semibold text-foreground">{es ? 'Una pregunta sobre la ciudad, cada día' : 'One question about the city, every day'}</p>
          <p className="text-caption text-muted-foreground">{es ? 'Respondé, sumá tu racha y conocé el porqué.' : 'Answer, build your streak and learn why.'}</p>
        </div>
        <Button className="w-full sm:w-auto" onClick={() => (hasGameAccess ? setShowDaily(true) : onNavigate('juegos'))}>{es ? 'Responder' : 'Answer'}</Button>
      </Card>
      <MoreLink label={es ? 'Más juegos' : 'More games'} onClick={() => onNavigate('juegos')} />
    </div>
  );

  const bodies: Record<HoyView, React.ReactNode> = {
    sorpresa: surpriseBody,
    lugar: placeBody,
    agenda: agendaBody,
    ruta: routeBody,
    aprender: learnBody,
    jugar: playBody,
  };

  return (
    <div ref={scroller} className="h-full overflow-y-auto overflow-x-hidden bg-background">
      <div className={cn(
        "mx-auto w-full max-w-xl px-4 pb-10 pt-5",
        layoutMode === 'full' && "md:grid md:max-w-5xl md:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] md:items-start md:gap-10 md:px-8 md:pt-8 lg:max-w-6xl lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-14",
        layoutMode === 'slim' && "md:grid md:max-w-6xl md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] md:items-start md:gap-8 md:px-6 md:pt-8",
        layoutMode === 'stacked' && "md:max-w-3xl md:px-6 md:pt-8",
      )}>
        {/* Opciones: en celular son la portada; en escritorio, la columna izquierda fija. */}
        <div className={cn(view !== null && (layoutMode === 'stacked' ? 'hidden' : 'hidden md:block'))}>{home}</div>

        {view !== null && (
          <section className="min-w-0 md:pt-1" aria-live="polite">
            {optionStrip}
            <button
              type="button"
              onClick={() => setView(null)}
              className="-ml-2 mb-2 inline-flex min-h-[2.75rem] items-center gap-1.5 rounded-lg px-2 text-label font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {es ? 'Otra idea' : 'Another idea'}
            </button>
            <h2 className="mb-5 text-display text-foreground md:text-title">{titleByView[view]}</h2>
            <div className="md:max-w-2xl lg:max-w-3xl">{bodies[view]}</div>
          </section>
        )}
      </div>

      <DictionaryDetail entry={wordEntry} onClose={() => setWordEntry(null)} />
      {showDaily && <DailyQuestion onClose={() => setShowDaily(false)} />}
    </div>
  );
};

/** Tarjeta protagonista de una pantalla: una sola cosa grande, con su botón. */
const FeatureCard: React.FC<{
  image?: string | null;
  tint?: CategoryKey;
  overline: string;
  title: string;
  text: string;
  cta: string;
  onClick: () => void;
}> = ({ image, tint, overline, title, text, cta, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group block w-full overflow-hidden rounded-xl bg-card text-left shadow-sm dark:border transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
  >
    {image && (
      <div className="relative h-44 bg-muted">
        <LazyImage src={image} alt="" tint={tint} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
    )}
    <div className="p-4">
      <p className="type-overline text-muted-foreground">{overline}</p>
      <p className="mt-1 font-heading text-[1.375rem] font-semibold leading-tight text-foreground">{title}</p>
      {text && <p className="mt-1 text-label text-muted-foreground">{text}</p>}
      <span className="mt-3 inline-flex items-center gap-1 text-label font-semibold text-primary">{cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
    </div>
  </button>
);

export default HoyPanel;
