import type { Evento } from '../types';

/** Precio legible de un evento: «Gratis», valor exacto, rango, «Desde X» o «De pago». null = no informado. */
export const formatEventPrice = (e: Evento, language: 'es' | 'en'): string | null => {
  if (e.is_free) return language === 'es' ? 'Gratis' : 'Free';
  const fmt = (n: number) =>
    new Intl.NumberFormat(language === 'es' ? 'es-CO' : 'en-US', { style: 'currency', currency: e.currency || 'COP', maximumFractionDigits: 0 }).format(n);
  const { price_min: min, price_max: max } = e;
  if (min != null && max != null && min === max) return fmt(min);
  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`;
  if (min != null || max != null) return `${language === 'es' ? 'Desde' : 'From'} ${fmt((min ?? max) as number)}`;
  if (e.is_free === false) return language === 'es' ? 'De pago' : 'Paid';
  return null;
};
