import { supabase } from '../lib/supabaseClient';
import { Site } from '../types';
import { sitesData } from '../data/sites';

export const sitesService = {
    async getAll(): Promise<Site[]> {
        const { data, error } = await supabase
            .from('sites')
            .select('*');

        const CACHE_KEY = 'andanzas_go_sites_cache';

        if (error) {
            console.error('Error fetching ALL sites from Supabase:', error);
            // Fallback to local storage cache if offline
            const cachedStr = localStorage.getItem(CACHE_KEY);
            if (cachedStr) {
                try {
                    const cachedSites = JSON.parse(cachedStr);
                    console.log(`Loaded ${cachedSites.length} sites from offline cache`);
                    return cachedSites;
                } catch (e) {
                    console.error('Failed to parse sites from cache', e);
                }
            }
            return sitesData;
        }

        // La base de datos es la única fuente de sitios: lo que no está publicado allí no se muestra.
        // La copia local (data/sites.ts) solo se usa como respaldo cuando la base no responde.
        const allSites = data?.map(mapSite) || [];

        // Save successfully fetched sites to cache for offline support
        if (allSites.length > 0) {
            try {
                localStorage.setItem(CACHE_KEY, JSON.stringify(allSites));
            } catch (e) {
                console.warn('No se pudo guardar la caché de sitios', e);
            }
        }

        return allSites;
    },

    async getById(id: string): Promise<Site | null> {
        const { data, error } = await supabase
            .from('sites')
            .select('*')
            .eq('id', id)
            .single();

        const CACHE_KEY = 'andanzas_go_sites_cache';

        if (error) {
            console.error(`Error fetching site ${id}:`, error);
            const cachedStr = localStorage.getItem(CACHE_KEY);
            if (cachedStr) {
                try {
                    const cachedSites: Site[] = JSON.parse(cachedStr);
                    const found = cachedSites.find(s => s.id === id);
                    if (found) {
                        return found;
                    }
                } catch (e) {
                    console.error('Failed to parse sites from cache', e);
                }
            }
            return null;
        }
        return mapSite(data);
    },

    async incrementVisit(id: string): Promise<void> {
        const { error } = await supabase.rpc('increment_site_visit', { site_id_input: id });
        if (error) console.error('Error incrementing visits:', error);
    },

    // Admin methods
    async getAllAdmin(): Promise<Site[]> {
        const { data, error } = await supabase
            .from('sites')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) {
            console.error('Error fetching admin sites:', error);
            return [];
        }
        return data.map(mapSite);
    },

    async create(site: Partial<Site>): Promise<Site | null> {
        const { data, error } = await supabase
            .from('sites')
            .insert([unmapSite(site)])
            .select()
            .single();
        if (error) {
            console.error('Error creating site:', error);
            return null;
        }
        return mapSite(data);
    },

    async update(id: string, updates: Partial<Site>): Promise<Site | null> {
        const { data, error } = await supabase
            .from('sites')
            .update(unmapSite(updates))
            .eq('id', id)
            .select()
            .single();
        if (error) {
            console.error('Error updating site:', error);
            return null;
        }
        return mapSite(data);
    },

    async delete(id: string): Promise<boolean> {
        const { error } = await supabase
            .from('sites')
            .delete()
            .eq('id', id);
        if (error) {
            console.error('Error deleting site:', error);
            return false;
        }
        return true;
    }
};

function unmapSite(site: Partial<Site>): any {
    const unmapped: any = {};
    if (site.id !== undefined) unmapped.id = site.id;
    if (site.nombre !== undefined) unmapped.nombre = site.nombre;
    if (site.nombre_en !== undefined) unmapped.nombre_en = site.nombre_en;
    if (site.tipo !== undefined) unmapped.tipo = site.tipo;
    if (site.tipo_en !== undefined) unmapped.tipo_en = site.tipo_en;
    if (site.lat !== undefined) unmapped.lat = site.lat;
    if (site.lng !== undefined) unmapped.lng = site.lng;
    if (site.rating !== undefined) unmapped.rating = site.rating;
    if (site.visitas !== undefined) unmapped.visitas = site.visitas;
    if (site.logoUrl !== undefined) unmapped.logo_url = site.logoUrl;
    if (site.image_position !== undefined) unmapped.image_position = site.image_position;
    if (site.descripcion !== undefined) unmapped.descripcion = site.descripcion;
    if (site.descripcion_en !== undefined) unmapped.descripcion_en = site.descripcion_en;
    if (site.importancia !== undefined) unmapped.importancia = site.importancia;
    if (site.importancia_en !== undefined) unmapped.importancia_en = site.importancia_en;
    if (site.datosHistoricos !== undefined) unmapped.datos_historicos = site.datosHistoricos;
    if (site.datosHistoricos_en !== undefined) unmapped.datos_historicos_en = site.datosHistoricos_en;
    if (site.datosCuriosos !== undefined) unmapped.datos_curiosos = site.datosCuriosos;
    if (site.datosCuriosos_en !== undefined) unmapped.datos_curiosos_en = site.datosCuriosos_en;
    if (site.reconocimientos !== undefined) unmapped.reconocimientos = site.reconocimientos;
    if (site.reconocimientos_en !== undefined) unmapped.reconocimientos_en = site.reconocimientos_en;
    if (site.image_credit !== undefined) unmapped.image_credit = site.image_credit;
    if (site.accessibility_features !== undefined) unmapped.accessibility_features = site.accessibility_features;
    if (site.horario !== undefined) unmapped.horario = site.horario;
    if (site.horario_en !== undefined) unmapped.horario_en = site.horario_en;
    if (site.tarifa !== undefined) unmapped.tarifa = site.tarifa;
    if (site.tarifa_en !== undefined) unmapped.tarifa_en = site.tarifa_en;
    if (site.status !== undefined) unmapped.status = site.status;
    if (site.direccion !== undefined) unmapped.direccion = site.direccion || null;
    // Texto vacío = sin dato (NULL); las listas se guardan como json.
    const nz = (v: unknown) => (v === '' || v === undefined ? null : v);
    const textKeys = ['gancho_emocional', 'que_hacer', 'mejor_momento', 'duracion_sugerida', 'micro_reto'] as const;
    for (const k of textKeys) {
        if (site[k] !== undefined) unmapped[k] = nz(site[k]);
        const en = `${k}_en` as const;
        if (site[en] !== undefined) unmapped[en] = nz(site[en]);
    }
    for (const k of ['por_que_ir', 'ideal_para'] as const) {
        if (site[k] !== undefined) unmapped[k] = site[k] ?? [];
        const en = `${k}_en` as const;
        if (site[en] !== undefined) unmapped[en] = site[en] ?? [];
    }
    return unmapped;
}

function mapSite(dbSite: any): Site {
    return {
        id: dbSite.id,
        nombre: dbSite.nombre,
        nombre_en: dbSite.nombre_en,
        tipo: dbSite.tipo,
        tipo_en: dbSite.tipo_en,
        lat: dbSite.lat,
        lng: dbSite.lng,
        rating: dbSite.rating,
        visitas: dbSite.visitas,
        logoUrl: dbSite.logo_url,
        image_position: dbSite.image_position,
        descripcion: dbSite.descripcion,
        descripcion_en: dbSite.descripcion_en,
        importancia: dbSite.importancia,
        importancia_en: dbSite.importancia_en,
        datosHistoricos: dbSite.datos_historicos,
        datosHistoricos_en: dbSite.datos_historicos_en,
        datosCuriosos: dbSite.datos_curiosos,
        datosCuriosos_en: dbSite.datos_curiosos_en,
        reconocimientos: dbSite.reconocimientos,
        reconocimientos_en: dbSite.reconocimientos_en,
        image_credit: dbSite.image_credit,
        accessibility_features: dbSite.accessibility_features,
        horario: dbSite.horario,
        horario_en: dbSite.horario_en,
        tarifa: dbSite.tarifa,
        tarifa_en: dbSite.tarifa_en,
        direccion: dbSite.direccion ?? undefined,
        gancho_emocional: dbSite.gancho_emocional ?? undefined,
        gancho_emocional_en: dbSite.gancho_emocional_en ?? undefined,
        por_que_ir: Array.isArray(dbSite.por_que_ir) ? dbSite.por_que_ir : undefined,
        por_que_ir_en: Array.isArray(dbSite.por_que_ir_en) ? dbSite.por_que_ir_en : undefined,
        que_hacer: dbSite.que_hacer ?? undefined,
        que_hacer_en: dbSite.que_hacer_en ?? undefined,
        mejor_momento: dbSite.mejor_momento ?? undefined,
        mejor_momento_en: dbSite.mejor_momento_en ?? undefined,
        ideal_para: Array.isArray(dbSite.ideal_para) ? dbSite.ideal_para : undefined,
        ideal_para_en: Array.isArray(dbSite.ideal_para_en) ? dbSite.ideal_para_en : undefined,
        duracion_sugerida: dbSite.duracion_sugerida ?? undefined,
        duracion_sugerida_en: dbSite.duracion_sugerida_en ?? undefined,
        micro_reto: dbSite.micro_reto ?? undefined,
        micro_reto_en: dbSite.micro_reto_en ?? undefined,
        status: dbSite.status || (dbSite.is_published ? 'published' : 'draft')
    };
}
