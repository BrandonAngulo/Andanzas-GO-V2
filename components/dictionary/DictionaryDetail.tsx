import { useEffect, useState } from 'react';
import { Copy, Check, Lock, Loader2, Unlock, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import {
  DICTIONARY_LICENSE,
  dictionaryCitation,
  dictionaryService,
  isDictionaryRateLimit,
  isRegistrationRequired,
  joinScope,
  regionBreadcrumb,
  vigenciaLabel,
} from '../../services/dictionary.service';
import { useAuth } from '../../contexts/AuthContext';
import type { DictionaryEntry, DictionarySource, DictionaryTag } from '../../types';

interface DictionaryDetailProps {
  entry: DictionaryEntry | null;
  onClose: () => void;
}

const tagName = (tag: DictionaryTag | string): string => (typeof tag === 'string' ? tag : tag.name);

/** Pide al App abrir el diálogo de inicio de sesión / registro. */
const requestAccount = () => window.dispatchEvent(new CustomEvent('open-auth-dialog'));

const Field = ({ label, value }: { label: string; value?: string | null }) =>
  value ? (
    <section className="rounded-2xl border bg-muted/40 p-4">
      <h3 className="type-overline mb-2 text-primary">{label}</h3>
      <p className="whitespace-pre-wrap text-body leading-relaxed">{value}</p>
    </section>
  ) : null;

export function DictionaryDetail({ entry, onClose }: DictionaryDetailProps): JSX.Element {
  const { isAuthenticated } = useAuth();
  const [full, setFull] = useState<DictionaryEntry | null>(null);
  const [loadingFull, setLoadingFull] = useState(false);
  const [fullError, setFullError] = useState('');
  const [copied, setCopied] = useState(false);

  // La ficha completa la lee cualquier cuenta registrada y, sin cuenta, solo las fichas abiertas.
  const canReadFull = isAuthenticated || !!entry?.is_open_sample;

  useEffect(() => {
    setFull(null);
    setFullError('');
    setCopied(false);
    if (!entry || !canReadFull) return;
    let active = true;
    setLoadingFull(true);
    dictionaryService
      .getFullEntry(entry.id)
      .then((value) => { if (active) setFull(value); })
      .catch((error) => {
        if (!active) return;
        if (isDictionaryRateLimit(error)) setFullError('Has consultado muchas fichas en poco tiempo. Vuelve a intentarlo en un rato.');
        else if (isRegistrationRequired(error)) setFullError('Inicia sesión para ver la ficha completa.');
        else setFullError('No pudimos cargar la ficha completa. Inténtalo de nuevo.');
      })
      .finally(() => { if (active) setLoadingFull(false); });
    return () => { active = false; };
  }, [entry?.id, canReadFull]);

  const shown = full ?? entry;
  const sources: DictionarySource[] = full?.sources ?? [];

  const copyCitation = async () => {
    if (!shown) return;
    try {
      await navigator.clipboard.writeText(dictionaryCitation(shown.term));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      toast.success('Cita copiada');
    } catch {
      toast.error('No pudimos copiar la cita.');
    }
  };

  return (
    <Dialog open={!!entry} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto overflow-x-hidden p-0">
        {shown && (
          <>
            <DialogHeader className="relative overflow-hidden bg-ink p-7 text-ink-foreground">
              <div className="pointer-events-none absolute -right-5 -top-16 font-serif text-[12rem] font-bold leading-none text-white/5" aria-hidden="true">
                {shown.term.charAt(0)}
              </div>
              <p className="type-overline relative text-ink-foreground/75">{regionBreadcrumb(shown.regions) || 'Diccionario de jergas y culturas'}</p>
              <DialogTitle className="relative pr-8 font-serif text-display text-ink-foreground">{shown.term}</DialogTitle>
              <div className="relative flex flex-wrap gap-2 pt-2">
                {shown.word_class && <Badge className="border-white/20 bg-white/15 text-ink-foreground">{shown.word_class}</Badge>}
                {vigenciaLabel(shown.temporal_status) && (
                  <span className="inline-flex items-center rounded-full bg-gold/20 px-2.5 py-0.5 text-caption font-semibold text-gold">{vigenciaLabel(shown.temporal_status)}</span>
                )}
                {entry?.is_open_sample && !isAuthenticated && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-caption font-semibold text-ink-foreground">
                    <Unlock className="h-3 w-3" aria-hidden="true" /> Ficha abierta
                  </span>
                )}
                {shown.tags?.map((tag) => (
                  <Badge key={tagName(tag)} variant="outline" className="border-white/30 text-ink-foreground">{tagName(tag)}</Badge>
                ))}
              </div>
            </DialogHeader>

            <div className="space-y-4 p-6">
              <p className="text-heading leading-snug">{entry?.short_definition || shown.short_definition}</p>

              {!canReadFull && (
                <section className="rounded-2xl border bg-accent p-5">
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-card text-primary">
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-label font-semibold">La ficha completa es para cuentas registradas</h3>
                      <p className="mt-1 text-caption text-muted-foreground">
                        Con tu cuenta ves la definición completa, ejemplos de uso, etimología, variantes, audio y las fuentes de cada palabra.
                        Algunas fichas, marcadas como «Ficha abierta», se leen completas sin cuenta.
                      </p>
                      <Button size="sm" className="mt-3" onClick={requestAccount}>
                        Crear cuenta o iniciar sesión
                      </Button>
                    </div>
                  </div>
                </section>
              )}

              {canReadFull && loadingFull && (
                <div className="flex items-center gap-2 text-label text-muted-foreground" role="status">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Cargando la ficha completa…
                </div>
              )}
              {canReadFull && fullError &&<p role="alert" className="text-label text-destructive">{fullError}</p>}

              {full && (
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Definición completa" value={full.full_definition} />
                  <Field label="Ejemplo de uso" value={full.usage_example} />
                  <Field label="Contexto de uso" value={full.usage_context} />
                  <Field label="Alcance geográfico" value={joinScope(full.geographic_scope)} />
                  <Field label="Registro social" value={joinScope(full.social_register)} />
                  <Field label="Etimología" value={full.etymology} />
                  <Field label="Notas" value={full.notes} />
                  {!!full.variants?.length && <Field label="Variantes" value={full.variants.join(', ')} />}
                  {full.audio_url && (
                    <section className="rounded-2xl border bg-muted/40 p-4 md:col-span-2">
                      <h3 className="type-overline mb-2 flex items-center gap-1.5 text-primary"><Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> Cómo suena</h3>
                      <audio controls preload="none" src={full.audio_url} className="w-full" />
                    </section>
                  )}
                  {!!sources.length && (
                    <section className="rounded-2xl border bg-accent p-4 md:col-span-2">
                      <h3 className="type-overline mb-2 text-primary">Fuentes</h3>
                      <ul className="list-disc space-y-1 pl-5 text-body">
                        {sources.map((source, index) => {
                          const label = source.title || source.author_or_organization || 'Fuente documental';
                          return (
                            <li key={source.id ?? `${label}-${index}`}>
                              {source.url ? (
                                <a className="text-primary underline underline-offset-2" href={source.url} target="_blank" rel="noreferrer">{label}</a>
                              ) : label}
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  )}
                </div>
              )}

              <footer className="space-y-2 border-t pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-caption text-muted-foreground">
                    <span className="font-semibold text-foreground">Cómo citar:</span> {dictionaryCitation(shown.term)}
                  </p>
                  <Button size="sm" variant="secondary" onClick={copyCitation} className="shrink-0">
                    {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    {copied ? 'Copiada' : 'Copiar cita'}
                  </Button>
                </div>
                <p className="text-caption text-muted-foreground">{DICTIONARY_LICENSE}</p>
              </footer>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
