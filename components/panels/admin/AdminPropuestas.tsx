import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Inbox, Mail, Phone, Building2, Search, RefreshCcw, Save, CalendarDays, Send, FilePlus2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../contexts/AuthContext';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Input } from '../../ui/input';
import { Textarea } from '../../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import {
  ContentSubmission,
  KIND_LABEL,
  STATUS_LABEL,
  SubmissionKind,
  SubmissionNote,
  SubmissionStatus,
  submissionsService,
} from '../../../services/submissions.service';

const TONE: Record<SubmissionStatus, string> = {
  received: 'bg-amber-100 text-amber-800',
  in_review: 'bg-blue-100 text-blue-800',
  needs_changes: 'bg-orange-100 text-orange-800',
  approved: 'bg-emerald-100 text-emerald-800',
  published: 'bg-emerald-600 text-white',
  declined: 'bg-red-100 text-red-800',
  withdrawn: 'bg-slate-200 text-slate-700',
};

const PAYLOAD_LABEL: Record<string, string> = {
  category: 'Categoría', address: 'Dirección', maps_link: 'Google Maps', hours: 'Horarios', price_info: 'Costo',
  accessibility: 'Accesibilidad', website: 'Web / redes', why: 'Qué lo hace especial', experience_type: 'Tipo',
  meeting_point: 'Punto de encuentro', schedule: 'Cuándo', duration: 'Duración', capacity: 'Cupo',
  booking_contact: 'Cómo se reserva', requirements: 'Qué llevar / saber', place_name: 'Lugar', ticket_link: 'Boletas / inscripción',
};

const SubmissionRow: React.FC<{ s: ContentSubmission; onSaved: () => void }> = ({ s, onSaved }) => {
  const { user } = useAuth();
  const [status, setStatus] = useState<SubmissionStatus>(s.status);
  const [feedback, setFeedback] = useState(s.public_feedback ?? '');
  const [entityType, setEntityType] = useState<string>(s.published_entity_type ?? '');
  const [entityId, setEntityId] = useState(s.published_entity_id ?? '');
  const [notes, setNotes] = useState<SubmissionNote[]>([]);
  const [noteText, setNoteText] = useState('');
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    submissionsService.listNotes(s.id).then(setNotes);
    if (s.image_paths.length) submissionsService.signedUrls(s.image_paths).then(setUrls);
  }, [open, s.id, s.image_paths]);

  const dirty = status !== s.status || feedback !== (s.public_feedback ?? '') || entityType !== (s.published_entity_type ?? '') || entityId !== (s.published_entity_id ?? '');

  const save = async () => {
    if (!user) return;
    if (status === 'needs_changes' && !feedback.trim()) { toast.error('Escribí qué ajustes necesita para que la persona lo vea.'); return; }
    setSaving(true);
    try {
      await submissionsService.review(s.id, user.id, {
        status,
        public_feedback: feedback,
        published_entity_type: (entityType || null) as any,
        published_entity_id: entityId,
      });
      toast.success('Propuesta actualizada');
      onSaved();
    } catch { toast.error('No fue posible guardar los cambios'); }
    finally { setSaving(false); }
  };

  const createDraft = async () => {
    if (!user) return;
    setCreating(true);
    try {
      const res = await submissionsService.createDraft(s, user.id);
      setWarnings(res.warnings);
      toast.success(`Borrador de ${res.type === 'site' ? 'lugar' : 'evento'} creado. Completalo y publicalo desde la pestaña ${res.type === 'site' ? 'Sitios' : 'Eventos'}.`);
      onSaved();
    } catch (err: any) {
      toast.error(err?.message || 'No fue posible crear el borrador');
    } finally { setCreating(false); }
  };

  const addNote = async () => {
    if (!user || !noteText.trim()) return;
    try {
      await submissionsService.addNote(s.id, user.id, noteText);
      setNoteText('');
      setNotes(await submissionsService.listNotes(s.id));
    } catch { toast.error('No fue posible guardar la nota'); }
  };

  const extras = Object.entries(s.payload).filter(([, v]) => typeof v === 'string' && v);

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <button type="button" onClick={() => setOpen(o => !o)} className="flex w-full items-start justify-between gap-3 bg-muted/30 p-4 text-left">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{KIND_LABEL[s.kind]} · {new Date(s.created_at).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            <h4 className="truncate font-bold">{s.title}</h4>
            <p className="truncate text-xs text-muted-foreground">{s.contact_name}{s.organization ? ` · ${s.organization}` : ''}</p>
          </div>
          <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${TONE[s.status]}`}>{STATUS_LABEL[s.status]}</span>
        </button>

        {open && (
          <div className="space-y-4 border-t p-4">
            <p className="whitespace-pre-line text-sm">{s.summary}</p>

            {s.proposed_date && (
              <p className="flex items-center gap-1.5 text-sm"><CalendarDays className="h-4 w-4 text-primary" /> {new Date(s.proposed_date).toLocaleString('es-CO', { dateStyle: 'full', timeStyle: 'short' })}</p>
            )}

            {extras.length > 0 && (
              <dl className="grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
                {extras.map(([k, v]) => (
                  <div key={k}><dt className="text-xs text-muted-foreground">{PAYLOAD_LABEL[k] ?? k}</dt><dd className="break-words">{String(v)}</dd></div>
                ))}
              </dl>
            )}

            {s.image_paths.length > 0 && (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {s.image_paths.map(p => (
                  <li key={p} className="aspect-square overflow-hidden rounded-lg bg-muted">
                    {urls[p] && <a href={urls[p]} target="_blank" rel="noreferrer"><img src={urls[p]} alt="" className="h-full w-full object-cover" /></a>}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{s.contact_email}</span>
              {s.contact_phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{s.contact_phone}</span>}
              {s.organization && <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{s.organization}</span>}
              <span>Cesión aceptada ({s.rights_terms_version})</span>
            </div>

            <div className="grid gap-3 rounded-xl border p-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium">Estado</label>
                <Select value={status} onValueChange={v => setStatus(v as SubmissionStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.keys(STATUS_LABEL) as SubmissionStatus[]).filter(k => k !== 'withdrawn' || s.status === 'withdrawn').map(k => <SelectItem key={k} value={k}>{STATUS_LABEL[k]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {(status === 'published' || status === 'approved') && (
                <div className="grid grid-cols-[8rem_1fr] gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Se volvió</label>
                    <Select value={entityType || 'none'} onValueChange={v => setEntityType(v === 'none' ? '' : v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">—</SelectItem>
                        <SelectItem value="site">Sitio</SelectItem>
                        <SelectItem value="event">Evento</SelectItem>
                        <SelectItem value="route">Ruta</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">ID publicado</label>
                    <Input value={entityId} onChange={e => setEntityId(e.target.value)} placeholder="Opcional" />
                  </div>
                </div>
              )}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium">Mensaje para quien propuso <span className="text-muted-foreground">(lo ve en «Mis propuestas»)</span></label>
                <Textarea value={feedback} onChange={e => setFeedback(e.target.value)} rows={3} maxLength={1500} placeholder="Ej.: Nos falta el horario y una foto con permiso del autor." />
              </div>
              <div className="sm:col-span-2">
                <Button onClick={save} disabled={!dirty || saving}><Save className="mr-2 h-4 w-4" />{saving ? 'Guardando…' : 'Guardar revisión'}</Button>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border p-3">
              <p className="text-xs font-medium">Borrador en Andanzas GO</p>
              {s.published_entity_id && s.published_entity_type ? (
                <p className="text-sm">
                  Ya existe como {s.published_entity_type === 'site' ? 'lugar' : s.published_entity_type === 'event' ? 'evento' : 'ruta'}
                  {' '}(ID <code className="rounded bg-muted px-1 text-xs">{s.published_entity_id}</code>).
                  {' '}Buscalo en la pestaña {s.published_entity_type === 'site' ? 'Sitios' : 'Eventos'}, completá lo que falte y publicalo; después marcá esta propuesta como «Publicada».
                </p>
              ) : s.kind === 'experience' ? (
                <p className="text-sm text-muted-foreground">Las experiencias todavía no tienen sección propia: cargala a mano como ruta o evento según corresponda y anotá el ID arriba.</p>
              ) : s.status === 'declined' || s.status === 'withdrawn' ? (
                <p className="text-sm text-muted-foreground">Esta propuesta no está activa; no se puede crear un borrador.</p>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    Crea un {s.kind === 'site' ? 'lugar' : 'evento'} <strong>en borrador</strong> (no se ve en la app) con los datos de la propuesta y la foto principal, y deja esta propuesta como «Aprobada».
                  </p>
                  <Button variant="outline" onClick={createDraft} disabled={creating}><FilePlus2 className="mr-2 h-4 w-4" />{creating ? 'Creando…' : `Crear borrador de ${s.kind === 'site' ? 'lugar' : 'evento'}`}</Button>
                </>
              )}
              {warnings.length > 0 && (
                <ul className="space-y-1 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">
                  {warnings.map(w => <li key={w} className="flex gap-1.5"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{w}</li>)}
                </ul>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium">Notas internas <span className="text-muted-foreground">(nunca las ve quien propuso)</span></p>
              {notes.length === 0 && <p className="text-xs text-muted-foreground">Sin notas todavía.</p>}
              <ul className="space-y-1.5">
                {notes.map(n => (
                  <li key={n.id} className="rounded-lg bg-muted px-3 py-2 text-sm">
                    {n.note}
                    <span className="ml-2 text-[11px] text-muted-foreground">{new Date(n.created_at).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })}</span>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Input value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Agregar una nota para el equipo…" onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addNote(); } }} />
                <Button variant="outline" onClick={addNote} disabled={!noteText.trim()} aria-label="Agregar nota"><Send className="h-4 w-4" /></Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export const AdminPropuestas: React.FC = () => {
  const [items, setItems] = useState<ContentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | SubmissionStatus>('all');
  const [kind, setKind] = useState<'all' | SubmissionKind>('all');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => { setLoading(true); setItems(await submissionsService.listAll()); setLoading(false); }, []);
  useEffect(() => { load(); }, [load]);

  const visible = useMemo(() => items.filter(s => {
    const text = `${s.title} ${s.contact_name} ${s.organization ?? ''} ${s.contact_email} ${s.summary}`.toLowerCase();
    return (filter === 'all' || s.status === filter) && (kind === 'all' || s.kind === kind) && text.includes(search.toLowerCase());
  }), [items, filter, kind, search]);

  return (
    <div className="min-h-[85vh] space-y-6 pb-24">
      <div className="flex flex-col justify-between gap-4 lg:flex-row">
        <div>
          <h3 className="flex items-center gap-2 text-xl font-bold"><Inbox className="h-6 w-6 text-primary" />Propuestas «Publicá en Andanzas»</h3>
          <p className="text-sm text-muted-foreground">Lugares, experiencias y eventos que propone la comunidad. Revisá, pedí ajustes y marcá cuándo se publican.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9 sm:w-64" placeholder="Título, persona u organización…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={kind} onValueChange={v => setKind(v as any)}>
            <SelectTrigger className="sm:w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los tipos</SelectItem>
              {(Object.keys(KIND_LABEL) as SubmissionKind[]).map(k => <SelectItem key={k} value={k}>{KIND_LABEL[k]}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filter} onValueChange={v => setFilter(v as any)}>
            <SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              {(Object.keys(STATUS_LABEL) as SubmissionStatus[]).map(k => <SelectItem key={k} value={k}>{STATUS_LABEL[k]}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={load} aria-label="Actualizar"><RefreshCcw className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {(['received', 'in_review', 'needs_changes', 'published'] as SubmissionStatus[]).map(k => (
          <Card key={k}><CardContent className="p-4"><p className="text-xs text-muted-foreground">{STATUS_LABEL[k]}</p><p className="text-2xl font-black">{items.filter(i => i.status === k).length}</p></CardContent></Card>
        ))}
      </div>

      {loading ? (
        <div className="animate-pulse py-12 text-center">Cargando propuestas…</div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed py-12 text-center text-muted-foreground">No hay propuestas con estos filtros.</div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {visible.map(s => <SubmissionRow key={s.id} s={s} onSaved={load} />)}
        </div>
      )}
    </div>
  );
};

export default AdminPropuestas;
