import { useEffect, useRef } from 'react';

/**
 * «Atrás» cierra la ventana abierta (diálogo, hoja, juego…) en vez de cambiar el panel que hay debajo.
 *
 * Cada ventana abierta agrega una entrada al historial (marcada con `andanzasOverlayId`) y se registra en una pila.
 * - Atrás (botón del navegador, gesto o tecla de Android): `handleOverlayPopstate` cierra la ventana del tope.
 *   Si quien cierra decide seguir abierto (p. ej. «¿salir de la partida?»), la entrada se vuelve a armar.
 * - Cierre desde la propia ventana: se quita la entrada con `history.back()`, sin tocar el panel ni el detalle de abajo.
 */

type OverlayEntry = { id: number; close: () => void };

const stack: OverlayEntry[] = [];
let seq = 0;
/** Retrocesos que pedimos nosotros: su popstate no es una navegación de la persona. */
let pendingBacks = 0;
let pendingTimer: number | undefined;
const deferred: Array<() => void> = [];

const flushDeferred = () => {
  pendingBacks = 0;
  window.clearTimeout(pendingTimer);
  deferred.splice(0).forEach(fn => fn());
};

const expectBack = () => {
  pendingBacks += 1;
  window.clearTimeout(pendingTimer);
  // Red de seguridad: si el popstate nunca llega, no dejamos la navegación detenida.
  pendingTimer = window.setTimeout(flushDeferred, 600);
};

/** Ejecuta `fn` cuando no haya un retroceso nuestro en curso (evita mezclar pushState con un back() pendiente). */
export function runAfterBack(fn: () => void) {
  if (pendingBacks > 0) deferred.push(fn);
  else fn();
}

/** Para el manejador de popstate de la app. 'skip' = ya se atendió, la app no cambia de panel. */
export function handleOverlayPopstate(event: PopStateEvent): 'skip' | 'continue' {
  if (pendingBacks > 0) {
    pendingBacks -= 1;
    if (pendingBacks === 0) flushDeferred();
    return 'skip';
  }
  const depth: number = event.state?.andanzasOverlays ?? 0;
  if (depth < stack.length) {
    while (stack.length > depth) stack.pop()!.close();
  } else if (depth > stack.length) {
    // «Adelante» hacia una entrada de una ventana que ya no existe: se limpia la marca.
    window.history.replaceState({ ...event.state, andanzasOverlays: undefined, andanzasOverlayId: undefined }, '', window.location.href);
  }
  return 'continue';
}

export function useBackToClose(open: boolean, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    if (!open) return;
    let entryId = 0;
    let armed = false;
    let cancelled = false;

    const arm = () => {
      if (cancelled || armed) return;
      runAfterBack(() => {
        if (cancelled || armed) return;
        entryId = ++seq;
        armed = true;
        const state = window.history.state ?? {};
        window.history.pushState({ ...state, andanzasOverlayId: entryId, andanzasOverlays: stack.length + 1 }, '', window.location.href);
        stack.push({
          id: entryId,
          close: () => {
            armed = false;
            closeRef.current();
            // Si la ventana decidió quedarse abierta (pidió confirmación), vuelve a quedar protegida.
            window.setTimeout(() => { if (openRef.current && !cancelled) arm(); }, 150);
          },
        });
      });
    };

    arm();
    return () => {
      cancelled = true;
      if (!armed) return;
      armed = false;
      const index = stack.findIndex(e => e.id === entryId);
      if (index === -1) return;
      stack.splice(index, 1);
      // Solo se retrocede si esa entrada sigue siendo la actual; si la persona ya navegó más allá, se deja.
      if (window.history.state?.andanzasOverlayId === entryId) {
        expectBack();
        window.history.back();
      }
    };
  }, [open]);
}
