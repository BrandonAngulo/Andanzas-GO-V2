import type { Evento } from '../types';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/**
 * Un evento «pasó» cuando termina su último día (con fecha de fin si la tiene; si no, el día de inicio).
 * Los de hoy siguen vigentes hasta medianoche y las exposiciones de varios días siguen mientras duren.
 */
export function isEventOver(e: Pick<Evento, 'fecha' | 'ends_at'>, now = new Date()): boolean {
  const last = e.ends_at ? new Date(e.ends_at) : new Date(e.fecha);
  if (Number.isNaN(last.getTime())) return false;
  return startOfDay(last).getTime() < startOfDay(now).getTime();
}
