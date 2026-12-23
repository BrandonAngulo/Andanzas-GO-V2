import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Check, Sparkles, Building2, Trees, Music, Utensils, Theater, Camera } from 'lucide-react';
import { useI18n } from '../../i18n';
import { cn } from '../../lib/utils';
import { userService, ResidenceType } from '../../services/user.service';
import { countryOptions } from '../../lib/countries';
import { COLOMBIAN_CITIES } from '../../lib/locations';
import { useAuth } from '../../contexts/AuthContext';
import { Combobox } from '../ui/combobox';

import { ArrowRight } from 'lucide-react';

interface OnboardingModalProps {
    isOpen: boolean;
    onClose: () => void;
    isEditing?: boolean;
}

const dismissedKey = (userId: string) => `andanzas.onboarding.dismissed.${userId}`;
/** Quien cierra u omite la bienvenida no vuelve a verla en cada sesión (puede retomarla desde Perfil). */
export const onboardingDismissed = (userId: string): boolean => {
    try { return localStorage.getItem(dismissedKey(userId)) === '1'; } catch { return false; }
};
const markOnboardingDismissed = (userId: string) => {
    try { localStorage.setItem(dismissedKey(userId), '1'); } catch { /* sin almacenamiento: se pregunta de nuevo */ }
};

const INTERESTS = [
    { id: 'museums', label: 'Museos e historia', label_en: 'Museums & History', icon: Building2 },
    { id: 'nature', label: 'Naturaleza y parques', label_en: 'Nature & Parks', icon: Trees },
    { id: 'nightlife', label: 'Salsa y vida nocturna', label_en: 'Salsa & nightlife', icon: Music },
    { id: 'gastronomy', label: 'Gastronomía local', label_en: 'Local Gastronomy', icon: Utensils },
    { id: 'culture', label: 'Arte y cultura', label_en: 'Art & Culture', icon: Theater },
    { id: 'photography', label: 'Fotografía y miradores', label_en: 'Photography & viewpoints', icon: Camera },
];

const TRAVEL_STYLES = [
    { id: 'solo', label: 'Voy por mi cuenta', label_en: 'On my own', description: 'A mi propio ritmo', description_en: 'At my own pace' },
    { id: 'couple', label: 'En pareja', label_en: 'As a couple', description: 'Planes para dos', description_en: 'Plans for two' },
    { id: 'family', label: 'En familia', label_en: 'With family', description: 'Para todas las edades', description_en: 'For all ages' },
    { id: 'group', label: 'Con amigos', label_en: 'With friends', description: 'Planes en grupo', description_en: 'Group plans' },
];

const ACCESSIBILITY_NEEDS = [
    { id: 'mobility', label: 'Movilidad reducida', label_en: 'Reduced mobility' },
    { id: 'visual', label: 'Discapacidad visual', label_en: 'Visual impairment' },
    { id: 'hearing', label: 'Discapacidad auditiva', label_en: 'Hearing impairment' },
    ];

const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose, isEditing = false }) => {
    const { t, language } = useI18n();
    const { user } = useAuth();
    const [step, setStep] = useState(1);
    const totalSteps = 3;

    const [residence, setResidence] = useState<ResidenceType | null>(null);
    const [originCity, setOriginCity] = useState('');
    const [country, setCountry] = useState('');
    const [nationality, setNationality] = useState('');

    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
    const [travelStyle, setTravelStyle] = useState<string | null>(null);
    const [accessibility, setAccessibility] = useState<string[]>([]);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [saveError, setSaveError] = useState(false);

    // Initial load of preferences
    React.useEffect(() => {
        if (isOpen && user) {
            userService.getProfile(user.id).then(profile => {
                if (profile) {
                    if (profile.interests) setSelectedInterests(profile.interests);
                    if (profile.travel_style) setTravelStyle(profile.travel_style);
                    if (profile.accessibility_needs) setAccessibility(profile.accessibility_needs);
                    if (profile.city) setOriginCity(profile.city);
                }
            });
            userService.getPrivateProfile(user.id).then(priv => {
                if (!priv) return;
                if (priv.residence_type) setResidence(priv.residence_type);
                if (priv.country) setCountry(priv.country);
                if (priv.nationality) setNationality(priv.nationality);
            });
        }
        // Al reabrir se empieza desde el primer paso.
        if (isOpen) setStep(1);
    }, [isOpen, user, isEditing]);

    const toggleInterest = (id: string) => {
        setSelectedInterests(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleAccessibility = (id: string) => {
        setAccessibility(prev => (prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]));
    };

    const dismiss = () => {
        if (user && !isEditing) markOnboardingDismissed(user.id);
        onClose();
    };

    const handleNext = () => setStep(prev => Math.min(prev + 1, totalSteps));
    const handleBack = () => setStep(prev => Math.max(prev - 1, 1));

    const handleSave = async () => {
        if (!user) return;
        setIsSubmitting(true);
        setSaveError(false);
        try {
            const isAbroad = residence === 'international_visitor';
            const city = residence === 'local' ? 'Cali' : originCity.trim();
            await userService.updateProfileData(user.id, {
                interests: selectedInterests,
                travel_style: travelStyle,
                accessibility_needs: accessibility,
                ...(residence && city ? { city } : {}),
            });
            if (residence || country || nationality) {
                await userService.savePrivateProfile(user.id, {
                    residence_type: residence,
                    country: isAbroad ? (country || null) : (residence ? 'CO' : null),
                    nationality: nationality || null,
                });
            }
            dismiss();
        } catch (error) {
            console.error("Failed to save preferences", error);
            setSaveError(true);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStepContent = () => {
        switch (step) {
            case 1: {
                const countries = countryOptions(language).map(c => ({ value: c.code, label: c.name }));
                const cities = COLOMBIAN_CITIES.map(c => ({ value: c, label: c }));
                const fieldClass = "flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-10 sm:text-sm";
                const options: { id: ResidenceType; label: string; hint: string }[] = [
                    { id: 'local', label: t('origin.local'), hint: t('origin.localHint') },
                    { id: 'colombia_visitor', label: t('origin.colombiaVisitor'), hint: t('origin.colombiaVisitorHint') },
                    { id: 'international_visitor', label: t('origin.international'), hint: t('origin.internationalHint') },
                ];
                return (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                        {!isEditing && (
                            <div className="flex items-center gap-3 rounded-2xl bg-accent/60 p-3">
                                <img src="/brand/andi/poses/andi-contento.webp" alt="" className="h-14 w-auto shrink-0 object-contain" />
                                <p className="text-sm">
                                    <span className="font-bold">{language === 'es' ? 'Hola, soy Andi.' : "Hi, I'm Andi."}</span>{' '}
                                    {language === 'es' ? 'Tres preguntas rápidas y te muestro primero lo que más te late.' : 'Three quick questions and I will show you what you enjoy first.'}
                                </p>
                            </div>
                        )}
                        <div className="text-center space-y-1">
                            <h3 className="text-xl font-bold text-primary">{t('origin.title')}</h3>
                            <p className="text-sm text-muted-foreground">{t('origin.subtitle')}</p>
                        </div>

                        <div role="radiogroup" aria-label={t('origin.residenceType')} className="grid gap-2">
                            {options.map(opt => (
                                <button
                                    key={opt.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={residence === opt.id}
                                    onClick={() => setResidence(opt.id)}
                                    className={cn(
                                        "flex min-h-[3.25rem] items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                        residence === opt.id ? "border-primary bg-primary/5" : "hover:bg-accent"
                                    )}
                                >
                                    <span>
                                        <span className="block text-sm font-bold">{opt.label}</span>
                                        <span className="block text-xs text-muted-foreground">{opt.hint}</span>
                                    </span>
                                    {residence === opt.id && <Check className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />}
                                </button>
                            ))}
                        </div>

                        {residence === 'colombia_visitor' && (
                            <div className="space-y-1">
                                <label className="text-sm font-medium" htmlFor="onb-city">{t('origin.originCity')}</label>
                                <Combobox
                                    id="onb-city"
                                    value={originCity}
                                    onChange={setOriginCity}
                                    options={cities}
                                    allowFree
                                    placeholder={t('prof.cityExample')}
                                    emptyText={language === 'es' ? 'No está en la lista: escribila tal cual y seguí.' : 'Not in the list: type it as is and continue.'}
                                />
                            </div>
                        )}

                        {residence === 'international_visitor' && (
                            <div className="space-y-3">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium" htmlFor="onb-country">{t('origin.country')}</label>
                                    <Combobox
                                        id="onb-country"
                                        value={country}
                                        onChange={setCountry}
                                        options={countries}
                                        placeholder={language === 'es' ? 'Escribí o elegí un país' : 'Type or choose a country'}
                                        emptyText={language === 'es' ? 'No encontramos ese país' : 'Country not found'}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium" htmlFor="onb-city-abroad">{t('origin.city')}</label>
                                    <input id="onb-city-abroad" className={fieldClass} value={originCity} onChange={e => setOriginCity(e.target.value)} autoComplete="off" />
                                </div>
                            </div>
                        )}

                        {residence && <p className="text-xs text-muted-foreground">{t('origin.private')}</p>}
                    </div>
                );
            }
            case 2:
                return (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="text-center space-y-1">
                            <h3 className="text-xl font-bold text-primary">{language === 'es' ? '¿Qué te gusta?' : 'What do you enjoy?'}</h3>
                            <p className="text-sm text-muted-foreground">{language === 'es' ? 'Elegí los que quieras. Te mostramos todo, pero primero lo que más te late.' : 'Pick as many as you like. We show everything, but what you enjoy most comes first.'}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                            {INTERESTS.map(({ id, label, label_en, icon: Icon }) => {
                                const isSelected = selectedInterests.includes(id);
                                return (
                                    <button
                                        key={id}
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => toggleInterest(id)}
                                        className={cn(
                                            "group relative flex min-h-[6.5rem] flex-col items-center justify-center gap-2 rounded-xl border-2 p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                            isSelected ? "border-primary bg-primary/5" : "border-muted bg-card hover:border-primary/50 hover:bg-accent/50"
                                        )}
                                    >
                                        <span className={cn("rounded-full p-2 transition-colors", isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary")}>
                                            <Icon className="h-6 w-6" aria-hidden="true" />
                                        </span>
                                        <span className={cn("text-center text-sm font-medium", isSelected ? "text-primary" : "text-foreground")}>
                                            {language === 'es' ? label : label_en}
                                        </span>
                                        {isSelected && <span className="absolute right-2 top-2"><Check className="h-4 w-4 rounded-full border border-primary bg-background p-0.5 text-primary" aria-hidden="true" /></span>}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="text-center space-y-1">
                            <h3 className="text-xl font-bold text-primary">{language === 'es' ? 'Para acompañarte mejor' : 'To guide you better'}</h3>
                            <p className="text-sm text-muted-foreground">{language === 'es' ? 'Dos preguntas rápidas, las dos opcionales.' : 'Two quick questions, both optional.'}</p>
                        </div>

                        <fieldset className="space-y-2">
                            <legend className="mb-2 text-sm font-bold">{language === 'es' ? '¿Con quién sueles salir?' : 'Who do you usually go out with?'}</legend>
                            <div className="grid grid-cols-2 gap-2">
                                {TRAVEL_STYLES.map(({ id, label, label_en, description, description_en }) => {
                                    const isSelected = travelStyle === id;
                                    return (
                                        <button
                                            key={id}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => setTravelStyle(isSelected ? null : id)}
                                            className={cn(
                                                "flex min-h-[3.5rem] flex-col rounded-xl border-2 p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                isSelected ? "border-primary bg-primary/5" : "border-muted bg-card hover:border-primary/50 hover:bg-accent/50"
                                            )}
                                        >
                                            <span className={cn("flex items-center justify-between text-sm font-semibold", isSelected ? "text-primary" : "text-foreground")}>
                                                {language === 'es' ? label : label_en}
                                                {isSelected && <Check className="h-4 w-4" aria-hidden="true" />}
                                            </span>
                                            <span className="text-xs text-muted-foreground">{language === 'es' ? description : description_en}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>

                        <fieldset className="space-y-2">
                            <legend className="text-sm font-bold">{language === 'es' ? '¿Algo que debamos tener en cuenta al sugerirte lugares?' : 'Anything we should keep in mind when suggesting places?'}</legend>
                            <p className="text-xs text-muted-foreground">{language === 'es' ? 'Si no aplica, seguí de largo.' : 'If it does not apply, just continue.'}</p>
                            <div className="space-y-2">
                                {ACCESSIBILITY_NEEDS.map(({ id, label, label_en }) => {
                                    const isSelected = accessibility.includes(id);
                                    return (
                                        <button
                                            key={id}
                                            type="button"
                                            role="checkbox"
                                            aria-checked={isSelected}
                                            onClick={() => toggleAccessibility(id)}
                                            className={cn(
                                                "flex min-h-[2.75rem] w-full items-center gap-3 rounded-xl border-2 p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                isSelected ? "border-primary bg-primary/5" : "border-muted bg-card hover:bg-accent/50"
                                            )}
                                        >
                                            <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors", isSelected ? "border-primary bg-primary" : "border-muted-foreground")}>
                                                {isSelected && <Check className="h-3.5 w-3.5 text-primary-foreground" aria-hidden="true" />}
                                            </span>
                                            <span className={cn("text-sm font-medium", isSelected ? "text-foreground" : "text-muted-foreground")}>
                                                {language === 'es' ? label : label_en}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>
                        {saveError && (
                            <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                                {language === 'es' ? 'No pudimos guardar tus respuestas. Revisá tu conexión y volvé a intentar.' : 'We could not save your answers. Check your connection and try again.'}
                            </p>
                        )}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && dismiss()}>
            <DialogContent className="flex h-[96dvh] max-h-[96dvh] max-w-2xl flex-col overflow-hidden rounded-t-[26px] border border-primary/10 bg-background/95 p-4 shadow-2xl backdrop-blur-xl sm:h-auto sm:max-h-[88dvh] sm:rounded-[30px] sm:p-6">
                <DialogHeader className="text-center pb-2 border-b">
                    <div className="mx-auto mb-2 w-fit rounded-full bg-primary/10 p-2.5">
                        <Sparkles className="h-6 w-6 text-primary" />
                    </div>
                    <DialogTitle className="text-xl font-bold">
                        {isEditing
                            ? (language === 'es' ? 'Editar preferencias' : 'Edit preferences')
                            : (language === 'es' ? 'Personalizá tu experiencia' : 'Personalize your experience')}
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        {language === 'es'
                            ? 'Personaliza tus intereses, estilo de viaje y necesidades de accesibilidad.'
                            : 'Customize your interests, travel style, and accessibility needs.'}
                    </DialogDescription>
                    {(
                        <div className="flex justify-center items-center gap-2 mt-4">
                            {[1, 2, 3].map((s) => (
                                <div key={s} className={cn("h-1.5 rounded-full transition-all duration-300", s === step ? "w-8 bg-primary" : s < step ? "w-2 bg-primary/50" : "w-2 bg-muted")} />
                            ))}
                        </div>
                    )}
                </DialogHeader>

                <div className="min-h-0 flex-1 overflow-y-auto px-1 py-3 custom-scrollbar sm:py-4">
                    {renderStepContent()}
                </div>

                <DialogFooter className="mt-auto flex flex-col-reverse items-stretch gap-2 border-t pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-4">
                        <>
                            <Button variant="ghost" onClick={step === 1 ? dismiss : handleBack} disabled={isSubmitting}>
                                {step === 1
                                    ? (isEditing ? (language === 'es' ? 'Cancelar' : 'Cancel') : (language === 'es' ? 'Ahora no' : 'Not now'))
                                    : (language === 'es' ? 'Atrás' : 'Back')}
                            </Button>
                            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                                {step < totalSteps && (
                                    <Button variant="ghost" onClick={handleNext} disabled={isSubmitting}>
                                        {language === 'es' ? 'Omitir' : 'Skip'}
                                    </Button>
                                )}
                                <Button
                                    onClick={step === totalSteps ? handleSave : handleNext}
                                    disabled={isSubmitting}
                                    className="w-full min-w-[140px] sm:w-auto"
                                >
                                    {isSubmitting ? (
                                        <span className="animate-pulse">{language === 'es' ? 'Guardando…' : 'Saving…'}</span>
                                    ) : step === totalSteps ? (
                                        isEditing ? (language === 'es' ? 'Guardar cambios' : 'Save changes') : (language === 'es' ? 'Listo' : 'Done')
                                    ) : (
                                        <>
                                            {language === 'es' ? 'Siguiente' : 'Next'}
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        </>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default OnboardingModal;
