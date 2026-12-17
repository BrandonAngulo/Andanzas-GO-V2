/**
 * Navegación de detalles (#/site/…, #/event/…, #/route/…, #/challenge/…) y botón «volver».
 *
 * Regla: «cerrar» un detalle solo retrocede en el historial si esa entrada la creó la propia app
 * al abrirlo (marca `andanzasDetail`). Si la persona llegó por un enlace directo o recargó, no hay
 * una entrada propia a la que volver (retroceder la sacaría de la app, hacia WhatsApp, el buscador, etc.),
 * así que la entrada se reemplaza quitando el hash.
 */

import { runAfterBack } from './backStack';

const notifyHashChange = () => window.dispatchEvent(new HashChangeEvent('hashchange'));
const cleanUrl = () => window.location.pathname + window.location.search;
const isDesktopDetail = () => window.matchMedia('(min-width: 1024px)').matches;

/** Abre un detalle (p. ej. `#/site/s12`) agregando una entrada propia al historial. */
export function openHashRoute(next: string) {
  runAfterBack(() => openHashRouteNow(next));
}

function openHashRouteNow(next: string) {
  if (window.location.hash === next) return;
  const state = window.history.state ?? {};
  const alreadyInDetail = /^#\/(site|event|route)\//.test(window.location.hash);
  if (alreadyInDetail && isDesktopDetail()) {
    // Con el detalle acoplado (PC), pasar de un lugar a otro reemplaza la entrada: cerrar vuelve a la lista.
    window.history.replaceState(state, '', next);
  } else {
    window.history.pushState({ andanzasPanel: state.andanzasPanel ?? 'hoy', andanzasDetail: true }, '', next);
  }
  notifyHashChange();
}

/**
 * Cierra el detalle abierto. Con `nextPanel`, la entrada del detalle pasa a ser la de ese panel
 * (p. ej. «ver en el mapa»): el historial queda [origen, mapa] y «volver» regresa al origen.
 */
export function closeHashRoute(nextPanel?: string) {
  runAfterBack(() => closeHashRouteNow(nextPanel));
}

function closeHashRouteNow(nextPanel?: string) {
  if (!window.location.hash) return;
  const state = window.history.state ?? {};
  // Si el detalle se abrió desde ese mismo panel, basta con volver: no se duplica la entrada.
  if (state.andanzasDetail && (!nextPanel || nextPanel === state.andanzasPanel)) {
    window.history.back();
    return;
  }
  window.history.replaceState(
    { ...state, andanzasDetail: false, ...(nextPanel ? { andanzasPanel: nextPanel } : {}) },
    '',
    cleanUrl(),
  );
  notifyHashChange();
}

/** Entrada de historial para un panel: sin hash y sin marca de detalle. */
export function panelHistoryState(panel: string) {
  return { andanzasPanel: panel };
}
export { cleanUrl };
