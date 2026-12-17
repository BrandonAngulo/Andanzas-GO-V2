import { useEffect, useState, useSyncExternalStore } from 'react';

/**
 * Espacio de la cabecera (junto al buscador) donde, en escritorio, una pantalla puede poner su propio
 * selector de secciones sin perder su estado. App registra el elemento; las pantallas lo usan con un portal.
 */
let slot: HTMLElement | null = null;
const listeners = new Set<() => void>();

export function setHeaderSlotElement(el: HTMLElement | null) {
  if (slot === el) return;
  slot = el;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Devuelve el elemento de la cabecera solo en escritorio (≥768 px); en celular, null (la pantalla usa su propia fila). */
export function useDesktopHeaderSlot(): HTMLElement | null {
  const el = useSyncExternalStore(subscribe, () => slot, () => null);
  const [desktop, setDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setDesktop(mq.matches);
    mq.addEventListener('change', on);
    on();
    return () => mq.removeEventListener('change', on);
  }, []);
  return desktop ? el : null;
}
