import React from 'react';
import { Heart, Star, User, Info, HelpCircle, LogOut, X, Settings, BookOpen, ShieldAlert, Handshake, Share2, Accessibility, Gamepad2 } from 'lucide-react';
import { Button } from '../ui/button';
import { ActivePanelType } from '../../types';
import { ScrollArea } from '../ui/scroll-area';
import { useI18n } from '../../i18n';
import { useAuth } from '../../contexts/AuthContext';
import { useUserData } from '../../contexts/UserDataContext';
import { cn } from '../../lib/utils';

interface SidebarProps {
  onNavigate: (id: ActivePanelType) => void;
  onClose: () => void;
  activePanel: ActivePanelType;
  onOpenSupport?: () => void;
  onOpenAlliances?: () => void;
  onShare?: () => void;
  onOpenAccessibility?: () => void;
  showDictionary?: boolean;
}

const GroupLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="type-overline px-3 pb-1 pt-4 text-muted-foreground">{children}</p>
);

/**
 * Menú lateral. Los cinco destinos principales (Mapa, Descubrir, Rutas, Jugar, Perfil) viven en la
 * navegación; aquí solo hay lo que no cabe allí, en tres grupos: tu espacio, ayuda y ajustes, y Andanzas.
 */
const Sidebar: React.FC<SidebarProps> = ({ onNavigate, onClose, activePanel, onOpenSupport, onOpenAlliances, onShare, onOpenAccessibility, showDictionary = false }) => {
  const { t, language } = useI18n();
  const es = language === 'es';
  const { logout, isAuthenticated } = useAuth();
  const { userProfile } = useUserData();
  const canAdmin = userProfile?.role === 'admin' || userProfile?.role === 'editor';

  const rowClass = (active: boolean) =>
    cn(
      'flex min-h-[2.75rem] w-full items-center gap-3 rounded-xl px-3 text-left text-label font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      active ? 'bg-accent text-primary' : 'text-foreground hover:bg-muted'
    );

  const Item = ({ id, icon: Icon, label }: { id: ActivePanelType; icon: React.ElementType; label: string }) => {
    const active = activePanel === id;
    return (
      <button type="button" onClick={() => onNavigate(id)} aria-current={active ? 'page' : undefined} className={rowClass(active)}>
        <Icon className={cn('h-5 w-5', active ? 'text-primary' : 'text-muted-foreground')} aria-hidden="true" />
        {label}
      </button>
    );
  };

  const Action = ({ icon: Icon, label, onClick }: { icon: React.ElementType; label: string; onClick?: () => void }) => (
    <button
      type="button"
      onClick={() => {
        onClose();
        onClick?.();
      }}
      className={rowClass(false)}
    >
      <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
      {label}
    </button>
  );

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
        <h3 className="text-heading">{t('menu')}</h3>
        <Button variant="ghost" size="icon" className="rounded-full" onClick={onClose} aria-label={es ? 'Cerrar menú' : 'Close menu'}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-0.5 p-2.5">
          <GroupLabel>{es ? 'Tu espacio' : 'Your space'}</GroupLabel>
          <Item id="juegos" icon={Gamepad2} label={t('nav.games')} />
          <Item id="perfil" icon={User} label={t('panelTitles.perfil')} />
          <Item id="favoritos" icon={Heart} label={t('panelTitles.favoritos')} />
          <Item id="reseñas" icon={Star} label={t('panelTitles.reseñas')} />
          {showDictionary && <Item id="diccionario" icon={BookOpen} label={t('panelTitles.diccionario')} />}

          <GroupLabel>{es ? 'Ayuda y ajustes' : 'Help & settings'}</GroupLabel>
          <Item id="configuracion" icon={Settings} label={t('panelTitles.configuracion')} />
          {onOpenAccessibility && <Action icon={Accessibility} label={es ? 'Accesibilidad e idioma' : 'Accessibility & language'} onClick={onOpenAccessibility} />}
          <Item id="soporte" icon={HelpCircle} label={t('panelTitles.soporte')} />
          {onShare && <Action icon={Share2} label={es ? 'Compartir Andanzas GO' : 'Share Andanzas GO'} onClick={onShare} />}

          <GroupLabel>Andanzas</GroupLabel>
          <Item id="sobre" icon={Info} label={t('panelTitles.sobre') || 'Sobre Andanzas GO'} />
          {onOpenAlliances && <Action icon={Handshake} label={es ? 'Alianzas' : 'Partners'} onClick={onOpenAlliances} />}
          {onOpenSupport && <Action icon={Heart} label={es ? 'Apóyanos' : 'Support us'} onClick={onOpenSupport} />}

          {canAdmin && (
            <>
              <GroupLabel>{es ? 'Administración' : 'Administration'}</GroupLabel>
              <Item id="admin" icon={ShieldAlert} label="Panel Admin" />
            </>
          )}
        </div>
      </ScrollArea>

      <div className="mt-auto border-t p-3">
        {isAuthenticated ? (
          <Button variant="ghost" className="w-full justify-start gap-2 text-destructive hover:bg-destructive/10" onClick={() => logout()}>
            <LogOut className="h-4 w-4" aria-hidden="true" /> {t('logOutButton')}
          </Button>
        ) : (
          <Button className="w-full justify-start gap-2" onClick={() => onNavigate('perfil')}>
            <User className="h-4 w-4" aria-hidden="true" /> {t('loginTitle') || 'Iniciar sesión'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
