import { supabase } from '../lib/supabaseClient';

/**
 * «Tu recorrido»: reconocimiento personal por verbo (recorrer, aprender, participar, jugar).
 * Solo lee filas propias (todas con RLS por usuario) y no escribe nada.
 */

export type RecorridoVerb = 'recorrer' | 'aprender' | 'participar' | 'jugar';

export interface RecorridoData {
  /** Lunes de esta semana (00:00, hora de Colombia) como ISO. */
  weekStartIso: string;
  recorrer: { routesCompleted: number; routesInProgress: number; stopsVisited: number };
  aprender: { wordsDiscovered: number; wordStreak: number; topicsPracticed: number; topicsMastered: number };
  participar: { submissions: number };
  jugar: { sessions: number; correctAnswers: number; bestStreak: number };
  /** Acciones que dieron XP desde el lunes, por verbo. */
  week: Record<RecorridoVerb, number>;
  weekXp: number;
}

const COLOMBIA_OFFSET_HOURS = 5; // UTC-5 todo el año

/** Lunes 00:00 hora de Colombia, devuelto como instante UTC. */
export function startOfWeekColombia(now: Date = new Date()): Date {
  const local = new Date(now.getTime() - COLOMBIA_OFFSET_HOURS * 3600_000);
  const day = (local.getUTCDay() + 6) % 7; // lunes = 0
  const mondayLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - day);
  return new Date(mondayLocal + COLOMBIA_OFFSET_HOURS * 3600_000);
}

/** Verbo que reconoce cada tipo de acción verificada en el servidor. */
export function verbForSource(sourceType: string | null | undefined): RecorridoVerb | null {
  switch (sourceType) {
    case 'route_stop':
    case 'route_challenge':
    case 'route_challenge_manual':
    case 'route_complete':
      return 'recorrer';
    case 'app_activity':
      return 'aprender';
    case 'review':
    case 'favorite':
      return 'participar';
    case 'game_session':
      return 'jugar';
    default:
      return null;
  }
}

const MASTERED_AT = 0.8;

export const recorridoService = {
  async get(userId: string): Promise<RecorridoData | null> {
    if (!userId) return null;
    const weekStart = startOfWeekColombia();

    const [tx, routes, word, topics, sessions, subs] = await Promise.all([
      supabase.from('economy_transactions').select('source_type, amount').eq('user_id', userId).eq('currency', 'profile_xp').gt('amount', 0).gte('created_at', weekStart.toISOString()),
      supabase.from('user_route_progress').select('status, visited_stop_ids').eq('user_id', userId),
      supabase.from('user_word_of_day').select('total_claims, current_streak').eq('user_id', userId).maybeSingle(),
      supabase.from('user_topic_mastery').select('attempts, mastery').eq('user_id', userId),
      supabase.from('game_sessions').select('correct_answers, max_correct_streak').eq('user_id', userId).eq('status', 'completed').gt('answered_questions', 0),
      supabase.from('content_submissions').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    ]);

    const failed = [tx, routes, word, topics, sessions, subs].find((r) => r.error);
    if (failed?.error) {
      console.error('Error cargando «Tu recorrido»:', failed.error);
      return null;
    }

    const week: Record<RecorridoVerb, number> = { recorrer: 0, aprender: 0, participar: 0, jugar: 0 };
    let weekXp = 0;
    for (const row of tx.data ?? []) {
      weekXp += Number(row.amount) || 0;
      const verb = verbForSource(row.source_type);
      if (verb) week[verb] += 1;
    }

    const routeRows = routes.data ?? [];
    const topicRows = topics.data ?? [];
    const sessionRows = sessions.data ?? [];

    return {
      weekStartIso: weekStart.toISOString(),
      recorrer: {
        routesCompleted: routeRows.filter((r) => r.status === 'completed').length,
        routesInProgress: routeRows.filter((r) => r.status === 'in_progress').length,
        stopsVisited: routeRows.reduce((sum, r) => sum + (Array.isArray(r.visited_stop_ids) ? r.visited_stop_ids.length : 0), 0),
      },
      aprender: {
        wordsDiscovered: word.data?.total_claims ?? 0,
        wordStreak: word.data?.current_streak ?? 0,
        topicsPracticed: topicRows.filter((r) => (r.attempts ?? 0) > 0).length,
        topicsMastered: topicRows.filter((r) => Number(r.mastery) >= MASTERED_AT).length,
      },
      participar: { submissions: subs.count ?? 0 },
      jugar: {
        sessions: sessionRows.length,
        correctAnswers: sessionRows.reduce((sum, r) => sum + (r.correct_answers ?? 0), 0),
        bestStreak: sessionRows.reduce((max, r) => Math.max(max, r.max_correct_streak ?? 0), 0),
      },
      week,
      weekXp,
    };
  },
};
