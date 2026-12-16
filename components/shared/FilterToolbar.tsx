import React from 'react';
import { Filter, X } from 'lucide-react';
import { cn } from '../../lib/utils';

/** Botón «Filtros» común a Lugares y Agenda: abre un panel visible (nada oculto tras deslizar). */
export const FilterButton: React.FC<{ label: string; count: number; open: boolean; onClick: () => void; className?: string }> = ({ label, count, open, onClick, className }) => (
  <button
    type="button"
    aria-expanded={open}
    onClick={onClick}
    className={cn(
      'relative inline-flex h-11 shrink-0 items-center gap-2 rounded-full border bg-card px-4 text-label font-semibold shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      (count > 0 || open) && 'border-primary',
      className
    )}
  >
    <Filter className="h-4 w-4 text-primary" aria-hidden="true" />
    {label}
    {count > 0 && (
      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-caption font-bold text-primary-foreground">{count}</span>
    )}
  </button>
);

export interface FilterTag {
  key: string;
  label: string;
  color?: string;
  onRemove: () => void;
}

/** Filtros activos como etiquetas con X: se ven y se quitan con un toque. */
export const ActiveFilterTags: React.FC<{ tags: FilterTag[]; clearLabel: string; removeLabel: string; onClear?: () => void }> = ({ tags, clearLabel, removeLabel, onClear }) => {
  if (tags.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={clearLabel}>
      {tags.map((tag) => (
        <button
          key={tag.key}
          type="button"
          onClick={tag.onRemove}
          aria-label={`${removeLabel} ${tag.label}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-label font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={tag.color ? { backgroundColor: tag.color } : undefined}
        >
          {tag.label}
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ))}
      {tags.length > 1 && onClear && (
        <button type="button" onClick={onClear} className="h-8 rounded-full px-3 text-label font-medium text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {clearLabel}
        </button>
      )}
    </div>
  );
};
