import React, { useState, useEffect } from 'react';
import { ArrowLeft, Compass, Filter, Map as MapIcon, Route as RouteIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { useI18n } from '../../i18n';
import { cn } from '../../lib/utils';

export const TUTORIAL_SEEN_KEY = 'hasSeenAppTutorial_v1';
/** Se emite al cerrar el tutorial para que otras piezas (aviso de privacidad) esperen su turno. */
export const TUTORIAL_CLOSED_EVENT = 'andanzas:tutorial-closed';

interface TutorialStep {
    title: { es: string; en: string };
    description: { es: string; en: string };
    icon?: React.ElementType;
}

const STEPS: TutorialStep[] = [
    {
        title: { es: '¡Bienvenido a Andanzas GO!', en: 'Welcome to Andanzas GO!' },
        description: {
            es: 'Descubre el patrimonio cultural de Cali de una manera interactiva y divertida. Tu mapa vivo te espera.',
            en: "Discover Cali's cultural heritage in an interactive and fun way. Your live map awaits.",
        },
    },
    {
        title: { es: 'Explora el Mapa Vivo', en: 'Explore the Live Map' },
        description: {
            es: 'Navega por el mapa e interactúa con los marcadores para ver información rápida de museos, teatros y parques.',
            en: 'Navigate the map and interact with markers to see quick info about museums, theaters, and parks.',
        },
        icon: Compass,
    },
    {
        title: { es: 'Filtra tus Intereses', en: 'Filter Your Interests' },
        description: {
            es: 'Usa el botón de filtros en el mapa para encontrar exactamente lo que buscas: salsa, arte, naturaleza y más.',
            en: "Use the filter button on the map to find exactly what you're looking for: salsa, art, nature, and more.",
        },
        icon: Filter,
    },
    {
        title: { es: 'Explora Rutas', en: 'Explore Routes' },
        description: {
            es: 'Inicia rutas guiadas, haz check-in en los sitios y gana puntos mientras subes de nivel.',
            en: 'Start guided routes, check in at sites, and earn points as you level up.',
        },
        icon: RouteIcon,
    },
];

/** Hecho no está en STEPS para no reordenar textos: mapa como respaldo del icono. */
const FALLBACK_ICON = MapIcon;

export function AppTutorialModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const { language } = useI18n();
    const es = language === 'es';

    useEffect(() => {
        let seen = false;
        try {
            seen = !!localStorage.getItem(TUTORIAL_SEEN_KEY);
        } catch {
            /* sin almacenamiento: se muestra una vez por sesión */
        }
        if (seen) return;
        // Pequeña espera para que la app termine de montar antes de interrumpir.
        const timer = setTimeout(() => setIsOpen(true), 1500);
        return () => clearTimeout(timer);
    }, []);

    const handleClose = () => {
        try {
            localStorage.setItem(TUTORIAL_SEEN_KEY, 'true');
        } catch {
            /* noop */
        }
        setIsOpen(false);
        window.dispatchEvent(new Event(TUTORIAL_CLOSED_EVENT));
    };

    const last = currentStep === STEPS.length - 1;
    const step = STEPS[currentStep];
    const Icon = step.icon ?? FALLBACK_ICON;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent showCloseButton={false} className="max-w-md overflow-hidden p-0 sm:max-w-md">
                {/* Escena: tinta de marca, un solo foco visual por paso */}
                <div
                    key={`${currentStep}-hero`}
                    className="relative flex h-48 items-center justify-center overflow-hidden bg-ink animate-in fade-in-0 duration-300"
                    aria-hidden="true"
                >
                    <div className="absolute -left-14 -top-14 h-44 w-44 rounded-full bg-primary/25 blur-2xl" />
                    <div className="absolute -bottom-16 -right-10 h-44 w-44 rounded-full bg-warm/20 blur-2xl" />
                    {currentStep === 0 ? (
                        <img
                            src="/brand/andi/andi-frontal-512-transparent-v2.png"
                            alt=""
                            className="relative h-40 w-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.35)]"
                        />
                    ) : (
                        <span className="relative grid h-24 w-24 place-items-center rounded-3xl border border-white/15 bg-white/10 text-ink-foreground">
                            <Icon className="h-11 w-11" strokeWidth={1.75} />
                        </span>
                    )}
                </div>

                <div className="px-6 pb-6 pt-6 text-center sm:px-8">
                    <div key={`${currentStep}-text`} className="space-y-2 animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
                        <DialogTitle className="text-balance text-title">{es ? step.title.es : step.title.en}</DialogTitle>
                        <p className="mx-auto max-w-[19rem] text-body text-muted-foreground">
                            {es ? step.description.es : step.description.en}
                        </p>
                    </div>

                    <div className="mt-6 flex justify-center" role="group" aria-label={es ? 'Pasos del tutorial' : 'Tutorial steps'}>
                        {STEPS.map((_, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => setCurrentStep(idx)}
                                aria-label={es ? `Ir al paso ${idx + 1}` : `Go to step ${idx + 1}`}
                                aria-current={idx === currentStep ? 'step' : undefined}
                                className="grid h-6 w-6 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <span
                                    className={cn(
                                        'h-2 rounded-full transition-all duration-300',
                                        idx === currentStep ? 'w-6 bg-primary' : 'w-2 bg-muted-foreground/30'
                                    )}
                                />
                            </button>
                        ))}
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3">
                        <div className="w-24 text-left">
                            {!last && (
                                <Button variant="ghost" onClick={handleClose} className="-ml-3 text-muted-foreground">
                                    {es ? 'Saltar' : 'Skip'}
                                </Button>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            {currentStep > 0 && (
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                                    aria-label={es ? 'Atrás' : 'Back'}
                                    className="rounded-full"
                                >
                                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                                </Button>
                            )}
                            <Button onClick={() => (last ? handleClose() : setCurrentStep((s) => s + 1))} className="min-w-[8.5rem] rounded-full">
                                {last ? (es ? '¡Comenzar!' : 'Get started!') : es ? 'Siguiente' : 'Next'}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
