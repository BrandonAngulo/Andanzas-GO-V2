import { supabase } from '../lib/supabaseClient';

export interface UserActivity {
    user_id: string;
    last_activity: string | null;
    sessions: number;
    active_days: number;
    games: number;
    routes_started: number;
    stops_visited: number;
    routes_completed: number;
}

/** Actividad por persona (solo administradores; función get_admin_user_activity). */
export const adminActivityService = {
    async getUserActivity(): Promise<{ rows: Map<string, UserActivity>; error: boolean }> {
        const { data, error } = await supabase.rpc('get_admin_user_activity');
        if (error) {
            console.error('Error loading user activity:', error);
            return { rows: new Map(), error: true };
        }
        const rows = new Map<string, UserActivity>();
        for (const r of (data || []) as any[]) {
            rows.set(r.user_id, {
                user_id: r.user_id,
                last_activity: r.last_activity,
                sessions: Number(r.sessions) || 0,
                active_days: Number(r.active_days) || 0,
                games: Number(r.games) || 0,
                routes_started: Number(r.routes_started) || 0,
                stops_visited: Number(r.stops_visited) || 0,
                routes_completed: Number(r.routes_completed) || 0,
            });
        }
        return { rows, error: false };
    },
};

/** «hoy», «ayer», «hace 3 días»… */
export const timeAgoEs = (iso?: string | null): string => {
    if (!iso) return 'sin actividad';
    const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
    if (days <= 0) return 'hoy';
    if (days === 1) return 'ayer';
    if (days < 30) return `hace ${days} días`;
    return `hace ${Math.floor(days / 30)} mes${days >= 60 ? 'es' : ''}`;
};
