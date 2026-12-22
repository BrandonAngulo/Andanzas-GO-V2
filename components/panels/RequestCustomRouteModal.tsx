import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useAuth } from '../../contexts/AuthContext';
import { customRoutesService } from '../../services/customRoutes.service';
import { settingsService } from '../../services/settings.service';
import { Compass, CheckCircle2, AlertCircle, CalendarClock, Contact, Users, Accessibility, ShieldCheck } from 'lucide-react';

import { useI18n } from '../../i18n';
interface Props { open: boolean; onOpenChange: (open: boolean) => void }
const DEFAULT_MIN_NOTICE_DAYS = 7;
const CATEGORY_KEYS: Record<string, string> = { 'Histórica': 'custom.cat1', 'Naturaleza y Ecología': 'custom.cat2', 'Gastronomía': 'custom.cat3', 'Mitos y Leyendas': 'custom.cat4', 'Arte y Arquitectura': 'custom.cat5', 'Vida Nocturna': 'custom.cat6', 'Multitemática': 'custom.cat7' };
const APPROACH_KEYS: Record<string, string> = { 'Música y Danza': 'custom.app1', 'Literatura y Poesía': 'custom.app2', 'Arte Urbano': 'custom.app3', 'Arquitectura': 'custom.app4', 'Religioso / Espiritual': 'custom.app5', 'General': 'custom.app6' };
const initialForm = {
    contact_name: '', contact_email: '', contact_phone: '', preferred_contact_method: 'whatsapp',
    route_category: '', cultural_approach: '', group_type: '', institution_name: '', group_size: '', age_range: '',
    difficulty: '', duration_minutes: '', mobility_needs: '', accessibility_needs: '', preferred_date: '',
    preferred_start_time: '', date_flexibility: '', meeting_area: '', additional_notes: '', rules_accepted: false
};

export const RequestCustomRouteModal: React.FC<Props> = ({ open, onOpenChange }) => {
    const { t } = useI18n();
    const { user } = useAuth();
    const [form, setForm] = useState({ ...initialForm, contact_name: user?.user_metadata?.full_name || '', contact_email: user?.email || '' });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [minNoticeDays, setMinNoticeDays] = useState(DEFAULT_MIN_NOTICE_DAYS);
    const [showRules, setShowRules] = useState(false);
    const set = (key: keyof typeof form, value: string | boolean) => setForm(previous => ({ ...previous, [key]: value }));
    const requiresInstitution = ['Institucional', 'Colegio'].includes(form.group_type);
    const minDate = new Date(Date.now() + minNoticeDays * 86400000).toISOString().slice(0, 10);

    useEffect(() => {
        if (!open) return;
        let active = true;
        void settingsService.getOperationalSetting('custom_route_min_notice_days', DEFAULT_MIN_NOTICE_DAYS)
            .then(value => { if (active) setMinNoticeDays(Math.max(1, Math.round(value))); });
        return () => { active = false; };
    }, [open]);

    const close = (next: boolean) => {
        if (!next) setTimeout(() => { setForm({ ...initialForm, contact_name: user?.user_metadata?.full_name || '', contact_email: user?.email || '' }); setSuccess(false); setError(''); }, 250);
        onOpenChange(next);
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!user) { setError(t('custom.debesIniciarSesion72f')); return; }
        if (![form.contact_name,form.contact_email,form.contact_phone,form.route_category,form.cultural_approach,form.group_type,form.group_size,form.age_range,form.difficulty,form.duration_minutes,form.preferred_date].every(Boolean)) { setError(t('custom.completaTodosLos2a5')); return; }
        if (!form.rules_accepted) { setError(t('custom.debesAceptarLas4f6')); return; }
        setSubmitting(true); setError('');
        try {
            await customRoutesService.createRequest({
                user_id: user.id, category: form.route_category, themes: [], cultural_approach: [form.cultural_approach],
                group_type: form.group_type, group_size: Number(form.group_size), contact_name: form.contact_name,
                contact_email: form.contact_email, contact_phone: form.contact_phone, preferred_contact_method: form.preferred_contact_method,
                institution_name: requiresInstitution ? form.institution_name : null, age_range: form.age_range,
                difficulty: form.difficulty, duration_minutes: Number(form.duration_minutes), mobility_needs: form.mobility_needs || null,
                accessibility_needs: form.accessibility_needs || null, preferred_date: form.preferred_date || null,
                preferred_start_time: form.preferred_start_time || null, date_flexibility: form.date_flexibility || null,
                meeting_area: form.meeting_area || null,
                additional_notes: form.additional_notes || null, rules_accepted_at: new Date().toISOString(), status: 'requested'
            });
            setSuccess(true);
        } catch (reason: any) {
            const message = String(reason?.message || '');
            setError(message.includes('MIN_NOTICE') ? t('custom.minNoticeError', { n: minNoticeDays }) : t('custom.noFuePosible2d3'));
        } finally { setSubmitting(false); }
    };

    return <Dialog open={open} onOpenChange={close}><DialogContent className="sm:max-w-2xl max-h-[92vh] overflow-y-auto">
        <DialogHeader><div className="mx-auto w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-2"><Compass className="w-7 h-7 text-emerald-600" /></div><DialogTitle className="text-center text-2xl">{t('custom.solicitaUnaRuta30f')}</DialogTitle><DialogDescription className="text-center">{t('custom.contanosLoNecesariod65')}</DialogDescription></DialogHeader>
        {success ? <div className="py-10 text-center space-y-4"><CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto" /><h3 className="text-xl font-bold">{t('custom.solicitudRecibidad67')}</h3><p className="text-sm text-muted-foreground max-w-md mx-auto">{t('custom.revisaremosViabilidadY5c2')}</p><Button onClick={() => close(false)}>{t('custom.entendido3f3')}</Button></div> :
        <form onSubmit={submit} className="space-y-6 mt-4">
            {error && <div role="alert" className="p-3 bg-red-500/10 text-red-700 rounded-xl flex gap-2 text-sm"><AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />{error}</div>}
            <div className="rounded-2xl bg-accent p-4 space-y-3">
                <div><p className="font-semibold text-sm">{t('custom.whatIsTitle')}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t('custom.whatIsBody')}</p></div>
                <div><p className="font-semibold text-sm">{t('custom.howTitle')}</p><ol className="mt-1 list-decimal space-y-0.5 pl-5 text-xs leading-relaxed text-muted-foreground"><li>{t('custom.howStep1')}</li><li>{t('custom.howStep2')}</li><li>{t('custom.howStep3')}</li></ol></div>
            </div>
            <div className="rounded-2xl border bg-amber-500/5 border-amber-500/20 p-4 flex gap-3"><CalendarClock className="w-5 h-5 text-amber-600 shrink-0" /><div><p className="font-semibold text-sm">{t('custom.minNotice', { n: minNoticeDays })}</p><p className="text-xs text-muted-foreground">{t('custom.laSolicitudNo84b')}</p></div></div>

            <fieldset className="space-y-3"><legend className="font-bold flex items-center gap-2"><Contact className="w-4 h-4 text-primary" />{t('custom.datosDeContactoc82')}</legend><div className="grid sm:grid-cols-2 gap-3">
                <Input required placeholder={t('custom.nombreDeQuienf10')} value={form.contact_name} onChange={e => set('contact_name',e.target.value)} />
                <Input required type="email" placeholder={t('custom.correoDeContactof8f')} value={form.contact_email} onChange={e => set('contact_email',e.target.value)} />
                <Input required type="tel" minLength={7} placeholder={t('custom.numeroDeContactoc6f')} value={form.contact_phone} onChange={e => set('contact_phone',e.target.value)} />
                <Select value={form.preferred_contact_method} onValueChange={v => set('preferred_contact_method',v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="whatsapp">{t('custom.prefieroWhatsappda0')}</SelectItem><SelectItem value="call">{t('custom.prefieroLlamada95b')}</SelectItem><SelectItem value="email">{t('custom.prefieroCorreo3e9')}</SelectItem></SelectContent></Select>
            </div></fieldset>

            <fieldset className="space-y-3"><legend className="font-bold flex items-center gap-2"><Users className="w-4 h-4 text-primary" />{t('custom.grupoYProposito83e')}</legend><div className="grid sm:grid-cols-2 gap-3">
                <Select value={form.group_type} onValueChange={v => set('group_type',v)}><SelectTrigger><SelectValue placeholder={t('custom.tipoDeGrupoda1')} /></SelectTrigger><SelectContent><SelectItem value="Parejas">{t('custom.pareja46a')}</SelectItem><SelectItem value={t('custom.familiaa80')}>{t('custom.familiaa80')}</SelectItem><SelectItem value={t('custom.amigosb79')}>{t('custom.amigosb79')}</SelectItem><SelectItem value="Institucional">{t('custom.empresaInstitucion1ab')}</SelectItem><SelectItem value="Colegio">{t('custom.colegioUniversidad043')}</SelectItem><SelectItem value="Turistas">{t('custom.grupoDeTuristas0e3')}</SelectItem><SelectItem value="Solo">{t('custom.individual2dd')}</SelectItem></SelectContent></Select>
                <Input required type="number" min="1" max="500" placeholder={t('custom.numeroDeParticipantes464')} value={form.group_size} onChange={e => set('group_size',e.target.value)} />
                {requiresInstitution && <Input required className="sm:col-span-2" placeholder={t('custom.nombreDeLacca')} value={form.institution_name} onChange={e => set('institution_name',e.target.value)} />}
                <Select value={form.age_range} onValueChange={v => set('age_range',v)}><SelectTrigger><SelectValue placeholder={t('custom.rangoDeEdadesae2')} /></SelectTrigger><SelectContent><SelectItem value="children">{t('custom.principalmenteNinos1bc')}</SelectItem><SelectItem value="teens">{t('custom.adolescentesc7e')}</SelectItem><SelectItem value="adults">{t('custom.adultosca8')}</SelectItem><SelectItem value="seniors">{t('custom.adultosMayores163')}</SelectItem><SelectItem value="mixed">{t('custom.edadesMixtas4cd')}</SelectItem></SelectContent></Select>
            </div></fieldset>

            <fieldset className="space-y-3"><legend className="font-bold flex items-center gap-2"><Compass className="w-4 h-4 text-primary" />{t('custom.caracteristicasDeLa730')}</legend><div className="grid sm:grid-cols-2 gap-3">
                <Select value={form.route_category} onValueChange={v => set('route_category',v)}><SelectTrigger><SelectValue placeholder={t('custom.temaPrincipal976')} /></SelectTrigger><SelectContent>{Object.keys(CATEGORY_KEYS).map(value => <SelectItem key={value} value={value}>{t(CATEGORY_KEYS[value])}</SelectItem>)}</SelectContent></Select>
                <Select value={form.cultural_approach} onValueChange={v => set('cultural_approach',v)}><SelectTrigger><SelectValue placeholder={t('custom.enfoqueCultural4de')} /></SelectTrigger><SelectContent>{Object.keys(APPROACH_KEYS).map(value => <SelectItem key={value} value={value}>{t(APPROACH_KEYS[value])}</SelectItem>)}</SelectContent></Select>
                <Select value={form.difficulty} onValueChange={v => set('difficulty',v)}><SelectTrigger><SelectValue placeholder={t('custom.dificultadEsperadac43')} /></SelectTrigger><SelectContent><SelectItem value="low">{t('custom.suavePocasPendientes2ff')}</SelectItem><SelectItem value="medium">{t('custom.moderada6f1')}</SelectItem><SelectItem value="high">{t('custom.exigente037')}</SelectItem><SelectItem value="adapted">{t('custom.debeSerAdaptada9a0')}</SelectItem></SelectContent></Select>
                <Select value={form.duration_minutes} onValueChange={v => set('duration_minutes',v)}><SelectTrigger><SelectValue placeholder={t('custom.duracionAproximadabb4')} /></SelectTrigger><SelectContent><SelectItem value="120">{t('custom.2Horas9f7')}</SelectItem><SelectItem value="180">{t('custom.3Horas99f')}</SelectItem><SelectItem value="240">{t('custom.4Horas3b5')}</SelectItem><SelectItem value="360">{t('custom.6Horas739')}</SelectItem><SelectItem value="480">{t('custom.jornadaCompletac8b')}</SelectItem></SelectContent></Select>
                <label className="text-xs font-medium">{t('custom.zonaOLugar827')} <span className="font-normal text-muted-foreground">{t('custom.opcionalAndanzasPuede6cf')}</span><Input className="mt-1" placeholder={t('custom.dejaloVacioSi084')} value={form.meeting_area} onChange={e => set('meeting_area',e.target.value)} /></label>
                <Select value={form.date_flexibility} onValueChange={v => set('date_flexibility',v)}><SelectTrigger><SelectValue placeholder={t('custom.flexibilidadDeFecha4c5')} /></SelectTrigger><SelectContent><SelectItem value="fixed">{t('custom.fechaIndispensableb57')}</SelectItem><SelectItem value="plus_minus_3">{t('custom.3Diase18')}</SelectItem><SelectItem value="same_month">{t('custom.cualquierFechaDel307')}</SelectItem></SelectContent></Select>
                <label className="text-xs font-medium">{t('custom.fechaPropuestaa9a')}<Input className="mt-1" type="date" min={minDate} value={form.preferred_date} onChange={e => set('preferred_date',e.target.value)} /></label>
                <label className="text-xs font-medium">{t('custom.horaPreferida658')}<Input className="mt-1" type="time" value={form.preferred_start_time} onChange={e => set('preferred_start_time',e.target.value)} /></label>
            </div></fieldset>

            <fieldset className="space-y-3"><legend className="font-bold flex items-center gap-2"><Accessibility className="w-4 h-4 text-primary" />{t('custom.movilidadYAccesibilidad1dc')}</legend><Textarea placeholder={t('custom.alguienUsaSilla113')} value={form.mobility_needs} onChange={e => set('mobility_needs',e.target.value)} /><Textarea placeholder={t('custom.ritmoPausasAlimentacion8b4')} value={form.accessibility_needs} onChange={e => set('accessibility_needs',e.target.value)} /><Textarea placeholder={t('custom.otrosObjetivosLugaresec3')} value={form.additional_notes} onChange={e => set('additional_notes',e.target.value)} /></fieldset>

            <div className="space-y-3 rounded-2xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-sm flex items-center gap-1"><ShieldCheck className="w-4 h-4" />{t('custom.reglasYPoliticasa2f')}</strong><Button type="button" size="sm" variant="outline" onClick={() => setShowRules(previous => !previous)}>{showRules ? t('custom.ocultarDecalogoefb') : t('custom.consultarDecalogoBasico221')}</Button></div>
                {showRules && <ol className="grid list-decimal gap-x-6 gap-y-1 pl-5 text-xs text-muted-foreground sm:grid-cols-2"><li>{t('custom.seguirLasIndicaciones448')}</li><li>{t('custom.llegarALa245')}</li><li>{t('custom.respetarComunidadY57b')}</li><li>{t('custom.cumplirLasNormas100')}</li><li>{t('custom.informarCondicionesRelevantes205')}</li><li>{t('custom.supervisarSiempreAf38')}</li><li>{t('custom.cuidarElEntornoba7')}</li><li>{t('custom.solicitarPermisoAntesaf2')}</li><li>{t('custom.mantenerUnTratob00')}</li><li>{t('custom.aceptarAjustesPor884')}</li></ol>}
                <p className="text-xs text-muted-foreground">{t('custom.consultaTambienNuestros81b')} <a href="/terms" target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline">{t('custom.terminosDeServicio5a6')}</a> {t('custom.andThe')} <a href="/privacy" target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline">{t('custom.politicaDePrivacidad584')}</a>.</p>
                <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" className="mt-1" checked={form.rules_accepted} onChange={e => set('rules_accepted',e.target.checked)} /><span><strong className="text-sm">{t('custom.aceptoLasReglas719')}</strong><span className="mt-1 block text-xs text-muted-foreground">{t('custom.confirmoQueEl4a8')}</span></span></label>
            </div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => close(false)}>{t('custom.cancelar847')}</Button><Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={submitting}>{submitting ? t('custom.enviandod24') : t('custom.enviarSolicitudDefa9')}</Button></DialogFooter>
        </form>}
    </DialogContent></Dialog>;
};
