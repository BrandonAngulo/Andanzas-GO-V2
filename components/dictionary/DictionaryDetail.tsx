import { useEffect, useState } from 'react';
import { Copy, Check, Lock, Loader2, Unlock, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { DetailPane } from '../ui/detail-pane';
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

import { useI18n } from '../../i18n';
interface DictionaryDetailProps {
  entry: DictionaryEntry | null;
  onClose: () => void;
}

const tagName = (tag: DictionaryTag | string): string => (typeof tag === 'string' ? tag : tag.name);

/** Pide al App abrir el diálogo de inicio de sesión / registro. */
const requestAccount = () => window.dispatchEvent(new CustomEvent('open-auth-dialog', { detail: { reason: 'dictionary' } }));

const Field = ({ label, value }: { label: string; value?: string | null }) =>
  value ? (
    <section className="rounded-2xl border bg-muted/40 p-4">
      <h3 className="type-overline mb-2 text-primary">{label}</h3>
      <p className="whitespace-pre-wrap text-body leading-relaxed">{value}</p>
    </section>
  ) : null;

export function DictionaryDetail({ entry, onClose }: DictionaryDetailProps): JSX.Element {
    const { t } = useI18n();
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
        if (isDictionaryRateLimit(error)) setFullError(t('dict.hasConsultadoMuchas636'));
        else if (isRegistrationRequired(error)) setFullError(t('dict.iniciaSesionParaaca'));
        else setFullError(t('dict.noPudimosCargar868'));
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
      toast.success(t('dict.citaCopiadac6c'));
    } catch {
      toast.error(t('dict.noPudimosCopiar3f1'));
    }
  };

  return (
    <DetailPane open={!!entry} onClose={onClose} title={t('dict.diccionarioadd')}>
        {shown && (
          <>
            <div className="space-y-2 px-6 pt-6">
              <p className="type-overline text-muted-foreground">{regionBreadcrumb(shown.regions) || t('dict.diccionarioDeJergas186')}</p>
              <h3 className="font-serif text-display">{shown.term}</h3>
              <div className="flex flex-wrap gap-2 pt-1">
                {shown.word_class && <Badge variant="secondary">{shown.word_class}</Badge>}
                {vigenciaLabel(shown.temporal_status) && (
                  <span className="inline-flex items-center rounded-full bg-warning-soft px-2.5 py-0.5 text-caption font-semibold text-warning-ink">{vigenciaLabel(shown.temporal_status)}</span>
                )}
                {entry?.is_open_sample && !isAuthenticated && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-caption font-semibold text-primary">
                    <Unlock className="h-3 w-3" aria-hidden="true" /> {t('dict.fichaAbierta094')}
                  </span>
                )}
                {shown.tags?.map((tag) => (
                  <Badge key={tagName(tag)} variant="outline">{tagName(tag)}</Badge>
                ))}
              </div>
            </div>

            <div className="space-y-4 p-6">
              <p className="text-heading leading-snug">{entry?.short_definition || shown.short_definition}</p>

              {!canReadFull && (
                <section className="rounded-2xl border bg-accent p-5">
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-card text-primary">
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-label font-semibold">{t('dict.laFichaCompleta28c')}</h3>
                      <p className="mt-1 text-caption text-muted-foreground">
                        {t('dict.conTuCuentaa32')}
                        {t('dict.algunasFichasMarcadasbb1')}
                      </p>
                      <Button size="sm" className="mt-3" onClick={requestAccount}>
                        {t('dict.crearCuentaO6d8')}
                      </Button>
                    </div>
                  </div>
                </section>
              )}

              {canReadFull && loadingFull && (
                <div className="flex items-center gap-2 text-label text-muted-foreground" role="status">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {t('dict.cargandoLaFicha8ae')}
                </div>
              )}
              {canReadFull && fullError &&<p role="alert" className="text-label text-destructive">{fullError}</p>}

              {full && (
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label={t('dict.definicionCompletaef3')} value={full.full_definition} />
                  <Field label={t('dict.ejemploDeUso01d')} value={full.usage_example} />
                  <Field label={t('dict.contextoDeUso108')} value={full.usage_context} />
                  <Field label={t('dict.alcanceGeografico305')} value={joinScope(full.geographic_scope)} />
                  <Field label={t('dict.registroSocial49a')} value={joinScope(full.social_register)} />
                  <Field label={t('dict.etimologiad4c')} value={full.etymology} />
                  <Field label={t('dict.notas265')} value={full.notes} />
                  {!!full.variants?.length && <Field label={t('dict.variantes82b')} value={full.variants.join(', ')} />}
                  {full.audio_url && (
                    <section className="rounded-2xl border bg-muted/40 p-4 md:col-span-2">
                      <h3 className="type-overline mb-2 flex items-center gap-1.5 text-primary"><Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> {t('dict.comoSuenadb4')}</h3>
                      <audio controls preload="none" src={full.audio_url} className="w-full" />
                    </section>
                  )}
                  {!!sources.length && (
                    <section className="rounded-2xl border bg-accent p-4 md:col-span-2">
                      <h3 className="type-overline mb-2 text-primary">{t('dict.fuentes0e8')}</h3>
                      <ul className="list-disc space-y-1 pl-5 text-body">
                        {sources.map((source, index) => {
                          const label = source.title || source.author_or_organization || t('dict.fuenteDocumental304');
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
                    <span className="font-semibold text-foreground">{t('dict.comoCitarb08')}</span> {dictionaryCitation(shown.term)}
                  </p>
                  <Button size="sm" variant="secondary" onClick={copyCitation} className="shrink-0">
                    {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    {copied ? t('dict.copiadad0b') : t('dict.copiarCita3f9')}
                  </Button>
                </div>
                <p className="text-caption text-muted-foreground">{t('dict.license')}</p>
              </footer>
            </div>
          </>
        )}
    </DetailPane>
  );
}
