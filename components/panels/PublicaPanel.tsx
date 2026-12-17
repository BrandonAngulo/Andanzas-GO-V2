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

const KINDS: Array<{ kind: SubmissionKind; icon: React.ElementType; title: string; text: string }> = [
  { kind: 'site', icon: MapPinned, title: 'Un lugar', text: 'Un museo, mural, teatro, parque, sabor o rincón que la ciudad debería conocer.' },
  { kind: 'experience', icon: Compass, title: 'Una experiencia', text: 'Un taller, recorrido, clase o visita guiada que se pueda vivir con tu equipo.' },
  { kind: 'event', icon: CalendarPlus, title: 'Un evento', text: 'Una función, concierto, feria o encuentro con fecha para la agenda.' },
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

const EDITABLE: SubmissionStatus[] = ['received', 'needs_changes'];

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const toLocalInput = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const minEventInput = () => toLocalInput(new Date(Date.now() + (EVENT_LEAD_DAYS + 1) * 86400000).toISOString());

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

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
      if (!IMAGE_TYPES.includes(f.type)) { toast.error('Solo se aceptan imágenes JPG, PNG o WebP.'); continue; }
      if (f.size > MAX_IMAGE_BYTES) { toast.error(`«${f.name}» pesa más de 5 MB.`); continue; }
      if (existing.length + next.length >= MAX_SUBMISSION_IMAGES) { toast.error(`Máximo ${MAX_SUBMISSION_IMAGES} imágenes.`); break; }
      next.push(f);
    }
    setFiles(next);
    if (fileRef.current) fileRef.current.value = '';
  };

  const validate = (): string => {
    if (title.trim().length < 3) return 'Escribí un nombre de al menos 3 letras.';
    if (summary.trim().length < 10) return 'Contanos un poco más: la descripción corta necesita al menos 10 caracteres.';
    if (summary.trim().length > 600) return 'La descripción corta admite hasta 600 caracteres.';
    if (contactName.trim().length < 2) return 'Dejanos tu nombre de contacto.';
    if (!EMAIL_RE.test(contactEmail.trim())) return 'Revisá el correo de contacto.';
    if (contactPhone.trim() && (contactPhone.trim().length < 7 || contactPhone.trim().length > 30)) return 'Revisá el teléfono (7 a 30 caracteres).';
    if (kind === 'event') {
      if (!date) return 'Elegí la fecha y hora del evento.';
      if (new Date(date).getTime() < Date.now() + EVENT_LEAD_DAYS * 86400000) return `Recibimos eventos con al menos ${EVENT_LEAD_DAYS} días de anticipación.`;
    }
    if (!rights) return 'Necesitamos que confirmes que tenés derecho a compartir este contenido.';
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

  const catKeys = CATEGORIES.map(c => ({ key: c.key as string, label: c.es }));

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="min-w-0">
        <h2 className="font-heading text-title leading-tight">{editing ? 'Ajustá tu propuesta' : `Proponé ${kind === 'site' ? 'un lugar' : kind === 'event' ? 'un evento' : 'una experiencia'}`}</h2>
        <p className="text-caption text-muted-foreground">Lo revisa el equipo de Andanzas antes de publicarse.</p>
      </div>

      {editing?.status === 'needs_changes' && editing.public_feedback && (
        <div className="flex gap-2.5 rounded-xl bg-warm/10 p-3 text-label">
          <MessageSquareWarning className="mt-0.5 h-4 w-4 shrink-0 text-warm" aria-hidden="true" />
          <p><span className="font-medium">El equipo te escribió: </span>{editing.public_feedback}</p>
        </div>
      )}

      <section className="space-y-4 rounded-2xl border bg-card p-4">
        <h3 className="type-overline text-muted-foreground">Lo esencial</h3>
        <Field label={kind === 'event' ? 'Nombre del evento' : kind === 'experience' ? 'Nombre de la experiencia' : 'Nombre del lugar'} required counter={`${title.length}/160`}>
          <Input value={title} onChange={e => setTitle(e.target.value.slice(0, 160))} autoComplete="off" />
        </Field>
        <Field label="Descripción corta" required hint="Qué es y por qué vale la pena. Es lo primero que va a leer el equipo." counter={`${summary.length}/600`}>
          <Textarea value={summary} onChange={e => setSummary(e.target.value.slice(0, 600))} rows={4} />
        </Field>
        {kind === 'event' && (
          <Field label="Fecha y hora" required hint={`Con al menos ${EVENT_LEAD_DAYS} días de anticipación, para alcanzar a revisarlo.`}>
            <Input type="datetime-local" value={date} min={minEventInput()} onChange={e => setDate(e.target.value)} />
          </Field>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-4">
        <h3 className="type-overline text-muted-foreground">Detalles</h3>
        {kind === 'site' && (
          <>
            <Field label="Categoría">
              <Select value={extra.category ?? ''} onValueChange={setVal('category')}>
                <SelectTrigger><SelectValue placeholder="Elegí la que más se parezca" /></SelectTrigger>
                <SelectContent>{catKeys.map(c => <SelectItem key={c.key} value={c.label}>{c.label}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Dirección o cómo llegar" hint="Barrio, calle o referencia. Si tenés el enlace de Google Maps, pegalo abajo.">
              <Input value={extra.address ?? ''} onChange={set('address')} />
            </Field>
            <Field label="Enlace de Google Maps"><Input type="url" inputMode="url" value={extra.maps_link ?? ''} onChange={set('maps_link')} placeholder="https://maps.app.goo.gl/…" /></Field>
            <Field label="Horarios"><Input value={extra.hours ?? ''} onChange={set('hours')} placeholder="Ej.: martes a domingo, 9 a. m. a 5 p. m." /></Field>
            <Field label="Entrada o costo"><Input value={extra.price_info ?? ''} onChange={set('price_info')} placeholder="Ej.: gratis, $10.000, a la gorra" /></Field>
            <Field label="Accesibilidad" hint="Rampas, baños adaptados, señalización, etc."><Input value={extra.accessibility ?? ''} onChange={set('accessibility')} /></Field>
            <Field label="Página web o redes"><Input value={extra.website ?? ''} onChange={set('website')} /></Field>
            <Field label="¿Qué lo hace especial para Cali?"><Textarea value={extra.why ?? ''} onChange={set('why')} rows={3} /></Field>
          </>
        )}
        {kind === 'experience' && (
          <>
            <Field label="Tipo de experiencia">
              <Select value={extra.experience_type ?? ''} onValueChange={setVal('experience_type')}>
                <SelectTrigger><SelectValue placeholder="Elegí una opción" /></SelectTrigger>
                <SelectContent>{EXPERIENCE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Punto de encuentro"><Input value={extra.meeting_point ?? ''} onChange={set('meeting_point')} /></Field>
            <Field label="Cuándo se realiza" hint="Días, horarios o frecuencia."><Input value={extra.schedule ?? ''} onChange={set('schedule')} placeholder="Ej.: sábados a las 10 a. m." /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Duración"><Input value={extra.duration ?? ''} onChange={set('duration')} placeholder="Ej.: 2 horas" /></Field>
              <Field label="Cupo"><Input value={extra.capacity ?? ''} onChange={set('capacity')} placeholder="Ej.: 12 personas" /></Field>
            </div>
            <Field label="Costo"><Input value={extra.price_info ?? ''} onChange={set('price_info')} placeholder="Ej.: $60.000 por persona" /></Field>
            <Field label="Cómo se reserva"><Input value={extra.booking_contact ?? ''} onChange={set('booking_contact')} placeholder="WhatsApp, correo o enlace" /></Field>
            <Field label="Qué hay que saber o llevar"><Textarea value={extra.requirements ?? ''} onChange={set('requirements')} rows={3} /></Field>
            <Field label="Página web o redes"><Input value={extra.website ?? ''} onChange={set('website')} /></Field>
          </>
        )}
        {kind === 'event' && (
          <>
            <Field label="Lugar del evento"><Input value={extra.place_name ?? ''} onChange={set('place_name')} placeholder="Ej.: Teatro Municipal" /></Field>
            <Field label="Dirección"><Input value={extra.address ?? ''} onChange={set('address')} /></Field>
            <Field label="Entrada o costo"><Input value={extra.price_info ?? ''} onChange={set('price_info')} placeholder="Ej.: entrada libre, desde $40.000" /></Field>
            <Field label="Enlace para boletas o inscripción"><Input type="url" inputMode="url" value={extra.ticket_link ?? ''} onChange={set('ticket_link')} placeholder="https://…" /></Field>
            <Field label="Página web o redes"><Input value={extra.website ?? ''} onChange={set('website')} /></Field>
          </>
        )}
      </section>

      <section className="space-y-3 rounded-2xl border bg-card p-4">
        <h3 className="type-overline text-muted-foreground">Fotos (opcional)</h3>
        <p className="text-caption text-muted-foreground">Hasta {MAX_SUBMISSION_IMAGES} imágenes JPG, PNG o WebP de máximo 5 MB. Se guardan en un espacio privado hasta que el equipo las revise.</p>
        {(existing.length > 0 || files.length > 0) && (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {existing.map(path => (
              <li key={path} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                {existingUrls[path] && <img src={existingUrls[path]} alt="" className="h-full w-full object-cover" />}
                <button type="button" aria-label="Quitar foto" onClick={() => setExisting(old => old.filter(x => x !== path))} className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-background/90 text-foreground shadow">
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                {previews[i] && <img src={previews[i]} alt="" className="h-full w-full object-cover" />}
                <button type="button" aria-label="Quitar foto" onClick={() => setFiles(old => old.filter((_, idx) => idx !== i))} className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-background/90 text-foreground shadow">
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
              <ImagePlus className="mr-2 h-4 w-4" aria-hidden="true" /> Agregar fotos
            </Button>
          </>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-4">
        <h3 className="type-overline text-muted-foreground">Cómo te contactamos</h3>
        <p className="text-caption text-muted-foreground">Solo lo ve el equipo de Andanzas; no se publica.</p>
        <Field label="Tu nombre" required><Input value={contactName} onChange={e => setContactName(e.target.value)} autoComplete="name" /></Field>
        <Field label="Correo" required><Input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} autoComplete="email" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teléfono o WhatsApp"><Input type="tel" value={contactPhone ?? ''} onChange={e => setContactPhone(e.target.value)} autoComplete="tel" /></Field>
          <Field label="Organización o colectivo"><Input value={organization ?? ''} onChange={e => setOrganization(e.target.value)} autoComplete="organization" /></Field>
        </div>
      </section>

      {!editing && (
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-accent/60 p-4">
          <Checkbox checked={rights} onChange={e => setRights(e.target.checked)} className="mt-0.5" />
          <span className="text-label text-foreground">
            Confirmo que tengo derecho a compartir esta información y estas imágenes (soy su autor/a o cuento con autorización) y autorizo a Andanzas a revisarlas, editarlas y publicarlas en Andanzas GO. Entiendo que el equipo puede pedirme ajustes o no publicar la propuesta.
          </span>
        </label>
      )}

      {error && <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-label text-destructive">{error}</p>}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={sending}>Cancelar</Button>
        <Button type="submit" disabled={sending}>
          {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="mr-2 h-4 w-4" aria-hidden="true" />}
          {editing ? 'Guardar y reenviar' : 'Enviar propuesta'}
        </Button>
      </div>
    </form>
  );
};

/* ───────────── Tarjeta de una propuesta mía ───────────── */
const SubmissionCard: React.FC<{ s: ContentSubmission; onEdit: () => void; onWithdraw: () => void }> = ({ s, onEdit, onWithdraw }) => {
  const editable = EDITABLE.includes(s.status);
  return (
    <li className="rounded-2xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-caption text-muted-foreground">{KIND_LABEL[s.kind]} · enviada el {formatDate(s.created_at)}</p>
          <h3 className="mt-0.5 line-clamp-2 text-heading leading-snug">{s.title}</h3>
        </div>
        <span className={cn('shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-caption font-semibold', STATUS_TONE[s.status])}>{STATUS_LABEL[s.status]}</span>
      </div>
      {s.public_feedback && (
        <p className="mt-3 rounded-xl bg-muted px-3 py-2 text-label"><span className="font-medium">Mensaje del equipo: </span>{s.public_feedback}</p>
      )}
      {s.status === 'published' && <p className="mt-3 flex items-center gap-1.5 text-label text-primary"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Ya está publicada en Andanzas GO. ¡Gracias!</p>}
      {(s.status === 'received' || s.status === 'in_review') && <p className="mt-3 flex items-center gap-1.5 text-caption text-muted-foreground"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> {s.status === 'received' ? 'Esperando revisión del equipo.' : 'El equipo la está revisando.'}</p>}
      {editable && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={onEdit}><Pencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> {s.status === 'needs_changes' ? 'Ajustar y reenviar' : 'Editar'}</Button>
          <Button type="button" size="sm" variant="ghost" onClick={onWithdraw}><Undo2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Retirar</Button>
        </div>
      )}
    </li>
  );
};

/* ───────────── Panel ───────────── */
type View = { name: 'home' } | { name: 'form'; kind: SubmissionKind; editing: ContentSubmission | null } | { name: 'sent'; kind: SubmissionKind; wasEdit: boolean };

const PublicaPanel: React.FC<PublicaPanelProps> = ({ onRequestAuth }) => {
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
      toast.success('Propuesta retirada');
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
            title={view.wasEdit ? '¡Listo, reenviamos tu propuesta!' : '¡Gracias por publicar con nosotros!'}
            description="El equipo la va a revisar y te avisamos en la campanita de la app cuando haya novedades. Podés seguirla en «Mis propuestas»."
            action={<Button onClick={() => setView({ name: 'home' })}>Ver mis propuestas</Button>}
          />
        )}

        {view.name === 'home' && (
          <>
            <p className="text-label text-muted-foreground">Si conocés un lugar, organizás una experiencia o tenés un evento para Cali, proponelo acá. El equipo lo revisa, lo ajusta con vos y lo publica.</p>

            {!isAuthenticated && (
              <div className="flex flex-col gap-3 rounded-2xl bg-accent/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-label">Para proponer contenido necesitás una cuenta: así podemos escribirte y vos seguir tus propuestas.</p>
                <Button onClick={onRequestAuth} className="shrink-0"><LogIn className="mr-2 h-4 w-4" aria-hidden="true" /> Iniciar sesión</Button>
              </div>
            )}

            <section aria-label="Qué querés proponer" className="grid gap-3 sm:grid-cols-3">
              {KINDS.map(k => (
                <button
                  key={k.kind}
                  type="button"
                  onClick={() => open(k.kind)}
                  className="flex items-start gap-3 rounded-2xl bg-card p-4 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border sm:flex-col"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-primary"><k.icon className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="min-w-0">
                    <span className="block text-heading">{k.title}</span>
                    <span className="mt-0.5 block text-label text-muted-foreground">{k.text}</span>
                  </span>
                </button>
              ))}
            </section>

            <section aria-label="Cómo funciona" className="rounded-2xl border bg-card p-4">
              <h3 className="type-overline text-muted-foreground">Cómo funciona</h3>
              <ol className="mt-3 space-y-2.5 text-label">
                {[
                  ['1', 'Enviás tu propuesta', 'con la información y, si tenés, fotos.'],
                  ['2', 'La revisamos', 'verificamos datos y derechos de las imágenes; si falta algo, te lo pedimos.'],
                  ['3', 'La publicamos', 'y la ves en Andanzas GO. Los eventos se reciben con al menos una semana de anticipación.'],
                ].map(([n, t, d]) => (
                  <li key={n} className="flex gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-caption font-semibold text-primary-foreground">{n}</span>
                    <span><span className="font-medium">{t}</span> <span className="text-muted-foreground">{d}</span></span>
                  </li>
                ))}
              </ol>
            </section>

            {isAuthenticated && (
              <section aria-label="Mis propuestas" className="space-y-3">
                <h3 className="font-heading text-heading">Mis propuestas</h3>
                {loading && mine.length === 0 ? (
                  <div className="h-24 animate-pulse rounded-2xl bg-muted" />
                ) : active.length === 0 ? (
                  <EmptyState icon={PartyPopper} title="Todavía no enviaste propuestas" description="Elegí arriba qué querés compartir con Cali. Acá vas a ver cómo avanza cada una." />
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
        title="¿Retirar esta propuesta?"
        description="El equipo dejará de revisarla. Si cambiás de opinión, podés enviar una nueva."
        confirmText="Retirar"
        destructive
        onConfirm={confirmWithdraw}
      />
    </div>
  );
};

export default PublicaPanel;
