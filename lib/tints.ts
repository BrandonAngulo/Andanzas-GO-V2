import type { CategoryKey } from './categories';

/**
 * Tinte pastel que acompaña a la imagen de cada sitio (dirección C).
 * Las ilustraciones planas van sobre fondo blanco: se mezclan con este color (multiply), así
 * todas las tarjetas de una misma categoría comparten un fondo y se leen como una sola familia.
 */
const TINT_BY_CATEGORY: Record<CategoryKey, string> = {
  parques: 'tint-parques',
  museos: 'tint-museos',
  bibliotecas: 'tint-museos',
  arte: 'tint-arte',
  musica: 'tint-musica',
  gastronomia: 'tint-gastronomia',
  deportes: 'tint-deportes',
  historia: 'tint-historia',
  institucional: 'tint-neutro',
  otros: 'tint-neutro',
};

export const tintBackground = (key?: CategoryKey | null): string =>
  `hsl(var(--${TINT_BY_CATEGORY[key ?? 'otros'] ?? 'tint-neutro'}))`;

/** Los créditos de imagen que indican ilustración o recreación (no foto real) activan el aviso al público. */
export const isArtisticRecreation = (credit?: string | null): boolean => !!credit && /ilustraci|ilustrad|recreaci|generad[ao] con|arte (digital|original)/i.test(credit);

/** Una ilustración (no una foto) se reconoce por su ruta: ilus_*.png o la carpeta illustrations/. */
export const isIllustration = (src?: string | null): boolean => !!src && /\/(ilus[_-][^/]*|illustrations?\/[^?]*)/i.test(src);
