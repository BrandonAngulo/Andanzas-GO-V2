import type { LucideIcon } from 'lucide-react';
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
    meta('historia', 'Sitios históricos', 'Historic sites', ScrollText, 'historia'),
    meta('institucional', 'Institucional', 'Institutional', Building2, 'institucional'),
];

const OTHER: CategoryMeta = meta('otros', 'Otros', 'Other', MapPin, 'institucional');

const BY_KEY: Record<CategoryKey, CategoryMeta> = Object.fromEntries(
    [...CATEGORIES, OTHER].map((c) => [c.key, c])
) as Record<CategoryKey, CategoryMeta>;

/** Mismo criterio de coincidencia por texto que usaba `getCategoryColor`, en el mismo orden. */
export function getCategoryKey(type: string | undefined | null): CategoryKey {
    const cat = (type || '').toLowerCase();
    if (cat.includes('parque') || cat.includes('naturaleza') || cat.includes('park') || cat.includes('nature')) return 'parques';
    if (cat.includes('museo') || cat.includes('cultura') || cat.includes('museum')) return 'museos';
    if (cat.includes('biblioteca') || cat.includes('librería') || cat.includes('library')) return 'bibliotecas';
    if (cat.includes('arte') || cat.includes('teatro') || cat.includes('art') || cat.includes('theater')) return 'arte';
    if (cat.includes('salsa') || cat.includes('música') || cat.includes('music')) return 'musica';
    if (cat.includes('gastronomía') || cat.includes('gastronomy')) return 'gastronomia';
    if (cat.includes('deporte') || cat.includes('sport')) return 'deportes';
    if (cat.includes('institucional') || cat.includes('institutional')) return 'institucional';
    if (cat.includes('histórico') || cat.includes('historic')) return 'historia';
    return 'otros';
}

export const getCategoryMeta = (type: string | undefined | null): CategoryMeta => BY_KEY[getCategoryKey(type)];
export const getCategoryMetaByKey = (key: CategoryKey): CategoryMeta => BY_KEY[key];
