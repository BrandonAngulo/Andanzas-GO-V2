import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { useI18n } from '../../i18n';

const CHECK_EVERY_MS = 10 * 60 * 1000;

/**
 * Aviso de «versión nueva» para la app instalada. La app instalada se queda abierta en segundo plano y no tiene
 * botón de recargar, así que la única forma de actualizarla era cerrarla. Aquí se compara la versión en uso con
 * /version.json (publicado en cada compilación) al abrirla, al volver a ella y cada 10 minutos, y se ofrece actualizar.
 */
export default function UpdatePrompt() {
  const { language } = useI18n();
  const es = language === 'es';
  const [available, setAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const checking = useRef(false);

  const check = useCallback(async () => {
    if (__APP_VERSION__ === 'dev' || checking.current || !navigator.onLine) return;
    checking.current = true;
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { version?: string };
      if (data.version && data.version !== __APP_VERSION__) setAvailable(true);
    } catch {
      /* sin red o sin archivo: no pasa nada, se vuelve a intentar luego */
    } finally {
      checking.current = false;
    }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(check, 4000);
    const interval = window.setInterval(check, CHECK_EVERY_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', check);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', check);
    };
  }, [check]);

  const update = async () => {
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      await reg?.update();
    } catch {
      /* da igual: la recarga trae lo último de todos modos */
    }
    window.location.reload();
  };

  if (!available || dismissed) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+0.5rem)] z-[1100] mx-auto flex max-w-md items-center gap-3 rounded-2xl border bg-card p-3 pl-4 shadow-lg md:inset-x-auto md:bottom-4 md:right-4 md:top-auto md:mx-0"
    >
      <RefreshCw className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
      <p className="min-w-0 flex-1 text-label text-foreground">
        {es ? 'Hay una versión nueva de Andanzas GO.' : 'There is a new version of Andanzas GO.'}
      </p>
      <button
        type="button"
        onClick={update}
        className="h-9 shrink-0 rounded-full bg-primary px-4 text-label font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {es ? 'Actualizar' : 'Update'}
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={es ? 'Ahora no' : 'Not now'}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
