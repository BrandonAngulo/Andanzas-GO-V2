import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Inbox, Loader2, Mail, Phone, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { supportService, Ticket } from '../../../services/support.service';
import { Button } from '../../ui/button';
import { toast } from 'sonner';

const CATEGORY_LABEL: Record<string, string> = {
    general: 'Duda general',
    technical: 'Soporte técnico',
    accessibility: 'Barrera de accesibilidad',
    appeal: 'Apelación',
    other: 'Otro',
    callback: 'Pide que la llamen',
};

const STATUS_LABEL: Record<Ticket['status'], string> = { open: 'Abierto', resolved: 'Resuelto', closed: 'Cerrado' };
const STATUS_STYLE: Record<Ticket['status'], string> = {
    open: 'bg-amber-100 text-amber-900',
    resolved: 'bg-emerald-100 text-emerald-800',
    closed: 'bg-muted text-muted-foreground',
};

type Filter = 'open' | 'resolved' | 'closed' | 'all';

/** El mensaje se guarda como «Email: …\nCategory: …\nMessage: …» o «Phone: …\nName: …\nReason: …». */
const parseMessage = (raw: string) => {
    const get = (key: string) => {
        const m = raw.match(new RegExp(`${key}:\\s*([\\s\\S]*?)(?:\\n[A-Z][a-z]+:|$)`));
        return m ? m[1].trim() : '';
    };
    return {
        email: get('Email'),
        phone: get('Phone'),
        name: get('Name'),
        body: get('Message') || get('Reason') || raw,
    };
};

export const AdminSoporte: React.FC = () => {
    const [tickets, setTickets] = useState<Ticket[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [filter, setFilter] = useState<Filter>('open');
    const [busy, setBusy] = useState<string | null>(null);

    const load = useCallback(async () => {
        setTickets(null);
        const res = await supportService.getAllAdmin();
        setFailed(res.error);
        setTickets(res.tickets);
    }, []);

    useEffect(() => { load(); }, [load]);

    const counts = useMemo(() => {
        const c = { open: 0, resolved: 0, closed: 0, all: 0 };
        (tickets || []).forEach(t => { c[t.status] += 1; c.all += 1; });
        return c;
    }, [tickets]);

    const visible = (tickets || []).filter(t => filter === 'all' || t.status === filter);

    const change = async (t: Ticket, status: Ticket['status']) => {
        setBusy(t.id);
        const ok = await supportService.updateStatus(t.id, status);
        setBusy(null);
        if (!ok) { toast.error('No se pudo cambiar el estado.'); return; }
        setTickets(prev => (prev || []).map(x => (x.id === t.id ? { ...x, status } : x)));
    };

    if (!tickets) {
        return <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Cargando mensajes…</div>;
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-4">
                <div>
                    <h3 className="flex items-center gap-2 text-lg font-bold"><Inbox className="h-5 w-5 text-primary" /> Bandeja de soporte</h3>
                    <p className="text-sm text-muted-foreground">Lo que las personas escriben desde Soporte en la app: dudas, fallas, accesibilidad y pedidos de llamada.</p>
                </div>
                <Button variant="outline" size="sm" onClick={load}><RefreshCw className="mr-2 h-3.5 w-3.5" /> Actualizar</Button>
            </div>

            {failed && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
                    No se pudieron leer los mensajes. Si es la primera vez que ves esta bandeja, falta dar permiso de lectura al equipo en la base de datos.
                </div>
            )}

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Estado">
                {([['open', 'Abiertos'], ['resolved', 'Resueltos'], ['closed', 'Cerrados'], ['all', 'Todos']] as [Filter, string][]).map(([id, label]) => (
                    <Button key={id} role="tab" aria-selected={filter === id} size="sm" variant={filter === id ? 'default' : 'outline'} className="rounded-full" onClick={() => setFilter(id)}>
                        {label} <span className="ml-1.5 opacity-70">{counts[id]}</span>
                    </Button>
                ))}
            </div>

            {visible.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed p-10 text-center text-sm text-muted-foreground">
                    {counts.all === 0 ? 'Todavía no llegó ningún mensaje.' : 'No hay mensajes en este estado.'}
                </div>
            ) : (
                <ul className="space-y-3">
                    {visible.map(t => {
                        const m = parseMessage(t.message);
                        return (
                            <li key={t.id} className="rounded-xl border bg-background p-4 shadow-sm">
                                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                                    <span className={`rounded-full px-2 py-0.5 font-semibold ${STATUS_STYLE[t.status]}`}>{STATUS_LABEL[t.status]}</span>
                                    <span className="font-semibold">{CATEGORY_LABEL[t.category] || t.category}</span>
                                    <span className="text-muted-foreground">{new Date(t.created_at).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                </div>
                                <p className="whitespace-pre-wrap text-sm">{m.body}</p>
                                {(m.email || m.phone || m.name) && (
                                    <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                        {m.name && <span>{m.name}</span>}
                                        {m.email && <a className="inline-flex items-center gap-1 underline" href={`mailto:${m.email}`}><Mail className="h-3 w-3" />{m.email}</a>}
                                        {m.phone && <a className="inline-flex items-center gap-1 underline" href={`tel:${m.phone}`}><Phone className="h-3 w-3" />{m.phone}</a>}
                                    </p>
                                )}
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {t.status === 'open' ? (
                                        <>
                                            <Button size="sm" disabled={busy === t.id} onClick={() => change(t, 'resolved')}><CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Marcar resuelto</Button>
                                            <Button size="sm" variant="outline" disabled={busy === t.id} onClick={() => change(t, 'closed')}><XCircle className="mr-1.5 h-3.5 w-3.5" /> Cerrar sin respuesta</Button>
                                        </>
                                    ) : (
                                        <Button size="sm" variant="outline" disabled={busy === t.id} onClick={() => change(t, 'open')}><RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reabrir</Button>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};
