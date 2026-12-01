import type { LucideIcon } from 'lucide-react';
import { getMacroCategory } from './utils';
import { TreePine, Landmark, Library, Palette, Music, Utensils, Trophy, ScrollText, Building2, MapPin } from 'lucide-react';

/**
 * Fuente única de las categorías de sitios para mapa, leyenda y chips.
 * El color sale de los tokens `--cat-*` (index.css), así que respeta modo claro y oscuro.
 */
export type CategoryKey =
    | 'parques'
    | 'museos'
    | 'bibliotecas'
    | 'arte'
    | 'musica'
    | 'gastronomia'
    | 'deportes'
    | 'historia'
    | 'institucional'
    | 'otros';

export interface CategoryMeta {
    key: CategoryKey;
    es: string;
    en: string;
    icon: LucideIcon;
    /** Valor CSS listo para `fill`/`background`: sigue el tema activo. */
    color: string;
}

const meta = (key: CategoryKey, es: string, en: string, icon: LucideIcon, token: string): CategoryMeta => ({
    key,
    es,
    en,
    icon,
    color: `hsl(var(--cat-${token}))`,
});

export const CATEGORIES: CategoryMeta[] = [
    meta('parques', 'Parques y naturaleza', 'Parks & nature', TreePine, 'parques'),
    meta('museos', 'Museos y cultura', 'Museums & culture', Landmark, 'museos'),
    meta('bibliotecas', 'Bibliotecas', 'Libraries', Library, 'bibliotecas'),
    meta('arte', 'Arte y teatro', 'Art & theater', Palette, 'arte'),
    meta('musica', 'Salsa y música', 'Salsa & music', Music, 'musica'),
    meta('gastronomia', 'Gastronomía', 'Gastronomy', Utensils, 'gastronomia'),
    meta('deportes', 'Deportes y recreación', 'Sports & recreation', Trophy, 'deportes'),
    meta('historia', 'Sitios históricos y otros', 'Historic & other', ScrollText, 'historia'),
    meta('institucional', 'Institucional', 'Institutional', Building2, 'institucional'),
];

const OTHER: CategoryMeta = meta('otros', 'Otros', 'Other', MapPin, 'institucional');

const BY_KEY: Record<CategoryKey, CategoryMeta> = Object.fromEntries(
    [...CATEGORIES, OTHER].map((c) => [c.key, c])
) as Record<CategoryKey, CategoryMeta>;

const MACRO_TO_KEY: Record<string, CategoryKey> = {
    'parques y naturaleza': 'parques',
    'parks & nature': 'parques',
    'museos y cultura': 'museos',
    'museums & culture': 'museos',
    'bibliotecas y librerías': 'bibliotecas',
    'libraries & bookstores': 'bibliotecas',
    'arte y teatro': 'arte',
    'art & theater': 'arte',
    'salsa y música': 'musica',
    'salsa & music': 'musica',
    'gastronomía': 'gastronomia',
    'gastronomy': 'gastronomia',
    'deportes y recreación': 'deportes',
    'sports & recreation': 'deportes',
    'institucional': 'institucional',
    'institutional': 'institucional',
    'sitios históricos / otros': 'historia',
    'historic / other': 'historia',
};

/**
 * Clave de categoría para un sitio o para una etiqueta de filtro. Usa el mismo agrupamiento
 * (`getMacroCategory`) que los filtros, para que pin, leyenda y filtro siempre coincidan.
 */
export function getCategoryKey(type: string | undefined | null): CategoryKey {
    const direct = MACRO_TO_KEY[(type || '').trim().toLowerCase()];
    if (direct) return direct;
    return MACRO_TO_KEY[getMacroCategory(type, 'es').toLowerCase()] ?? 'otros';
}

export const getCategoryMeta = (type: string | undefined | null): CategoryMeta => BY_KEY[getCategoryKey(type)];
export const getCategoryMetaByKey = (key: CategoryKey): CategoryMeta => BY_KEY[key];
