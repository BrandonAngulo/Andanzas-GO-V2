import type { Evento, Site } from '../types';
import { getCategoryKey, getCategoryMeta, type CategoryKey } from './categories';
import { isEventOver } from './event-time';

/**
 * Recomendador de «Hoy en GO». Reglas simples y explicables, sin IA:
 * cruza el ánimo elegido con la categoría de cada sitio y con los eventos de la agenda.
 * Cuando los sitios y eventos tengan etiquetas propias (ánimo, costo, franja), este archivo es el único
 * que cambia.
 */
export type MoodId = 'tranqui' | 'energia' | 'gratis' | 'familia' | 'noche' | 'techo' | 'sorpresa';

export interface Mood {
  id: MoodId;
  es: string;
  en: string;
  /** Categorías de sitio que encajan con el ánimo. */
  categories: CategoryKey[];
  /** Si es true, además se priorizan los sitios cuya tarifa dice gratis / entrada libre. */
  preferFree?: boolean;
}

export const MOODS: Mood[] = [
  { id: 'tranqui', es: 'Tranqui', en: 'Chill', categories: ['parques', 'bibliotecas', 'museos'] },
  { id: 'energia', es: 'Con energía', en: 'High energy', categories: ['musica', 'arte', 'deportes'] },
  { id: 'gratis', es: 'Gratis', en: 'Free', categories: ['parques', 'bibliotecas', 'historia', 'museos'], preferFree: true },
  { id: 'familia', es: 'En familia', en: 'Family', categories: ['parques', 'museos', 'deportes'] },
  { id: 'noche', es: 'De noche', en: 'At night', categories: ['musica', 'arte', 'gastronomia'] },
  { id: 'techo', es: 'Bajo techo', en: 'Indoors', categories: ['museos', 'bibliotecas', 'arte'] },
];

export interface Suggestion {
  key: string;
  kind: 'site' | 'event';
  title: string;
  subtitle: string;
  image?: string | null;
  categoryKey: CategoryKey;
  site?: Site;
  event?: Evento;
}

/** Gustos que la persona marca en la bienvenida → categorías de sitio que les corresponden. */
export const INTEREST_CATEGORIES: Record<string, CategoryKey[]> = {
  museums: ['museos', 'historia'],
  nature: ['parques'],
  nightlife: ['musica'],
  gastronomy: ['gastronomia'],
  culture: ['arte', 'bibliotecas'],
  photography: ['parques', 'historia', 'arte'],
};

/** Categorías de sitio que corresponden a los gustos de una persona (vacío si no marcó ninguno). */
export const likedCategories = (interests?: string[] | null): Set<CategoryKey> =>
  new Set<CategoryKey>((interests ?? []).flatMap((i) => INTEREST_CATEGORIES[i] ?? []));

const FREE_RE = /gratis|libre|sin costo|free/i;

/** Generador pseudoaleatorio con semilla: «Otro plan» cambia la semilla y da otra mezcla. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const startOfToday = (now = new Date()): Date => {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
};

/** Eventos de los próximos `days` días; los del Centro Cultural van primero. */
export function upcomingEvents(eventos: Evento[], days = 14, now = new Date()): Evento[] {
  const from = startOfToday(now).getTime();
  const to = from + days * 24 * 60 * 60 * 1000;
  return eventos
    .filter((e) => {
      // Vigente: empieza dentro de la ventana, o ya empezó y todavía no termina (exposiciones de varios días).
      const t = new Date(e.fecha).getTime();
      return t <= to && !isEventOver(e, now) && (t >= from || !!e.ends_at);
    })
    .sort((a, b) => {
      const aA = a.organizer === 'Andanzas Centro Cultural' ? 0 : 1;
      const bA = b.organizer === 'Andanzas Centro Cultural' ? 0 : 1;
      return aA - bA || new Date(a.fecha).getTime() - new Date(b.fecha).getTime();
    });
}

const isInCali = (site: Site) => !/fuera de cali/i.test(site.direccion ?? '');

export function suggestPlan(
  moodId: MoodId,
  sites: Site[],
  eventos: Evento[],
  seed: number,
  language: 'es' | 'en' = 'es',
  /** Gustos de la persona: no filtran nada, solo empujan hacia arriba lo que más le gusta. */
  interests: string[] = [],
): Suggestion[] {
  const liked = likedCategories(interests);
  const rand = mulberry32(seed);
  const mood = MOODS.find((m) => m.id === moodId);
  const accepted = mood?.categories;
  const matchesMood = (key: CategoryKey) => (accepted ? accepted.includes(key) : key !== 'institucional' && key !== 'otros');

  const siteName = (s: Site) => (language === 'en' && s.nombre_en ? s.nombre_en : s.nombre);
  const siteById = new Map(sites.map((s) => [s.id, s]));

  // 1) Un evento de la agenda, si encaja con el ánimo.
  const events = upcomingEvents(eventos, 7)
    .map((e) => {
      const site = (e.siteId && siteById.get(e.siteId)) || sites.find((s) => s.nombre === e.lugar);
      return { e, site, key: site ? getCategoryKey(site.tipo) : ('otros' as CategoryKey) };
    })
    // Los eventos en curso (ya empezaron y siguen: el alumbrado, una feria) entran siempre: suelen estar repartidos
    // por la ciudad, sin un lugar propio que los encaje en un ánimo.
    .filter(({ key, e }) => matchesMood(key) || e.organizer === 'Andanzas Centro Cultural' || new Date(e.fecha).getTime() < startOfToday().getTime());
  const chosenEvent = events.length ? events[Math.floor(rand() * Math.min(events.length, 3))] : null;

  const out: Suggestion[] = [];
  if (chosenEvent) {
    const { e, site, key } = chosenEvent;
    out.push({
      key: `e-${e.id}`,
      kind: 'event',
      title: language === 'en' && e.titulo_en ? e.titulo_en : e.titulo,
      subtitle: new Date(e.fecha).toLocaleDateString(language === 'es' ? 'es-CO' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' }) + (e.lugar ? ` · ${e.lugar}` : ''),
      image: e.img ?? site?.logoUrl,
      categoryKey: key,
      site,
      event: e,
    });
  }

  // 2) Sitios: por categoría del ánimo, mejor calificados primero, con un poco de azar.
  const pool = sites
    .filter((s) => isInCali(s) && matchesMood(getCategoryKey(s.tipo)))
    .map((s) => {
      const free = FREE_RE.test(`${s.tarifa ?? ''}`);
      const bonus = mood?.preferFree ? (free ? 3 : 0) : 0;
      const likes = liked.has(getCategoryKey(s.tipo)) ? 1.5 : 0;
      return { s, score: (s.rating || 0) + bonus + likes + rand() * 2.5 };
    })
    .sort((a, b) => b.score - a.score);

  const usedCategories = new Set<CategoryKey>();
  for (const { s } of pool) {
    if (out.length >= 3) break;
    const key = getCategoryKey(s.tipo);
    // Variedad: una sola de cada categoría mientras haya alternativas.
    if (usedCategories.has(key) && pool.some(({ s: other }) => !usedCategories.has(getCategoryKey(other.tipo)) && !out.some((o) => o.site?.id === other.id))) continue;
    usedCategories.add(key);
    const meta = getCategoryMeta(s.tipo);
    out.push({
      key: `s-${s.id}`,
      kind: 'site',
      title: siteName(s),
      subtitle: language === 'en' ? meta.en : meta.es,
      image: s.logoUrl,
      categoryKey: key,
      site: s,
    });
  }
  return out.slice(0, 3);
}
