import { supabase } from '../lib/supabaseClient';

export type SubmissionKind = 'site' | 'experience' | 'event';
export type SubmissionStatus =
  | 'received'
  | 'in_review'
  | 'needs_changes'
  | 'approved'
  | 'published'
  | 'declined'
  | 'withdrawn';

/** Versión de los términos de cesión que la persona acepta al proponer. Subila si cambia el texto. */
export const RIGHTS_TERMS_VERSION = 'propuestas-2026-12';
export const MAX_SUBMISSION_IMAGES = 5;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
/** Los eventos se reciben con al menos una semana de anticipación (lo exige también la base de datos). */
export const EVENT_LEAD_DAYS = 7;

export interface ContentSubmission {
  id: string;
  user_id: string;
  kind: SubmissionKind;
  status: SubmissionStatus;
  contact_name: string;
  contact_email: string;
  contact_phone: string | null;
  organization: string | null;
  title: string;
  summary: string;
  proposed_date: string | null;
  payload: Record<string, any>;
  image_paths: string[];
  rights_accepted: boolean;
  rights_terms_version: string;
  public_feedback: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  published_entity_type: 'site' | 'event' | 'route' | null;
  published_entity_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubmissionInput {
  kind: SubmissionKind;
  contact_name: string;
  contact_email: string;
  contact_phone?: string | null;
  organization?: string | null;
  title: string;
  summary: string;
  proposed_date?: string | null;
  payload: Record<string, any>;
  image_paths: string[];
}

export interface SubmissionNote {
  id: string;
  submission_id: string;
  author_id: string | null;
  note: string;
  created_at: string;
}

export const STATUS_LABEL: Record<SubmissionStatus, string> = {
  received: 'Recibida',
  in_review: 'En revisión',
  needs_changes: 'Necesita ajustes',
  approved: 'Aprobada',
  published: 'Publicada',
  declined: 'No se publicará',
  withdrawn: 'Retirada',
};

export const KIND_LABEL: Record<SubmissionKind, string> = {
  site: 'Lugar',
  experience: 'Experiencia',
  event: 'Evento',
};

const BUCKET = 'submissions';

const clean = (v?: string | null) => {
  const t = (v ?? '').trim();
  return t.length ? t : null;
};

/** Traduce los errores de la base (reglas de negocio y de formato) a un mensaje para la persona. */
export const submissionErrorMessage = (error: any): string => {
  const msg: string = error?.message ?? '';
  if (/anticipaci/i.test(msg) || /requieren una fecha/i.test(msg) || /l[ií]mite de propuestas/i.test(msg)) return msg;
  if (/ya no se puede editar/i.test(msg)) return msg;
  if (error?.code === '42501' || /row-level security/i.test(msg)) return 'Necesitás una cuenta registrada para proponer contenido.';
  if (/contact_email/.test(msg)) return 'Revisá el correo de contacto.';
  if (/summary/.test(msg)) return 'La descripción corta debe tener entre 10 y 600 caracteres.';
  if (/title/.test(msg)) return 'El nombre debe tener entre 3 y 160 caracteres.';
  return 'No pudimos enviar la propuesta. Probá de nuevo en un momento.';
};

export const submissionsService = {
  /** Sube una imagen al espacio privado `submissions/<uid>/…` y devuelve su ruta. */
  async uploadImage(userId: string, file: File): Promise<string> {
    if (!IMAGE_TYPES.includes(file.type)) throw new Error('Solo se aceptan imágenes JPG, PNG o WebP.');
    if (file.size > MAX_IMAGE_BYTES) throw new Error('Cada imagen debe pesar menos de 5 MB.');
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    return path;
  },

  /** Enlaces temporales para ver imágenes del espacio privado (la persona dueña o el equipo). */
  async signedUrls(paths: string[]): Promise<Record<string, string>> {
    if (!paths.length) return {};
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(paths, 60 * 60);
    if (error || !data) return {};
    const out: Record<string, string> = {};
    data.forEach(item => { if (item.path && item.signedUrl) out[item.path] = item.signedUrl; });
    return out;
  },

  async create(userId: string, input: SubmissionInput): Promise<ContentSubmission> {
    const { data, error } = await supabase
      .from('content_submissions')
      .insert({
        user_id: userId,
        kind: input.kind,
        contact_name: input.contact_name.trim(),
        contact_email: input.contact_email.trim(),
        contact_phone: clean(input.contact_phone),
        organization: clean(input.organization),
        title: input.title.trim(),
        summary: input.summary.trim(),
        proposed_date: input.proposed_date ?? null,
        payload: input.payload,
        image_paths: input.image_paths,
        rights_accepted: true,
        rights_terms_version: RIGHTS_TERMS_VERSION,
      })
      .select('*')
      .single();
    if (error) throw error;
    return data as ContentSubmission;
  },

  /** Edita una propuesta recibida o con ajustes pedidos; si estaba en «Necesita ajustes» vuelve a «Recibida». */
  async update(id: string, input: SubmissionInput, backToReceived: boolean): Promise<ContentSubmission> {
    const patch: Record<string, any> = {
      contact_name: input.contact_name.trim(),
      contact_email: input.contact_email.trim(),
      contact_phone: clean(input.contact_phone),
      organization: clean(input.organization),
      title: input.title.trim(),
      summary: input.summary.trim(),
      proposed_date: input.proposed_date ?? null,
      payload: input.payload,
      image_paths: input.image_paths,
    };
    if (backToReceived) patch.status = 'received';
    const { data, error } = await supabase.from('content_submissions').update(patch).eq('id', id).select('*').single();
    if (error) throw error;
    return data as ContentSubmission;
  },

  async withdraw(id: string): Promise<void> {
    const { error } = await supabase.from('content_submissions').update({ status: 'withdrawn' }).eq('id', id);
    if (error) throw error;
  },

  async listMine(userId: string): Promise<ContentSubmission[]> {
    const { data, error } = await supabase
      .from('content_submissions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Error loading submissions:', error);
      return [];
    }
    return (data ?? []) as ContentSubmission[];
  },

  // ── Equipo (solo personal con rol; la base lo exige con RLS) ──
  async listAll(): Promise<ContentSubmission[]> {
    const { data, error } = await supabase
      .from('content_submissions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(300);
    if (error) {
      console.error('Error loading all submissions:', error);
      return [];
    }
    return (data ?? []) as ContentSubmission[];
  },

  async review(
    id: string,
    reviewerId: string,
    patch: { status: SubmissionStatus; public_feedback?: string | null; published_entity_type?: 'site' | 'event' | 'route' | null; published_entity_id?: string | null },
  ): Promise<void> {
    const { error } = await supabase
      .from('content_submissions')
      .update({
        status: patch.status,
        public_feedback: clean(patch.public_feedback),
        published_entity_type: patch.published_entity_type ?? null,
        published_entity_id: clean(patch.published_entity_id),
        reviewed_by: reviewerId,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', id);
    if (error) throw error;
  },

  async listNotes(submissionId: string): Promise<SubmissionNote[]> {
    const { data, error } = await supabase
      .from('content_submission_notes')
      .select('*')
      .eq('submission_id', submissionId)
      .order('created_at', { ascending: true });
    if (error) return [];
    return (data ?? []) as SubmissionNote[];
  },

  async addNote(submissionId: string, authorId: string, note: string): Promise<void> {
    const { error } = await supabase
      .from('content_submission_notes')
      .insert({ submission_id: submissionId, author_id: authorId, note: note.trim() });
    if (error) throw error;
  },

  async countPending(): Promise<number> {
    const { count } = await supabase
      .from('content_submissions')
      .select('id', { count: 'exact', head: true })
      .in('status', ['received', 'in_review']);
    return count ?? 0;
  },
};
