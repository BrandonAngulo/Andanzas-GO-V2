import React from 'react';
import { Home, Compass, Sparkles, Route, User } from 'lucide-react';
import { cn } from '../../lib/utils';
import { ActivePanelType } from '../../types';
import { useI18n } from '../../i18n';
import { DISCOVER_PANELS } from './DiscoverTabs';
import { BrandPin } from './BrandPin';

interface RailItemProps {
  icon?: React.ElementType;
  avatar?: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

function RailItem({ icon: Icon, avatar, label, active, onClick }: RailItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex w-full flex-col items-center gap-1 rounded-xl px-1 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active ? 'bg-accent text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      {avatar ?? (Icon && <Icon className={cn('h-6 w-6', active && 'stroke-[2.25px]')} aria-hidden="true" />)}
      <span className={cn('w-full truncate text-center text-caption leading-none', active ? 'font-bold' : 'font-medium')}>{label}</span>
    </button>
  );
}

interface SideRailProps {
  activePanel: ActivePanelType;
  setActivePanel: (panel: ActivePanelType) => void;
  /** Avatar de la persona si inició sesión; si no, el ícono de perfil. */
  profileAvatar?: React.ReactNode;
}

/**
 * Riel lateral de escritorio: los mismos cinco destinos de la barra inferior del celular
 * (Hoy · Mapa · Descubrir · Rutas · Perfil), siempre visibles a la izquierda.
 */
const SideRail: React.FC<SideRailProps> = ({ activePanel, setActivePanel, profileAvatar }) => {
  const { t } = useI18n();

  return (
    <nav
      aria-label={t('nav.navegacionPrincipale18')}
      className="hidden w-[5.25rem] shrink-0 flex-col items-center gap-1 self-stretch border-r bg-card px-2 py-3 md:flex"
    >
      <button
        type="button"
        onClick={() => setActivePanel('hoy')}
        aria-label="Andanzas GO"
        className="mb-3 grid h-11 w-11 place-items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <BrandPin className="h-9 w-[1.9rem] shrink-0" />
      </button>
      <RailItem icon={Home} label={t('bottomNav.today')} active={activePanel === 'hoy'} onClick={() => setActivePanel('hoy')} />
      <RailItem icon={Compass} label={t('bottomNav.map')} active={activePanel === 'mapa'} onClick={() => setActivePanel('mapa')} />
      <RailItem icon={Sparkles} label={t('bottomNav.explore')} active={DISCOVER_PANELS.includes(activePanel)} onClick={() => setActivePanel('explorar')} />
      <RailItem icon={Route} label={t('bottomNav.routes')} active={activePanel === 'rutas'} onClick={() => setActivePanel('rutas')} />
      <div className="mt-auto w-full">
        <RailItem
          icon={User}
          avatar={profileAvatar}
          label={t('bottomNav.profile')}
          active={activePanel === 'perfil'}
          onClick={() => setActivePanel('perfil')}
        />
      </div>
    </nav>
  );
};

export default SideRail;
