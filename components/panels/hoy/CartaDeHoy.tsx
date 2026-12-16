import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '../../ui/button';
import { RewardTags, type RewardItem } from '../../ui/reward-tags';
import { cn } from '../../../lib/utils';

/**
 * «La carta de hoy»: tres platos (entrada, plato fuerte, postre). La persona puede pedir los tres,
 * dos o solo uno, como en cualquier carta. La selección se recuerda solo durante el día.
 */
export type PlatoId = 'entrada' | 'fuerte' | 'postre';

export interface Plato {
  id: PlatoId;
  /** Etiqueta de la carta: Entrada · Plato fuerte · Postre. */
  course: string;
  title: string;
  meta: string;
  rewards: RewardItem[];
  /** Abre el contenido del plato. */
  onOpen: () => void;
}

interface CartaState {
  day: string;
  selected: PlatoId[];
  opened: PlatoId[];
}

const KEY = 'andanzas.hoy.carta.v1';
const ALL: PlatoId[] = ['entrada', 'fuerte', 'postre'];
const today = () => new Date().toISOString().slice(0, 10);

const load = (): CartaState => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as CartaState | null;
    if (raw && raw.day === today()) return raw;
  } catch { /* almacenamiento no disponible */ }
  return { day: today(), selected: ALL, opened: [] };
};

export const CartaDeHoy: React.FC<{ platos: Plato[]; es: boolean }> = ({ platos, es }) => {
  const [state, setState] = useState<CartaState>(load);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* sin almacenamiento */ }
  }, [state]);

  const available = useMemo(() => platos.map((p) => p.id), [platos]);
  const selected = state.selected.filter((id) => available.includes(id));

  const toggle = (id: PlatoId) =>
    setState((s) => ({ ...s, selected: s.selected.includes(id) ? s.selected.filter((x) => x !== id) : [...s.selected, id] }));

  const open = useCallback((p: Plato) => {
    setState((s) => (s.opened.includes(p.id) ? s : { ...s, opened: [...s.opened, p.id] }));
    p.onOpen();
  }, []);

  const order = platos.filter((p) => selected.includes(p.id));
  const next = order.find((p) => !state.opened.includes(p.id)) ?? order[0];
  const pending = order.filter((p) => !state.opened.includes(p.id)).length;

  const summary = useMemo(() => {
    const rewards = order.flatMap((p) => p.rewards);
    const seen = new Set<string>();
    return rewards.filter((r) => (seen.has(`${r.kind}${r.label}`) ? false : (seen.add(`${r.kind}${r.label}`), true)));
  }, [order]);

  if (!platos.length) return null;

  return (
    <section className="rounded-xl bg-card p-4 shadow-sm dark:border" aria-labelledby="carta-title">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="carta-title" className="font-heading text-[1.0625rem] font-semibold">{es ? 'La carta de hoy' : "Today's menu"}</h2>
        <span className="text-caption text-muted-foreground">{es ? 'Toma uno, dos o los tres' : 'Take one, two or all three'}</span>
      </div>

      <ul className="mt-2">
        {platos.map((p) => {
          const on = selected.includes(p.id);
          const done = state.opened.includes(p.id);
          return (
            <li key={p.id} className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-0.5 border-t border-border/80 py-3">
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                aria-label={`${es ? 'Pedir' : 'Order'}: ${p.title}`}
                onClick={() => toggle(p.id)}
                className={cn(
                  'row-span-3 mt-0.5 grid h-6 w-6 place-items-center rounded-lg border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  on ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/40 bg-card',
                )}
              >
                {on && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
              </button>
              <p className="type-overline text-primary">{p.course}{done && <span className="ml-2 normal-case tracking-normal text-muted-foreground">· {es ? 'abierto' : 'opened'}</span>}</p>
              <Button type="button" variant="outline" size="sm" className="row-span-2 h-8 self-center px-3 text-caption" onClick={() => open(p)}>
                {es ? 'Solo este' : 'Just this'}
              </Button>
              <p className="col-start-2 text-label font-semibold leading-snug text-foreground">{p.title}</p>
              <p className="col-start-2 text-caption text-muted-foreground">{p.meta}</p>
              {p.rewards.length > 0 && <RewardTags items={p.rewards} className="col-span-2 col-start-2 mt-1" />}
            </li>
          );
        })}
      </ul>

      <div className="border-t border-border/80 pt-3">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-caption text-muted-foreground">
          <span>
            {order.length === 0
              ? (es ? 'Marca los platos que quieras' : 'Tick the dishes you want')
              : es
                ? `Tu pedido: ${order.length} ${order.length === 1 ? 'plato' : 'platos'}${pending < order.length ? ` · faltan ${pending}` : ''}`
                : `Your order: ${order.length} ${order.length === 1 ? 'dish' : 'dishes'}${pending < order.length ? ` · ${pending} left` : ''}`}
          </span>
          <RewardTags items={summary} />
        </div>
        <Button type="button" className="w-full" disabled={!next} onClick={() => next && open(next)}>
          {pending === 0 && order.length > 0
            ? (es ? 'Repasar mi pedido' : 'Review my order')
            : state.opened.length > 0 && order.length > 1
              ? (es ? `Seguir con: ${next?.course.toLowerCase()}` : `Next: ${next?.course.toLowerCase()}`)
              : (es ? 'Empezar con mi pedido' : 'Start my order')}
        </Button>
      </div>
    </section>
  );
};
