import React, { createContext, useContext, useState, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/utils';
import { X } from 'lucide-react';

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

const DialogContent: React.FC<React.PropsWithChildren<{ className?: string; showCloseButton?: boolean }>> = ({ children, className, showCloseButton = true }) => {
  const { open, onOpenChange, titleId } = useDialog();
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const instanceId = useId();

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
        onOpenChange(false);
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
  }, [open, mounted, onOpenChange, instanceId]);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1400] flex items-end justify-center sm:items-center sm:p-4">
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
          className
        )}
      >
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
  <div className={cn("mb-3 flex flex-col space-y-1 text-center sm:text-left", className)}>{children}</div>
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

export { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter };
