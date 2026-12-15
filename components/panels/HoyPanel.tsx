import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CalendarDays, Dices, Gamepad2, MapPin, Route as RouteIcon, Sparkles } from 'lucide-react';
import type { ActivePanelType, DictionaryEntry, Evento, LearnEntry, Ruta, Site } from '../../types';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { LazyImage } from '../ui/lazy-image';
import { useI18n } from '../../i18n';
import { useAuth } from '../../contexts/AuthContext';
import { cn, getTranslated } from '../../lib/utils';
import { getCategoryMetaByKey } from '../../lib/categories';
import { getRouteImage } from '../../lib/route-media';
import { MOODS, suggestPlan, upcomingEvents, type MoodId, type Suggestion } from '../../lib/hoy';
import { WordOfTheDayCard } from '../dictionary/WordOfTheDayCard';
import { DictionaryDetail } from '../dictionary/DictionaryDetail';
import { DailyQuestion } from '../views/DailyQuestion';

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

/** Semana del año: la historia de la semana rota sola. */
const weekOfYear = (d = new Date()) => {
  const start = new Date(d.getFullYear(), 0, 1);
  return Math.floor((d.getTime() - start.getTime()) / (7 * 24 * 60 * 60 * 1000));
};

const SectionTitle: React.FC<{ title: string; action?: { label: string; onClick: () => void } }> = ({ title, action }) => (
  <div className="mb-3 flex items-end justify-between gap-3">
    <h2 className="text-title text-foreground">{title}</h2>
    {action && (
      <button
        type="button"
        onClick={action.onClick}
        className="inline-flex min-h-[2.75rem] items-center gap-1 text-label font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {action.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    )}
  </div>
);

const SuggestionRow: React.FC<{ item: Suggestion; onOpen: () => void }> = ({ item, onOpen }) => {
  const meta = getCategoryMetaByKey(item.categoryKey);
  const Icon = meta.icon;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full min-h-[4.5rem] items-center gap-3 rounded-2xl border bg-card p-2.5 text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <LazyImage
        src={item.image ?? ''}
        alt=""
        className="h-14 w-14 shrink-0 rounded-xl bg-muted object-cover"
      />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block text-label font-semibold text-foreground">{item.title}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-caption text-muted-foreground">
          {item.kind === 'event' ? <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: meta.color }} aria-hidden="true" />}
          <span className="truncate">{item.subtitle}</span>
        </span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
};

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
  const es = language === 'es';

  const [mood, setMood] = useState<MoodId | null>(null);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const [wordEntry, setWordEntry] = useState<DictionaryEntry | null>(null);
  const [showDaily, setShowDaily] = useState(false);

  const todayRaw = new Date().toLocaleDateString(es ? 'es-CO' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' });
  const today = todayRaw.charAt(0).toUpperCase() + todayRaw.slice(1);

  const suggestions = useMemo(
    () => (mood && sites.length ? suggestPlan(mood, sites, eventos, seed, es ? 'es' : 'en') : []),
    [mood, sites, eventos, seed, es],
  );

  const agenda = useMemo(() => upcomingEvents(eventos, 14).slice(0, 6), [eventos]);

  // Ruta: primero la que está en curso; si no, una por recorrer (jugable primero).
  const route = useMemo(() => {
    const inProgress = rutas.find((r) => routesInProgress.includes(r.id));
    if (inProgress) return { ruta: inProgress, continuing: true };
    const pending = rutas.filter((r) => !routesCompleted.includes(r.id) && r.puntos.length > 0);
    const pool = pending.length ? pending : rutas;
    const best = [...pool].sort((a, b) => Number(b.completion_status === 'fully_playable') - Number(a.completion_status === 'fully_playable'))[0];
    return best ? { ruta: best, continuing: false } : null;
  }, [rutas, routesInProgress, routesCompleted]);

  // Historia de la semana: rota con la semana del año entre las publicadas.
  const story = useMemo(() => {
    const published = learnEntries.filter((e) => e.title);
    return published.length ? published[weekOfYear() % published.length] : null;
  }, [learnEntries]);

  const pickMood = (id: MoodId) => {
    if (mood === id) setSeed(Math.floor(Math.random() * 1e9));
    setMood(id);
  };

  const openSuggestion = (s: Suggestion) => {
    if (s.kind === 'event' && s.event) onOpenEvent(s.event);
    else if (s.site) onOpenSite(s.site);
  };

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden bg-background">
      <div className="mx-auto w-full max-w-3xl space-y-7 px-4 pb-8 pt-5 md:px-6">
        <header>
          <p className="type-overline text-muted-foreground">{today}</p>
          <h1 className="mt-1 text-display text-foreground">{es ? 'Hoy en Cali' : 'Today in Cali'}</h1>
        </header>

        {/* ¿Qué hacemos hoy? */}
        <section aria-labelledby="hoy-animo" className="overflow-hidden rounded-3xl bg-ink p-4 text-ink-foreground md:p-5">
          <h2 id="hoy-animo" className="text-title text-ink-foreground">{es ? '¿Qué te provoca hoy?' : 'What are you in the mood for?'}</h2>
          <p className="mt-1 text-label text-ink-foreground/75">{es ? 'Elige un ánimo y te armamos un plan.' : 'Pick a mood and we will plan it for you.'}</p>

          <div className="-mx-4 mt-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label={es ? 'Ánimo' : 'Mood'}>
            {MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => pickMood(m.id)}
                aria-pressed={mood === m.id}
                className={cn(
                  'min-h-[2.75rem] shrink-0 snap-start rounded-full border px-4 text-label font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  mood === m.id ? 'border-transparent bg-warm text-warm-foreground' : 'border-white/25 bg-white/10 text-ink-foreground hover:bg-white/20',
                )}
              >
                {es ? m.es : m.en}
              </button>
            ))}
            <button
              type="button"
              onClick={() => { setSeed(Math.floor(Math.random() * 1e9)); setMood('sorpresa'); }}
              aria-pressed={mood === 'sorpresa'}
              className={cn(
                'inline-flex min-h-[2.75rem] shrink-0 snap-start items-center gap-1.5 rounded-full border px-4 text-label font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                mood === 'sorpresa' ? 'border-transparent bg-warm text-warm-foreground' : 'border-white/25 bg-white/10 text-ink-foreground hover:bg-white/20',
              )}
            >
              <Dices className="h-4 w-4" aria-hidden="true" /> {es ? 'Sorpréndeme' : 'Surprise me'}
            </button>
          </div>

          {mood && (
            <div className="mt-4 space-y-2 rounded-2xl bg-background p-3 text-foreground" aria-live="polite">
              {suggestions.length > 0 ? (
                <>
                  {suggestions.map((s) => <SuggestionRow key={s.key} item={s} onOpen={() => openSuggestion(s)} />)}
                  <button
                    type="button"
                    onClick={() => setSeed(Math.floor(Math.random() * 1e9))}
                    className="flex min-h-[2.75rem] w-full items-center justify-center gap-1.5 rounded-xl text-label font-semibold text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" /> {es ? 'Otro plan' : 'Another plan'}
                  </button>
                </>
              ) : (
                <p className="px-2 py-3 text-label text-muted-foreground">{isLoading ? (es ? 'Cargando…' : 'Loading…') : (es ? 'No encontramos un plan con ese ánimo. Prueba con otro.' : 'We could not find a plan for that mood. Try another.')}</p>
              )}
            </div>
          )}
        </section>

        {/* Agenda */}
        {agenda.length > 0 && (
          <section aria-labelledby="hoy-agenda">
            <SectionTitle title={es ? 'En la agenda' : 'On the agenda'} action={{ label: es ? 'Ver toda' : 'See all', onClick: () => onNavigate('eventos') }} />
            <div id="hoy-agenda" className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
              {agenda.map((e) => {
                const d = new Date(e.fecha);
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => onOpenEvent(e)}
                    className="w-64 shrink-0 snap-start overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="relative h-28 bg-muted">
                      <LazyImage src={e.img ?? ''} alt="" className="h-full w-full object-cover" />
                      <span className="absolute left-2 top-2 flex flex-col items-center rounded-lg border bg-background/95 px-2 py-1 leading-none shadow-sm">
                        <span className="text-caption font-bold uppercase text-muted-foreground">{d.toLocaleDateString(es ? 'es-CO' : 'en-US', { month: 'short' })}</span>
                        <span className="text-heading font-extrabold">{d.getDate()}</span>
                      </span>
                      {e.organizer === 'Andanzas Centro Cultural' && (
                        <span className="absolute right-2 top-2 rounded-md bg-warning-soft px-2 py-0.5 text-caption font-bold uppercase text-warning-ink">Centro Cultural</span>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="line-clamp-2 text-label font-semibold text-foreground">{getTranslated(e, 'titulo', language) as string}</p>
                      <p className="mt-1 flex items-center gap-1 text-caption text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span className="truncate">{getTranslated(e, 'lugar', language) as string}</span></p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Palabra del día */}
        {dictionaryVisible && (
          <section aria-labelledby="hoy-palabra">
            <SectionTitle title={es ? 'Palabra del día' : 'Word of the day'} action={{ label: es ? 'Diccionario' : 'Dictionary', onClick: () => onNavigate('diccionario') }} />
            <div id="hoy-palabra"><WordOfTheDayCard onOpen={setWordEntry} /></div>
          </section>
        )}

        {/* Pregunta del día */}
        <section aria-labelledby="hoy-pregunta">
          <SectionTitle title={es ? 'Pregunta del día' : 'Question of the day'} />
          <Card id="hoy-pregunta" className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl p-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-primary"><Gamepad2 className="h-6 w-6" aria-hidden="true" /></span>
            <div className="min-w-[9rem] flex-1">
              <p className="text-label font-semibold text-foreground">{es ? 'Una pregunta sobre la ciudad, cada día' : 'One question about the city, every day'}</p>
              <p className="text-caption text-muted-foreground">{es ? 'Responde, suma tu racha y conoce el porqué.' : 'Answer, build your streak and learn why.'}</p>
            </div>
            <Button size="sm" className="w-full sm:w-auto" onClick={() => (hasGameAccess ? setShowDaily(true) : onNavigate('juegos'))}>{es ? 'Responder' : 'Answer'}</Button>
          </Card>
          <button
            type="button"
            onClick={() => onNavigate('juegos')}
            className="mt-2 inline-flex min-h-[2.75rem] items-center gap-1 text-label font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {es ? 'Jugar un momento' : 'Play for a moment'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>

        {/* Ruta */}
        {route && (
          <section aria-labelledby="hoy-ruta">
            <SectionTitle title={route.continuing ? (es ? 'Sigue con tu ruta' : 'Continue your route') : (es ? 'Una ruta para recorrer' : 'A route to walk')} action={{ label: es ? 'Todas' : 'All', onClick: () => onNavigate('rutas') }} />
            <button
              id="hoy-ruta"
              type="button"
              onClick={() => onOpenRoute(route.ruta)}
              className="group relative isolate block h-44 w-full overflow-hidden rounded-3xl text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <LazyImage src={getRouteImage(route.ruta) ?? ''} alt="" textFallback={route.ruta.nombre} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent" aria-hidden="true" />
              <span className="absolute inset-x-0 bottom-0 p-4 text-ink-foreground">
                <span className="type-overline inline-flex items-center gap-1 text-ink-foreground/80"><RouteIcon className="h-3.5 w-3.5" aria-hidden="true" />{route.ruta.puntos.length} {es ? 'paradas' : 'stops'}{route.ruta.duracionMin ? ` · ${Math.round(route.ruta.duracionMin / 60)} h` : ''}</span>
                <span className="mt-1 block text-title text-ink-foreground">{getTranslated(route.ruta, 'nombre', language) as string}</span>
              </span>
            </button>
          </section>
        )}

        {/* Historia de la semana */}
        {story && (
          <section aria-labelledby="hoy-historia">
            <SectionTitle title={es ? 'Historia de la semana' : 'Story of the week'} action={{ label: es ? 'Más historias' : 'More stories', onClick: () => onNavigate('paquesepas') }} />
            <button
              id="hoy-historia"
              type="button"
              onClick={() => onOpenLearnEntry(story.id)}
              className="flex w-full items-start gap-3 rounded-2xl border bg-card p-4 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-primary"><BookOpen className="h-5 w-5" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-3 block text-heading text-foreground">{getTranslated(story, 'title', language) as string}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-label font-semibold text-primary">{es ? 'Leer' : 'Read'} <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
              </span>
            </button>
          </section>
        )}
      </div>

      <DictionaryDetail entry={wordEntry} onClose={() => setWordEntry(null)} />
      {showDaily && <DailyQuestion onClose={() => setShowDaily(false)} />}
    </div>
  );
};

export default HoyPanel;
