/** Utilidades para llevar un evento al calendario del usuario (archivo .ics estándar). */

export interface CalendarEventInput {
    id: string | number;
    title: string;
    start: string;
    end?: string | null;
    location?: string;
    description?: string;
    url?: string;
}

const toIcsDate = (d: Date): string => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** Escapa los caracteres que el formato .ics trata de forma especial. */
const esc = (v: string): string => v.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

export function buildIcs(ev: CalendarEventInput): string | null {
    const start = new Date(ev.start);
    if (Number.isNaN(start.getTime())) return null;
    const endRaw = ev.end ? new Date(ev.end) : null;
    // Si no se conoce la hora de fin, se reserva una franja de 2 horas
    const end = endRaw && !Number.isNaN(endRaw.getTime()) && endRaw > start ? endRaw : new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Andanzas GO//Agenda//ES',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        `UID:evento-${ev.id}@andanzas-go`,
        `DTSTAMP:${toIcsDate(new Date())}`,
        `DTSTART:${toIcsDate(start)}`,
        `DTEND:${toIcsDate(end)}`,
        `SUMMARY:${esc(ev.title)}`,
    ];
    if (ev.location) lines.push(`LOCATION:${esc(ev.location)}`);
    const desc = [ev.description, ev.url].filter(Boolean).join('\n\n');
    if (desc) lines.push(`DESCRIPTION:${esc(desc)}`);
    if (ev.url) lines.push(`URL:${ev.url}`);
    lines.push('END:VEVENT', 'END:VCALENDAR');
    return lines.join('\r\n');
}

/** Descarga el .ics: abre el calendario del teléfono o del computador. */
export function downloadIcs(ev: CalendarEventInput): boolean {
    const ics = buildIcs(ev);
    if (!ics) return false;
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `andanzas-evento-${ev.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
}
