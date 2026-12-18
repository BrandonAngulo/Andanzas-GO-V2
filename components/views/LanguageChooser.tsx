import React, { useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../ui/dialog';
import { useI18n } from '../../i18n';
import { cn } from '../../lib/utils';

export const LANGUAGE_KEY = 'andanzas_lang';
/** Se emite cuando la persona elige idioma, para que el tutorial y demás avisos esperen su turno. */
export const LANGUAGE_CHOSEN_EVENT = 'andanzas:language-chosen';

export const hasChosenLanguage = (): boolean => {
    try {
        const saved = localStorage.getItem(LANGUAGE_KEY);
        return saved === 'es' || saved === 'en';
    } catch {
        return true; // sin almacenamiento no insistimos
    }
};

const suggestedLanguage = (): 'es' | 'en' => {
    try {
        return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
    } catch {
        return 'es';
    }
};

const OPTIONS: { code: 'es' | 'en'; name: string; hint: string; suggested: string }[] = [
    { code: 'es', name: 'Español', hint: 'Vivir Andanzas GO en español', suggested: 'Sugerido' },
    { code: 'en', name: 'English', hint: 'Experience Andanzas GO in English', suggested: 'Suggested' },
];

/**
 * Primera pantalla de la app: pregunta en los dos idiomas con cuál querés vivir la experiencia.
 * Aparece una sola vez (hasta que existe `andanzas_lang`) y no necesita cuenta.
 */
export function LanguageChooser() {
    const { setLanguage } = useI18n();
    const [open, setOpen] = useState(() => !hasChosenLanguage());
    const suggested = suggestedLanguage();

    const choose = (code: 'es' | 'en') => {
        setLanguage(code);
        setOpen(false);
        window.dispatchEvent(new Event(LANGUAGE_CHOSEN_EVENT));
    };

    return (
        <Dialog open={open} onOpenChange={() => { /* obligatorio: se cierra solo al elegir */ }}>
            <DialogContent showCloseButton={false} className="max-w-md gap-5 p-6 sm:max-w-md">
                <div className="flex flex-col items-center gap-3 text-center">
                    <img
                        src="/brand/andi/andi-frontal-512-transparent-v2.png"
                        alt=""
                        className="h-24 w-auto object-contain drop-shadow-md"
                    />
                    <DialogTitle className="flex items-center gap-2 text-title">
                        <Globe className="h-5 w-5 text-primary" aria-hidden="true" />
                        Elegí tu idioma · Choose your language
                    </DialogTitle>
                    <DialogDescription>
                        ¿Con cuál querés vivir Andanzas GO? · Which one would you like to use?
                    </DialogDescription>
                </div>

                <div className="grid gap-3">
                    {OPTIONS.map(opt => (
                        <button
                            key={opt.code}
                            type="button"
                            onClick={() => choose(opt.code)}
                            className={cn(
                                'flex items-center justify-between gap-3 rounded-2xl border bg-card p-4 text-left shadow-sm transition-colors',
                                'hover:border-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                suggested === opt.code && 'border-primary/60'
                            )}
                        >
                            <span>
                                <span className="block text-heading">{opt.name}</span>
                                <span className="block text-label text-muted-foreground">{opt.hint}</span>
                            </span>
                            {suggested === opt.code && (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-caption font-semibold text-primary">
                                    <Check className="h-3 w-3" aria-hidden="true" />
                                    {opt.suggested}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                <p className="text-center text-caption text-muted-foreground">
                    Podés cambiarlo cuando quieras en Configuración · You can change it anytime in Settings
                </p>
            </DialogContent>
        </Dialog>
    );
}
