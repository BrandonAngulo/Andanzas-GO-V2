import tailwindcssAnimate from 'tailwindcss-animate';

// Helper: color de token con soporte de opacidad (bg-primary/20).
const token = (name) => `hsl(var(--${name}) / <alpha-value>)`;
const pair = (name) => ({ DEFAULT: token(name), foreground: token(`${name}-foreground`) });

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './index.html',
        './App.tsx',
        './index.tsx',
        './constants.ts',
        './components/**/*.{js,ts,jsx,tsx}',
        './lib/**/*.{js,ts,jsx,tsx}',
        './hooks/**/*.{js,ts,jsx,tsx}',
        './contexts/**/*.{js,ts,jsx,tsx}',
        './services/**/*.{js,ts,jsx,tsx}',
        './data/**/*.{js,ts,jsx,tsx}',
        './i18n/**/*.{js,ts,jsx,tsx}',
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
                heading: ['"Outfit Variable"', 'Outfit', '"Inter Variable"', 'sans-serif'],
            },

            // Escala tipográfica semántica. Sustituye a los text-[Npx] sueltos:
            // ningún texto de lectura baja de 12px (caption).
            fontSize: {
                display: ['2.25rem', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '600' }],
                title: ['1.75rem', { lineHeight: '1.2', letterSpacing: '-0.015em', fontWeight: '600' }],
                heading: ['1.25rem', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
                body: ['1rem', { lineHeight: '1.5' }],
                label: ['0.875rem', { lineHeight: '1.35', fontWeight: '500' }],
                caption: ['0.75rem', { lineHeight: '1.4' }],
            },

            // Fuentes variables exponen todos los pesos; antes 800/900 se renderizaban
            // como 700 (solo se cargaban 600/700). Se mantiene ese aspecto explícitamente
            // para que migrar de fuentes no engrose 285 usos de font-black.
            fontWeight: {
                extrabold: '700',
                black: '700',
            },

            colors: {
                border: token('border'),
                input: token('input'),
                ring: token('ring'),
                background: token('background'),
                foreground: token('foreground'),
                primary: pair('primary'),
                secondary: pair('secondary'),
                destructive: pair('destructive'),
                muted: pair('muted'),
                accent: pair('accent'),
                popover: pair('popover'),
                card: pair('card'),

                // Marca extendida
                ink: pair('ink'),
                paper: token('paper'),
                warm: pair('warm'),
                gold: pair('gold'),

                // Estados
                success: { DEFAULT: token('success'), foreground: token('success-foreground'), soft: token('success-soft') },
                warning: { DEFAULT: token('warning'), foreground: token('warning-foreground'), soft: token('warning-soft'), ink: token('warning-ink') },
                info: { DEFAULT: token('info'), foreground: token('info-foreground'), soft: token('info-soft') },

                // Tintes pastel del fondo de la imagen de cada sitio
                tint: {
                    historia: token('tint-historia'),
                    arte: token('tint-arte'),
                    musica: token('tint-musica'),
                    parques: token('tint-parques'),
                    gastronomia: token('tint-gastronomia'),
                    museos: token('tint-museos'),
                    escenarios: token('tint-escenarios'),
                    deportes: token('tint-deportes'),
                    neutro: token('tint-neutro'),
                },

                // Categorías de sitios (mapa, chips y leyenda comparten este set)
                cat: {
                    parques: token('cat-parques'),
                    museos: token('cat-museos'),
                    bibliotecas: token('cat-bibliotecas'),
                    arte: token('cat-arte'),
                    musica: token('cat-musica'),
                    gastronomia: token('cat-gastronomia'),
                    deportes: token('cat-deportes'),
                    historia: token('cat-historia'),
                    institucional: token('cat-institucional'),
                },
            },

            // Escala de radios: sm 8 · md 12 · lg 16 · xl 20 · 2xl 24 · 3xl 32.
            // (antes md/sm dependían de --radius y xl/2xl eran los valores por defecto de Tailwind)
            borderRadius: {
                sm: '0.5rem',
                md: '0.75rem',
                lg: '1rem',
                xl: '1.25rem',
                '2xl': '1.5rem',
                '3xl': '2rem',
            },

            // Tres niveles de elevación, tintados con la tinta de marca (no negro puro).
            // xl y 2xl se pliegan a lg para no tener sombras “flotantes” sueltas.
            // Sin esto, `border` a secas usa el gris claro de Tailwind y se ve blanco en modo oscuro.
            borderColor: {
                DEFAULT: 'hsl(var(--border))',
            },
            boxShadow: {
                sm: '0 1px 2px hsl(var(--shadow) / 0.06), 0 6px 20px hsl(var(--shadow) / 0.05)',
                DEFAULT: '0 1px 2px hsl(var(--shadow) / 0.06), 0 8px 24px hsl(var(--shadow) / 0.06)',
                md: '0 2px 4px hsl(var(--shadow) / 0.06), 0 12px 28px hsl(var(--shadow) / 0.09)',
                lg: '0 4px 8px hsl(var(--shadow) / 0.07), 0 18px 40px hsl(var(--shadow) / 0.14)',
                xl: '0 4px 8px hsl(var(--shadow) / 0.07), 0 18px 40px hsl(var(--shadow) / 0.14)',
                '2xl': '0 4px 8px hsl(var(--shadow) / 0.07), 0 18px 40px hsl(var(--shadow) / 0.14)',
                inner: 'inset 0 1px 2px 0 hsl(var(--shadow) / 0.06)',
            },

            // Capas con nombre (sustituye los z-[45]…z-[10050] ad hoc al migrar)
            zIndex: {
                nav: '40',
                header: '45',
                overlay: '60',
                modal: '70',
                toast: '90',
            },
        },
    },
    plugins: [tailwindcssAnimate],
}
