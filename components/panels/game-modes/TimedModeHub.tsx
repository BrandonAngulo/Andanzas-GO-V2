import React, { useEffect, useState } from 'react';
import {
    CheckCircle2,
    Clock3,
    Coins,
    Gauge,
    Gem,
    Heart,
    HelpCircle,
    Loader2,
    Play,
    ShieldAlert,
    Sparkles,
    Timer,
    Zap,
} from 'lucide-react';
import { gamesService, type Game, type GameModeSessionSummary } from '../../../services/games.service';
import type { GameModifier } from '../../../services/modifier.service';
import { Button } from '../../ui/button';
import { useLiveEconomy } from '../../../hooks/useLiveEconomy';
import { InfoTooltip } from '../../ui/tooltip';
import { ModeLobbyShell } from './ModeLobbyShell';

import { useI18n } from '../../../i18n';
interface Props {
    game: Game;
    modifier: GameModifier | null;
    onClose: () => void;
    onPlay: () => void;
}

const explainModifier = (modifier: GameModifier, t: (key: string, options?: Record<string, string | number>) => string) => {
    const effects: string[] = [];
    if (modifier.config.time_scale && modifier.config.time_scale !== 1) {
        const percent = Math.round(Math.abs(1 - modifier.config.time_scale) * 100);
        effects.push(modifier.config.time_scale < 1 ? t('timed.lessTime', { percent }) : t('timed.moreTime', { percent }));
    }
    if (modifier.config.score_multiplier && modifier.config.score_multiplier !== 1) {
        effects.push(t('timed.scoreMult', { n: modifier.config.score_multiplier }));
    }
    if (modifier.config.force_mechanic === 'sudden_death') effects.push(t('timed.suddenDeath'));
    if (modifier.config.force_mechanic === 'lives') effects.push(t('timed.withLives'));
    if (modifier.config.force_mechanic === 'multiplier') effects.push(t('timed.multiplier'));
    if (modifier.config.force_mechanic === 'safe_zones') effects.push(t('timed.safeZones'));
    return effects.join(' ') || modifier.description;
};

export const TimedModeHub: React.FC<Props> = ({ game, modifier, onClose, onPlay }) => {
    const { t, language } = useI18n();
    const numLocale = language === 'es' ? 'es-CO' : 'en-US';
    const { economy, loadingEconomy } = useLiveEconomy();
    const [summary, setSummary] = useState<GameModeSessionSummary | null>(null);

    useEffect(() => {
        let alive = true;
        void Promise.allSettled([
            gamesService.getMyGameModeSummary(game.id, 'contrarreloj'),
        ]).then(([summaryResult]) => {
            if (!alive) return;
            if (summaryResult.status === 'fulfilled') setSummary(summaryResult.value);
        });
        return () => { alive = false; };
    }, [game.id]);

    return <ModeLobbyShell
        eyebrow={t('mode.eyebrow')}
        title={t('play.timed')}
        subtitle={t('timed.subtitle')}
        onClose={onClose}
    >
        <section className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#063b5b] via-[#0879a5] to-[#19b8c8] p-5 text-white shadow-xl sm:p-7">
            <Timer className="absolute -right-10 -top-12 h-64 w-64 text-white/[0.07]" />
            <div className="relative z-10 grid items-center gap-5 sm:grid-cols-[1fr_17rem]">
                <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-200 px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.16em] text-emerald-950"><Zap className="h-3 w-3 fill-current" /> {t('timed.speedPrecision')}</span>
                    <h2 className="mt-3 text-3xl font-black sm:text-5xl">{t('timed.twoMinutes')}<br />{t('timed.oneTry')}</h2>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">{t('timed.intro')}</p>
                </div>
                <div className="relative mx-auto flex h-48 w-48 items-center justify-center rounded-full border-[10px] border-white/15 bg-black/15 shadow-2xl backdrop-blur sm:h-56 sm:w-56">
                    <div className="absolute inset-3 rounded-full border border-emerald-200/30" />
                    <Clock3 className="absolute top-7 h-6 w-6 text-emerald-200" />
                    <strong className="text-5xl font-black tracking-tight">2:00</strong>
                    <span className="absolute bottom-8 text-[8px] font-black uppercase tracking-[0.2em] text-white/60">{t('timed.totalTimeCap')}</span>
                </div>
            </div>
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
            <section className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-5">
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-emerald-700">{t('timed.roundRules')}</p>
                <h3 className="mt-1 text-xl font-black">{t('timed.whatToKnow')}</h3>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                    <Rule icon={<Timer />} value="2 min" label={t('mode.totalTime')} />
                    <Rule icon={<Gauge />} value="15" label={t('timed.maxQuestions')} />
                    <Rule icon={<ShieldAlert />} value="1 error" label={t('timed.endsRound')} />
                </div>
                <div className="mt-4 rounded-xl bg-emerald-50 p-3">
                    <div className="flex gap-2"><Sparkles className="h-4 w-4 shrink-0 text-emerald-600" /><div><p className="text-[9px] font-black uppercase tracking-wide text-emerald-700">{t('timed.andiTip')}</p><p className="mt-0.5 text-xs leading-relaxed text-slate-600">{t('timed.andiTipBody')}</p></div></div>
                </div>
            </section>

            <aside className="space-y-3">
                {modifier ? (
                    <div className="rounded-2xl border border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 p-4 shadow-sm">
                        <div className="flex gap-3">
                            <span className="rounded-xl bg-amber-400 p-2 text-amber-950"><Zap className="h-5 w-5" /></span>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2"><p className="text-[8px] font-black uppercase tracking-[0.16em] text-orange-700">{t('timed.weeklyRule')}</p><InfoButton title={t('timed.whatIsRule')} body={t('timed.whatIsRuleBody')} /></div>
                                <h3 className="font-black">{modifier.label}</h3>
                                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">{modifier.description}</p>
                                <p className="mt-2 rounded-lg bg-white/70 px-2.5 py-2 text-[10px] font-semibold leading-relaxed text-orange-900"><span className="font-black">{t('timed.inThisRound')}</span> {explainModifier(modifier, t)}</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                        <div className="flex gap-3"><span className="rounded-xl bg-emerald-500 p-2 text-white"><CheckCircle2 className="h-5 w-5" /></span><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="text-[8px] font-black uppercase tracking-[0.16em] text-emerald-700">{t('timed.thisWeek')}</p><InfoButton title={t('timed.normalRules')} body={t('timed.normalRulesBody')} /></div><h3 className="font-black text-emerald-950">{t('timed.playNormal')}</h3><p className="mt-1 text-[11px] text-emerald-900/70">{t('timed.playNormalBody')}</p></div></div>
                    </div>
                )}

                <section className="rounded-2xl border border-emerald-200 bg-white p-3 shadow-sm">
                    <p className="text-[8px] font-black uppercase tracking-[0.16em] text-emerald-700">{t('timed.history')}</p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                        <HistoryMetric value={loadingEconomy ? '…' : String(summary?.completed || 0)} label={t('mode.completed')} />
                        <HistoryMetric value={loadingEconomy ? '…' : (summary?.best_score || 0).toLocaleString(numLocale)} label={t('mode.bestScore')} />
                        <HistoryMetric value={loadingEconomy ? '…' : `${summary?.best_accuracy || 0}%`} label={t('mode.bestAccuracy')} />
                    </div>
                    {!loadingEconomy && !summary?.completed ? <p className="mt-2 text-center text-[9px] text-slate-500">{t('timed.historyEmpty')}</p> : null}
                </section>

                <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-center justify-between gap-2"><div><p className="text-[9px] font-black uppercase tracking-wide text-emerald-800">{t('timed.resources')}</p><h3 className="text-sm font-black text-emerald-950">{t('timed.resourcesSub')}</h3></div>{loadingEconomy ? <Loader2 className="h-5 w-5 animate-spin text-emerald-600" /> : <Sparkles className="h-5 w-5 text-emerald-600" />}</div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                        <ResourceChip icon={<Coins />} value={loadingEconomy ? '…' : economy ? String(economy.coins) : '—'} label={t('mode.coinsCap')} title={t('mode.coinsCap')} body={t('timed.coinsBody')} color="amber" />
                        <ResourceChip icon={<Gem />} value={loadingEconomy ? '…' : economy ? String(economy.gems) : '—'} label={t('mode.gemsCap')} title={t('mode.gemsCap')} body={t('timed.gemsBody')} color="cyan" />
                        <ResourceChip icon={<Heart />} value={loadingEconomy ? '…' : economy ? `${economy.lives}/${economy.max_lives}` : '—'} label={t('mode.livesCap')} title={t('mode.livesCap')} body={`${t('timed.livesBody')}${economy ? ` ${t('timed.livesEvery', { hours: Math.round(economy.life_recharge_minutes / 60) })}` : ''}. ${t('timed.livesNoCost')}`} color="rose" />
                    </div>
                    <p className="mt-2 text-center text-[9px] font-semibold text-emerald-800/75">{t('timed.freePlay')}</p>
                    {!loadingEconomy && !economy && <p className="mt-1 text-center text-[9px] text-slate-500">{t('timed.signInHint')}</p>}
                </section>

                <Button onClick={onPlay} className="h-12 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-500 font-black text-white shadow-lg hover:from-emerald-400 hover:to-emerald-400">{t('timed.start')} <Play className="ml-2 h-4 w-4 fill-current" /></Button>
                <p className="text-center text-[9px] text-slate-500">{game.title} · {t('timed.variedQuestions')}</p>
            </aside>
        </div>
    </ModeLobbyShell>;
};

const Rule = ({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) => (
    <div className="rounded-xl bg-emerald-50 p-3 text-center text-emerald-900"><span className="mx-auto flex h-7 w-7 items-center justify-center [&>svg]:h-5 [&>svg]:w-5">{icon}</span><strong className="mt-1 block text-lg font-black leading-none">{value}</strong><span className="mt-1 block text-[8px] uppercase tracking-wide text-emerald-700/70">{label}</span></div>
);

const HistoryMetric = ({ value, label }: { value: string; label: string }) => <div className="rounded-xl bg-emerald-50 px-2 py-2 text-center"><strong className="block truncate text-sm font-black text-emerald-950">{value}</strong><span className="block truncate text-[7px] font-black uppercase tracking-wide text-emerald-700/70">{label}</span></div>;

const InfoButton = ({ title, body }: { title: string; body: string }) => (
    <InfoTooltip title={title} body={body}>
        <button type="button" aria-label={title} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current/15 bg-white/70 text-current transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-current/30"><HelpCircle className="h-4 w-4" /></button>
    </InfoTooltip>
);

const RESOURCE_COLORS = {
    amber: 'border-amber-200 hover:border-amber-400 focus:ring-amber-400 [&_.resource-icon]:bg-amber-100 [&_.resource-icon]:text-amber-600 group-hover:[&_.resource-icon]:bg-amber-500',
    cyan: 'border-emerald-200 hover:border-emerald-400 focus:ring-emerald-400 [&_.resource-icon]:bg-emerald-100 [&_.resource-icon]:text-emerald-600 group-hover:[&_.resource-icon]:bg-emerald-500',
    rose: 'border-rose-200 hover:border-rose-400 focus:ring-rose-400 [&_.resource-icon]:bg-rose-100 [&_.resource-icon]:text-rose-600 group-hover:[&_.resource-icon]:bg-rose-500',
} as const;

const ResourceChip = ({ icon, value, label, title, body, color }: { icon: React.ReactNode; value: string; label: string; title: string; body: string; color: keyof typeof RESOURCE_COLORS }) => (
    <InfoTooltip title={title} body={body}>
        <button type="button" aria-label={`${title}: ${body}`} className={`group min-w-0 rounded-xl border bg-white px-1.5 py-2.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 ${RESOURCE_COLORS[color]}`}>
            <span className="resource-icon mx-auto flex h-8 w-8 items-center justify-center rounded-full transition group-hover:text-white [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
            <strong className="mt-1.5 block truncate text-[11px] font-black text-emerald-950">{value}</strong>
            <span className="block truncate text-[7px] font-black uppercase tracking-wide text-emerald-700/70">{label}</span>
        </button>
    </InfoTooltip>
);
