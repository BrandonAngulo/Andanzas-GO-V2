import React, { useState } from 'react';
import { LearnEntry } from '../../types';
import { imagePositionStyle } from '../shared/ImagePositioner';
import { ScrollArea } from '../ui/scroll-area';
import { DetailPane } from '../ui/detail-pane';
import { Button } from '../ui/button';
import { BookOpen, MapPin, ChevronRight, Hash, Sparkles, Footprints, Lightbulb, Library, RefreshCw, CalendarDays, Gamepad2, Lock, LogIn } from 'lucide-react';
import { useI18n } from '../../i18n';
import { getTranslated } from '../../lib/utils';
import { Badge } from '../ui/badge';
import { TextWithLearnLinks } from '../shared/TextWithLearnLinks';
import { Game, gamesService } from '../../services/games.service';
import { PanelBanner } from './shared/PanelBanner';
import { ToolCard } from '../shared/ToolCard';
import { DailyQuestion } from '../views/DailyQuestion';
import { useAuth } from '../../contexts/AuthContext';

interface PaQueSepasPanelProps {
    entries: LearnEntry[];
    onOpenSite?: (siteId: string) => void;
    isLoading?: boolean;
    initialEntryId?: string | null;
    onInitialConsumed?: () => void;
    dictionaryVisible?: boolean;
    onOpenDictionary?: () => void;
    /** Abre el diálogo de inicio de sesión (las historias cerradas se leen completas con cuenta). */
    onRequestAuth?: () => void;
}

const PaQueSepasPanel: React.FC<PaQueSepasPanelProps> = ({ entries, onOpenSite, isLoading, initialEntryId, onInitialConsumed, dictionaryVisible, onOpenDictionary, onRequestAuth }) => {
    const { language } = useI18n();
    const { isAuthenticated } = useAuth();
    const isLocked = (e: LearnEntry) => !isAuthenticated && !e.is_open_sample;
    const openCount = entries.filter(e => e.is_open_sample).length;
    const lockedCount = isAuthenticated ? 0 : entries.length - openCount;
    const [selectedEntry, setSelectedEntry] = useState<LearnEntry | null>(null);
    const selectedLocked = !!selectedEntry && isLocked(selectedEntry);
    const [showDaily, setShowDaily] = useState(false);
    const [relatedGames, setRelatedGames] = useState<Game[]>([]);
    const [factIndex, setFactIndex] = useState(0);
    const storiesRef = React.useRef<HTMLDivElement>(null);

    // Se muestra UN solo dato curioso por historia. El punto de partida rota por
    // día (mismo día = mismo dato), y el usuario puede recorrer el banco de esa
    // historia con "Otro dato". Así aprovechamos mejor la cantidad de datos.
    React.useEffect(() => {
        const total = selectedEntry?.sabias_que?.length ?? 0;
        if (total > 0) {
            const daySeed = Math.floor(Date.now() / 86400000);
            setFactIndex(daySeed % total);
        } else {
            setFactIndex(0);
        }
    }, [selectedEntry]);

    // Al entrar con una entrada objetivo (p. ej. desde un dato curioso), la abre directamente.
    // Si no existe entre las entradas cargadas, se queda en la vista general (fallback).
    React.useEffect(() => {
        if (!initialEntryId) return;
        const found = entries.find(e => e.id === initialEntryId);
        if (found) setSelectedEntry(found);
        onInitialConsumed?.();
    }, [initialEntryId, entries]);

    React.useEffect(() => {
        if (selectedEntry) {
            gamesService.getAllGames().then(allGames => {
                const published = allGames.filter(g => g.status === 'published');
                const related = published.filter(g => g.related_learn_ids?.includes(selectedEntry.id));
                setRelatedGames(related);
            });
        } else {
            setRelatedGames([]);
        }
    }, [selectedEntry]);

    const detailPane = (
        <DetailPane
            open={!!selectedEntry}
            onClose={() => setSelectedEntry(null)}
            title={language === 'es' ? 'Historia' : 'Story'}
        >
            {selectedEntry && (
                <div className="p-4 md:p-6">
                    

                    {selectedEntry.image_url && (
                        <div className="mb-6 h-48 w-full overflow-hidden rounded-2xl bg-muted md:h-64">
                            <img
                                src={selectedEntry.image_url}
                                alt={getTranslated(selectedEntry, 'title', language)}
                                className="h-full w-full object-cover"
                                style={imagePositionStyle(selectedEntry.image_position)}
                            />
                        </div>
                    )}

                    <div className="mb-6 flex flex-wrap gap-2">
                        <Badge variant="secondary">
                            <MapPin className="mr-1 h-3 w-3" aria-hidden="true" /> {selectedEntry.city}
                        </Badge>
                        {selectedEntry.tags?.map(tag => (
                            <Badge key={tag} variant="outline" className="text-muted-foreground">
                                <Hash className="mr-1 h-3 w-3" aria-hidden="true" /> {tag}
                            </Badge>
                        ))}
                    </div>

                    <h2 className="mb-6 text-balance text-display">{getTranslated(selectedEntry, 'title', language)}</h2>

                    <div className={`relative max-w-none space-y-4 ${selectedLocked ? 'max-h-56 overflow-hidden' : ''}`}>
                        {selectedLocked && <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background to-transparent" />}
                        {(getTranslated(selectedEntry, 'content_full', language) as string || getTranslated(selectedEntry, 'content_simple', language) as string || '').split('\n\n').map((paragraph, idx) => (
                            <p key={idx} className="whitespace-pre-wrap text-body leading-relaxed">
                                <TextWithLearnLinks
                                    text={paragraph}
                                    entries={entries}
                                    onNavigate={(entry) => setSelectedEntry(entry)}
                                    currentEntryId={selectedEntry.id}
                                />
                            </p>
                        ))}
                    </div>

                    {selectedLocked && (
                        <section className="mt-2 rounded-2xl border bg-accent p-6 text-center">
                            <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-card text-primary"><Lock className="h-5 w-5" aria-hidden="true" /></span>
                            <h3 className="text-heading">{language === 'es' ? 'Seguí leyendo con tu cuenta' : 'Keep reading with your account'}</h3>
                            <p className="mx-auto mt-1.5 max-w-md text-label text-muted-foreground">
                                {language === 'es'
                                    ? 'Es gratis. Con tu cuenta leés la historia completa, descubrís sus datos curiosos y ponés a prueba lo que aprendiste con la trivia.'
                                    : 'It is free. With your account you read the full story, discover its fun facts and test what you learned with the trivia.'}
                            </p>
                            {onRequestAuth && (
                                <Button className="mt-4 rounded-full px-6" onClick={onRequestAuth}>
                                    <LogIn className="mr-2 h-4 w-4" aria-hidden="true" /> {language === 'es' ? 'Iniciar sesión o registrarme' : 'Log in or sign up'}
                                </Button>
                            )}
                        </section>
                    )}

                    {selectedEntry.sabias_que && selectedEntry.sabias_que.length > 0 && (() => {
                        const facts = (language === 'en' && selectedEntry.sabias_que_en?.length ? selectedEntry.sabias_que_en : selectedEntry.sabias_que)!;
                        const total = facts.length;
                        const current = factIndex % total;
                        return (
                            <section className="mt-8 rounded-2xl border bg-accent p-5">
                                <div className="mb-3 flex items-center justify-between gap-3">
                                    <h3 className="flex items-center gap-2 text-heading text-primary">
                                        <Sparkles className="h-5 w-5" aria-hidden="true" />
                                        {language === 'es' ? '¿Sabías que?' : 'Did you know?'}
                                    </h3>
                                    {total > 1 && (
                                        <Button type="button" size="sm" variant="secondary" onClick={() => setFactIndex(i => (i + 1) % total)}>
                                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> {language === 'es' ? 'Otro dato' : 'Another fact'}
                                        </Button>
                                    )}
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-card text-primary">
                                        <Lightbulb className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                    <p key={current} className="animate-in fade-in text-body leading-relaxed duration-300">
                                        {facts[current]}
                                    </p>
                                </div>
                                {total > 1 && (
                                    <div className="mt-4 flex items-center gap-1.5">
                                        {facts.map((_, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                aria-label={language === 'es' ? `Dato ${idx + 1} de ${total}` : `Fact ${idx + 1} of ${total}`}
                                                aria-current={idx === current}
                                                onClick={() => setFactIndex(idx)}
                                                className={`h-1.5 rounded-full transition-all ${idx === current ? 'w-5 bg-primary' : 'w-1.5 bg-primary/30 hover:bg-primary/50'}`}
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>
                        );
                    })()}

                    {!selectedLocked && relatedGames.length > 0 && (
                        <section className="mt-8 rounded-2xl border bg-card p-5">
                            <h3 className="mb-4 flex items-center gap-2 text-heading text-primary">
                                <Gamepad2 className="h-5 w-5" aria-hidden="true" />
                                {language === 'es' ? 'Ponete a prueba' : 'Test yourself'}
                            </h3>
                            <div className="space-y-2">
                                {relatedGames.map(g => (
                                    <button
                                        key={g.id}
                                        type="button"
                                        className="flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={() => window.dispatchEvent(new CustomEvent('open-game', { detail: { gameId: g.id } }))}
                                    >
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-label font-semibold">{g.title}</span>
                                            <span className="block text-caption text-muted-foreground">{g.description}</span>
                                        </span>
                                        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}

                    {(selectedEntry.site_ids?.length ?? 0) > 0 && onOpenSite && (
                        <section className="mt-8 rounded-2xl border bg-accent p-7 text-center">
                            <h4 className="mb-2 text-heading">{language === 'es' ? 'Vivilo vos mismo' : 'Experience it yourself'}</h4>
                            <p className="mx-auto mb-5 max-w-md text-body text-muted-foreground">
                                {(language === 'en' && selectedEntry.cta_en) || selectedEntry.cta || (language === 'es' ? 'Esta historia cobra vida en uno de nuestros sitios recomendados.' : 'This story comes to life at one of our recommended places.')}
                            </p>
                            <Button
                                size="lg"
                                className="rounded-full px-8"
                                onClick={() => {
                                    const targetId = selectedEntry.site_ids?.[0];
                                    if (targetId) onOpenSite(targetId);
                                }}
                            >
                                {language === 'es' ? 'Ver lugar relacionado' : 'See related place'} <ChevronRight className="h-5 w-5" aria-hidden="true" />
                            </Button>
                        </section>
                    )}
                </div>
            )}
        </DetailPane>
    );

    return (
        <ScrollArea className="h-full">
            {detailPane}
            <div className="mx-auto max-w-[92rem] p-4 md:p-5">
                <div className="mb-5">
                    <h2 className="text-display">{language === 'es' ? 'Historias y saberes' : 'Stories'}</h2>
                    <p className="mt-1 text-label text-muted-foreground">{language === 'es' ? 'Relatos, personajes y claves para entender lo que ves mientras andás.' : 'Stories, people and keys to understand what you see as you walk.'}</p>
                </div>

                {lockedCount > 0 && (
                    <div className="mb-5 flex flex-col gap-3 rounded-2xl bg-accent/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-label">
                            {language === 'es'
                                ? <>Estás viendo <strong>{openCount} de {entries.length}</strong> historias completas. Con tu cuenta (es gratis) desbloqueás las otras {lockedCount}.</>
                                : <>You are viewing <strong>{openCount} of {entries.length}</strong> full stories. With your (free) account you unlock the other {lockedCount}.</>}
                        </p>
                        {onRequestAuth && (
                            <Button size="sm" className="shrink-0 self-start rounded-full sm:self-auto" onClick={onRequestAuth}>
                                <LogIn className="mr-1.5 h-4 w-4" aria-hidden="true" /> {language === 'es' ? 'Iniciar sesión' : 'Log in'}
                            </Button>
                        )}
                    </div>
                )}

                <div ref={storiesRef} className="grid scroll-mt-6 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                    {entries.map(entry => (
                        <button
                            key={entry.id}
                            type="button"
                            onClick={() => setSelectedEntry(entry)}
                            className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                            {entry.image_url && (
                                <div className="relative h-44 overflow-hidden bg-muted">
                                    <img
                                        src={entry.image_url}
                                        alt=""
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                        style={imagePositionStyle(entry.image_position)}
                                    />
                                </div>
                            )}

                            <div className="flex flex-1 flex-col p-5">
                                <p className="mb-2 inline-flex items-center gap-1.5 text-caption font-semibold text-primary">
                                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {entry.city}
                                </p>
                                <h3 className="text-heading transition-colors group-hover:text-primary">
                                    {getTranslated(entry, 'title', language)}
                                </h3>
                                <p className="mt-2 line-clamp-3 flex-1 text-label text-muted-foreground">
                                    {(getTranslated(entry, 'content_full', language) as string || getTranslated(entry, 'content_simple', language) as string || '').split('\n\n')[0]}
                                </p>

                                <div className="mt-4 flex items-center justify-between gap-2 border-t pt-4">
                                    <div className="flex flex-wrap gap-1.5">
                                        {entry.tags?.slice(0, 2).map(tag => (
                                            <span key={tag} className="rounded-full bg-muted px-2.5 py-0.5 text-caption text-muted-foreground">{tag}</span>
                                        ))}
                                    </div>
                                    <span className="inline-flex shrink-0 items-center gap-1 text-label font-semibold text-primary">
                                        {isLocked(entry) && <Lock className="mr-0.5 h-3.5 w-3.5 text-muted-foreground" aria-label={language === 'es' ? 'Con cuenta' : 'Account required'} />}
                                        Leer <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                                    </span>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                        <div className="mb-6 flex gap-4">
                            <Footprints className="h-12 w-12 animate-[bounce_2s_infinite_-1s] text-primary" aria-hidden="true" />
                            <Footprints className="mt-8 h-12 w-12 scale-x-[-1] animate-[bounce_2s_infinite] text-primary" aria-hidden="true" />
                        </div>
                        <p className="animate-pulse text-heading text-foreground">Andando por las calles...</p>
                        <p className="mt-1 text-label">Recopilando historias y saberes</p>
                    </div>
                ) : entries.length === 0 ? (
                    <div className="py-20 text-center text-muted-foreground">
                        <BookOpen className="mx-auto mb-4 h-12 w-12 opacity-30" aria-hidden="true" />
                        <p>No hay historias disponibles aún para esta ciudad.</p>
                    </div>
                ) : null}
            </div>
        </ScrollArea>
    );
};

export default PaQueSepasPanel;
