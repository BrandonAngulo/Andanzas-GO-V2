import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, ChevronRight, Gamepad2, Languages, MapPin } from 'lucide-react';
import type { ActivePanelType, DictionaryEntry, LearnEntry } from '../../types';
import { useI18n } from '../../i18n';
import { useAuth } from '../../contexts/AuthContext';
import { getTranslated } from '../../lib/utils';
import { imagePositionStyle } from '../shared/ImagePositioner';
import { Button } from '../ui/button';
import { WordOfTheDayCard } from '../dictionary/WordOfTheDayCard';
import { DictionaryDetail } from '../dictionary/DictionaryDetail';
import { DailyQuestion } from '../views/DailyQuestion';

interface AprenderHubProps {
  learnEntries: LearnEntry[];
  dictionaryVisible: boolean;
  onNavigate: (panel: ActivePanelType) => void;
  onOpenLearnEntry: (id: string) => void;
}

const weekOfYear = (d = new Date()) => Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 604800000);

const SectionHead: React.FC<{ icon: React.ElementType; title: string; action?: { label: string; onClick: () => void } }> = ({ icon: Icon, title, action }) => (
  <div className="mb-3 flex items-center justify-between gap-3">
    <h3 className="flex items-center gap-2 text-heading">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-primary"><Icon className="h-4 w-4" aria-hidden="true" /></span>
      {title}
    </h3>
    {action && (
      <button type="button" onClick={action.onClick} className="inline-flex items-center gap-1 rounded-md text-label font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {action.label} <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    )}
  </div>
);

/**
 * «Aprender»: ya no es un menú, es la página. Muestra la historia de la semana y otras para leer ahí mismo,
 * la palabra del día y el juego explicado por lo que se aprende. En PC va en dos columnas.
 */
const AprenderHub: React.FC<AprenderHubProps> = ({ learnEntries, dictionaryVisible, onNavigate, onOpenLearnEntry }) => {
  const { language } = useI18n();
  const { hasGameAccess } = useAuth();
  const es = language === 'es';
  const [wordEntry, setWordEntry] = useState<DictionaryEntry | null>(null);
  const [showDaily, setShowDaily] = useState(false);

  const stories = useMemo(() => learnEntries.filter((e) => e.title), [learnEntries]);
  const featured = stories.length ? stories[weekOfYear() % stories.length] : null;
  const others = useMemo(() => stories.filter((s) => s.id !== featured?.id).slice(0, 4), [stories, featured]);
  const excerpt = (e: LearnEntry) =>
    ((getTranslated(e, 'content_simple', language) as string) || (getTranslated(e, 'content_full', language) as string) || '').split('\n\n')[0];

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-5 md:px-6">
        <div className="mb-5">
          <h2 className="text-display text-foreground">{es ? 'Aprender Cali' : 'Learn Cali'}</h2>
          <p className="mt-1 text-label text-muted-foreground">{es ? 'Leé una historia, descubrí una palabra o ponete a prueba. Cinco minutos bastan.' : 'Read a story, discover a word or test yourself. Five minutes is enough.'}</p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Historias */}
          <section aria-label={es ? 'Historias' : 'Stories'}>
            <SectionHead icon={BookOpen} title={es ? 'Historias y saberes' : 'Stories'} action={stories.length > 1 ? { label: es ? `Ver las ${stories.length}` : `See all ${stories.length}`, onClick: () => onNavigate('paquesepas') } : undefined} />
            {featured && (
              <button
                type="button"
                onClick={() => onOpenLearnEntry(featured.id)}
                className="group block w-full overflow-hidden rounded-3xl border bg-card text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {featured.image_url && (
                  <div className="h-48 overflow-hidden bg-muted md:h-60">
                    <img src={featured.image_url} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={imagePositionStyle(featured.image_position)} />
                  </div>
                )}
                <div className="p-5">
                  <p className="type-overline text-primary">{es ? 'Historia de la semana' : 'Story of the week'}</p>
                  <h4 className="mt-1 text-title">{getTranslated(featured, 'title', language)}</h4>
                  <p className="mt-2 line-clamp-3 text-label text-muted-foreground">{excerpt(featured)}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-label font-semibold text-primary">{es ? 'Leer la historia' : 'Read the story'} <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
                </div>
              </button>
            )}
            {others.length > 0 && (
              <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
                {others.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => onOpenLearnEntry(s.id)}
                      className="flex w-full items-center gap-3 rounded-2xl border bg-card p-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {s.image_url ? (
                        <img src={s.image_url} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" style={imagePositionStyle(s.image_position)} />
                      ) : (
                        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-accent text-primary"><BookOpen className="h-5 w-5" aria-hidden="true" /></span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 block text-label font-semibold">{getTranslated(s, 'title', language)}</span>
                        {s.city && <span className="mt-0.5 flex items-center gap-1 text-caption text-muted-foreground"><MapPin className="h-3 w-3" aria-hidden="true" />{s.city}</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Palabras y juego */}
          <div className="space-y-8">
            {dictionaryVisible && (
              <section aria-label={es ? 'Palabra del día' : 'Word of the day'}>
                <SectionHead icon={Languages} title={es ? 'Palabra del día' : 'Word of the day'} action={{ label: es ? 'Diccionario' : 'Dictionary', onClick: () => onNavigate('diccionario') }} />
                <WordOfTheDayCard onOpen={setWordEntry} />
              </section>
            )}

            <section aria-label={es ? 'Ponete a prueba' : 'Test yourself'}>
              <SectionHead icon={Gamepad2} title={es ? 'Ponete a prueba' : 'Test yourself'} />
              <div className="rounded-3xl border bg-card p-5">
                <p className="text-label font-semibold">{es ? 'Preguntas sobre la historia, la cultura y los lugares de Cali' : 'Questions about the history, culture and places of Cali'}</p>
                <p className="mt-1 text-caption text-muted-foreground">{es ? 'Respondé, sumá puntos y al final te contamos el porqué de cada respuesta. Así lo que leés se te queda.' : 'Answer, earn points and we explain the why of each answer, so what you read sticks.'}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button onClick={() => (hasGameAccess ? setShowDaily(true) : onNavigate('juegos'))}>{es ? 'Pregunta del día' : 'Daily question'}</Button>
                  <Button variant="outline" onClick={() => onNavigate('juegos')}>{es ? 'Trivia, retos y aventura' : 'Trivia, challenges & adventure'}</Button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {showDaily && <DailyQuestion onClose={() => setShowDaily(false)} />}
      <DictionaryDetail entry={wordEntry} onClose={() => setWordEntry(null)} />
    </div>
  );
};

export default AprenderHub;
