import React from 'react';
import { ChevronRight, Heart, Info, HelpCircle, LogOut, Settings, ShieldAlert, Handshake, Share2, Accessibility, Megaphone } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';
import { useI18n } from '../../i18n';
import { useAuth } from '../../contexts/AuthContext';
import { useUserData } from '../../contexts/UserDataContext';
import type { ActivePanelType } from '../../types';

export interface MoreActions {
  onOpenSupport: () => void;
  onOpenAlliances: () => void;
  onShare: () => void;
  onOpenAccessibility: () => void;
  onOpenPane: (pane: 'configuracion' | 'soporte' | 'sobre') => void;
  onNavigate: (panel: ActivePanelType) => void;
}

const Group: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section>
    <h3 className="type-overline px-1 pb-2 text-muted-foreground">{title}</h3>
    <div className="divide-y overflow-hidden rounded-2xl border bg-card">{children}</div>
  </section>
);

const Row: React.FC<{ icon: React.ElementType; label: string; hint?: string; onClick: () => void }> = ({ icon: Icon, label, hint, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex min-h-[3.25rem] w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
  >
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-primary">
      <Icon className="h-4 w-4" aria-hidden="true" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-label font-medium text-foreground">{label}</span>
      {hint && <span className="block text-caption text-muted-foreground">{hint}</span>}
    </span>
    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
  </button>
);

/**
 * Ajustes, ayuda y todo lo que antes vivía en el menú ☰. Ya no hay un segundo menú: esto es una sección
 * de Perfil (y se ve también sin cuenta, debajo del acceso).
 */
export const AjustesYAndanzas: React.FC<{ actions: MoreActions; showSession?: boolean; wide?: boolean }> = ({ actions, showSession = true, wide = false }) => {
  const { language } = useI18n();
  const es = language === 'es';
  const { logout, isAuthenticated } = useAuth();
  const { userProfile } = useUserData();
  const canAdmin = userProfile?.role === 'admin' || userProfile?.role === 'editor';

  return (
    <div className={wide ? 'space-y-5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5 lg:space-y-0' : 'space-y-5'}>
      <Group title={es ? 'Ajustes' : 'Settings'}>
        <Row icon={Settings} label={es ? 'Configuración' : 'Settings'} hint={es ? 'Tema, notificaciones y privacidad' : 'Theme, notifications and privacy'} onClick={() => actions.onOpenPane('configuracion')} />
        <Row icon={Accessibility} label={es ? 'Accesibilidad e idioma' : 'Accessibility & language'} hint={es ? 'Tamaño de letra, contraste e idioma' : 'Text size, contrast and language'} onClick={actions.onOpenAccessibility} />
      </Group>

      <Group title={es ? 'Ayuda' : 'Help'}>
        <Row icon={HelpCircle} label={es ? 'Ayuda' : 'Help'} hint={es ? 'Preguntas frecuentes y contacto' : 'FAQ and contact'} onClick={() => actions.onOpenPane('soporte')} />
        <Row icon={Share2} label={es ? 'Compartí Andanzas GO' : 'Share Andanzas GO'} onClick={actions.onShare} />
      </Group>

      <Group title="Andanzas">
        <Row icon={Info} label={es ? 'Sobre Andanzas GO' : 'About Andanzas GO'} onClick={() => actions.onOpenPane('sobre')} />
        <Row icon={Heart} label={es ? 'Apoyá a Andanzas' : 'Support Andanzas'} onClick={actions.onOpenSupport} />
        <Row icon={Megaphone} label={es ? 'Publicá en Andanzas' : 'Publish on Andanzas'} hint={es ? 'Proponé un lugar, una experiencia o un evento' : 'Suggest a place, experience or event'} onClick={() => actions.onNavigate('publica')} />
        <Row icon={Handshake} label={es ? 'Alianzas y contacto' : 'Partnerships & contact'} onClick={actions.onOpenAlliances} />
      </Group>

      {canAdmin && (
        <Group title={es ? 'Administración' : 'Administration'}>
          <Row icon={ShieldAlert} label={es ? 'Panel de administración' : 'Admin panel'} onClick={() => actions.onNavigate('admin')} />
        </Group>
      )}

      {showSession && isAuthenticated && (
        <Button variant="ghost" className={cn('w-full justify-start gap-2 text-destructive hover:bg-destructive/10', wide && 'lg:col-span-2')} onClick={() => logout()}>
          <LogOut className="h-4 w-4" aria-hidden="true" /> {es ? 'Cerrar sesión' : 'Log out'}
        </Button>
      )}
    </div>
  );
};

export default AjustesYAndanzas;
