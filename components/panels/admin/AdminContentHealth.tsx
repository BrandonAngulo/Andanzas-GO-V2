import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Loader2, RefreshCw, AlertTriangle } from 'lucide-react';
import { supabase } from '../../../lib/supabaseClient';
import { Button } from '../../ui/button';

type HealthTab = 'sitios' | 'eventos' | 'rutas' | 'noticias' | 'legal';

interface HealthCheck {
    id: string;
    group: string;
    label: string;
    hint: string;
    tab: HealthTab;
    items: { id: string; name: string }[];
}

interface Props {
    onGo: (tab: HealthTab) => void;
}

const blank = (v: unknown) => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');

/**
 * «Salud del contenido»: lo publicado que está incompleto (sin foto, sin inglés, sin fuente…).
 * Solo lee; cada tarjeta lleva a la sección donde se corrige.
 */
export const AdminContentHealth: React.FC<Props> = ({ onGo }) => {
    const [checks, setChecks] = useState<HealthCheck[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [open, setOpen] = useState<string | null>(null);

    const load = useCallback(async () => {
        setChecks(null);
        setError(null);
        try {
            const nowIso = new Date().toISOString();
            const [sites, events, routes, challenges, news, legal] = await Promise.all([
                supabase.from('sites').select('id,nombre,nombre_en,descripcion_en,logo_url,por_que_ir,lat,lng').eq('status', 'published'),
                supabase.from('events').select('id,titulo,titulo_en,descripcion_en,img,source_url,verified_at').eq('status', 'published').gte('fecha', nowIso),
                supabase.from('routes').select('id,nombre,nombre_en,descripcion_en,image_url,puntos,justificaciones,gamificacion,completion_status').eq('is_published', true),
                supabase.from('route_challenges').select('route_id'),
                supabase.from('feed_items').select('id,titulo,titulo_en,contenido_en').eq('status', 'published'),
                supabase.from('legal_documents').select('id,title,content_markdown').eq('status', 'published'),
            ]);
            const failed = [sites, events, routes, challenges, news, legal].find(r => r.error);
            if (failed?.error) throw failed.error;

            const result: HealthCheck[] = [];
            const push = (c: Omit<HealthCheck, 'items'>, items: { id: string; name: string }[]) => result.push({ ...c, items });

            const S = sites.data || [];
            const sName = (s: any) => ({ id: String(s.id), name: s.nombre });
            // Una foto «de stock» o la misma en varios sitios no es la foto del lugar.
            const photoUses = new Map<string, number>();
            S.forEach(s => { if (!blank(s.logo_url)) photoUses.set(s.logo_url, (photoUses.get(s.logo_url) || 0) + 1); });
            const noOwnPhoto = (s: any) => blank(s.logo_url) || /images\.unsplash\.com/i.test(s.logo_url) || (photoUses.get(s.logo_url) || 0) > 1;
            push({ id: 's-foto', group: 'Sitios publicados', label: 'Sin foto propia (vacía, de stock o repetida)', hint: 'La imagen no corresponde al lugar: se ve genérica en tarjetas y fichas.', tab: 'sitios' }, S.filter(noOwnPhoto).map(sName));
            push({ id: 's-en', group: 'Sitios publicados', label: 'Sin descripción en inglés', hint: 'Quien use la app en inglés lee el texto en español.', tab: 'sitios' }, S.filter(s => blank(s.descripcion_en)).map(sName));
            push({ id: 's-por', group: 'Sitios publicados', label: 'Sin «por qué ir»', hint: 'Alimenta las recomendaciones y el recorrido de Hoy.', tab: 'sitios' }, S.filter(s => !Array.isArray(s.por_que_ir) || s.por_que_ir.length === 0).map(sName));
            push({ id: 's-geo', group: 'Sitios publicados', label: 'Sin coordenadas', hint: 'No aparecen en el mapa.', tab: 'sitios' }, S.filter(s => s.lat == null || s.lng == null).map(sName));

            const E = events.data || [];
            const eName = (e: any) => ({ id: String(e.id), name: e.titulo });
            push({ id: 'e-img', group: 'Eventos próximos', label: 'Sin imagen', hint: 'La agenda muestra un marcador gris.', tab: 'eventos' }, E.filter(e => blank(e.img)).map(eName));
            push({ id: 'e-en', group: 'Eventos próximos', label: 'Sin título o descripción en inglés', hint: 'Se muestra en español a quien use la app en inglés.', tab: 'eventos' }, E.filter(e => blank(e.titulo_en) || blank(e.descripcion_en)).map(eName));
            push({ id: 'e-src', group: 'Eventos próximos', label: 'Sin fuente del dato', hint: 'No se puede comprobar fecha y lugar.', tab: 'eventos' }, E.filter(e => blank(e.source_url)).map(eName));
            push({ id: 'e-ver', group: 'Eventos próximos', label: 'Sin fecha de verificación', hint: 'Conviene confirmar horarios antes del evento.', tab: 'eventos' }, E.filter(e => blank(e.verified_at)).map(eName));

            const R = routes.data || [];
            const withChallenges = new Set((challenges.data || []).map((c: any) => c.route_id));
            const rName = (r: any) => ({ id: String(r.id), name: r.nombre });
            push({ id: 'r-reto', group: 'Rutas publicadas', label: 'Sin retos', hint: 'La ruta se recorre sin ninguna actividad por parada.', tab: 'rutas' }, R.filter(r => r.completion_status !== 'content_only' && !withChallenges.has(r.id) && !(Array.isArray(r.gamificacion) && r.gamificacion.length > 0)).map(rName));
            push({ id: 'r-just', group: 'Rutas publicadas', label: 'Textos por parada que no coinciden con las paradas', hint: 'Debe haber una explicación por cada parada.', tab: 'rutas' }, R.filter(r => (r.puntos?.length || 0) > 0 && (!Array.isArray(r.justificaciones) || r.justificaciones.length !== r.puntos.length)).map(rName));
            push({ id: 'r-img', group: 'Rutas publicadas', label: 'Sin imagen', hint: 'La tarjeta de la ruta queda sin portada.', tab: 'rutas' }, R.filter(r => blank(r.image_url)).map(rName));
            push({ id: 'r-en', group: 'Rutas publicadas', label: 'Sin nombre o descripción en inglés', hint: 'Se muestra en español a quien use la app en inglés.', tab: 'rutas' }, R.filter(r => blank(r.nombre_en) || blank(r.descripcion_en)).map(rName));

            const N = news.data || [];
            push({ id: 'n-en', group: 'Noticias publicadas', label: 'Sin inglés', hint: 'Se muestra en español a quien use la app en inglés.', tab: 'noticias' }, N.filter(n => blank(n.titulo_en) || blank(n.contenido_en)).map(n => ({ id: String(n.id), name: n.titulo || '(sin título)' })));

            const L = legal.data || [];
            push({ id: 'l-ph', group: 'Documentos legales', label: 'Con texto pendiente entre corchetes', hint: 'Quedó un marcador por completar, por ejemplo [Nombre legal].', tab: 'legal' }, L.filter(d => /\[[^\]]{3,}\]/.test(d.content_markdown || '')).map(d => ({ id: String(d.id), name: d.title })));

            setChecks(result);
        } catch (e: any) {
            console.error('Salud del contenido:', e);
            setError(e?.message || 'No se pudo revisar el contenido.');
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    if (error) {
        return (
            <div className="rounded-xl border bg-background p-4 text-sm">
                <p className="text-destructive">No se pudo revisar el contenido: {error}</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={load}>Reintentar</Button>
            </div>
        );
    }
    if (!checks) {
        return <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Revisando el contenido…</div>;
    }

    const pending = checks.filter(c => c.items.length > 0).length;
    const groups = Array.from(new Set(checks.map(c => c.group)));

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-4">
                <div>
                    <h3 className="text-lg font-bold">Salud del contenido</h3>
                    <p className="text-sm text-muted-foreground">
                        {pending === 0 ? 'Todo lo publicado está completo.' : `${pending} de ${checks.length} revisiones tienen pendientes. Solo cuenta lo que ya está publicado.`}
                    </p>
                </div>
                <Button variant="outline" size="sm" onClick={load}><RefreshCw className="mr-2 h-3.5 w-3.5" /> Volver a revisar</Button>
            </div>

            {groups.map(group => (
                <section key={group} className="rounded-xl border bg-background p-4 shadow-sm">
                    <h4 className="mb-3 border-b pb-2 text-sm font-bold uppercase tracking-wide text-primary">{group}</h4>
                    <ul className="divide-y">
                        {checks.filter(c => c.group === group).map(c => {
                            const ok = c.items.length === 0;
                            const expanded = open === c.id;
                            return (
                                <li key={c.id} className="py-2.5">
                                    <div className="flex items-start gap-3">
                                        {ok
                                            ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                                            : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />}
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold">
                                                {c.label}
                                                <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${ok ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`}>
                                                    {ok ? 'Al día' : c.items.length}
                                                </span>
                                            </p>
                                            <p className="text-xs text-muted-foreground">{c.hint}</p>
                                            {!ok && expanded && (
                                                <ul className="mt-2 max-h-56 space-y-1 overflow-y-auto rounded-lg bg-muted/40 p-2 text-xs">
                                                    {c.items.map(i => <li key={i.id} className="truncate" title={i.name}>{i.name}</li>)}
                                                </ul>
                                            )}
                                        </div>
                                        {!ok && (
                                            <div className="flex shrink-0 items-center gap-1">
                                                <Button variant="ghost" size="sm" onClick={() => setOpen(expanded ? null : c.id)} aria-expanded={expanded}>
                                                    {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                                    <span className="sr-only">{expanded ? 'Ocultar lista' : 'Ver lista'}</span>
                                                </Button>
                                                <Button variant="outline" size="sm" onClick={() => onGo(c.tab)}>Ir a corregir</Button>
                                            </div>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </div>
    );
};
