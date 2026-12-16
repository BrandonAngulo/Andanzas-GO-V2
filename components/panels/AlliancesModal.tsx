import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeading } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Handshake, Building2, Palette, FlaskConical, Sparkles, ArrowLeft, Send, Loader2, CheckCircle2, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { alliancesService } from '../../services/alliances.service';
import { AllianceType } from '../../types';

interface AlliancesModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ALLIANCE_TYPES: { id: AllianceType; label: string; description: string; icon: React.ElementType }[] = [
    { id: 'colaboracion', label: 'Colaborar', description: 'Proyectos, actividades o contenidos conjuntos con organizaciones, marcas y personas.', icon: Handshake },
    { id: 'institucional', label: 'Instituciones', description: 'Convenios con colegios, universidades y entidades públicas o culturales.', icon: Building2 },
    { id: 'creacion', label: 'Creación', description: 'Artistas, gestores y creadores que quieran aportar experiencias y contenido.', icon: Palette },
    { id: 'investigacion', label: 'Investigación', description: 'Estudios, datos y proyectos académicos sobre ciudad, cultura y territorio.', icon: FlaskConical },
    { id: 'otra', label: 'Otra posibilidad', description: 'Cuéntanos qué tipo de alianza tienes en mente para Andanzas GO.', icon: Sparkles },
];

export function AlliancesModal({ isOpen, onClose }: AlliancesModalProps) {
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
            toast.error('Completa tu nombre, correo y mensaje.');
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
            toast.error('No fue posible enviar tu solicitud. Intenta de nuevo.');
        } finally {
            setSubmitting(false);
        }
    };

    const chip = 'grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-primary';

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent pane className="max-w-lg">
                <DialogHeading icon={Handshake} title="Alianzas Andanzas GO" description="Construyamos ciudad juntos." />

                {done ? (
                    <div className="flex flex-col items-center gap-3 py-6 text-center">
                        <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-primary"><CheckCircle2 className="h-8 w-8" aria-hidden="true" /></span>
                        <h3 className="text-heading">¡Solicitud enviada!</h3>
                        <p className="max-w-sm text-label text-muted-foreground">Gracias por tu interés. El equipo de Andanzas revisará tu propuesta y te contactará por el medio que dejaste.</p>
                        <Button className="mt-2" onClick={handleClose}>Listo</Button>
                    </div>
                ) : !selectedType ? (
                    <div>
                        <p className="mb-4 text-label text-muted-foreground">Elige el tipo de alianza que quieres proponer y déjanos tus datos para conversar.</p>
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
                                            <span className="block text-label font-semibold">{type.label}</span>
                                            <span className="block text-caption text-muted-foreground">{type.description}</span>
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
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Cambiar tipo
                        </button>
                        {activeType && (
                            <div className="mb-4 flex items-center gap-3 rounded-xl bg-muted p-3">
                                <span className={chip}><activeType.icon className="h-5 w-5" aria-hidden="true" /></span>
                                <div>
                                    <p className="text-label font-semibold">Alianza: {activeType.label}</p>
                                    <p className="text-caption text-muted-foreground">{activeType.description}</p>
                                </div>
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div className="space-y-1.5">
                                <label className="text-label font-medium">Nombre de contacto <span className="text-destructive">*</span></label>
                                <Input value={form.contact_name} onChange={e => setForm(f => ({ ...f, contact_name: e.target.value }))} placeholder="Tu nombre" required />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-label font-medium">Organización / Colectivo</label>
                                <Input value={form.organization} onChange={e => setForm(f => ({ ...f, organization: e.target.value }))} placeholder="Opcional" />
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="text-label font-medium">Correo <span className="text-destructive">*</span></label>
                                    <Input type="email" value={form.contact_email} onChange={e => setForm(f => ({ ...f, contact_email: e.target.value }))} placeholder="hola@ejemplo.com" required />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-label font-medium">Teléfono / WhatsApp</label>
                                    <Input value={form.contact_phone} onChange={e => setForm(f => ({ ...f, contact_phone: e.target.value }))} placeholder="Opcional" />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-label font-medium">Cuéntanos tu propuesta <span className="text-destructive">*</span></label>
                                <Textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="¿Qué te gustaría construir con Andanzas GO?" rows={4} required />
                            </div>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                                {submitting ? 'Enviando…' : 'Enviar solicitud'}
                            </Button>
                            <p className="text-center text-caption text-muted-foreground">Usaremos tus datos solo para responder a esta solicitud de alianza.</p>
                        </form>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

export default AlliancesModal;
