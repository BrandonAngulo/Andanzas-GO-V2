import { Lock } from 'lucide-react';
import type { Insignia } from '../../types';
import { cn } from '../../lib/utils';
import { getBadgeVisual } from '../../lib/badge-system';

interface AchievementEmblemProps {
  insignia: Insignia;
  obtained?: boolean;
  size?: number;
  className?: string;
}

/** Anillo por nivel: 1 = bronce, 2 = plata, 3 = oro. Sin nivel usa el color propio de la insignia. */
const TIER_RING: Record<number, string> = { 1: '#B9835A', 2: '#98A4B1', 3: '#E0A526' };

/**
 * Emblema plano (dirección C): círculo de color suave, anillo del nivel e ícono.
 * Sin degradados ni sombras 3D; los puntos inferiores indican el nivel (1–3).
 */
export function AchievementEmblem({
  insignia,
  obtained = true,
  size = 104,
  className,
}: AchievementEmblemProps): JSX.Element {
  const visual = getBadgeVisual(insignia);
  const Icon = insignia.icono;
  const tier = Math.max(0, Math.min(insignia.tier || 0, 3));
  const ring = obtained ? (tier ? TIER_RING[tier] : visual.primary) : 'hsl(var(--border))';
  const fill = obtained ? visual.glow : 'hsl(var(--muted))';
  const ink = obtained ? visual.deep : 'hsl(var(--muted-foreground))';

  return (
    <div
      className={cn('relative isolate grid shrink-0 place-items-center', className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full">
        <circle cx="60" cy="56" r="50" fill={fill} stroke={ring} strokeWidth="6" />
        <circle cx="60" cy="56" r="40" fill="none" stroke={ring} strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="2 5" strokeLinecap="round" />
        {tier > 0 && [0, 1, 2].map((index) => (
          <circle
            key={index}
            cx={48 + index * 12}
            cy="112"
            r="4"
            fill={index < tier && obtained ? ring : 'transparent'}
            stroke={obtained ? ring : 'hsl(var(--border))'}
            strokeWidth="1.5"
          />
        ))}
      </svg>
      <span className="relative z-10 grid place-items-center" style={{ color: ink, transform: `translateY(${-size * 0.04}px)` }}>
        <Icon style={{ width: size * 0.36, height: size * 0.36 }} strokeWidth={2} />
      </span>
      {!obtained && (
        <span className="absolute right-[6%] top-[6%] z-20 grid rounded-full bg-card p-1.5 text-muted-foreground shadow-sm ring-1 ring-border">
          <Lock style={{ width: size * 0.13, height: size * 0.13 }} />
        </span>
      )}
    </div>
  );
}
