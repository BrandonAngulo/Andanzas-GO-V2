import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Hourglass, Map, Share2, Swords, TimerOff, Trophy, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabaseClient';
import { challengeService, type GameChallenge } from '../../services/challenge.service';
import { Button } from '../ui/button';
import { GameScreen } from '../layout/GameScreen';

export const ChallengeVerdict: React.FC<{ challengeId: string; onClose: () => void }> = ({ challengeId, onClose }) => {
    const [challenge, setChallenge] = useState<GameChallenge | null>(null);
    const [challengerUser, setChallengerUser] = useState<any>(null);
    const [challengedUser, setChallengedUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    useEffect(() => {
        let alive = true;
        void (async () => {
            const current = await challengeService.getChallenge(challengeId);
            if (!alive) return;
            if (current) {
                setChallenge(current);
                const [challenger, challenged] = await Promise.all([
                    supabase.from('user_profiles').select('*').eq('id', current.challenger_id).maybeSingle(),
                    current.challenged_id ? supabase.from('user_profiles').select('*').eq('id', current.challenged_id).maybeSingle() : Promise.resolve({ data: null } as any),
                ]);
                if (alive) {
                    setChallengerUser(challenger.data);
                    setChallengedUser(challenged.data);
                }
            }
            if (alive) setLoading(false);
        })();
        return () => { alive = false; };
    }, [challengeId]);

    if (loading) return <CenteredState onClose={onClose} icon={<Trophy className="h-11 w-11 animate-bounce text-primary" />} text="Calculando veredicto…" />;
    if (!challenge) return <CenteredState onClose={onClose} icon={<XCircle className="h-11 w-11 text-destructive" />} text="El veredicto no está disponible." action={<Button onClick={onClose}>Volver</Button>} />;

    if (challenge.status !== 'completed') {
        const message = challenge.status === 'cancelled' ? 'El retador canceló este duelo.'
            : challenge.status === 'expired' ? 'Este duelo venció.'
            : challenge.status === 'awaiting_opponent' ? 'El retador ya jugó. Falta que su rival complete el duelo.'
            : 'El duelo aún no termina.';
        return <CenteredState onClose={onClose} icon={<Hourglass className="h-11 w-11 text-primary" />} text={message} action={<Button onClick={onClose}>Volver</Button>} />;
    }

    const winner: 'challenger' | 'challenged' | 'tie' = !challenge.winner_id ? 'tie' : challenge.winner_id === challenge.challenger_id ? 'challenger' : 'challenged';
    const decidedByForfeit = !!challenge.challenger_forfeited || !!challenge.challenged_forfeited;
    const questionCount = challenge.ruleset?.question_count ?? 10;

    const handleInvite = async () => {
        const text = '¡Terminé un duelo en Andanzas GO! Únete y explora nuestra cultura mientras juegas.';
        try {
            if (navigator.share) await navigator.share({ title: 'Andanzas GO', text, url: window.location.origin });
            else {
                await navigator.clipboard.writeText(`${text}\n\n${window.location.origin}`);
                toast.success('¡Enlace copiado!');
            }
        } catch { /* compartir cancelado */ }
    };

    return <GameScreen onClose={onClose} overline="Veredicto del duelo">
        <div className="flex w-full flex-col space-y-6">
            <div className="text-center">
                <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.6 }} className={`mb-3 inline-grid h-20 w-20 place-items-center rounded-full ring-8 ${decidedByForfeit ? 'bg-destructive/10 text-destructive ring-destructive/5' : 'bg-gold/15 text-warm ring-gold/10'}`}>{decidedByForfeit ? <TimerOff className="h-10 w-10" aria-hidden="true" /> : <Trophy className="h-10 w-10" aria-hidden="true" />}</motion.div>
                <h1 className="text-balance text-display">{winner === 'tie' ? '¡Es un empate!' : '¡Reto concluido!'}</h1>
                <p className="mt-2 px-4 text-label text-muted-foreground">{decidedByForfeit ? 'El tiempo agotado o el abandono decide primero el resultado.' : 'Gana quien más acierta; luego el puntaje y, por último, el menor tiempo.'}</p>
            </div>

            <div className="relative grid grid-cols-2 items-stretch gap-3">
                <PlayerSide label="Retador" user={challengerUser} correct={challenge.challenger_correct} score={challenge.challenger_score} time={challenge.challenger_time_ms} total={questionCount} isWinner={winner === 'challenger'} forfeited={challenge.challenger_forfeited} />
                <span className="absolute left-1/2 top-1/2 z-10 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border bg-card shadow-sm"><Swords className="h-4 w-4" aria-hidden="true" /></span>
                <PlayerSide label="Retado" user={challengedUser} correct={challenge.challenged_correct} score={challenge.challenged_score} time={challenge.challenged_time_ms} total={questionCount} isWinner={winner === 'challenged'} forfeited={challenge.challenged_forfeited} />
            </div>

            <div className="flex flex-col gap-2">
                <Button size="lg" className="w-full" onClick={onClose}><Map className="h-5 w-5" aria-hidden="true" /> Explorar Andanzas GO</Button>
                <Button size="lg" variant="outline" className="w-full" onClick={handleInvite}><Share2 className="h-5 w-5" aria-hidden="true" /> Invitar a más amigos</Button>
            </div>
        </div>
    </GameScreen>;
};

const PlayerSide = ({ label, user, correct, score, time, total, isWinner, forfeited }: { label: string; user: any; correct?: number | null; score?: number | null; time?: number | null; total: number; isWinner: boolean; forfeited?: boolean }) => <div className={`flex flex-col items-center rounded-2xl border-2 p-3 text-center ${isWinner ? 'border-primary bg-accent' : 'border-border bg-card'}`}>
    {forfeited ? <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-1 text-caption font-semibold text-destructive"><TimerOff className="h-3 w-3" aria-hidden="true" /> Ronda no completada</span> : null}
    <div className="mb-2 h-14 w-14 overflow-hidden rounded-full bg-primary">{user?.avatar_url ? <img src={user.avatar_url} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center font-bold text-primary-foreground">{label[0]}</div>}</div>
    <div className="w-full truncate px-2 text-label font-semibold">{label}{isWinner ? ' · ganó' : ''}</div>
    <div className="text-title">{correct ?? 0}<span className="text-caption text-muted-foreground">/{total}</span></div>
    <div className="mb-2 text-caption text-muted-foreground">correctas</div>
    <div className="w-full space-y-1.5 text-caption"><div className="flex items-center justify-between rounded-lg bg-muted p-2"><CheckCircle2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" /><span>{score ?? 0} pts</span></div><div className="flex items-center justify-between rounded-lg bg-muted p-2"><Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" /><span>{Math.round((time || 0) / 1000)}s</span></div></div>
</div>;

const CenteredState = ({ icon, text, action, onClose }: { icon: React.ReactNode; text: string; action?: React.ReactNode; onClose: () => void }) => <GameScreen onClose={onClose} overline="Veredicto del duelo" centered><div className="flex flex-col items-center gap-4 text-center">{icon}<p className="text-heading">{text}</p>{action}</div></GameScreen>;
