import { supabase } from '../lib/supabaseClient';
import { Evento } from '../types';

export const eventsService = {
    async getAll(): Promise<Evento[]> {
        console.log('EventsService: Fetching all events...');
        const { data, error } = await supabase
            .from('events')
            .select('*')
            .order('fecha', { ascending: true });

        if (error) {
            console.error('EventsService Error:', error);
            return [];
        }

        console.log(`EventsService: Fetched ${data?.length} events.`);
        return data.map(mapEvent);
    },

    // Admin methods
    async getAllAdmin(): Promise<Evento[]> {
        const { data, error } = await supabase
            .from('events')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) {
            console.error('Error fetching admin events:', error);
            return [];
        }
        return data.map(mapEvent);
    },

    async getById(id: string): Promise<Evento | null> {
        const { data, error } = await supabase
            .from('events')
            .select('*')
            .eq('id', id)
            .single();
        if (error) {
            console.error('Error fetching event by id:', error);
            return null;
        }
        return mapEvent(data);
    },

    async create(evento: Partial<Evento>): Promise<Evento | null> {
        const { data, error } = await supabase
            .from('events')
            .insert([unmapEvent(evento)])
            .select()
            .single();
        if (error) {
            console.error('Error creating event:', error);
            return null;
        }
        return mapEvent(data);
    },

    async update(id: string, updates: Partial<Evento>): Promise<Evento | null> {
        const { data, error } = await supabase
            .from('events')
            .update(unmapEvent(updates))
            .eq('id', id)
            .select()
            .single();
        if (error) {
            console.error('Error updating event:', error);
            return null;
        }
        return mapEvent(data);
    },

    async delete(id: string): Promise<boolean> {
        const { error } = await supabase
            .from('events')
            .delete()
            .eq('id', id);
        if (error) {
            console.error('Error deleting event:', error);
            return false;
        }
        return true;
    }
};

const nzOrganizer = (v: unknown) => (v === 'Andanzas Centro Cultural' ? v : null);

function unmapEvent(evento: Partial<Evento>): any {
    const unmapped: any = {};
    // events table uses BIGINT for id, so skip it for insert unless needed
    if (evento.titulo !== undefined) unmapped.titulo = evento.titulo;
    if (evento.titulo_en !== undefined) unmapped.titulo_en = evento.titulo_en;
    if (evento.fecha !== undefined) unmapped.fecha = evento.fecha;
    if (evento.lugar !== undefined) unmapped.lugar = evento.lugar;
    if (evento.lugar_en !== undefined) unmapped.lugar_en = evento.lugar_en;
    if (evento.resumen !== undefined) unmapped.resumen = evento.resumen;
    if (evento.resumen_en !== undefined) unmapped.resumen_en = evento.resumen_en;
    if (evento.img !== undefined) unmapped.img = evento.img;
    if (evento.image_position !== undefined) unmapped.image_position = evento.image_position;
    if (evento.descripcion !== undefined) unmapped.descripcion = evento.descripcion;
    if (evento.descripcion_en !== undefined) unmapped.descripcion_en = evento.descripcion_en;
    if (evento.siteId !== undefined) unmapped.site_id = evento.siteId;
    if (evento.lat !== undefined) unmapped.lat = evento.lat;
    if (evento.lng !== undefined) unmapped.lng = evento.lng;
    if (evento.status !== undefined) unmapped.status = evento.status;
    if (evento.organizer !== undefined) unmapped.organizer = nzOrganizer(evento.organizer);

    // Campos editoriales y de contrato: el texto vacío se guarda como NULL (las restricciones lo exigen)
    const nz = (v: unknown) => (v === '' || v === undefined ? null : v);
    const textFields = [
        'quienes_lideran', 'quienes_lideran_en', 'que_permiten', 'que_permiten_en',
        'curiosidades', 'curiosidades_en', 'como_participar', 'como_participar_en',
        'audience', 'accessibility', 'currency', 'registration_label',
    ] as const;
    for (const key of textFields) {
        if (evento[key] !== undefined) unmapped[key] = nz(evento[key]);
    }
    if (evento.ends_at !== undefined) unmapped.ends_at = nz(evento.ends_at);
    if (evento.modality !== undefined) unmapped.modality = nz(evento.modality);
    if (evento.registration_url !== undefined) unmapped.registration_url = nz(typeof evento.registration_url === 'string' ? evento.registration_url.trim() : evento.registration_url);
    if (evento.source_url !== undefined) unmapped.source_url = nz(typeof evento.source_url === 'string' ? evento.source_url.trim() : evento.source_url);
    if (evento.verified_at !== undefined) unmapped.verified_at = nz(evento.verified_at);
    if (evento.is_free !== undefined) unmapped.is_free = evento.is_free;
    for (const key of ['min_age', 'capacity', 'price_min', 'price_max'] as const) {
        const v = evento[key];
        if (v !== undefined) unmapped[key] = v === null || (v as unknown) === '' ? null : Number(v);
    }
    if (evento.tags !== undefined) unmapped.tags = evento.tags ?? [];
    return unmapped;
}

function mapEvent(dbEvent: any): Evento {
    return {
        id: String(dbEvent.id),
        titulo: dbEvent.titulo,
        titulo_en: dbEvent.titulo_en,
        fecha: dbEvent.fecha,
        lugar: dbEvent.lugar,
        lugar_en: dbEvent.lugar_en,
        resumen: dbEvent.resumen,
        resumen_en: dbEvent.resumen_en,
        img: dbEvent.img,
        image_position: dbEvent.image_position,
        descripcion: dbEvent.descripcion,
        descripcion_en: dbEvent.descripcion_en,
        siteId: dbEvent.site_id,
        lat: dbEvent.lat,
        lng: dbEvent.lng,
        status: dbEvent.status || (dbEvent.is_published ? 'published' : 'draft'),
        organizer: dbEvent.organizer === 'Andanzas Centro Cultural' ? 'Andanzas Centro Cultural' : null,
        quienes_lideran: dbEvent.quienes_lideran ?? undefined,
        quienes_lideran_en: dbEvent.quienes_lideran_en ?? undefined,
        que_permiten: dbEvent.que_permiten ?? undefined,
        que_permiten_en: dbEvent.que_permiten_en ?? undefined,
        curiosidades: dbEvent.curiosidades ?? undefined,
        curiosidades_en: dbEvent.curiosidades_en ?? undefined,
        como_participar: dbEvent.como_participar ?? undefined,
        como_participar_en: dbEvent.como_participar_en ?? undefined,
        ends_at: dbEvent.ends_at,
        modality: dbEvent.modality,
        audience: dbEvent.audience,
        min_age: dbEvent.min_age,
        accessibility: dbEvent.accessibility,
        capacity: dbEvent.capacity,
        is_free: dbEvent.is_free,
        price_min: dbEvent.price_min === null || dbEvent.price_min === undefined ? null : Number(dbEvent.price_min),
        price_max: dbEvent.price_max === null || dbEvent.price_max === undefined ? null : Number(dbEvent.price_max),
        currency: dbEvent.currency,
        registration_url: dbEvent.registration_url,
        registration_label: dbEvent.registration_label,
        tags: dbEvent.tags ?? [],
        source_url: dbEvent.source_url,
        verified_at: dbEvent.verified_at,
    };
}
