import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeading } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Handshake, Building2, Palette, FlaskConical, Sparkles, ArrowLeft, Send, Loader2, CheckCircle2, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { alliancesService } from '../../services/alliances.service';
import { AllianceType } from '../../types';

import { useI18n } from '../../i18n';
interface AlliancesModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ALLIANCE_TYPES: { id: AllianceType; label: string; description: string; icon: React.ElementType }[] = [
    { id: 'colaboracion', label: 'alliance.collab', description: 'alliance.collabDesc', icon: Handshake },
    { id: 'institucional', label: 'alliance.inst', description: 'alliance.instDesc', icon: Building2 },
    { id: 'creacion', label: 'alliance.creation', description: 'alliance.creationDesc', icon: Palette },
    { id: 'investigacion', label: 'alliance.research', description: 'alliance.researchDesc', icon: FlaskConical },
    { id: 'otra', label: 'alliance.other', description: 'alliance.otherDesc', icon: Sparkles },
];

export function AlliancesModal({ isOpen, onClose }: AlliancesModalProps) {
    const { t } = useI18n();
    const [selectedType, setSelectedType] = useState<AllianceType | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);
    const [form, setForm] = useState({ contact_name: '', organization: '', contact_email: '', contact_phone: '', message: '' });

    const reset = () => { setSelectedType(null); setDone(false); setForm({ contact_name: '', organization: '', contact_email: '', contact_phone: '', message: '' }); };
    const handleClose = () => { onClose(); setTimeout(reset, 200); };

    const activeType = ALLIANCE_TYPES.find(t => t.id === selectedType);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedType) return;
        if (!form.contact_name.trim() || !form.contact_email.trim() || !form.message.trim()) {
            toast.error(t('alliance.completaTuNombred11'));
            return;
        }
        setSubmitting(true);
        try {
            await alliancesService.createRequest({
                alliance_type: selectedType,
                contact_name: form.contact_name.trim(),
                organization: form.organization.trim() || undefined,
                contact_email: form.contact_email.trim(),
                contact_phone: form.contact_phone.trim() || undefined,
                message: form.message.trim(),
            });
            setDone(true);
        } catch (err) {
            toast.error(t('alliance.noFuePosible13d'));
        } finally {
            setSubmitting(false);
        }
    };

    const chip = 'grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-primary';

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent pane className="max-w-lg">
                <DialogHeading icon={Handshake} title={t('alliance.alianzasAndanzasGoa84')} description={t('alliance.construyamosCiudadJuntosd3a')} />

                {done ? (
                    <div className="flex flex-col items-center gap-3 py-6 text-center">
                        <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-primary"><CheckCircle2 className="h-8 w-8" aria-hidden="true" /></span>
                        <h3 className="text-heading">{t('alliance.solicitudEnviadae35')}</h3>
                        <p className="max-w-sm text-label text-muted-foreground">{t('alliance.graciasPorTu475')}</p>
                        <Button className="mt-2" onClick={handleClose}>{t('alliance.listo8dd')}</Button>
                    </div>
                ) : !selectedType ? (
                    <div>
                        <p className="mb-4 text-label text-muted-foreground">{t('alliance.elegiElTipo332')}</p>
                        <div className="space-y-2">
                            {ALLIANCE_TYPES.map(type => {
                                const Icon = type.icon;
                                return (
                                    <button
                                        key={type.id}
                                        type="button"
                                        onClick={() => setSelectedType(type.id)}
                                        className="flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <span className={chip}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-label font-semibold">{t(type.label)}</span>
                                            <span className="block text-caption text-muted-foreground">{t(type.description)}</span>
                                        </span>
                                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div>
                        <button type="button" onClick={() => setSelectedType(null)} className="mb-3 inline-flex items-center gap-1 text-label font-medium text-muted-foreground hover:text-foreground">
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('alliance.cambiarTipof39')}
                        </button>
                        {activeType && (
                            <div className="mb-4 flex items-center gap-3 rounded-xl bg-muted p-3">
                                <span className={chip}><activeType.icon className="h-5 w-5" aria-hidden="true" /></span>
                                <div>
                                    <p className="text-label font-semibold">{t('alliance.kind', { label: t(activeType.label) })}</p>
                                    <p className="text-caption text-muted-foreground">{t(activeType.description)}</p>
                                </div>
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div className="space-y-1.5">
                                <label className="text-label font-medium">{t('alliance.nombreDeContacto321')} <span className="text-destructive">*</span></label>
                                <Input value={form.contact_name} onChange={e => setForm(f => ({ ...f, contact_name: e.target.value }))} placeholder={t('alliance.tuNombre51d')} required />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-label font-medium">{t('alliance.organizacionColectivo66b')}</label>
                                <Input value={form.organization} onChange={e => setForm(f => ({ ...f, organization: e.target.value }))} placeholder={t('alliance.opcional6e8')} />
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="text-label font-medium">{t('alliance.correofd2')} <span className="text-destructive">*</span></label>
                                    <Input type="email" value={form.contact_email} onChange={e => setForm(f => ({ ...f, contact_email: e.target.value }))} placeholder={t('alliance.holaEjemploCom94b')} required />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-label font-medium">{t('alliance.telefonoWhatsapp72f')}</label>
                                    <Input value={form.contact_phone} onChange={e => setForm(f => ({ ...f, contact_phone: e.target.value }))} placeholder={t('alliance.opcional6e8')} />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-label font-medium">{t('alliance.contanosTuPropuestae68')} <span className="text-destructive">*</span></label>
                                <Textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder={t('alliance.queTeGustaria269')} rows={4} required />
                            </div>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                                {submitting ? t('alliance.enviandod24') : t('alliance.enviarSolicitud879')}
                            </Button>
                            <p className="text-center text-caption text-muted-foreground">{t('alliance.usaremosTusDatos678')}</p>
                        </form>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

export default AlliancesModal;
