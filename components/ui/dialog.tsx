import React, { createContext, useContext, useState, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/utils';
import { X } from 'lucide-react';
import { useBackToClose } from '../../lib/backStack';

interface DialogContextProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface DialogInternalContext extends DialogContextProps {
  titleId: string;
}

// Pila de diálogos abiertos: solo el de arriba responde a Escape y atrapa el foco.
const openStack: string[] = [];
const FOCUSABLE = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

const DialogContext = createContext<DialogInternalContext | undefined>(undefined);

const useDialog = () => {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialog must be used within a Dialog');
  }
  return context;
};

const Dialog: React.FC<React.PropsWithChildren<DialogContextProps>> = ({ open, onOpenChange, children }) => {
  const titleId = useId();
  // «Atrás» (botón o gesto) cierra el diálogo en vez de cambiar la pantalla de fondo.
  useBackToClose(open, () => onOpenChange(false));
  return (
    <DialogContext.Provider value={{ open, onOpenChange, titleId }}>
      {children}
    </DialogContext.Provider>
  );
};

const DialogTrigger: React.FC<React.PropsWithChildren<{ asChild?: boolean }>> = ({ children, asChild }) => {
  const { onOpenChange } = useDialog();
  if (asChild) {
    const child = React.Children.only(children);
    if (React.isValidElement(child)) {
      return React.cloneElement(child as React.ReactElement<any>, {
        onClick: (...args: any[]) => {
          if ((child.props as any).onClick) {
            (child.props as any).onClick(...args);
          }
          onOpenChange(true);
        },
      });
    }
    return <>{children}</>;
  }
  return <div onClick={() => onOpenChange(true)}>{children}</div>;
};

const DialogContent: React.FC<React.PropsWithChildren<{ className?: string; showCloseButton?: boolean; pane?: boolean }>> = ({ children, className, showCloseButton = true, pane = false }) => {
  const { open, onOpenChange, titleId } = useDialog();
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const instanceId = useId();
  // Muchas ventanas pasan `onOpenChange` como función nueva en cada render. Si el efecto de foco dependiera de ella,
  // se reiniciaría con cada letra escrita y devolvería el foco al panel (había que tocar el campo de nuevo por cada letra).
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (!open || !mounted) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    openStack.push(instanceId);
    // Foco al panel (no a un botón) para que el lector de pantalla anuncie el título primero.
    panelRef.current?.focus({ preventScroll: true });

    const handleKey = (event: KeyboardEvent) => {
      if (openStack[openStack.length - 1] !== instanceId) return;
      if (event.key === 'Escape') {
        onOpenChangeRef.current(false);
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      const i = openStack.indexOf(instanceId);
      if (i >= 0) openStack.splice(i, 1);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, mounted, instanceId]);

  if (!open || !mounted) return null;

  return createPortal(
    <div className={cn('fixed inset-0 z-[1400] flex items-end justify-center sm:items-center sm:p-4', pane && 'md:items-stretch md:justify-end md:p-0')}>
      <div
        className="fixed inset-0 bg-ink/60 backdrop-blur-[2px] animate-in fade-in-0 duration-200"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      ></div>
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'relative z-10 max-h-[96dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border bg-popover p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-popover-foreground shadow-lg outline-none',
          'animate-in fade-in-0 slide-in-from-bottom-6 duration-200 sm:max-h-[90dvh] sm:rounded-2xl sm:slide-in-from-bottom-0 sm:zoom-in-95',
          // Variante «panel»: en PC se acopla a la derecha, igual que el detalle de un sitio o evento.
          pane && 'md:h-dvh md:max-h-none md:max-w-none md:w-[min(34rem,48vw)] md:rounded-none md:border-y-0 md:border-r-0 md:slide-in-from-right-8 md:zoom-in-100 md:p-6',
          className
        )}
      >
        {/* Tirador: en celular todas las ventanas son hojas inferiores con la misma forma. */}
        <div className="mx-auto -mt-2 mb-3 h-1 w-10 rounded-full bg-border sm:hidden" aria-hidden="true" />
        {showCloseButton && (
          <button type="button" aria-label="Cerrar" onClick={() => onOpenChange(false)} className="absolute right-3 top-3 z-50 grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:right-4 sm:top-4 sm:h-9 sm:w-9">
            <X size={22} aria-hidden="true" />
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
};

const DialogHeader: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className }) => (
  <div className={cn("mb-4 flex flex-col space-y-1 pr-10 text-left", className)}>{children}</div>
);

/**
 * Encabezado único de toda ventana de la app: icono neutro + título + una línea de apoyo.
 * Sin degradados ni colores propios: todas las ventanas se ven como la misma familia.
 */
const DialogHeading: React.FC<{
  icon?: React.ElementType;
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: 'default' | 'danger';
  className?: string;
}> = ({ icon: Icon, title, description, tone = 'default', className }) => (
  <div className={cn('mb-4 flex items-start gap-3 pr-10', className)}>
    {Icon && (
      <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-full', tone === 'danger' ? 'bg-destructive/10 text-destructive' : 'bg-accent text-primary')}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
    )}
    <div className="min-w-0 pt-0.5">
      <DialogTitle className={cn('text-heading', tone === 'danger' && 'text-destructive')}>{title}</DialogTitle>
      {description && <p className="mt-0.5 text-label text-muted-foreground">{description}</p>}
    </div>
  </div>
);

const DialogTitle: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className }) => {
  // Tolerante: algunos títulos se renderizan fuera de un Dialog.
  const titleId = useContext(DialogContext)?.titleId;
  return <h2 id={titleId} className={cn('text-heading', className)}>{children}</h2>;
};

const DialogDescription: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className }) => (
  <p className={cn("text-sm text-muted-foreground", className)}>{children}</p>
);

const DialogFooter: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className }) => (
  <div className={cn("mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}>{children}</div>
);

export { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogHeading, DialogTitle, DialogDescription, DialogFooter };
