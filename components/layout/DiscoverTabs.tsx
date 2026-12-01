import React from 'react';
import { cn } from '../../lib/utils';
import { ActivePanelType } from '../../types';
import { useI18n } from '../../i18n';

/** Secciones que viven bajo el destino "Descubrir". Cada una sigue siendo su propio panel (misma URL/historial). */
export const DISCOVER_PANELS: ActivePanelType[] = ['explorar', 'eventos', 'noticias', 'paquesepas'];

const TABS: { id: ActivePanelType; label: string }[] = [
  { id: 'explorar', label: 'nav.explore' },
  { id: 'eventos', label: 'nav.events' },
  { id: 'noticias', label: 'nav.news' },
  { id: 'paquesepas', label: 'nav.aprende' },
];

interface DiscoverTabsProps {
  activePanel: ActivePanelType;
  onChange: (panel: ActivePanelType) => void;
}

/** Selector de sección del hub Descubrir: reemplaza tener Sitios, Eventos, Noticias y Aprende como destinos sueltos. */
export function DiscoverTabs({ activePanel, onChange }: DiscoverTabsProps) {
  const { t, language } = useI18n();
  return (
    <nav
      aria-label={language === 'es' ? 'Secciones de Descubrir' : 'Discover sections'}
      className="hide-scrollbar flex shrink-0 gap-1.5 overflow-x-auto border-b bg-card px-3 py-2 md:px-4"
    >
      {TABS.map(({ id, label }) => {
        const active = activePanel === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => !active && onChange(id)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'h-9 shrink-0 rounded-full px-4 text-label font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {t(label)}
          </button>
        );
      })}
    </nav>
  );
}
