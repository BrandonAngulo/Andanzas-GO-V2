import React from 'react';
import { Notificacion } from '../../types';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeading } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { cn } from '../../lib/utils';
import { Bell, Activity, ChevronRight } from 'lucide-react';
import { useI18n } from '../../i18n';
import { getTranslated } from '../../lib/utils';

interface NotificationsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notifications: Notificacion[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onOpenNews?: () => void;
  onNotificationClick?: (notification: Notificacion) => void;
}

const timeSince = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "a";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "m";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "min";
    return Math.floor(seconds) + "s";
}


const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ open, onOpenChange, notifications, onMarkAsRead, onMarkAllAsRead, onOpenNews, onNotificationClick }) => {
  const { t, language } = useI18n();

  // Agrupa por Hoy / Ayer / Anteriores para una lectura más clara.
  const groups = React.useMemo(() => {
    const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
    const startOfYesterday = new Date(startOfToday); startOfYesterday.setDate(startOfYesterday.getDate() - 1);
    const buckets: { hoy: Notificacion[]; ayer: Notificacion[]; anteriores: Notificacion[] } = { hoy: [], ayer: [], anteriores: [] };
    notifications.forEach(n => {
      const d = new Date(n.fecha);
      if (d >= startOfToday) buckets.hoy.push(n);
      else if (d >= startOfYesterday) buckets.ayer.push(n);
      else buckets.anteriores.push(n);
    });
    return buckets;
  }, [notifications]);

  const groupLabels: Record<'hoy' | 'ayer' | 'anteriores', string> = {
    hoy: language === 'es' ? 'Hoy' : 'Today',
    ayer: language === 'es' ? 'Ayer' : 'Yesterday',
    anteriores: language === 'es' ? 'Anteriores' : 'Earlier',
  };

  const renderItem = (n: Notificacion) => {
    const Icon = n.icono || Bell;
    return (
      <div
        key={n.id}
        className={cn("flex items-start gap-3 p-2 rounded-lg relative", !n.leida ? "bg-secondary" : "", onNotificationClick ? "cursor-pointer hover:bg-muted/80" : "")}
        onClick={() => {
          if (onNotificationClick) onNotificationClick(n);
          else if (!n.leida) onMarkAsRead(n.id);
        }}
      >
        {!n.leida && <div className="absolute top-2 left-2 h-2 w-2 rounded-full bg-primary" />}
        <div className="mt-1 flex-shrink-0">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="flex-1 pointer-events-none">
          <p className="text-sm font-medium leading-tight">{getTranslated(n, 'titulo', language)}</p>
          <p className="text-xs text-muted-foreground">{getTranslated(n, 'descripcion', language)}</p>
        </div>
        <div className="text-xs text-muted-foreground flex-shrink-0 pointer-events-none">{timeSince(new Date(n.fecha))}</div>
        {!n.leida && (
          <Button variant="ghost" size="sm" className="p-0 h-auto text-xs z-10 relative" onClick={(e) => { e.stopPropagation(); onMarkAsRead(n.id); }}>{t('notifications.read')}</Button>
        )}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeading icon={Bell} title={t('notifications.title')} />
        <Tabs defaultValue="alertas" className="w-full">
          <TabsList className="mb-3 grid w-full grid-cols-2">
            <TabsTrigger value="alertas" className="gap-2">
              <Bell className="h-4 w-4" aria-hidden="true" />
              {language === 'es' ? 'Para ti' : 'For you'}
            </TabsTrigger>
            <TabsTrigger value="noticias" className="gap-2">
              <Activity className="h-4 w-4" aria-hidden="true" />
              {language === 'es' ? 'Noticias' : 'News'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="alertas" className="m-0">
            <div className="mb-2 flex justify-end">
              <Button variant="link" size="sm" className="h-auto p-0 text-caption" onClick={onMarkAllAsRead}>
                {t('notifications.markAllAsRead')}
              </Button>
            </div>
            <div className="max-h-[50dvh] space-y-2 overflow-y-auto">
              {notifications.length === 0 && <p className="p-6 text-center text-label text-muted-foreground">{t('notifications.noNotifications')}</p>}
              {(['hoy', 'ayer', 'anteriores'] as const).map(key => groups[key].length > 0 && (
                <div key={key}>
                  <p className="type-overline px-2 pb-1 pt-1 text-muted-foreground">{groupLabels[key]}</p>
                  <div className="space-y-1">{groups[key].map(renderItem)}</div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="noticias" className="m-0 flex flex-col items-center gap-3 rounded-xl bg-muted p-6 text-center">
            <Activity className="h-10 w-10 text-primary" aria-hidden="true" />
            <h4 className="text-heading">El Pulso de la Ciudad</h4>
            <p className="text-label text-muted-foreground">Descubrí reseñas de usuarios, anuncios oficiales y novedades en tiempo real.</p>
            <Button className="w-full" onClick={onOpenNews}>
              Ver todas las noticias <ChevronRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default NotificationsPanel;
