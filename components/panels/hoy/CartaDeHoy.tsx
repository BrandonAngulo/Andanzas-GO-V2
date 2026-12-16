import React, { useCallback, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { RewardTags, type RewardItem } from '../../ui/reward-tags';
import { cn } from '../../../lib/utils';

/**
 * «La carta de hoy»: nuestras recomendaciones de qué hacer hoy en arte y cultura (a futuro también
 * deporte). Cada fila es de un tipo de actividad (Aprender, Recorrer, Jugar), se abre directamente y
 * se marca lo que ya se abrió durante el día. No hay que pedir ni elegir nada.
 */
export type PlatoId = 'entrada' | 'fuerte' | 'postre';

export interface Plato {
  id: PlatoId;
  /** Tipo de actividad: Aprender · Recorrer · Jugar (luego, p. ej., Deporte). */
  course: string;
  title: string;
  meta: string;
  rewards: RewardItem[];
  /** Abre el contenido del plato. */
  onOpen: () => void;
}

interface CartaState {
  day: string;
  opened: PlatoId[];
}

const KEY = 'andanzas.hoy.carta.v2';
const today = () => new Date().toISOString().slice(0, 10);

const load = (): CartaState => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as CartaState | null;
    if (raw && raw.day === today() && Array.isArray(raw.opened)) return raw;
  } catch { /* almacenamiento no disponible */ }
  return { day: today(), opened: [] };
};

export const CartaDeHoy: React.FC<{ platos: Plato[]; es: boolean }> = ({ platos, es }) => {
  const [state, setState] = useState<CartaState>(load);

  // Se guarda en el mismo toque: al abrir un plato este panel se desmonta de inmediato.
  const open = useCallback((p: Plato) => {
    const current = load();
    if (!current.opened.includes(p.id)) {
      const next = { ...current, opened: [...current.opened, p.id] };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* sin almacenamiento */ }
      setState(next);
    }
    p.onOpen();
  }, []);

  if (!platos.length) return null;

  return (
    <section className="rounded-xl bg-card p-4 shadow-sm dark:border" aria-labelledby="carta-title">
      <h2 id="carta-title" className="font-heading text-[1.0625rem] font-semibold">{es ? 'La carta de hoy' : "Today's menu"}</h2>
      <p className="text-caption text-muted-foreground">{es ? 'Lo que te recomendamos hacer hoy en Cali. Empieza por lo que quieras.' : 'What we recommend you do in Cali today. Start anywhere.'}</p>

      <ul className="mt-2">
        {platos.map((p) => {
          const done = state.opened.includes(p.id);
          return (
            <li key={p.id} className="border-t border-border/80 first:mt-1">
              <button
                type="button"
                onClick={() => open(p)}
                className="-mx-2 grid w-[calc(100%+1rem)] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="min-w-0">
                  <span className="type-overline flex items-center gap-1.5 text-primary">
                    {p.course}
                    {done && (
                      <span className="inline-flex items-center gap-1 normal-case tracking-normal text-muted-foreground">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                        {es ? 'ya lo viste' : 'seen'}
                      </span>
                    )}
                  </span>
                  <span className={cn('mt-0.5 block text-label font-semibold leading-snug', done ? 'text-muted-foreground' : 'text-foreground')}>{p.title}</span>
                  <span className="block text-caption text-muted-foreground">{p.meta}</span>
                  {p.rewards.length > 0 && <RewardTags items={p.rewards} className="mt-1" />}
                </span>
                <ChevronRight className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
