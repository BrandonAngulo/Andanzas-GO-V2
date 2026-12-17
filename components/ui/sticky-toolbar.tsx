import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

/** Primer ancestro con desplazamiento vertical (el ScrollArea de la pantalla). */
function findScroller(el: HTMLElement): HTMLElement | null {
  let node = el.parentElement;
  while (node) {
    const overflowY = getComputedStyle(node).overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') return node;
    node = node.parentElement;
  }
  return null;
}

interface StickyToolbarProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Barra pegada arriba de una lista larga (buscador + filtros) para no perder la búsqueda al recorrerla.
 * En celular se esconde al bajar con el dedo y reaparece apenas se sube (igual que la cabecera de la app),
 * y se queda a la vista mientras se escribe en ella. En escritorio simplemente queda pegada.
 * Debe ir dentro de un ScrollArea (usa el primer ancestro con desplazamiento).
 */
export function StickyToolbar({ children, className }: StickyToolbarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  const [stuck, setStuck] = useState(false);
  const focusedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    const scroller = el ? findScroller(el) : null;
    if (!scroller) return;
    let last = scroller.scrollTop;
    let toggledAt = 0;
    const onScroll = () => {
      const top = scroller.scrollTop;
      const delta = top - last;
      last = top;
      setStuck(top > 8);
      if (window.innerWidth >= 768) { setHidden(false); return; }
      if (top <= 8) { setHidden(false); return; }
      const now = Date.now();
      if (Math.abs(delta) < 8 || now - toggledAt < 350) return;
      if (delta > 0 && top > 96 && !focusedRef.current) { toggledAt = now; setHidden(true); }
      else if (delta < 0) { toggledAt = now; setHidden(false); }
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  // Escondida no recibe foco ni la leen los lectores de pantalla.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (hidden) el.setAttribute('inert', ''); else el.removeAttribute('inert');
  }, [hidden]);

  return (
    <div
      ref={ref}
      onFocusCapture={() => { focusedRef.current = true; setHidden(false); }}
      onBlurCapture={() => { focusedRef.current = false; }}
      className={cn(
        'sticky top-0 z-20 -mx-4 border-b border-transparent bg-background px-4 pb-2 pt-2 transition-[transform,border-color] duration-200 md:-mx-6 md:px-6',
        stuck && 'border-border',
        hidden && '-translate-y-full',
        className,
      )}
    >
      {children}
    </div>
  );
}
