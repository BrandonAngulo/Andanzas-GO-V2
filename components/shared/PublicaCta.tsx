import React from 'react';
import { ChevronRight, Megaphone } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useI18n } from '../../i18n';

interface PublicaCtaProps {
  onOpen: () => void;
  /** Frase que explica qué se puede proponer desde esta pantalla. */
  text?: string;
  className?: string;
}

/** Invitación discreta, al final de una lista, a proponer contenido en «Publicá en Andanzas». */
const PublicaCta: React.FC<PublicaCtaProps> = ({ onOpen, text, className }) => {
  const { t } = useI18n();
  return (
  <button
    type="button"
    onClick={onOpen}
    className={cn(
      'flex w-full items-center gap-3 rounded-2xl bg-accent/60 p-4 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      className,
    )}
  >
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-card text-primary shadow-sm">
      <Megaphone className="h-5 w-5" aria-hidden="true" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-label font-semibold text-foreground">{t('publica.faltaAlgoDec5d')}</span>
      <span className="block text-caption text-muted-foreground">{text ?? t('publica.proponeUnLugaradb')}</span>
    </span>
    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
  </button>
  );
};

/** Versión corta, en forma de botón, para ponerla arriba de una pantalla (junto al titular). */
export const PublicaPill: React.FC<{ onOpen: () => void; className?: string }> = ({ onOpen, className }) => {
  const { language } = useI18n();
  const es = language === 'es';
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        'inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-3.5 text-label font-semibold text-primary transition-colors hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
    >
      <Megaphone className="h-4 w-4" aria-hidden="true" />
      <span className="hidden sm:inline">{es ? 'Publicá en Andanzas' : 'Publish with us'}</span>
      <span className="sm:hidden">{es ? 'Publicá' : 'Publish'}</span>
    </button>
  );
};

export default PublicaCta;
