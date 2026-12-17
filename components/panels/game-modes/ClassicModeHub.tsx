import React, { useEffect, useState } from 'react';
import { Brain, Coins, Gem, Globe2, Heart, HelpCircle, Loader2, Play, RotateCcw, Sparkles, Target, Trophy } from 'lucide-react';
import { gamesService, type Game, type GameModeSessionSummary } from '../../../services/games.service';
import { Button } from '../../ui/button';
import { InfoTooltip } from '../../ui/tooltip';
import { ModeLobbyShell } from './ModeLobbyShell';
import { useLiveEconomy } from '../../../hooks/useLiveEconomy';

import { useI18n } from '../../../i18n';
interface Props {
    game: Game;
    onClose: () => void;
    onPlay: () => void;
}

export const ClassicModeHub: React.FC<Props> = ({ game, onClose, onPlay }) => {
    const { t, language } = useI18n();
    const numLocale = language === 'es' ? 'es-CO' : 'en-US';
    const [summary, setSummary] = useState<GameModeSessionSummary | null>(null);
    const { economy } = useLiveEconomy();
    const [questionCount, setQuestionCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;
        void Promise.allSettled([
            gamesService.getMyGameModeSummary(game.id, 'clasica'),
            gamesService.getPublishedQuestionCount(game.id),
        ]).then(([modeSummary, published]) => {
            if (!alive) return;
            if (modeSummary.status === 'fulfilled') setSummary(modeSummary.value);
            if (published.status === 'fulfilled') setQuestionCount(published.value);
        }).finally(() => {
            if (alive) setLoading(false);
        });
        return () => { alive = false; };
    }, [game.id]);

    const perRound = game.questions_per_match || 15;
    const overallAccuracy = summary && summary.total_answered > 0
        ? Math.round((summary.total_correct / summary.total_answered) * 100)
        : 0;

    return <ModeLobbyShell eyebrow={t('mode.eyebrow')} title={t('classic.title')} subtitle={t('classic.subtitle')} onClose={onClose}>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(19rem,0.65fr)]">
            <div className="space-y-3">
                <section className="relative overflow-hidden rounded-[1.6rem] bg-gradient-to-br from-[#063f46] via-[#08705d] to-[#17a875] px-5 py-5 text-white shadow-xl sm:px-7 sm:py-6">
                    <Globe2 className="absolute -right-9 -top-12 h-56 w-56 text-white/[0.07]" />
                    <div className="relative z-10 grid items-center gap-3 sm:grid-cols-[1fr_9rem]">
                        <div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.16em] text-amber-950"><Sparkles className="h-3 w-3" /> {t('classic.fullBank')}</span>
                            <h2 className="mt-2 text-3xl font-black leading-none sm:text-4xl">{t('classic.oneRound')}<br />{t('classic.wholeBank')}</h2>
                            <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">{t('classic.mixDesc')}</p>
                        </div>
                        <img src="/brand/andi/andi-app-mark-512.png" alt={t('classic.andiAlt')} className="mx-auto hidden h-32 w-32 rounded-full object-cover shadow-2xl ring-4 ring-white/20 sm:block" />
                    </div>
                </section>

                <section className="grid grid-cols-3 gap-2">
                    <Rule icon={<Target />} value={String(perRound)} label={t('mode.questions')} />
                    <Rule icon={<Brain />} value={questionCount ? questionCount.toLocaleString(numLocale) : '—'} label={t('classic.inBank')} />
                    <Rule icon={<RotateCcw />} value={t('classic.always')} label={t('classic.canRepeat')} />
                </section>

                <section className="rounded-2xl border border-emerald-900/10 bg-white/90 p-3 shadow-sm">
                    <div className="flex items-center justify-between gap-2"><div><p className="text-[8px] font-black uppercase tracking-[0.16em] text-emerald-700">{t('mode.howItWorks')}</p><h3 className="text-sm font-black">{t('classic.clearRules')}</h3></div><HelpCircle className="h-5 w-5 text-emerald-600" /></div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                        <Copy title={t('classic.ownPace')} body={t('classic.ownPaceBody')} />
                        <Copy title={t('classic.scoreByHits')} body={t('classic.scoreByHitsBody')} />
                        <Copy title={t('classic.learnAnswering')} body={t('classic.learnAnsweringBody')} />
                    </div>
                </section>
            </div>

            <aside className="space-y-3">
                <section className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-lg">
                    <div className="flex items-center justify-between"><div><p className="text-[8px] font-black uppercase tracking-[0.16em] text-emerald-700">{t('classic.history')}</p><h3 className="text-lg font-black">{t('classic.bestRun')}</h3></div>{loading ? <Loader2 className="h-5 w-5 animate-spin text-emerald-600" /> : <Trophy className="h-6 w-6 text-amber-500" />}</div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                        <Metric value={loading ? '…' : String(summary?.completed || 0)} label={t('mode.completed')} />
                        <Metric value={loading ? '…' : (summary?.best_score || 0).toLocaleString(numLocale)} label={t('mode.bestScore')} />
                        <Metric value={loading ? '…' : `${overallAccuracy}%`} label={t('mode.totalAccuracy')} />
                        <Metric value={loading ? '…' : String(summary?.best_streak || 0)} label={t('mode.bestStreak')} />
                    </div>
                    {!loading && !summary?.completed ? <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[10px] leading-relaxed text-amber-900">{t('classic.historyEmpty')}</p> : null}
                </section>

                <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
                    <div className="flex items-center justify-between gap-2"><div><p className="text-[8px] font-black uppercase tracking-wide text-emerald-700">{t('mode.realResources')}</p><h3 className="text-sm font-black text-emerald-950">{t('mode.balance')}</h3></div><InfoTooltip title={t('classic.resourcesTitle')} body={t('classic.resourcesBody')}><button type="button" aria-label={t('mode.howResourcesWork')} className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-emerald-700 shadow"><HelpCircle className="h-4 w-4" /></button></InfoTooltip></div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                        <Balance icon={<Coins />} value={loading ? '…' : String(economy?.coins ?? '—')} label={t('mode.coins')} color="amber" />
                        <Balance icon={<Gem />} value={loading ? '…' : String(economy?.gems ?? '—')} label={t('mode.gems')} color="cyan" />
                        <Balance icon={<Heart />} value={loading ? '…' : economy ? `${economy.lives}/${economy.max_lives}` : '—'} label={t('mode.lives')} color="rose" />
                    </div>
                    <p className="mt-2 text-center text-[9px] font-semibold text-emerald-800/70">{t('classic.freeEntry')}</p>
                </section>

                <Button onClick={onPlay} className="h-12 w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-black text-white shadow-lg hover:from-emerald-500 hover:to-teal-500">{t('classic.start')} <Play className="ml-2 h-4 w-4 fill-current" /></Button>
                <p className="text-center text-[9px] text-slate-500">{game.title} · {t('classic.variedSelection')}</p>
            </aside>
        </div>
    </ModeLobbyShell>;
};

const Rule = ({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) => <div className="rounded-xl border border-emerald-900/10 bg-white px-2 py-3 text-center shadow-sm"><span className="mx-auto flex h-6 w-6 items-center justify-center text-emerald-600 [&>svg]:h-5 [&>svg]:w-5">{icon}</span><strong className="mt-1 block truncate text-sm font-black text-[#073c43]">{value}</strong><span className="block text-[7px] font-black uppercase tracking-wide text-slate-500">{label}</span></div>;
const Copy = ({ title, body }: { title: string; body: string }) => <div className="rounded-xl bg-emerald-50/70 px-3 py-2"><strong className="block text-[11px] text-emerald-950">{title}</strong><p className="mt-0.5 text-[9px] leading-relaxed text-slate-600">{body}</p></div>;
const Metric = ({ value, label }: { value: string; label: string }) => <div className="rounded-xl bg-slate-50 px-2 py-2.5 text-center"><strong className="block truncate text-lg font-black text-[#073c43]">{value}</strong><span className="text-[7px] font-black uppercase tracking-wide text-slate-500">{label}</span></div>;

const BALANCE_TONES = { amber: 'bg-amber-100 text-amber-700', cyan: 'bg-emerald-100 text-emerald-700', rose: 'bg-rose-100 text-rose-700' } as const;
const Balance = ({ icon, value, label, color }: { icon: React.ReactNode; value: string; label: string; color: keyof typeof BALANCE_TONES }) => <div className="rounded-xl bg-white p-2 text-center shadow-sm"><span className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full [&>svg]:h-4 [&>svg]:w-4 ${BALANCE_TONES[color]}`}>{icon}</span><strong className="mt-1 block truncate text-xs font-black text-emerald-950">{value}</strong><span className="block text-[7px] font-black uppercase text-emerald-700/70">{label}</span></div>;
