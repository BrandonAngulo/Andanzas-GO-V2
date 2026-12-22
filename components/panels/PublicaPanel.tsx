import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarPlus, Compass, ImagePlus, Loader2, MapPinned, PartyPopper, Pencil, Undo2, X, Send, LogIn, CheckCircle2, Clock3, MessageSquareWarning } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { useUserData } from '../../contexts/UserDataContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { ConfirmDialog } from '../ui/confirm-dialog';
import { EmptyState } from '../ui/empty-state';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { CATEGORIES } from '../../lib/categories';
import { cn } from '../../lib/utils';
import { useI18n } from '../../i18n';
import {
  ContentSubmission,
  EVENT_LEAD_DAYS,
  IMAGE_TYPES,
  KIND_LABEL,
  MAX_IMAGE_BYTES,
  MAX_SUBMISSION_IMAGES,
  STATUS_LABEL,
  SubmissionKind,
  SubmissionStatus,
  submissionErrorMessage,
  submissionsService,
} from '../../services/submissions.service';

interface PublicaPanelProps {
  /** Abre el diálogo de inicio de sesión (proponer exige cuenta registrada). */
  onRequestAuth: () => void;
}

const STATUS_KEYS: Record<SubmissionStatus, string> = { received: 'sub.stReceived', in_review: 'sub.stInReview', needs_changes: 'sub.stNeedsChanges', approved: 'sub.stApproved', published: 'sub.stPublished', declined: 'sub.stDeclined', withdrawn: 'sub.stWithdrawn' };
const KIND_KEYS: Record<SubmissionKind, string> = { site: 'sub.kindSite', experience: 'sub.kindExperience', event: 'sub.kindEvent' };

const KINDS: Array<{ kind: SubmissionKind; icon: React.ElementType; title: string; text: string }> = [
  { kind: 'site', icon: MapPinned, title: 'sub.k1', text: 'sub.k1d' },
  { kind: 'experience', icon: Compass, title: 'sub.k2', text: 'sub.k2d' },
  { kind: 'event', icon: CalendarPlus, title: 'sub.k3', text: 'sub.k3d' },
];

const STATUS_TONE: Record<SubmissionStatus, string> = {
  received: 'bg-accent text-primary',
  in_review: 'bg-accent text-primary',
  needs_changes: 'bg-warm/15 text-warm-foreground dark:text-warm',
  approved: 'bg-primary/10 text-primary',
  published: 'bg-primary text-primary-foreground',
  declined: 'bg-muted text-muted-foreground',
  withdrawn: 'bg-muted text-muted-foreground',
};

const EXPERIENCE_TYPES = ['Taller', 'Recorrido', 'Clase', 'Visita guiada', 'Experiencia gastronómica', 'Otra'];
const EXPERIENCE_KEYS: Record<string, string> = { 'Taller': 'sub.e1', 'Recorrido': 'sub.e2', 'Clase': 'sub.e3', 'Visita guiada': 'sub.e4', 'Experiencia gastronómica': 'sub.e5', 'Otra': 'sub.e6' };

const EDITABLE: SubmissionStatus[] = ['received', 'needs_changes'];

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const toLocalInput = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const minEventInput = () => toLocalInput(new Date(Date.now() + (EVENT_LEAD_DAYS + 1) * 86400000).toISOString());

const formatDate = (iso: string, locale: string) =>
  new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });

/* ───────────── Campo con etiqueta ───────────── */
const Field: React.FC<{ label: string; hint?: string; required?: boolean; children: React.ReactNode; counter?: string }> = ({ label, hint, required, children, counter }) => (
  <label className="block space-y-1.5">
    <span className="flex items-baseline justify-between gap-2">
      <span className="text-label font-medium text-foreground">
        {label}{required && <span className="text-destructive" aria-hidden="true"> *</span>}
      </span>
      {counter && <span className="text-caption text-muted-foreground">{counter}</span>}
    </span>
    {children}
    {hint && <span className="block text-caption text-muted-foreground">{hint}</span>}
  </label>
);

/* ───────────── Formulario ───────────── */
interface FormProps {
  kind: SubmissionKind;
  editing: ContentSubmission | null;
  userId: string;
  onCancel: () => void;
  onDone: (s: ContentSubmission, wasEdit: boolean) => void;
}

const SubmissionForm: React.FC<FormProps> = ({ kind, editing, userId, onCancel, onDone }) => {
    const { t, language } = useI18n();
  const { user } = useAuth();
  const { userProfile } = useUserData();
  const p = editing?.payload ?? {};

  const [title, setTitle] = useState(editing?.title ?? '');
  const [summary, setSummary] = useState(editing?.summary ?? '');
  const [contactName, setContactName] = useState(editing?.contact_name ?? userProfile?.full_name ?? '');
  const [contactEmail, setContactEmail] = useState(editing?.contact_email ?? user?.email ?? '');
  const [contactPhone, setContactPhone] = useState(editing?.contact_phone ?? '');
  const [organization, setOrganization] = useState(editing?.organization ?? '');
  const [date, setDate] = useState(toLocalInput(editing?.proposed_date));
  const [extra, setExtra] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    Object.entries(p).forEach(([k, v]) => { if (typeof v === 'string') init[k] = v; });
    return init;
  });
  const [existing, setExisting] = useState<string[]>(editing?.image_paths ?? []);
  const [existingUrls, setExistingUrls] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [rights, setRights] = useState(!!editing);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setExtra(old => ({ ...old, [key]: e.target.value }));
  const setVal = (key: string) => (value: string) => setExtra(old => ({ ...old, [key]: value }));

  useEffect(() => {
    if (editing?.image_paths.length) submissionsService.signedUrls(editing.image_paths).then(setExistingUrls);
  }, [editing]);

  useEffect(() => {
    const urls = files.map(f => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach(u => URL.revokeObjectURL(u));
  }, [files]);

  const totalImages = existing.length + files.length;

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!IMAGE_TYPES.includes(f.type)) { toast.error(t('sub.soloSeAceptana4d')); continue; }
      if (f.size > MAX_IMAGE_BYTES) { toast.error(t('sub.fileTooBig', { name: f.name })); continue; }
      if (existing.length + next.length >= MAX_SUBMISSION_IMAGES) { toast.error(t('sub.maxImages', { n: MAX_SUBMISSION_IMAGES })); break; }
      next.push(f);
    }
    setFiles(next);
    if (fileRef.current) fileRef.current.value = '';
  };

  const validate = (): string => {
    if (title.trim().length < 3) return t('sub.escribiUnNombre23b');
    if (summary.trim().length < 10) return t('sub.contanosUnPocoedb');
    if (summary.trim().length > 600) return t('sub.laDescripcionCortada4');
    if (contactName.trim().length < 2) return t('sub.dejanosTuNombrea26');
    if (!EMAIL_RE.test(contactEmail.trim())) return t('sub.revisaElCorreo2de');
    if (contactPhone.trim() && (contactPhone.trim().length < 7 || contactPhone.trim().length > 30)) return t('sub.revisaElTelefono859');
    if (kind === 'event') {
      if (!date) return t('sub.elegiLaFecha311');
      if (new Date(date).getTime() < Date.now() + EVENT_LEAD_DAYS * 86400000) return t('sub.leadError', { n: EVENT_LEAD_DAYS });
    }
    if (!rights) return t('sub.necesitamosQueConfirmes9fc');
    return '';
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validate();
    if (problem) { setError(problem); return; }
    setError('');
    setSending(true);
    try {
      const uploaded: string[] = [];
      for (const f of files) uploaded.push(await submissionsService.uploadImage(userId, f));
      const payload: Record<string, string> = {};
      Object.entries(extra).forEach(([k, v]) => { if (v && v.trim()) payload[k] = v.trim(); });
      const input = {
        kind,
        contact_name: contactName,
        contact_email: contactEmail,
        contact_phone: contactPhone,
        organization,
        title,
        summary,
        proposed_date: kind === 'event' && date ? new Date(date).toISOString() : null,
        payload,
        image_paths: [...existing, ...uploaded],
      };
      const saved = editing
        ? await submissionsService.update(editing.id, input, editing.status === 'needs_changes')
        : await submissionsService.create(userId, input);
      onDone(saved, !!editing);
    } catch (err: any) {
      setError(err?.message && /imagen|MB|JPG/i.test(err.message) ? err.message : submissionErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const catKeys = CATEGORIES.map(c => ({ key: c.key as string, label: c.es, en: c.en }));

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="min-w-0">
        <h2 className="font-heading text-title leading-tight">{editing ? t('sub.adjust') : t(kind === 'site' ? 'sub.proposeSite' : kind === 'event' ? 'sub.proposeEvent' : 'sub.proposeExperience')}</h2>
        <p className="text-caption text-muted-foreground">{t('sub.loRevisaElb8a')}</p>
      </div>

      {editing?.status === 'needs_changes' && editing.public_feedback && (
        <div className="flex gap-2.5 rounded-xl bg-warm/10 p-3 text-label">
          <MessageSquareWarning className="mt-0.5 h-4 w-4 shrink-0 text-warm" aria-hidden="true" />
          <p><span className="font-medium">{t('sub.elEquipoTea31')} </span>{editing.public_feedback}</p>
        </div>
      )}

      <section className="space-y-4 rounded-2xl border bg-card p-4">
        <h3 className="type-overline text-muted-foreground">{t('sub.loEsencial6c9')}</h3>
        <Field label={t(kind === 'event' ? 'sub.nameEvent' : kind === 'experience' ? 'sub.nameExperience' : 'sub.nameSite')} required counter={`${title.length}/160`}>
          <Input value={title} onChange={e => setTitle(e.target.value.slice(0, 160))} autoComplete="off" />
        </Field>
        <Field label={t('sub.descripcionCortab69')} required hint={t('sub.queEsY12f')} counter={`${summary.length}/600`}>
          <Textarea value={summary} onChange={e => setSummary(e.target.value.slice(0, 600))} rows={4} />
        </Field>
        {kind === 'event' && (
          <Field label={t('sub.fechaYHora1bc')} required hint={t('sub.leadHint', { n: EVENT_LEAD_DAYS })}>
            <Input type="datetime-local" value={date} min={minEventInput()} onChange={e => setDate(e.target.value)} />
          </Field>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-4">
        <h3 className="type-overline text-muted-foreground">{t('sub.detalles87a')}</h3>
        {kind === 'site' && (
          <>
            <Field label={t('sub.categoria624')}>
              <Select value={extra.category ?? ''} onValueChange={setVal('category')}>
                <SelectTrigger><SelectValue placeholder={t('sub.elegiLaQueddf')} /></SelectTrigger>
                <SelectContent>{catKeys.map(c => <SelectItem key={c.key} value={c.label}>{language === 'es' ? c.label : c.en}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label={t('sub.direccionOComo78b')} hint={t('sub.barrioCalleOd59')}>
              <Input value={extra.address ?? ''} onChange={set('address')} />
            </Field>
            <Field label={t('sub.enlaceDeGoogle677')}><Input type="url" inputMode="url" value={extra.maps_link ?? ''} onChange={set('maps_link')} placeholder="https://maps.app.goo.gl/…" /></Field>
            <Field label={t('sub.horarios40a')}><Input value={extra.hours ?? ''} onChange={set('hours')} placeholder={t('sub.ejMartesA857')} /></Field>
            <Field label={t('sub.entradaOCosto6a2')}><Input value={extra.price_info ?? ''} onChange={set('price_info')} placeholder={t('sub.ejGratis10827')} /></Field>
            <Field label={t('sub.accesibilidad4cb')} hint={t('sub.rampasBanosAdaptadosde2')}><Input value={extra.accessibility ?? ''} onChange={set('accessibility')} /></Field>
            <Field label={t('sub.paginaWebO855')}><Input value={extra.website ?? ''} onChange={set('website')} /></Field>
            <Field label={t('sub.queLoHacef45')}><Textarea value={extra.why ?? ''} onChange={set('why')} rows={3} /></Field>
          </>
        )}
        {kind === 'experience' && (
          <>
            <Field label={t('sub.tipoDeExperiencia5f7')}>
              <Select value={extra.experience_type ?? ''} onValueChange={setVal('experience_type')}>
                <SelectTrigger><SelectValue placeholder={t('sub.elegiUnaOpciond61')} /></SelectTrigger>
                <SelectContent>{EXPERIENCE_TYPES.map(typ => <SelectItem key={typ} value={typ}>{t(EXPERIENCE_KEYS[typ])}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label={t('sub.puntoDeEncuentro90e')}><Input value={extra.meeting_point ?? ''} onChange={set('meeting_point')} /></Field>
            <Field label={t('sub.cuandoSeRealiza660')} hint={t('sub.diasHorariosO5aa')}><Input value={extra.schedule ?? ''} onChange={set('schedule')} placeholder={t('sub.ejSabadosAd2b')} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('sub.duracion91a')}><Input value={extra.duration ?? ''} onChange={set('duration')} placeholder={t('sub.ej2Horasf0e')} /></Field>
              <Field label={t('sub.cupod54')}><Input value={extra.capacity ?? ''} onChange={set('capacity')} placeholder={t('sub.ej12Personasd51')} /></Field>
            </div>
            <Field label={t('sub.costo93d')}><Input value={extra.price_info ?? ''} onChange={set('price_info')} placeholder={t('sub.ej600001f1')} /></Field>
            <Field label={t('sub.comoSeReserva280')}><Input value={extra.booking_contact ?? ''} onChange={set('booking_contact')} placeholder={t('sub.whatsappCorreoOcb0')} /></Field>
            <Field label={t('sub.queHayQueb62')}><Textarea value={extra.requirements ?? ''} onChange={set('requirements')} rows={3} /></Field>
            <Field label={t('sub.paginaWebO855')}><Input value={extra.website ?? ''} onChange={set('website')} /></Field>
          </>
        )}
        {kind === 'event' && (
          <>
            <Field label={t('sub.lugarDelEvento253')}><Input value={extra.place_name ?? ''} onChange={set('place_name')} placeholder={t('sub.ejTeatroMunicipal2b8')} /></Field>
            <Field label={t('sub.direccion60d')}><Input value={extra.address ?? ''} onChange={set('address')} /></Field>
            <Field label={t('sub.entradaOCosto6a2')}><Input value={extra.price_info ?? ''} onChange={set('price_info')} placeholder={t('sub.ejEntradaLibrecd6')} /></Field>
            <Field label={t('sub.enlaceParaBoletasc3e')}><Input type="url" inputMode="url" value={extra.ticket_link ?? ''} onChange={set('ticket_link')} placeholder="https://…" /></Field>
            <Field label={t('sub.paginaWebO855')}><Input value={extra.website ?? ''} onChange={set('website')} /></Field>
          </>
        )}
      </section>

      <section className="space-y-3 rounded-2xl border bg-card p-4">
        <h3 className="type-overline text-muted-foreground">{t('sub.fotosOpcionalc90')}</h3>
        <p className="text-caption text-muted-foreground">{t('sub.photosHint', { n: MAX_SUBMISSION_IMAGES })}</p>
        {(existing.length > 0 || files.length > 0) && (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {existing.map(path => (
              <li key={path} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                {existingUrls[path] && <img src={existingUrls[path]} alt="" className="h-full w-full object-cover" />}
                <button type="button" aria-label={t('sub.quitarFotoa9a')} onClick={() => setExisting(old => old.filter(x => x !== path))} className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-background/90 text-foreground shadow">
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                {previews[i] && <img src={previews[i]} alt="" className="h-full w-full object-cover" />}
                <button type="button" aria-label={t('sub.quitarFotoa9a')} onClick={() => setFiles(old => old.filter((_, idx) => idx !== i))} className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-background/90 text-foreground shadow">
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {totalImages < MAX_SUBMISSION_IMAGES && (
          <>
            <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(',')} multiple className="sr-only" id="submission-files" onChange={e => addFiles(e.target.files)} />
            <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
              <ImagePlus className="mr-2 h-4 w-4" aria-hidden="true" /> {t('sub.agregarFotos415')}
            </Button>
          </>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-4">
        <h3 className="type-overline text-muted-foreground">{t('sub.comoTeContactamos35b')}</h3>
        <p className="text-caption text-muted-foreground">{t('sub.soloLoVe8e8')}</p>
        <Field label={t('sub.tuNombre51d')} required><Input value={contactName} onChange={e => setContactName(e.target.value)} autoComplete="name" /></Field>
        <Field label={t('sub.correofd2')} required><Input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} autoComplete="email" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('sub.telefonoOWhatsappa29')}><Input type="tel" value={contactPhone ?? ''} onChange={e => setContactPhone(e.target.value)} autoComplete="tel" /></Field>
          <Field label={t('sub.organizacionOColectivo02d')}><Input value={organization ?? ''} onChange={e => setOrganization(e.target.value)} autoComplete="organization" /></Field>
        </div>
      </section>

      {!editing && (
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-accent/60 p-4">
          <Checkbox checked={rights} onChange={e => setRights(e.target.checked)} className="mt-0.5" />
          <span className="text-label text-foreground">
            {t('sub.confirmoQueTengo807')}
          </span>
        </label>
      )}

      {error && <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-label text-destructive">{error}</p>}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={sending}>{t('sub.cancelar847')}</Button>
        <Button type="submit" disabled={sending}>
          {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="mr-2 h-4 w-4" aria-hidden="true" />}
          {editing ? t('sub.guardarYReenviarcb2') : t('sub.enviarPropuestabb2')}
        </Button>
      </div>
    </form>
  );
};

/* ───────────── Tarjeta de una propuesta mía ───────────── */
const SubmissionCard: React.FC<{ s: ContentSubmission; onEdit: () => void; onWithdraw: () => void }> = ({ s, onEdit, onWithdraw }) => {
    const { t, language } = useI18n();
  const editable = EDITABLE.includes(s.status);
  return (
    <li className="rounded-2xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-caption text-muted-foreground">{t('sub.sentOn', { kind: t(KIND_KEYS[s.kind]), date: formatDate(s.created_at, language === 'es' ? 'es-CO' : 'en-US') })}</p>
          <h3 className="mt-0.5 line-clamp-2 text-heading leading-snug">{s.title}</h3>
        </div>
        <span className={cn('shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-caption font-semibold', STATUS_TONE[s.status])}>{t(STATUS_KEYS[s.status])}</span>
      </div>
      {s.public_feedback && (
        <p className="mt-3 rounded-xl bg-muted px-3 py-2 text-label"><span className="font-medium">{t('sub.mensajeDelEquipo9e3')} </span>{s.public_feedback}</p>
      )}
      {s.status === 'published' && <p className="mt-3 flex items-center gap-1.5 text-label text-primary"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {t('sub.yaEstaPublicada093')}</p>}
      {(s.status === 'received' || s.status === 'in_review') && <p className="mt-3 flex items-center gap-1.5 text-caption text-muted-foreground"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> {s.status === 'received' ? t('sub.esperandoRevisionDel0d8') : t('sub.elEquipoLaa1d')}</p>}
      {editable && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={onEdit}><Pencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> {s.status === 'needs_changes' ? t('sub.ajustarYReenviar21c') : t('sub.editaref4')}</Button>
          <Button type="button" size="sm" variant="ghost" onClick={onWithdraw}><Undo2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> {t('sub.retirar60e')}</Button>
        </div>
      )}
    </li>
  );
};

/* ───────────── Panel ───────────── */
type View = { name: 'home' } | { name: 'form'; kind: SubmissionKind; editing: ContentSubmission | null } | { name: 'sent'; kind: SubmissionKind; wasEdit: boolean };

const PublicaPanel: React.FC<PublicaPanelProps> = ({ onRequestAuth }) => {
    const { t } = useI18n();
  const { user, isAuthenticated } = useAuth();
  const [view, setView] = useState<View>({ name: 'home' });
  const [mine, setMine] = useState<ContentSubmission[]>([]);
  const [loading, setLoading] = useState(false);
  const [toWithdraw, setToWithdraw] = useState<ContentSubmission | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setMine(await submissionsService.listMine(user.id));
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { topRef.current?.scrollIntoView({ block: 'start' }); }, [view.name]);

  const open = (kind: SubmissionKind) => {
    if (!isAuthenticated) { onRequestAuth(); return; }
    setView({ name: 'form', kind, editing: null });
  };

  const active = useMemo(() => mine.filter(s => s.status !== 'withdrawn'), [mine]);

  const confirmWithdraw = async () => {
    if (!toWithdraw) return;
    try {
      await submissionsService.withdraw(toWithdraw.id);
      toast.success(t('sub.propuestaRetiradacaf'));
      await load();
    } catch (err) {
      toast.error(submissionErrorMessage(err));
    } finally {
      setToWithdraw(null);
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      <div ref={topRef} />
      <div className="mx-auto w-full max-w-2xl space-y-6 px-4 pb-10 pt-4 md:px-6">
        {view.name === 'form' && user && (
          <SubmissionForm
            kind={view.kind}
            editing={view.editing}
            userId={user.id}
            onCancel={() => setView({ name: 'home' })}
            onDone={(s, wasEdit) => { setView({ name: 'sent', kind: s.kind, wasEdit }); load(); }}
          />
        )}

        {view.name === 'sent' && (
          <EmptyState
            andi
            andiPose="pulgar"
            title={view.wasEdit ? t('sub.listoReenviamosTu7eb') : t('sub.graciasPorPublicarfd9')}
            description={t('sub.elEquipoLa587')}
            action={<Button onClick={() => setView({ name: 'home' })}>{t('sub.verMisPropuestas590')}</Button>}
          />
        )}

        {view.name === 'home' && (
          <>
            <p className="text-label text-muted-foreground">{t('sub.siConocesUnd38')}</p>

            {!isAuthenticated && (
              <div className="flex flex-col gap-3 rounded-2xl bg-accent/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-label">{t('sub.paraProponerContenido797')}</p>
                <Button onClick={onRequestAuth} className="shrink-0"><LogIn className="mr-2 h-4 w-4" aria-hidden="true" /> {t('sub.iniciarSesion2ee')}</Button>
              </div>
            )}

            <section aria-label={t('sub.queQueresProponerbba')} className="grid gap-3 sm:grid-cols-3">
              {KINDS.map(k => (
                <button
                  key={k.kind}
                  type="button"
                  onClick={() => open(k.kind)}
                  className="flex items-start gap-3 rounded-2xl bg-card p-4 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border sm:flex-col"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-primary"><k.icon className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="min-w-0">
                    <span className="block text-heading">{t(k.title)}</span>
                    <span className="mt-0.5 block text-label text-muted-foreground">{t(k.text)}</span>
                  </span>
                </button>
              ))}
            </section>

            <section aria-label={t('sub.comoFunciona36c')} className="rounded-2xl border bg-card p-4">
              <h3 className="type-overline text-muted-foreground">{t('sub.comoFunciona36c')}</h3>
              <ol className="mt-3 space-y-2.5 text-label">
                {[
                  ['1', t('sub.enviasTuPropuestaba1'), t('sub.conLaInformacion59f')],
                  ['2', t('sub.laRevisamos2d2'), t('sub.verificamosDatosY2d0')],
                  ['3', t('sub.laPublicamos76a'), t('sub.yLaVes883')],
                ].map(([n, ttl, d]) => (
                  <li key={n} className="flex gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-caption font-semibold text-primary-foreground">{n}</span>
                    <span><span className="font-medium">{ttl}</span> <span className="text-muted-foreground">{d}</span></span>
                  </li>
                ))}
              </ol>
            </section>

            {isAuthenticated && (
              <section aria-label={t('sub.misPropuestas586')} className="space-y-3">
                <h3 className="font-heading text-heading">{t('sub.misPropuestas586')}</h3>
                {loading && mine.length === 0 ? (
                  <div className="h-24 animate-pulse rounded-2xl bg-muted" />
                ) : active.length === 0 ? (
                  <EmptyState icon={PartyPopper} title={t('sub.todaviaNoEnviastef26')} description={t('sub.elegiArribaQued6b')} />
                ) : (
                  <ul className="space-y-3">
                    {active.map(s => (
                      <SubmissionCard key={s.id} s={s} onEdit={() => setView({ name: 'form', kind: s.kind, editing: s })} onWithdraw={() => setToWithdraw(s)} />
                    ))}
                  </ul>
                )}
              </section>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={!!toWithdraw}
        onOpenChange={o => { if (!o) setToWithdraw(null); }}
        title={t('sub.retirarEstaPropuesta060')}
        description={t('sub.elEquipoDejaraeb3')}
        confirmText={t('sub.retirar60e')}
        destructive
        onConfirm={confirmWithdraw}
      />
    </div>
  );
};

export default PublicaPanel;
