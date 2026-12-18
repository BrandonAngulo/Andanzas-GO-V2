import { getCategoryKey } from '../../lib/categories';
import React, { useMemo } from 'react';
import { Star } from 'lucide-react';
import { Site } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { useI18n } from '../../i18n';
import { getTranslated, getMacroCategory } from '../../lib/utils';
import { LazyImage } from '../ui/lazy-image';

interface TendenciasPanelProps {
  items: Site[];
  query?: string;
  onOpenSite: (site: Site) => void;
}

const TendenciasPanel: React.FC<TendenciasPanelProps> = ({ items, query, onOpenSite }) => {
  const { t, language } = useI18n();

  const filteredItems = useMemo(() => {
    if (!query) return items;
    const lowerQuery = query.toLowerCase();
    return items.filter(s =>
      (getTranslated(s, 'nombre', language) as string).toLowerCase().includes(lowerQuery) ||
      getMacroCategory(getTranslated(s, 'tipo', language) as string, language).toLowerCase().includes(lowerQuery)
    );
  }, [items, query, language]);

  return (
    <ScrollArea className="h-full">
      <div className="mx-auto grid w-full max-w-[92rem] gap-4 p-3 md:grid-cols-2 md:p-5 xl:grid-cols-3">
        {filteredItems.length === 0 && <p className="text-center text-muted-foreground p-4">{t('trends.noSeEncontraron3fc')}</p>}
        {filteredItems.map((s, idx) => (
          <Card key={s.id} className="group overflow-hidden border border-border bg-gradient-to-br from-card via-card/50 to-muted/20 dark:from-background dark:to-muted/5 hover:shadow-xl hover:border-primary/50 transition-all duration-300">
            <CardContent className="p-4 sm:p-6 flex items-center gap-4 sm:gap-6">
              <Badge variant="secondary" className="rounded-full h-7 w-7 flex items-center justify-center flex-shrink-0">{idx + 1}</Badge>
              <LazyImage
                src={s.logoUrl} tint={getCategoryKey(s.tipo)}
                alt={getTranslated(s, 'nombre', language) as string}
                className="h-16 w-16 object-cover rounded-lg flex-shrink-0 bg-white"
              />
              <div className="flex-1">
                <div className="font-semibold leading-tight">{getTranslated(s, 'nombre', language)}</div>
                <div className="text-sm text-muted-foreground">
                  {getMacroCategory(getTranslated(s, 'tipo', language) as string, language)}
                  {import.meta.env.VITE_ENABLE_MOCK_DATA !== 'false' && s.visitas ? ` • ${s.visitas} ${t('rightRail.visits')}` : ''}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1 ml-auto flex-shrink-0">
                {(!s.rating_count || s.rating_count === 0) ? (
                  <div className="text-[10px] text-muted-foreground italic text-right max-w-[80px] leading-tight">
                    {t('trends.sinCalificacionesAun451')}
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-sm font-medium">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" /> {s.rating_average || s.rating} ({s.rating_count})
                  </div>
                )}
                <Button size="sm" variant="outline" className="mt-1" onClick={() => onOpenSite(s)}>{t('seeMore')}</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
};

export default TendenciasPanel;
