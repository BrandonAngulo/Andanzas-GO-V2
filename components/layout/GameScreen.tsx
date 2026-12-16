import React from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface GameScreenProps {
  onClose: () => void;
  /** Línea pequeña sobre el contenido («Veredicto del duelo»). */
  overline?: string;
  /** Centra el contenido verticalmente (estados cortos y tarjetas). */
  centered?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Pantalla completa de un momento de juego (reto recibido, veredicto…): mismo fondo, mismo cierre y
 * mismos tokens que el resto de la app. La identidad de cada momento vive en su contenido, no en el marco.
 */
export const GameScreen: React.FC<GameScreenProps> = ({ onClose, overline, centered, className, children }) => (
  <div
    className="fixed inset-0 z-[10050] overflow-y-auto bg-background text-foreground"
    style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
  >
    <div className="mx-auto flex min-h-full w-full max-w-xl flex-col px-4 pb-8">
      <div className="flex min-h-14 items-center justify-between gap-3 py-2">
        <span className="type-overline text-primary">{overline}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className={cn('flex flex-1 flex-col', centered && 'justify-center', className)}>{children}</div>
    </div>
  </div>
);

export default GameScreen;
