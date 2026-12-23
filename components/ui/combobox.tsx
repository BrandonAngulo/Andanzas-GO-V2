import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ComboOption {
  value: string;
  label: string;
}

interface ComboboxProps {
  id?: string;
  /** Valor guardado: el `value` de la opción elegida o, si `allowFree`, el texto escrito. */
  value: string;
  onChange: (value: string) => void;
  options: ComboOption[];
  placeholder?: string;
  /** Texto cuando la búsqueda no encuentra nada. */
  emptyText?: string;
  /** Permite guardar un texto que no está en la lista (por ejemplo, un municipio pequeño). */
  allowFree?: boolean;
  className?: string;
}

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * Campo de búsqueda con lista propia. Reemplaza al `<datalist>` y al `<select>` largo, que en celular no abren
 * la lista (o la cierran al escribir). La lista se pinta dentro de la página, no en un menú del navegador:
 * funciona igual con teclado, mouse y dedo.
 */
export const Combobox: React.FC<ComboboxProps> = ({ id, value, onChange, options, placeholder, emptyText, allowFree = false, className }) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const listId = `${inputId}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find(o => o.value === value);
  const [text, setText] = useState(selected?.label ?? (allowFree ? value : ''));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [typing, setTyping] = useState(false);

  // Si el valor cambia desde afuera (por ejemplo, al cargar el perfil), el campo lo refleja.
  useEffect(() => {
    if (typing) return;
    setText(selected?.label ?? (allowFree ? value : ''));
  }, [value, selected?.label, allowFree, typing]);

  const filtered = useMemo(() => {
    const q = normalize(text.trim());
    if (!typing || !q) return options.slice(0, 80);
    const starts = options.filter(o => normalize(o.label).startsWith(q));
    const contains = options.filter(o => !normalize(o.label).startsWith(q) && normalize(o.label).includes(q));
    return [...starts, ...contains].slice(0, 80);
  }, [options, text, typing]);

  useEffect(() => { setActive(0); }, [text, open]);

  const close = () => {
    setOpen(false);
    setTyping(false);
    // Al salir, el texto vuelve a lo guardado: una opción de la lista, o el texto libre.
    if (allowFree) setText(text.trim());
    else setText(selected?.label ?? '');
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  });

  const pick = (o: ComboOption) => {
    onChange(o.value);
    setText(o.label);
    setTyping(false);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive(a => Math.min(a + 1, Math.max(filtered.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(a => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      e.stopPropagation();
      if (filtered[active]) pick(filtered[active]);
      else if (allowFree) close();
    } else if (e.key === 'Escape' && open) {
      // Cierra la lista sin cerrar la ventana de atrás.
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <input
        id={inputId}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        value={text}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onChange={e => {
          setText(e.target.value);
          setTyping(true);
          setOpen(true);
          if (allowFree) onChange(e.target.value);
        }}
        onKeyDown={onKeyDown}
        className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 pr-10 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-10 sm:text-sm"
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={open ? 'Cerrar lista' : 'Abrir lista'}
        onClick={() => (open ? close() : setOpen(true))}
        className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground"
      >
        <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="mt-1 max-h-52 overflow-y-auto overscroll-contain rounded-xl border bg-popover p-1 shadow-md"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted-foreground">{emptyText ?? 'Sin resultados'}</li>
          ) : (
            filtered.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                // pointerdown (no click): evita que el campo pierda el foco antes de elegir.
                onPointerDown={e => { e.preventDefault(); pick(o); }}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  'flex min-h-[2.75rem] cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-sm sm:min-h-9',
                  i === active ? 'bg-accent' : 'hover:bg-accent/60',
                )}
              >
                <span>{o.label}</span>
                {o.value === value && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};
