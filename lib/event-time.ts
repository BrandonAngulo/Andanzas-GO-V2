import type { Evento } from '../types';

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/**
 * Un evento «pasó» cuando termina su último día (con fecha de fin si la tiene; si no, el día de inicio).
 * Los de hoy siguen vigentes hasta medianoche y las exposiciones de varios días siguen mientras duren.
 */
/**
 * ¿El evento ocurre en algún momento entre dos días (ambos incluidos)?
 * Un evento de varios días (el alumbrado, una feria, una muestra) cuenta en todos los días que dura,
 * no solo el día en que empezó.
 */
export function eventOverlapsDays(e: Pick<Evento, 'fecha' | 'ends_at'>, fromDay: Date, toDay: Date = fromDay): boolean {
  const start = new Date(e.fecha);
  if (Number.isNaN(start.getTime())) return false;
  const endRaw = e.ends_at ? new Date(e.ends_at) : start;
  const end = Number.isNaN(endRaw.getTime()) || endRaw < start ? start : endRaw;
  return startOfDay(start).getTime() <= startOfDay(toDay).getTime() && startOfDay(end).getTime() >= startOfDay(fromDay).getTime();
}

export function isEventOver(e: Pick<Evento, 'fecha' | 'ends_at'>, now = new Date()): boolean {
  const last = e.ends_at ? new Date(e.ends_at) : new Date(e.fecha);
  if (Number.isNaN(last.getTime())) return false;
  return startOfDay(last).getTime() < startOfDay(now).getTime();
}
