import React from 'react';
import { Home, Compass, Sparkles, Route, User } from 'lucide-react';
import { cn } from '../../lib/utils';
import { ActivePanelType } from '../../types';
import { useI18n } from '../../i18n';
import { DISCOVER_PANELS } from './DiscoverTabs';

interface IconTabProps {
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick: () => void;
}

function IconTab({ icon: Icon, label, active, onClick }: IconTabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'relative flex min-h-[3.25rem] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active ? 'bg-accent text-primary' : 'text-muted-foreground hover:text-foreground'
      )}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
    >
      <Icon className={cn('h-6 w-6', active && 'stroke-[2.25px]')} aria-hidden="true" />
      <span className="w-full truncate text-center text-caption font-semibold leading-none">{label}</span>
    </button>
  );
}

interface BottomNavProps {
  activePanel: ActivePanelType;
  setActivePanel: (panel: ActivePanelType) => void;
}

/** Cinco destinos: Hoy · Mapa · Descubrir · Rutas · Perfil. Jugar ya no es una pestaña: vive en «Hoy», en Aprende y en el menú. */
const BottomNav: React.FC<BottomNavProps> = ({ activePanel, setActivePanel }) => {
  const { t } = useI18n();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-header border-t bg-card px-2 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1.5 md:hidden"
      aria-label="Navegación principal"
    >
      <div className="mx-auto flex max-w-lg items-stretch gap-1">
        <IconTab icon={Home} label={t('bottomNav.today')} active={activePanel === 'hoy'} onClick={() => setActivePanel('hoy')} />
        <IconTab icon={Compass} label={t('bottomNav.map')} active={activePanel === 'mapa'} onClick={() => setActivePanel('mapa')} />
        <IconTab icon={Sparkles} label={t('bottomNav.explore')} active={DISCOVER_PANELS.includes(activePanel)} onClick={() => setActivePanel('explorar')} />
        <IconTab icon={Route} label={t('bottomNav.routes')} active={activePanel === 'rutas'} onClick={() => setActivePanel('rutas')} />
        <IconTab icon={User} label={t('bottomNav.profile')} active={activePanel === 'perfil'} onClick={() => setActivePanel('perfil')} />
      </div>
    </nav>
  );
};

export default BottomNav;
