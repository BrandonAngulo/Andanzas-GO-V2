import React, { useEffect, useState } from 'react';
import { challengeService, GameChallenge } from '../../services/challenge.service';
import { gamesService } from '../../services/games.service';
import { Button } from '../ui/button';
import { Swords, Trophy, Clock, XCircle, ArrowRight, Info } from 'lucide-react';
import { GameScreen } from '../layout/GameScreen';
import { openHashRoute } from '../../lib/navigation';
import { motion } from 'framer-motion';
import GameInstructionsDialog from '../shared/GameInstructionsDialog';

import { useI18n } from '../../i18n';
export const ChallengeLobby: React.FC<{ challengeId: string; onClose: () => void; onAccept: (gameId: string, challengeId: string) => void; isAuthenticated?: boolean }> = ({ challengeId, onClose, onAccept, isAuthenticated = true }) => {
    const { t } = useI18n();
    const [challenge, setChallenge] = useState<GameChallenge | null>(null);
    const [game, setGame] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showInstructions, setShowInstructions] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            const c = await challengeService.getChallenge(challengeId);
            if (c) {
                setChallenge(c);
                const g = await gamesService.getGameById(c.game_id);
                setGame(g);
            }
            setLoading(false);
        };
        load();
    }, [challengeId]);

    if (loading) {
        return (
            <GameScreen onClose={onClose} overline={t('challenge.overline')} centered>
                <div className="flex animate-pulse flex-col items-center text-center">
                    <Swords className="mb-4 h-12 w-12 animate-bounce text-primary" aria-hidden="true" />
                    <p className="text-heading">{t('challenge.loading')}</p>
                </div>
            </GameScreen>
        );
    }

    if (!challenge || !game) {
        return (
            <GameScreen onClose={onClose} overline={t('challenge.overline')} centered>
                <div className="rounded-3xl border bg-card p-6 text-center">
                    <XCircle className="mx-auto mb-4 h-12 w-12 text-destructive" aria-hidden="true" />
                    <h1 className="mb-2 text-title">{t('challenge.notFound')}</h1>
                    <p className="mb-6 text-label text-muted-foreground">{t('challenge.badLink')}</p>
                    <Button onClick={onClose} className="w-full">{t('challenge.backHome')}</Button>
                </div>
            </GameScreen>
        );
    }

    if (challenge.status === 'completed') {
        return (
            <GameScreen onClose={onClose} overline={t('challenge.overline')} centered>
                <div className="rounded-3xl border bg-card p-6 text-center">
                    <Trophy className="mx-auto mb-4 h-12 w-12 text-warm" aria-hidden="true" />
                    <h1 className="mb-2 text-title">{t('challenge.alreadyDone')}</h1>
                    <p className="mb-6 text-label text-muted-foreground">{t('challenge.alreadyDoneBody')}</p>
                    <Button onClick={() => openHashRoute(`#/challenge/${challenge.id}/verdict`)} className="mb-3 w-full">{t('challenge.seeResults')}</Button>
                    <Button variant="outline" onClick={onClose} className="w-full">{t('challenge.backHome')}</Button>
                </div>
            </GameScreen>
        );
    }

    return (
        <GameScreen onClose={onClose} overline={t('challenge.received')} centered>
            <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
                <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-accent text-primary ring-8 ring-accent/50">
                    <Swords className="h-10 w-10" aria-hidden="true" />
                </div>

                <h1 className="mb-2 text-balance text-display">{t('challenge.youWereChallenged')}</h1>
                <p className="mb-6 text-body text-muted-foreground">
                    {t('challenge.intro')}
                </p>

                <div className="mb-6 flex items-center gap-3 rounded-2xl border bg-card p-4 text-left">
                    <div className="min-w-0 flex-1">
                        <p className="type-overline text-primary">{t('challenge.gameToPlay')}</p>
                        <p className="line-clamp-2 text-heading">{game.title}</p>
                        <p className="mt-1 flex items-center gap-1 text-caption text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {t('challenge.quickGame')}
                        </p>
                    </div>
                    <Button variant="ghost" size="icon" className="shrink-0 text-primary" onClick={() => setShowInstructions(true)} aria-label={t('play.howToPlay')}>
                        <Info className="h-5 w-5" aria-hidden="true" />
                    </Button>
                </div>

                <div className="space-y-3">
                    <Button size="lg" className="w-full" onClick={() => onAccept(game.id, challenge.id)}>
                        {isAuthenticated ? t('challenge.accept') : t('challenge.createAccount')} <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </Button>
                    <Button variant="outline" size="lg" className="w-full" onClick={onClose}>{t('challenge.notNow')}</Button>
                </div>
            </motion.div>

            {showInstructions && (
                <GameInstructionsDialog 
                    open={showInstructions}
                    onOpenChange={setShowInstructions}
                    game={game}
                />
            )}
        </GameScreen>
    );
};
