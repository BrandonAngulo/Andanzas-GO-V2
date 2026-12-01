import { useSyncExternalStore } from 'react';
import { storage } from '../lib/storage';

type Theme = 'light' | 'dark' | 'system';

// Color de la barra del navegador por esquema (= token --background de cada tema).
const THEME_COLOR = { light: '#FAF8F5', dark: '#0B1419' } as const;

// Una sola fuente de verdad para todo el árbol: antes cada useTheme() tenía su propio
// estado y el menú de accesibilidad y Configuración podían quedar desincronizados.
let current: Theme | null = null;
const listeners = new Set<() => void>();
const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

const read = (): Theme => {
    if (current === null) current = storage.getTheme();
    return current;
};

const resolve = (t: Theme): 'light' | 'dark' =>
    t === 'system' ? (media?.matches ? 'dark' : 'light') : t;

const apply = () => {
    if (typeof document === 'undefined') return;
    const mode = resolve(read());
    document.documentElement.classList.toggle('dark', mode === 'dark');
    document.documentElement.style.colorScheme = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[mode]);
};

const emit = () => listeners.forEach((l) => l());

// En modo "system" hay que reaccionar si el sistema cambia mientras la app está abierta.
media?.addEventListener?.('change', () => {
    if (read() === 'system') {
        apply();
        emit();
    }
});

const set = (next: Theme) => {
    current = next;
    try {
        storage.setTheme(next);
    } catch {
        /* almacenamiento bloqueado: el tema sigue aplicándose en esta sesión */
    }
    apply();
    emit();
};

const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
};

apply();

export const useTheme = () => {
    const theme = useSyncExternalStore(subscribe, read, read);
    return { theme, setTheme: set };
};
