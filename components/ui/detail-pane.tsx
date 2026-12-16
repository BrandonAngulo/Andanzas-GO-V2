import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface DetailPaneProps {
  open: boolean;
  onClose: () => void;
  /** Nombre de lo que se está viendo (sitio, evento, palabra…). Va en la cabecera. */
  title: React.ReactNode;
  /** Acciones a la derecha del título (favorito, compartir…). La X siempre está. */
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Patrón único de DETALLE para toda la app: lo que se abre desde una lista.
 *  - Celular: hoja inferior (hasta 92 % de la pantalla) con tirador, título y X.
 *  - PC: panel lateral derecho; la lista sigue visible a la izquierda.
 * Mismo encabezado, mismo cierre (X, Escape o tocar fuera) y mismo desplazamiento en todos.
 * Las ventanas pequeñas (avisos, formularios, ayuda) usan `Dialog`; esto es solo para detalle.
 */
export const DetailPane: React.FC<DetailPaneProps> = ({ open, onClose, title, actions, children, className }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      // Si hay una ventana (Dialog) encima, ella responde primero a Escape.
      if (e.key !== 'Escape') return;
      const all = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
      if (all[all.length - 1] === panelRef.current) onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1300]">
      <div className="absolute inset-0 bg-ink/40 animate-in fade-in-0 duration-200" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl border bg-background text-foreground shadow-2xl outline-none',
          'animate-in slide-in-from-bottom-8 duration-200',
          'md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[min(46rem,64vw)] md:rounded-none md:border-y-0 md:border-r-0 md:slide-in-from-right-8',
          className,
        )}
      >
        <div className="shrink-0 border-b bg-background">
          <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-border md:hidden" aria-hidden="true" />
          <div className="flex min-h-14 items-center gap-2 px-4 py-2">
            <h2 id={titleId} className="min-w-0 flex-1 truncate text-heading">{title}</h2>
            {actions}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pb-[env(safe-area-inset-bottom)]">{children}</div>
      </div>
    </div>,
    document.body,
  );
};

export default DetailPane;
