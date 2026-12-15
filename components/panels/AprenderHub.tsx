import React from 'react';
import { BookOpen, Gamepad2, Languages, Newspaper } from 'lucide-react';
import type { ActivePanelType, LearnEntry } from '../../types';
import { OptionTile } from '../layout/OptionTile';
import { useI18n } from '../../i18n';
import { getTranslated } from '../../lib/utils';

interface AprenderHubProps {
  learnEntries: LearnEntry[];
  dictionaryVisible: boolean;
  onNavigate: (panel: ActivePanelType) => void;
}

/** Portada de «Aprender»: historias, palabras y juego como formas de conocer la ciudad. */
const AprenderHub: React.FC<AprenderHubProps> = ({ learnEntries, dictionaryVisible, onNavigate }) => {
  const { language } = useI18n();
  const es = language === 'es';
  const stories = learnEntries.filter((e) => e.title);
  const latest = stories[0];

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden bg-background">
      <div className="mx-auto w-full max-w-3xl px-4 pb-10 pt-5 md:px-6">
        <h2 className="text-display text-foreground">{es ? '¿Qué querés aprender?' : 'What would you like to learn?'}</h2>
        <p className="mt-1 text-label text-muted-foreground">{es ? 'Historias, palabras y juegos para entender mejor Cali.' : 'Stories, words and games to understand Cali better.'}</p>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
          <OptionTile
            icon={BookOpen}
            title={es ? 'Historias' : 'Stories'}
            hint={latest ? (getTranslated(latest, 'title', language) as string) : (es ? 'Relatos de la ciudad.' : 'Stories of the city.')}
            onClick={() => onNavigate('paquesepas')}
          />
          {dictionaryVisible && (
            <OptionTile
              icon={Languages}
              title={es ? 'Diccionario' : 'Dictionary'}
              hint={es ? 'Jergas y culturas, con la palabra del día.' : 'Slang and cultures, with the word of the day.'}
              onClick={() => onNavigate('diccionario')}
            />
          )}
          <OptionTile
            icon={Gamepad2}
            title={es ? 'Jugar y aprender' : 'Play & learn'}
            hint={es ? 'Trivia, retos y aventuras por capítulos.' : 'Trivia, challenges and chapter adventures.'}
            onClick={() => onNavigate('juegos')}
          />
          <OptionTile
            icon={Newspaper}
            title={es ? 'Noticias' : 'News'}
            hint={es ? 'Novedades de la ciudad y de Andanzas.' : 'City and Andanzas news.'}
            onClick={() => onNavigate('noticias')}
          />
        </div>
      </div>
    </div>
  );
};

export default AprenderHub;
