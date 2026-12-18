import { ArrowUpRight, Unlock } from 'lucide-react';
import { Badge } from '../ui/badge';
import { vigenciaLabel } from '../../services/dictionary.service';
import type { DictionaryEntry, DictionaryTag } from '../../types';

import { useI18n } from '../../i18n';
interface DictionaryCardProps {
  entry: DictionaryEntry;
  onOpen: (entry: DictionaryEntry) => void;
}

const tagName = (tag: DictionaryTag | string): string => typeof tag === 'string' ? tag : tag.name;

export function DictionaryCard({ entry, onOpen }: DictionaryCardProps): JSX.Element {
    const { t } = useI18n();
  const vigencia = vigenciaLabel(entry.temporal_status);
  const tags = (entry.tags ?? []) as (DictionaryTag | string)[];

  return (
    <button
      type="button"
      onClick={() => onOpen(entry)}
      className="group h-full w-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card p-5 transition-shadow hover:shadow-md">
        <header className="mb-2 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-serif text-title text-primary">{entry.term}</h3>
            {entry.word_class && <p className="mt-0.5 text-caption italic text-muted-foreground">{entry.word_class}</p>}
          </div>
          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-primary" aria-hidden="true" />
        </header>

        <p className="mb-3 line-clamp-3 text-label text-foreground/90">
          {entry.short_definition || entry.full_definition}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-1.5">
          {entry.is_open_sample && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-caption font-semibold text-primary">
              <Unlock className="h-3 w-3" aria-hidden="true" /> {t('dict.fichaAbierta094')}
            </span>
          )}
          {vigencia && (
            <span className="inline-flex items-center rounded-full bg-warning-soft px-2 py-0.5 text-caption font-semibold text-warning-ink">{vigencia}</span>
          )}
          {tags.slice(0, 3).map((tag) => (
            <Badge key={tagName(tag)} variant="outline" className="text-caption font-normal">{tagName(tag)}</Badge>
          ))}
          {tags.length > 3 && <span className="text-caption text-muted-foreground">+{tags.length - 3}</span>}
        </div>
      </article>
    </button>
  );
}
