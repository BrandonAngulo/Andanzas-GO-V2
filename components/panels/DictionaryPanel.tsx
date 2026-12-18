import { useEffect, useRef, useState } from 'react';
import { AlertCircle, BookOpen, Loader2, Search } from 'lucide-react';
import { InfoHint } from '../shared/InfoHint';
import { useHelpContent } from '../../hooks/useHelpContent';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { DictionaryCard } from '../dictionary/DictionaryCard';
import { DictionaryDetail } from '../dictionary/DictionaryDetail';
import { RegionChapterSelector } from '../dictionary/RegionChapterSelector';
import { WordOfTheDayCard } from '../dictionary/WordOfTheDayCard';
import { DICTIONARY_LICENSE, dictionaryService } from '../../services/dictionary.service';
import type { DictionaryEntry, DictionaryFacets } from '../../types';

import { useI18n } from '../../i18n';
const EMPTY_FACETS: DictionaryFacets = { letters: [], tags: [], temporalStatuses: [], regions: [] };
const PAGE_SIZE = 24;

interface DictionaryPanelProps {
  initialEntryId?: string | null;
  onInitialConsumed?: () => void;
}

export function DictionaryPanel({ initialEntryId, onInitialConsumed }: DictionaryPanelProps): JSX.Element {
    const { t } = useI18n();
  const { getHelp } = useHelpContent();
  const help = getHelp('diccionario');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [letter, setLetter] = useState('');
  const [tag, setTag] = useState('');
  const [temporalStatus, setTemporalStatus] = useState('');
  const [regionSlug, setRegionSlug] = useState('');
  const [showAllCats, setShowAllCats] = useState(false);
  const CATS_COLLAPSED = 12;
  const [entries, setEntries] = useState<DictionaryEntry[]>([]);
  const [facets, setFacets] = useState<DictionaryFacets>(EMPTY_FACETS);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<DictionaryEntry | null>(null);
  const consumedInitialEntryRef = useRef<string | null>(null);

  useEffect(() => {
    if (!initialEntryId || consumedInitialEntryRef.current === initialEntryId) return;
    consumedInitialEntryRef.current = initialEntryId;
    let active = true;
    dictionaryService.getEntryById(initialEntryId)
      .then((entry) => { if (active && entry) setSelectedEntry(entry); })
      .catch((cause) => console.error('No se pudo abrir la palabra notificada:', cause))
      .finally(() => { if (active) onInitialConsumed?.(); });
    return () => { active = false; };
  }, [initialEntryId, onInitialConsumed]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  // Las letras, categorías y vigencias se recalculan dentro del capítulo activo.
  useEffect(() => {
    dictionaryService.getFacets(regionSlug).then(setFacets).catch((cause) => console.error('No se pudieron cargar los filtros:', cause));
  }, [regionSlug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setOffset(0);
    dictionaryService.search({ query: debouncedQuery, letter, tag, temporalStatus, regionSlug, limit: PAGE_SIZE, offset: 0 })
      .then(({ entries: nextEntries, total: nextTotal }) => { if (active) { setEntries(nextEntries); setTotal(nextTotal); } })
      .catch(() => { if (active) { setEntries([]); setTotal(0); setError(t('dict.noPudimosConsultarb16')); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [debouncedQuery, letter, tag, temporalStatus, regionSlug]);

  /** Al cambiar de capítulo, limpia letra y categoría: pueden no existir en el nuevo alcance. */
  const changeRegion = (slug: string) => {
    setRegionSlug(slug);
    setLetter('');
    setTag('');
  };

  const loadMore = async () => {
    const nextOffset = offset + PAGE_SIZE;
    setLoadingMore(true);
    try {
      const result = await dictionaryService.search({ query: debouncedQuery, letter, tag, temporalStatus, regionSlug, limit: PAGE_SIZE, offset: nextOffset });
      setEntries((current) => [...current, ...result.entries]);
      setTotal(result.total);
      setOffset(nextOffset);
    } catch {
      setError(t('dict.noPudimosCargar493'));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <ScrollArea className="h-full">
    <div className="mx-auto w-full max-w-[92rem] space-y-4 p-1 pb-20 md:p-5 md:pb-16">
      <header className="rounded-2xl border bg-card p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent text-primary"><BookOpen className="h-6 w-6" aria-hidden="true" /></span>
          <h1 className="text-balance text-title sm:text-display">{t('dict.diccionarioDeJergas186')}</h1>
          <InfoHint size="sm" title={help.title} label={help.title} body={help.body} />
        </div>
        <p className="mt-3 max-w-2xl text-body text-muted-foreground">{t('dict.palabrasQueCuentan4ad')}</p>
      </header>

      <WordOfTheDayCard onOpen={setSelectedEntry} />

      <section className="space-y-4 rounded-2xl border bg-card p-4" aria-label={t('dict.filtrosDelDiccionario359')}>
        <div role="search">
          <h2 className="mb-2 text-sm font-semibold">{t('dict.buscarEnEl824')}</h2>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder={t('dict.escribiUnaPalabra643')} aria-label={t('dict.buscarEnEl824')} />
          </div>
        </div>
        <div className="border-t" />
        <RegionChapterSelector regions={facets.regions} value={regionSlug} onChange={changeRegion} />
        {!!facets.regions.length && <div className="border-t" />}
        <div><h2 className="mb-2 text-sm font-semibold">{t('dict.letraInicialcec')}</h2><div className="flex flex-nowrap items-center gap-1 overflow-x-auto pb-1 scrollbar-none"><Button size="sm" variant={!letter ? 'default' : 'outline'} onClick={() => setLetter('')} className="shrink-0">{t('dict.todasf28')}</Button>{facets.letters.map((item) => <Button key={item.value} size="sm" variant={letter === item.value ? 'default' : 'outline'} onClick={() => setLetter(item.value)} aria-pressed={letter === item.value} className="h-8 w-8 shrink-0 p-0">{item.value}</Button>)}</div></div>
        {!!facets.tags.length && <div>
          <h2 className="mb-2 text-sm font-semibold">{t('dict.categoria624')}</h2>
          <div className="flex flex-wrap gap-1.5">
            <Button size="sm" variant={!tag ? 'default' : 'outline'} onClick={() => setTag('')}>{t('dict.todasf28')}</Button>
            {(showAllCats ? facets.tags : facets.tags.slice(0, CATS_COLLAPSED)).map((item) => <Button key={item.slug || item.name} size="sm" variant={tag === (item.slug || item.name) ? 'default' : 'outline'} onClick={() => setTag(item.slug || item.name)} aria-pressed={tag === (item.slug || item.name)}>{item.name}{typeof item.count === 'number' ? ` (${item.count})` : ''}</Button>)}
            {facets.tags.length > CATS_COLLAPSED && (
              <Button size="sm" variant="ghost" className="text-primary" onClick={() => setShowAllCats((v) => !v)}>
                {showAllCats ? t('dict.verMenosed5') : t('dict.seeAllN', { n: facets.tags.length - CATS_COLLAPSED })}
              </Button>
            )}
          </div>
        </div>}
      </section>

      <p className="text-sm text-muted-foreground" aria-live="polite">{loading ? t('dict.consultandoPalabras7ea') : t(total === 1 ? 'dict.resultOne' : 'dict.resultMany', { n: total })}</p>
      {loading && <div className="flex min-h-48 items-center justify-center" role="status"><Loader2 className="h-8 w-8 animate-spin text-primary" /><span className="sr-only">{t('dict.cargandoDiccionarioe6b')}</span></div>}
      {!loading && error && <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center text-destructive" role="alert"><AlertCircle className="mb-2 h-8 w-8" /><p>{error}</p></div>}
      {!loading && !error && entries.length === 0 && <div className="min-h-40 rounded-xl border border-dashed p-10 text-center"><BookOpen className="mx-auto mb-3 h-10 w-10 text-muted-foreground" /><h2 className="font-semibold">{t('dict.noEncontramosPalabras5c1')}</h2><p className="mt-1 text-sm text-muted-foreground">{t('dict.probaConOtra5a0')}</p></div>}
      {!loading && entries.length > 0 && <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{entries.map((entry) => <DictionaryCard key={entry.id} entry={entry} onOpen={setSelectedEntry} />)}</div>}
      {!loading && entries.length < total && <div className="flex justify-center"><Button onClick={loadMore} disabled={loadingMore}>{loadingMore && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{t('dict.cargarMasf59')}</Button></div>}
      <DictionaryDetail entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
      <p className="border-t pt-4 text-caption text-muted-foreground">{t('dict.license')}</p>
    </div>
    </ScrollArea>
  );
}
