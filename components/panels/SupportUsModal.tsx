import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeading } from '../ui/dialog';
import { Button } from '../ui/button';
import { Heart, Share2, Star, Copy, Check, Users, MapPin, Handshake, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { institutionalService } from '../../services/institutional.service';

import { useI18n } from '../../i18n';
interface SupportUsModalProps {
    isOpen: boolean;
    onClose: () => void;
    /** Puente hacia el formulario de alianzas (organizaciones, instituciones, creadores). */
    onOpenAlliances?: () => void;
}

interface PaymentAccount {
    id: 'nequi' | 'daviplata';
    label: string;
    number: string;
}

/** Un número solo se muestra si es plausible: evita publicar vacíos o valores de ejemplo. */
const isUsableNumber = (value: string | undefined): value is string => {
    const digits = (value || '').replace(/\D/g, '');
    return digits.length >= 7 && !/^(\d)\1+$/.test(digits) && digits !== '3000000000';
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <section className="space-y-2.5">
        <h4 className="type-overline text-muted-foreground">{title}</h4>
        {children}
    </section>
);

const InfoRow: React.FC<{ icon: React.ElementType; title: string; text: string }> = ({ icon: Icon, title, text }) => (
    <div className="flex items-start gap-3 rounded-xl bg-muted p-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-card text-primary">
            <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
            <p className="text-label font-semibold">{title}</p>
            <p className="text-caption text-muted-foreground">{text}</p>
        </div>
    </div>
);

export function SupportUsModal({ isOpen, onClose, onOpenAlliances }: SupportUsModalProps) {
    const { t } = useI18n();
    const [accounts, setAccounts] = useState<PaymentAccount[]>([]);
    const [copied, setCopied] = useState<string | null>(null);

    // Las cuentas viven en institutional_content (editables en Admin → Institucional).
    // Mientras estén vacías, el aporte económico no se muestra.
    useEffect(() => {
        if (!isOpen) return;
        let active = true;
        institutionalService.getAllContent().then((rows) => {
            if (!active) return;
            const byId = Object.fromEntries(rows.map((r) => [r.id, r.content_text]));
            const found: PaymentAccount[] = [];
            if (isUsableNumber(byId.support_nequi)) found.push({ id: 'nequi', label: 'Nequi', number: byId.support_nequi.trim() });
            if (isUsableNumber(byId.support_daviplata)) found.push({ id: 'daviplata', label: 'Daviplata', number: byId.support_daviplata.trim() });
            setAccounts(found);
        });
        return () => {
            active = false;
        };
    }, [isOpen]);

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Andanzas GO',
                    text: t('support.descubriYEnamoratefcb'),
                    url: window.location.origin,
                });
            } catch {
                /* la persona canceló: no es un error */
            }
        } else {
            toast.error(t('support.tuNavegadorNodf3'));
        }
    };

    const copyNumber = async (account: PaymentAccount) => {
        try {
            await navigator.clipboard.writeText(account.number);
            setCopied(account.id);
            setTimeout(() => setCopied(null), 2000);
            toast.success(t('support.numeroCopiadof04'));
        } catch {
            toast.error(t('support.noPudimosCopiara1c'));
        }
    };

    let step = 0;
    const next = () => `${++step}. `;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent pane className="max-w-md">
                <DialogHeading icon={Heart} title={t('support.apoyaAAndanzasd63')} description={t('support.andanzasGoCrece2b7')} />

                <div className="space-y-6">
                    {accounts.length > 0 && (
                        <Section title={`${next()}${t('support.economic')}`}>
                            <div className="grid gap-2">
                                {accounts.map((account) => (
                                    <button
                                        key={account.id}
                                        type="button"
                                        onClick={() => copyNumber(account)}
                                        className="flex w-full items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <span>
                                            <span className="block text-label font-semibold">{account.label}</span>
                                            <span className="block font-mono text-label tabular-nums text-muted-foreground">{account.number}</span>
                                        </span>
                                        <span className="flex items-center gap-1.5 text-caption font-semibold text-primary">
                                            {copied === account.id ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                                            {copied === account.id ? t('support.copiado928') : t('support.copiar081')}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </Section>
                    )}

                    <Section title={`${next()}${t('support.spread')}`}>
                        <Button onClick={handleShare} variant="secondary" className="w-full">
                            <Share2 className="h-4 w-4" aria-hidden="true" /> {t('support.compartirConAmigosc60')}
                        </Button>
                    </Section>

                    <Section title={`${next()}${t('support.enrichMap')}`}>
                        <div className="grid gap-2">
                            <InfoRow icon={Star} title={t('support.resenasYFotos275')} text={t('support.compartiTusVivencias7f4')} />
                            <InfoRow icon={MapPin} title={t('support.sugiereYCorrigea00')} text={t('support.proponLugaresQue395')} />
                        </div>
                    </Section>

                    <Section title={`${next()}${t('support.talent')}`}>
                        <InfoRow icon={Users} title={t('support.voluntariadoYCreacion86a')} text={t('support.queresSerGuiaf93')} />
                    </Section>

                    {onOpenAlliances && (
                        <Section title={`${next()}${t('support.alliances')}`}>
                            <button
                                type="button"
                                onClick={onOpenAlliances}
                                className="flex w-full items-center gap-3 rounded-xl border border-primary/30 bg-accent p-3 text-left transition-colors hover:bg-accent/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-card text-primary">
                                    <Handshake className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <span className="flex-1">
                                    <span className="block text-label font-semibold">{t('support.representasUnaOrganizacionb24')}</span>
                                    <span className="block text-caption text-muted-foreground">{t('support.colaboracionInstitucionesCreacion651')}</span>
                                </span>
                                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            </button>
                        </Section>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
