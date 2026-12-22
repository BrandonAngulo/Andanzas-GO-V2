import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, ChevronRight, Gamepad2, Languages } from 'lucide-react';
import type { ActivePanelType, DictionaryEntry, LearnEntry } from '../../types';
import { useI18n } from '../../i18n';
import { useAuth } from '../../contexts/AuthContext';
import { cn, getTranslated } from '../../lib/utils';
import { imagePositionStyle } from '../shared/ImagePositioner';
import { WordOfTheDayCard } from '../dictionary/WordOfTheDayCard';
import { DictionaryDetail } from '../dictionary/DictionaryDetail';
import { DailyQuestion } from '../views/DailyQuestion';
import { SectionIntro } from '../ui/SectionIntro';

interface AprenderHubProps {
  learnEntries: LearnEntry[];
  dictionaryVisible: boolean;
  onNavigate: (panel: ActivePanelType) => void;
  onOpenLearnEntry: (id: string) => void;
}

const weekOfYear = (d = new Date()) => Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 604800000);

const AccessTile: React.FC<{ icon: React.ElementType; title: string; hint: string; onClick: () => void }> = ({ icon: Icon, title, hint, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex min-w-0 flex-col items-start gap-2 rounded-2xl border border-transparent bg-card p-3 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-border md:p-4"
  >
    <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-primary"><Icon className="h-5 w-5" aria-hidden="true" /></span>
    <span className="min-w-0">
      <span className="block font-heading text-label font-semibold leading-tight text-foreground">{title}</span>
      <span className="mt-0.5 line-clamp-2 text-caption text-muted-foreground">{hint}</span>
    </span>
  </button>
);

/**
 * «Aprender»: una sola pantalla, sin menú ni scroll horizontal. Tres accesos arriba (Historias, Palabras, Trivia)
 * y abajo lo del día: la palabra, la pregunta y la historia de la semana.
 */
const AprenderHub: React.FC<AprenderHubProps> = ({ learnEntries, dictionaryVisible, onNavigate, onOpenLearnEntry }) => {
  const { language } = useI18n();
  const { hasGameAccess, isAuthenticated } = useAuth();
  const es = language === 'es';
  const [wordEntry, setWordEntry] = useState<DictionaryEntry | null>(null);
  const [showDaily, setShowDaily] = useState(false);

  const stories = useMemo(() => learnEntries.filter((e) => e.title), [learnEntries]);
  const openStories = stories.filter((e) => e.is_open_sample).length;
  const lockedStories = isAuthenticated ? 0 : stories.length - openStories;
  const storiesHint = !stories.length
    ? (es ? 'Para leer' : 'To read')
    : lockedStories > 0 && openStories > 0
      ? (es ? `${openStories} abiertas · ${lockedStories} con cuenta` : `${openStories} open · ${lockedStories} with account`)
      : (es ? `${stories.length} para leer` : `${stories.length} to read`);
  const featured = stories.length ? stories[weekOfYear() % stories.length] : null;

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden bg-background">
      <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-4 md:px-6">
        <SectionIntro
          title={es ? 'Aprender sobre Cali' : 'Learn about Cali'}
          description={es
            ? 'Historias, palabras y preguntas para entender la ciudad que recorrés. Elegí por dónde empezar.'
            : 'Stories, words and questions to understand the city you walk. Pick where to start.'}
        />
        <div className={cn('grid gap-2 md:gap-3', dictionaryVisible ? 'grid-cols-3' : 'grid-cols-2')}>
          <AccessTile icon={BookOpen} title={es ? 'Historias' : 'Stories'} hint={storiesHint} onClick={() => onNavigate('paquesepas')} />
          {dictionaryVisible && <AccessTile icon={Languages} title={es ? 'Diccionario caleño' : 'Cali dictionary'} hint={es ? 'Jergas y culturas' : 'Slang & cultures'} onClick={() => onNavigate('diccionario')} />}
          <AccessTile icon={Gamepad2} title="Trivia" hint={es ? 'Retos y aventura' : 'Challenges'} onClick={() => onNavigate('juegos')} />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {dictionaryVisible && (
            <section aria-label={es ? 'Palabra del día' : 'Word of the day'} className="md:col-span-2">
              <WordOfTheDayCard onOpen={setWordEntry} compact />
            </section>
          )}

          <button
            type="button"
            onClick={() => (hasGameAccess ? setShowDaily(true) : onNavigate('juegos'))}
            className="group flex w-full items-center gap-3 rounded-2xl bg-card p-3 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-primary"><Gamepad2 className="h-6 w-6" aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="type-overline block text-primary">{es ? 'Pregunta del día' : 'Daily question'}</span>
              <span className="line-clamp-2 font-heading text-label font-semibold text-foreground">{es ? 'Ponete a prueba con algo de Cali' : 'Test yourself on Cali'}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </button>

          {featured && (
            <button
              type="button"
              onClick={() => onOpenLearnEntry(featured.id)}
              className="group flex w-full items-center gap-3 rounded-2xl bg-card p-3 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border"
            >
              {featured.image_url ? (
                <img src={featured.image_url} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-xl object-cover" style={imagePositionStyle(featured.image_position)} />
              ) : (
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-primary"><BookOpen className="h-6 w-6" aria-hidden="true" /></span>
              )}
              <span className="min-w-0 flex-1">
                <span className="type-overline block text-primary">{es ? 'Historia de la semana' : 'Story of the week'}</span>
                <span className="line-clamp-2 font-heading text-label font-semibold text-foreground">{getTranslated(featured, 'title', language)}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {showDaily && <DailyQuestion onClose={() => setShowDaily(false)} />}
      <DictionaryDetail entry={wordEntry} onClose={() => setWordEntry(null)} />
    </div>
  );
};

export default AprenderHub;
