import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { userService } from '../../../services/user.service';
import { adminActivityService, UserActivity } from '../../../services/adminActivity.service';
import { UserProfile } from '../../../types';
import { Button } from '../../ui/button';

interface Person { profile: UserProfile; a: UserActivity | undefined }

/**
 * Embudo de la prueba controlada: registro → vuelve otro día → juega → empieza una ruta →
 * visita una parada → completa una ruta. Se calcula con la actividad por persona.
 */
export const AdminEmbudo: React.FC = () => {
    const [people, setPeople] = useState<Person[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [onlyGuests, setOnlyGuests] = useState(false);

    const load = useCallback(async () => {
        setPeople(null);
        const [profiles, activity] = await Promise.all([userService.getAllProfilesAdmin(), adminActivityService.getUserActivity()]);
        setFailed(activity.error);
        setPeople(profiles.map(profile => ({ profile, a: activity.rows.get(profile.id) })));
    }, []);

    useEffect(() => { load(); }, [load]);

    const data = useMemo(() => {
        const all = (people || []).filter(p => !onlyGuests || (p.profile.role !== 'admin' && p.profile.role !== 'editor'));
        const n = all.length;
        const steps = [
            { label: 'Se registraron', n },
            { label: 'Volvieron otro día', n: all.filter(p => (p.a?.active_days ?? 0) >= 2).length },
            { label: 'Jugaron al menos una partida', n: all.filter(p => (p.a?.games ?? 0) >= 1).length },
            { label: 'Empezaron una ruta', n: all.filter(p => (p.a?.routes_started ?? 0) >= 1).length },
            { label: 'Visitaron una parada', n: all.filter(p => (p.a?.stops_visited ?? 0) >= 1).length },
            { label: 'Completaron una ruta', n: all.filter(p => (p.a?.routes_completed ?? 0) >= 1).length },
        ];
        const weekAgo = Date.now() - 7 * 86_400_000;
        const eligible = all.filter(p => p.profile.created_at && new Date(p.profile.created_at).getTime() <= weekAgo);
        const stillActive = eligible.filter(p => p.a?.last_activity && p.profile.created_at
            && new Date(p.a.last_activity).getTime() >= new Date(p.profile.created_at).getTime() + 7 * 86_400_000);
        const active7 = all.filter(p => p.a?.last_activity && new Date(p.a.last_activity).getTime() >= weekAgo).length;
        return { steps, eligible: eligible.length, stillActive: stillActive.length, active7, n };
    }, [people, onlyGuests]);

    if (!people) return <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Calculando el embudo…</div>;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-4">
                <div>
                    <h3 className="text-lg font-bold">Embudo de la prueba</h3>
                    <p className="text-sm text-muted-foreground">Cuántas personas llegan a cada paso, de las que se registraron.</p>
                </div>
                <div className="flex items-center gap-3">
                    <label className="flex cursor-pointer items-center gap-2 text-sm">
                        <input type="checkbox" checked={onlyGuests} onChange={e => setOnlyGuests(e.target.checked)} className="h-4 w-4 accent-primary" />
                        Sin el equipo (admin y editor)
                    </label>
                    <Button variant="outline" size="sm" onClick={load}><RefreshCw className="mr-2 h-3.5 w-3.5" /> Actualizar</Button>
                </div>
            </div>

            {failed && <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">No se pudo leer la actividad por persona. Falta la función de actividad en la base de datos; los pasos de abajo no son confiables.</div>}

            <div className="space-y-2 rounded-xl border bg-background p-4 shadow-sm">
                {data.steps.map((s, i) => {
                    const pct = data.n ? Math.round((s.n / data.n) * 100) : 0;
                    return (
                        <div key={s.label}>
                            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                                <span className="font-medium">{i + 1}. {s.label}</span>
                                <span><strong>{s.n}</strong> <span className="text-xs text-muted-foreground">({pct}%)</span></span>
                            </div>
                            <div className="h-3 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${s.label}: ${s.n} de ${data.n}`}>
                                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-background p-4">
                    <p className="text-xs text-muted-foreground">Activas en los últimos 7 días</p>
                    <p className="text-2xl font-black">{data.active7} <span className="text-sm font-medium text-muted-foreground">de {data.n}</span></p>
                </div>
                <div className="rounded-xl border bg-background p-4">
                    <p className="text-xs text-muted-foreground">Siguen activas pasados 7 días desde su registro</p>
                    <p className="text-2xl font-black">{data.stillActive} <span className="text-sm font-medium text-muted-foreground">de {data.eligible}</span></p>
                    <p className="mt-1 text-xs text-muted-foreground">Solo cuenta a quienes se registraron hace 7 días o más.</p>
                </div>
            </div>
        </div>
    );
};
