import type { Evento, Site } from '../types';
import { getCategoryKey, type CategoryKey } from './categories';
import { upcomingEvents } from './hoy';

/**
 * «Imperdibles de la semana»: una selección corta de lugares que cambia cada lunes.
 *
 * Regla (sin base de datos ni azar suelto; la misma semana da lo mismo a todo el mundo):
 *  1. Solo lugares con coordenadas y foto, fuera de las categorías «institucional» y «otros».
 *  2. Primero, los que tienen un evento en los próximos 7 días (máximo 2): son los de «esta semana».
 *  3. El resto, uno por categoría, con las categorías en un orden que también rota por semana.
 *  4. Dentro de cada categoría los lugares se recorren en orden estable: la semana N toca el N-ésimo,
 *     así un lugar no se repite hasta que pasó por todos los de su categoría.
 */
export interface Imperdible {
  site: Site;
  categoryKey: CategoryKey;
  /** Evento de la semana en ese lugar, si lo hay. */
  event?: Evento;
  /** Una línea para la tarjeta: el evento o la primera frase de la descripción. */
  reason: string;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
export const IMPERDIBLES_COUNT = 6;

/** Lunes 00:00 de la semana de `now` (hora local). */
export function startOfWeek(now = new Date()): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/** Número de semana desde 1970 (cambia cada lunes). */
export const weekNumber = (now = new Date()): number => Math.floor((startOfWeek(now).getTime() + 12 * 3600 * 1000) / WEEK_MS);

/** Hash estable de texto → entero (orden fijo de los lugares dentro de una categoría). */
const hash = (text: string): number => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const firstSentence = (text: string, max = 110): string => {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const cut = clean.search(/[.!?](\s|$)/);
  const sentence = cut > 0 ? clean.slice(0, cut + 1) : clean;
  return sentence.length > max ? `${sentence.slice(0, max - 1).trimEnd()}…` : sentence;
};

const hasCoords = (s: Site) => Number.isFinite(s.lat) && Number.isFinite(s.lng) && !!s.lat && !!s.lng;

export function weeklyPicks(
  sites: Site[],
  eventos: Evento[],
  now = new Date(),
  language: 'es' | 'en' = 'es',
  count = IMPERDIBLES_COUNT,
): Imperdible[] {
  const week = weekNumber(now);
  const pool = sites.filter((s) => {
    if (!hasCoords(s) || !s.logoUrl) return false;
    const key = getCategoryKey(s.tipo);
    return key !== 'institucional' && key !== 'otros';
  });
  if (!pool.length) return [];

  const text = (s: Site, field: 'descripcion') => (language === 'en' && s.descripcion_en ? s.descripcion_en : s[field]) || '';
  const picks: Imperdible[] = [];
  const used = new Set<string>();

  // 1) Lugares con evento esta semana.
  const poolById = new Map(pool.map((s) => [s.id, s]));
  for (const e of upcomingEvents(eventos, 7, now)) {
    if (picks.length >= 2) break;
    const site = (e.siteId && poolById.get(e.siteId)) || pool.find((s) => s.nombre === e.lugar);
    if (!site || used.has(site.id)) continue;
    used.add(site.id);
    const title = language === 'en' && e.titulo_en ? e.titulo_en : e.titulo;
    picks.push({ site, categoryKey: getCategoryKey(site.tipo), event: e, reason: title });
  }

  // 2) Uno por categoría, rotando.
  const byCategory = new Map<CategoryKey, Site[]>();
  for (const s of pool) {
    const key = getCategoryKey(s.tipo);
    byCategory.set(key, [...(byCategory.get(key) ?? []), s]);
  }
  const categories = [...byCategory.keys()].sort((a, b) => hash(`${a}:${week}`) - hash(`${b}:${week}`));
  for (const key of categories) {
    if (picks.length >= count) break;
    const list = [...(byCategory.get(key) ?? [])].sort((a, b) => hash(a.id) - hash(b.id));
    // Se salta los ya elegidos por evento.
    const free = list.filter((s) => !used.has(s.id));
    if (!free.length) continue;
    const site = free[week % free.length];
    used.add(site.id);
    picks.push({ site, categoryKey: key, reason: firstSentence(text(site, 'descripcion')) });
  }
  return picks;
}
