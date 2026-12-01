import React, { useEffect, useMemo, useState } from 'react';
import { Check, Moon, Sun, X, MapPin, Landmark, Trees, Library, Palette, Music2, UtensilsCrossed, Trophy, Church, Building2 } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { contrastRatio, readToken, rgbToHex } from '../../lib/color';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import Logo from '../layout/Logo';

/* ---------------------------------------------------------------------------
   Guía viva del sistema de diseño de Andanzas GO.
   Se sirve en /sistema (solo en desarrollo y en previews de rama). Todo lo que se
   ve aquí sale de los tokens de index.css: si un color cambia allá, cambia acá.
   --------------------------------------------------------------------------- */

/** Re-renderiza cuando cambia la clase `dark` de <html> (también con tema "sistema"). */
function useResolvedMode(): 'light' | 'dark' {
  const [mode, setMode] = useState<'light' | 'dark'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );
  useEffect(() => {
    const el = document.documentElement;
    const obs = new MutationObserver(() => setMode(el.classList.contains('dark') ? 'dark' : 'light'));
    obs.observe(el, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);
  return mode;
}

const Section: React.FC<{ id: string; title: string; lead?: string; children: React.ReactNode }> = ({ id, title, lead, children }) => (
  <section id={id} className="scroll-mt-24 space-y-5">
    <div className="space-y-1.5 border-b pb-4">
      <h2 className="text-title">{title}</h2>
      {lead && <p className="max-w-2xl text-body text-muted-foreground">{lead}</p>}
    </div>
    {children}
  </section>
);

const Swatch: React.FC<{ token: string; label: string; fg?: string; note?: string }> = ({ token, label, fg, note }) => {
  const mode = useResolvedMode();
  const info = useMemo(() => {
    const bg = readToken(token);
    const text = fg ? readToken(fg) : null;
    return { hex: bg ? rgbToHex(bg) : '—', ratio: bg && text ? contrastRatio(bg, text) : null };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, fg, mode]);
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div
        className="flex h-20 items-end justify-between p-3 text-label"
        style={{ background: `hsl(var(--${token}))`, color: fg ? `hsl(var(--${fg}))` : undefined }}
      >
        <span className="font-semibold">{label}</span>
        {info.ratio !== null && <span className="text-caption font-semibold tabular-nums">{info.ratio.toFixed(1)}:1</span>}
      </div>
      <div className="space-y-0.5 p-3">
        <p className="font-mono text-caption text-muted-foreground">--{token}</p>
        <p className="font-mono text-caption text-muted-foreground">{info.hex}</p>
        {note && <p className="pt-1 text-caption text-foreground">{note}</p>}
      </div>
    </div>
  );
};

const CATEGORIES: { key: string; label: string; icon: React.ElementType }[] = [
  { key: 'parques', label: 'Parques y naturaleza', icon: Trees },
  { key: 'museos', label: 'Museos y cultura', icon: Landmark },
  { key: 'bibliotecas', label: 'Bibliotecas', icon: Library },
  { key: 'arte', label: 'Arte y teatro', icon: Palette },
  { key: 'musica', label: 'Salsa y música', icon: Music2 },
  { key: 'gastronomia', label: 'Gastronomía', icon: UtensilsCrossed },
  { key: 'deportes', label: 'Deportes y recreación', icon: Trophy },
  { key: 'historia', label: 'Sitios históricos', icon: Church },
  { key: 'institucional', label: 'Institucional', icon: Building2 },
];

/** Pares texto/fondo que el sistema promete cumplir. */
const PAIRS: { fg: string; bg: string; label: string; min: number }[] = [
  { fg: 'foreground', bg: 'background', label: 'Texto sobre fondo', min: 4.5 },
  { fg: 'foreground', bg: 'card', label: 'Texto sobre tarjeta', min: 4.5 },
  { fg: 'muted-foreground', bg: 'background', label: 'Texto secundario sobre fondo', min: 4.5 },
  { fg: 'muted-foreground', bg: 'muted', label: 'Texto secundario sobre superficie', min: 4.5 },
  { fg: 'primary-foreground', bg: 'primary', label: 'Botón principal', min: 4.5 },
  { fg: 'primary', bg: 'background', label: 'Enlace / texto de marca', min: 4.5 },
  { fg: 'destructive-foreground', bg: 'destructive', label: 'Botón destructivo', min: 4.5 },
  { fg: 'destructive', bg: 'background', label: 'Texto de error', min: 4.5 },
  { fg: 'ink-foreground', bg: 'ink', label: 'Texto sobre tinta', min: 4.5 },
  { fg: 'warm-foreground', bg: 'warm', label: 'Acción de viaje (naranja)', min: 4.5 },
  { fg: 'gold-foreground', bg: 'gold', label: 'Recompensa (dorado)', min: 4.5 },
  { fg: 'success', bg: 'success-soft', label: 'Éxito sobre su fondo suave', min: 4.5 },
  { fg: 'warning-ink', bg: 'warning-soft', label: 'Aviso sobre su fondo suave', min: 4.5 },
  { fg: 'info', bg: 'info-soft', label: 'Información sobre su fondo suave', min: 4.5 },
  { fg: 'input', bg: 'background', label: 'Borde de campo (UI ≥ 3:1)', min: 3 },
];

const ContrastTable: React.FC = () => {
  const mode = useResolvedMode();
  const rows = useMemo(
    () =>
      PAIRS.map((p) => {
        const a = readToken(p.fg);
        const b = readToken(p.bg);
        const ratio = a && b ? contrastRatio(a, b) : 0;
        return { ...p, ratio, ok: ratio >= p.min };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode]
  );
  const failing = rows.filter((r) => !r.ok).length;
  return (
    <div className="space-y-3">
      <p className={cn('text-label', failing ? 'text-destructive' : 'text-success')}>
        {failing ? `${failing} pares no cumplen en modo ${mode === 'dark' ? 'oscuro' : 'claro'}` : `Todos los pares cumplen en modo ${mode === 'dark' ? 'oscuro' : 'claro'}`}
      </p>
      <div className="overflow-hidden rounded-xl border">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-3 border-b bg-card px-4 py-2.5 last:border-b-0">
            <span
              className="grid h-8 w-12 shrink-0 place-items-center rounded-md text-caption font-bold"
              style={{ background: `hsl(var(--${r.bg}))`, color: `hsl(var(--${r.fg}))`, outline: '1px solid hsl(var(--border))' }}
            >
              Aa
            </span>
            <span className="flex-1 text-label">{r.label}</span>
            <span className="font-mono text-caption tabular-nums text-muted-foreground">{r.ratio.toFixed(2)}:1 · mín {r.min}</span>
            {r.ok ? <Check className="h-4 w-4 text-success" aria-label="Cumple" /> : <X className="h-4 w-4 text-destructive" aria-label="No cumple" />}
          </div>
        ))}
      </div>
    </div>
  );
};

const NAV = [
  ['marca', 'Marca'],
  ['color', 'Color'],
  ['categorias', 'Categorías'],
  ['tipografia', 'Tipografía'],
  ['forma', 'Forma'],
  ['componentes', 'Componentes'],
  ['contraste', 'Contraste'],
] as const;

export default function StyleGuide() {
  const { theme, setTheme } = useTheme();
  const mode = useResolvedMode();

  useEffect(() => {
    // La app fija overflow-hidden en <body>; esta página necesita scroll propio.
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'auto';
    document.documentElement.style.height = 'auto';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-header border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
          <Logo />
          <span className="hidden whitespace-nowrap text-label text-muted-foreground lg:inline">Sistema de diseño · v0</span>
          <nav aria-label="Secciones" className="hide-scrollbar hidden min-w-0 flex-1 gap-1 overflow-x-auto md:flex">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="rounded-md px-3 py-1.5 text-label text-muted-foreground hover:bg-accent hover:text-foreground">
                {label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 md:ml-0" role="group" aria-label="Tema">
            {([
              ['light', Sun, 'Claro'],
              ['dark', Moon, 'Oscuro'],
            ] as const).map(([value, Icon, label]) => (
              <Button
                key={value}
                variant={theme === value ? 'default' : 'outline'}
                size="sm"
                aria-pressed={theme === value}
                onClick={() => setTheme(value)}
                className="gap-1.5"
              >
                <Icon className="h-4 w-4" aria-hidden /> {label}
              </Button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-16 px-4 py-10">
        {/* Intro */}
        <div className="space-y-3">
          <p className="type-overline text-primary">Andanzas GO · Ola 0</p>
          <h1 className="text-display">Una sola identidad, serena y confiable</h1>
          <p className="max-w-2xl text-body text-muted-foreground">
            Esta página es la referencia viva del rediseño: todo sale de los mismos tokens que usará la app. Si la dirección te convence,
            migramos las pantallas por olas; si no, ajustamos acá antes de tocar nada más. Modo actual: <strong className="text-foreground">{mode === 'dark' ? 'oscuro' : 'claro'}</strong>.
          </p>
        </div>

        {/* Marca */}
        <Section
          id="marca"
          title="Marca"
          lead="Andi sigue siendo el rasgo cálido. El sistema lo enmarca con una base sobria: tinta verde-petróleo para estructura, papel cálido para superficies y un único verde de marca."
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-center justify-center rounded-2xl border bg-card p-8"><Logo variant="hero" /></div>
            <div className="flex flex-col justify-center gap-2 rounded-2xl bg-ink p-6 text-ink-foreground">
              <p className="type-overline opacity-80">Sobre tinta</p>
              <p className="font-heading text-heading">Descubrí Cali a tu ritmo</p>
              <p className="text-label opacity-90">Héroes, navegación inferior y momentos de portada.</p>
            </div>
            <div className="flex flex-col justify-center gap-2 rounded-2xl bg-paper p-6">
              <p className="type-overline text-muted-foreground">Sobre papel</p>
              <p className="font-heading text-heading">Superficie cálida</p>
              <p className="text-label text-muted-foreground">Contenido editorial, tarjetas de lectura, páginas de credibilidad.</p>
            </div>
          </div>
        </Section>

        {/* Color */}
        <Section
          id="color"
          title="Color"
          lead="Un verde de marca oscurecido para cumplir AA con texto blanco (antes 3.5:1), naranja solo como acento de viaje, dorado solo para recompensa. Los estados son independientes de la marca."
        >
          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-heading">Superficies y texto</h3>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Swatch token="background" label="Fondo" fg="foreground" />
                <Swatch token="card" label="Tarjeta" fg="card-foreground" />
                <Swatch token="muted" label="Superficie" fg="muted-foreground" note="Texto secundario" />
                <Swatch token="paper" label="Papel" fg="foreground" />
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-heading">Marca</h3>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Swatch token="primary" label="Primario" fg="primary-foreground" note="Acciones y enlaces" />
                <Swatch token="ink" label="Tinta" fg="ink-foreground" note="Estructura y héroes" />
                <Swatch token="warm" label="Viaje" fg="warm-foreground" note="Acento, no texto blanco" />
                <Swatch token="gold" label="Recompensa" fg="gold-foreground" note="Solo progreso y logros" />
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-heading">Estados</h3>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Swatch token="success" label="Éxito" fg="success-foreground" />
                <Swatch token="warning" label="Aviso" fg="warning-foreground" />
                <Swatch token="info" label="Información" fg="info-foreground" />
                <Swatch token="destructive" label="Error" fg="destructive-foreground" />
              </div>
            </div>
          </div>
        </Section>

        {/* Categorías */}
        <Section
          id="categorias"
          title="Categorías de sitios"
          lead="Un set categórico único para mapa, chips y leyenda (antes: 16 familias libres y 9 colores de pin sin relación con la marca). Cada categoría lleva color + ícono, nunca solo color."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map(({ key, label, icon: Icon }) => (
              <div key={key} className="flex items-center gap-3 rounded-xl border bg-card p-3">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white shadow-md"
                  style={{ background: `hsl(var(--cat-${key}))` }}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-label font-semibold">{label}</p>
                  <p className="font-mono text-caption text-muted-foreground">--cat-{key}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Ejemplo de chips de filtro">
            {CATEGORIES.slice(0, 6).map(({ key, label }) => (
              <span key={key} className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-label">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: `hsl(var(--cat-${key}))` }} />
                {label}
              </span>
            ))}
          </div>
        </Section>

        {/* Tipografía */}
        <Section
          id="tipografia"
          title="Tipografía"
          lead="Outfit para títulos, Inter para lectura; ambas autoalojadas. Escala fija y mínimo 12 px (antes ~260 textos de 11 px o menos). Un único rol en mayúsculas: overline."
        >
          <div className="divide-y rounded-2xl border bg-card">
            {[
              ['text-display', 'display · 36/40', 'Cali te espera', 'font-heading text-display'],
              ['text-title', 'title · 28/34', 'Rutas para caminar la ciudad', 'font-heading text-title'],
              ['text-heading', 'heading · 20/26', 'Museo La Tertulia', 'font-heading text-heading'],
              ['text-body', 'body · 16/24', 'Un museo frente al río que mezcla arte moderno, cine y música en vivo.', 'text-body'],
              ['text-label', 'label · 14/19', 'Abierto hoy · 9:00 a 17:00', 'text-label'],
              ['text-caption', 'caption · 12/17', 'Foto: archivo del museo', 'text-caption text-muted-foreground'],
              ['type-overline', 'overline · 12 mayúsculas', 'Ruta cultural', 'type-overline text-primary'],
            ].map(([cls, meta, sample, sampleClass]) => (
              <div key={cls} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:gap-6">
                <div className="w-44 shrink-0">
                  <p className="font-mono text-caption text-muted-foreground">.{cls}</p>
                  <p className="text-caption text-muted-foreground">{meta}</p>
                </div>
                <p className={sampleClass}>{sample}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Forma */}
        <Section id="forma" title="Forma y elevación" lead="Cinco radios, tres sombras tintadas con la tinta de marca. Sin neón, sin sombras de color, sin pulsos decorativos.">
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 text-heading">Radios</h3>
              <div className="flex flex-wrap gap-3">
                {[
                  ['sm', 'rounded-sm', '8'],
                  ['md', 'rounded-md', '12'],
                  ['lg', 'rounded-lg', '16'],
                  ['xl', 'rounded-xl', '20'],
                  ['2xl', 'rounded-2xl', '24'],
                ].map(([n, cls, px]) => (
                  <div key={n} className="text-center">
                    <div className={cn('h-16 w-16 border-2 border-primary/60 bg-accent', cls)} />
                    <p className="mt-1.5 font-mono text-caption text-muted-foreground">{n} · {px}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-heading">Elevación</h3>
              <div className="flex flex-wrap gap-4">
                {[
                  ['sm', 'shadow-sm', 'Reposo'],
                  ['md', 'shadow-md', 'Tarjeta elevada'],
                  ['lg', 'shadow-lg', 'Menú, diálogo'],
                ].map(([n, cls, use]) => (
                  <div key={n} className="text-center">
                    <div className={cn('grid h-16 w-24 place-items-center rounded-xl border bg-card text-caption text-muted-foreground', cls)}>{use}</div>
                    <p className="mt-1.5 font-mono text-caption text-muted-foreground">{cls}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* Componentes */}
        <Section
          id="componentes"
          title="Componentes"
          lead="Estos son los componentes actuales de la app, sin tocar: ya heredan la paleta nueva porque mantenemos los nombres de los tokens. En la Ola 1 se rediseñan las primitivas (tamaño táctil, estados, foco, diálogos)."
        >
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Botones</CardTitle>
                <CardDescription>Variantes actuales sobre los tokens nuevos.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button>Empezar ruta</Button>
                <Button variant="secondary">Guardar</Button>
                <Button variant="outline">Ver detalles</Button>
                <Button variant="ghost">Cancelar</Button>
                <Button variant="destructive">Eliminar</Button>
                <Button variant="link">Más información</Button>
                <Button disabled>Deshabilitado</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Campos y etiquetas</CardTitle>
                <CardDescription>Borde de campo a 3:1 para que se vea sobre cualquier superficie.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input placeholder="Buscar lugares, rutas o eventos" aria-label="Buscar" />
                <div className="flex flex-wrap gap-2">
                  <Badge>Nuevo</Badge>
                  <Badge variant="secondary">Gratis</Badge>
                  <Badge variant="outline">Accesible</Badge>
                  <Badge variant="destructive">Cerrado</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['Éxito', 'Ruta guardada en tus favoritos.', 'bg-success-soft text-success'],
              ['Aviso', 'Este lugar cierra pronto hoy.', 'bg-warning-soft text-warning-ink'],
              ['Información', 'Los eventos se actualizan cada semana.', 'bg-info-soft text-info'],
              ['Error', 'No pudimos cargar los sitios. Probá de nuevo.', 'bg-destructive/10 text-destructive'],
            ].map(([title, msg, cls]) => (
              <div key={title} role="status" className={cn('flex gap-3 rounded-xl p-4', cls)}>
                <MapPin className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                <div>
                  <p className="text-label font-semibold">{title}</p>
                  <p className="text-label">{msg}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Contraste */}
        <Section id="contraste" title="Contraste (WCAG AA)" lead="Calculado en vivo desde los tokens del tema activo. Cambiá entre claro y oscuro arriba para verificar ambos. El mismo chequeo corre por script: npm run check:contrast.">
          <ContrastTable />
        </Section>

        <footer className="border-t pt-6 text-caption text-muted-foreground">
          Referencia interna · no forma parte de la experiencia de usuario. Ola 0 del rediseño de Andanzas GO.
        </footer>
      </main>
    </div>
  );
}
