import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Compass, LockKeyhole, Sparkles } from 'lucide-react';
import { DetailPane } from '../ui/detail-pane';
import { ScrollArea } from '../ui/scroll-area';
import { Button } from '../ui/button';
import type { Insignia } from '../../types';
import { BadgeCard } from '../shared/BadgeCard';
import { BadgeDetailDialog } from '../shared/BadgeDetailDialog';
import { getBadgeVisual, sortBadges, type BadgeGroup } from '../../lib/badge-system';

interface InsigniasModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  earnedInsigniaIds: string[];
  allInsignias: Insignia[];
  badgeProgress?: Record<string, number>;
}

type Filter = 'all' | 'earned' | 'locked';

const GROUP_TITLES: Record<BadgeGroup, { title: string; description: string }> = {
  progress: {
    title: 'Tu trayectoria',
    description: 'Evolucionan con tus acciones: explorar, aportar y completar recorridos.',
  },
  route: {
    title: 'Recuerdos de ruta',
    description: 'Cada una conserva el símbolo de una experiencia cultural completada.',
  },
  knowledge: {
    title: 'Cultura y lenguaje',
    description: 'Reconocen lo que aprendes y descubres sobre los territorios.',
  },
  special: {
    title: 'Logros especiales',
    description: 'Reconocimientos únicos vinculados a experiencias y campañas.',
  },
};

export default function InsigniasModal({
  open,
  onOpenChange,
  earnedInsigniaIds,
  allInsignias,
  badgeProgress = {},
}: InsigniasModalProps): JSX.Element {
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedBadge, setSelectedBadge] = useState<Insignia | null>(null);
  const earnedSet = useMemo(() => new Set(earnedInsigniaIds), [earnedInsigniaIds]);
  const earnedCount = allInsignias.filter((badge) => earnedSet.has(badge.id)).length;
  const totalCount = allInsignias.length;
  const percentage = totalCount ? Math.round((earnedCount / totalCount) * 100) : 0;

  const grouped = useMemo(() => {
    const visible = [...allInsignias]
      .sort(sortBadges)
      .filter((badge) => filter === 'all' || (filter === 'earned' ? earnedSet.has(badge.id) : !earnedSet.has(badge.id)));
    return visible.reduce((result, badge) => {
      const group = getBadgeVisual(badge).group;
      (result[group] ||= []).push(badge);
      return result;
    }, {} as Partial<Record<BadgeGroup, Insignia[]>>);
  }, [allInsignias, earnedSet, filter]);

  return (
    <>
      <DetailPane open={open} onClose={() => onOpenChange(false)} title="Tus insignias">
        <div className="shrink-0 border-b px-4 py-4 md:px-6">
          <p className="text-label text-muted-foreground">
            Cada insignia está vinculada a una acción real. Consulta el objetivo, sigue tu avance y conserva los símbolos de las rutas que completas.
          </p>
          <div className="mt-3 max-w-xl">
            <div className="mb-1.5 flex justify-between text-caption font-semibold">
              <span>Colección descubierta</span>
              <span>{earnedCount} de {totalCount} · {percentage}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${percentage}%` }} />
            </div>
          </div>
        </div>

        <div className="flex shrink-0 gap-2 overflow-x-auto border-b bg-background px-4 py-3 scrollbar-none sm:px-6">
          <Button size="sm" variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')} className="shrink-0 rounded-full">
            <Compass className="mr-1.5 h-4 w-4" /> Todas
          </Button>
          <Button size="sm" variant={filter === 'earned' ? 'default' : 'outline'} onClick={() => setFilter('earned')} className="shrink-0 rounded-full">
            <CheckCircle2 className="mr-1.5 h-4 w-4" /> Conseguidas · {earnedCount}
          </Button>
          <Button size="sm" variant={filter === 'locked' ? 'default' : 'outline'} onClick={() => setFilter('locked')} className="shrink-0 rounded-full">
            <LockKeyhole className="mr-1.5 h-4 w-4" /> Por descubrir · {Math.max(0, totalCount - earnedCount)}
          </Button>
        </div>

        <div className="bg-muted/20">
          <div className="space-y-5 p-3.5 sm:p-4">
            {(Object.keys(GROUP_TITLES) as BadgeGroup[]).map((group) => {
              const badges = grouped[group];
              if (!badges?.length) return null;
              const copy = GROUP_TITLES[group];
              return (
                <section key={group} aria-labelledby={`badge-group-${group}`}>
                  <div className="mb-3">
                    <h2 id={`badge-group-${group}`} className="font-heading text-xl font-black">{copy.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{copy.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {badges.map((badge) => (
                      <BadgeCard
                        key={badge.id}
                        insignia={badge}
                        obtenida={earnedSet.has(badge.id)}
                        onSelect={setSelectedBadge}
                      />
                    ))}
                  </div>
                </section>
              );
            })}

            {Object.keys(grouped).length === 0 && (
              <div className="rounded-2xl border border-dashed bg-card p-6 text-center">
                <Award className="mx-auto h-10 w-10 text-muted-foreground" />
                <p className="mt-3 font-bold">Todavía no hay insignias en esta vista.</p>
              </div>
            )}
          </div>
        </div>
      </DetailPane>

      <BadgeDetailDialog
        insignia={selectedBadge}
        open={selectedBadge !== null}
        onOpenChange={(detailOpen) => {
          if (!detailOpen) setSelectedBadge(null);
        }}
        obtenida={selectedBadge ? earnedSet.has(selectedBadge.id) : false}
        progress={selectedBadge?.family_key ? badgeProgress[selectedBadge.family_key] : undefined}
      />
    </>
  );
}
