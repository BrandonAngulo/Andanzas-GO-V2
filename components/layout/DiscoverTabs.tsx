import React from 'react';
import { cn } from '../../lib/utils';
import { ActivePanelType } from '../../types';
import { useI18n } from '../../i18n';

/**
 * «Descubrir» agrupa tres secciones: Lugares, Agenda y Aprender. Cada una sigue siendo su propio panel
 * (misma URL/historial); los paneles de Aprender (historias, diccionario, juegos) cuelgan de su portada.
 */
const GROUPS: { id: ActivePanelType; label: string; members: ActivePanelType[] }[] = [
  { id: 'explorar', label: 'nav.places', members: ['explorar'] },
  { id: 'eventos', label: 'nav.agenda', members: ['eventos', 'noticias'] },
  { id: 'aprender', label: 'nav.learn', members: ['aprender', 'paquesepas', 'diccionario', 'juegos'] },
];

export const DISCOVER_PANELS: ActivePanelType[] = GROUPS.flatMap((g) => g.members);

interface DiscoverTabsProps {
  activePanel: ActivePanelType;
  onChange: (panel: ActivePanelType) => void;
}

/** Un solo selector de sección para Descubrir (segmentado, accesible con teclado). */
export function DiscoverTabs({ activePanel, onChange }: DiscoverTabsProps) {
  const { t, language } = useI18n();
  return (
    <nav
      aria-label={language === 'es' ? 'Secciones de Descubrir' : 'Discover sections'}
      className="shrink-0 border-b bg-card px-3 py-2 md:px-4"
    >
      <div className="mx-auto flex max-w-xl gap-1 rounded-full bg-muted p-1 md:mx-0">
        {GROUPS.map(({ id, label, members }) => {
          const active = members.includes(activePanel);
          return (
            <button
              key={id}
              type="button"
              // Tocar la sección activa vuelve a su portada (p. ej. de Diccionario a Aprender).
              onClick={() => (activePanel !== id ? onChange(id) : undefined)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'h-9 flex-1 rounded-full px-4 text-label font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t(label)}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
