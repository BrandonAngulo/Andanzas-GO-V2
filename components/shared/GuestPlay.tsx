import React, { useState } from 'react';
import { Gamepad2, Trophy, Save, UserRound } from 'lucide-react';
import { Button } from '../ui/button';
import { useAuth } from '../../contexts/AuthContext';
import { getAuthErrorMessage } from '../../services/auth.service';

/**
 * Jugar sin registro. Las reglas son las mismas en todas las pantallas:
 * - el avance se guarda y se conserva al registrarse (misma cuenta);
 * - solo las cuentas registradas entran al ranking y reciben reconocimientos y premios.
 */

/** Pantalla de entrada a Juegos para quien todavía no tiene sesión. */
export const GuestPlayGate: React.FC<{ onRequestAccount: () => void }> = ({ onRequestAccount }) => {
    const { startGuestSession } = useAuth();
    const [starting, setStarting] = useState(false);
    const [error, setError] = useState('');

    const start = async () => {
        setStarting(true);
        setError('');
        try {
            await startGuestSession();
        } catch (err) {
            setError(getAuthErrorMessage(err));
            setStarting(false);
        }
    };

    return (
        <div className="grid h-full place-items-center overflow-y-auto p-4">
            <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-center shadow-sm">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ink text-ink-foreground">
                    <Gamepad2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-title">Juega sin crear cuenta</h2>
                <p className="mt-2 text-body text-muted-foreground">
                    Entra y prueba las trivias ahora mismo. No te pedimos ningún dato para empezar.
                </p>

                <ul className="mt-5 space-y-3 text-left text-label">
                    <li className="flex items-start gap-3">
                        <Save className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span>Tu avance se guarda. Si luego te registras, lo conservas.</span>
                    </li>
                    <li className="flex items-start gap-3">
                        <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span>Solo las cuentas registradas entran al ranking y reciben reconocimientos y premios.</span>
                    </li>
                </ul>

                {error && <p role="alert" className="mt-4 text-label text-destructive">{error}</p>}

                <div className="mt-6 grid gap-2">
                    <Button size="lg" loading={starting} onClick={start}>
                        Jugar como invitado
                    </Button>
                    <Button size="lg" variant="secondary" onClick={onRequestAccount}>
                        <UserRound className="h-4 w-4" aria-hidden="true" />
                        Iniciar sesión o crear cuenta
                    </Button>
                </div>
            </div>
        </div>
    );
};

/** Aviso sobrio dentro de Juegos mientras la persona juega como invitada. */
export const GuestPlayBanner: React.FC<{ onRequestAccount: () => void }> = ({ onRequestAccount }) => (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-primary">
            <UserRound className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
            <p className="text-label font-semibold">Estás jugando como invitado</p>
            <p className="text-caption text-muted-foreground">
                Crea tu cuenta para conservar tu avance, entrar al ranking y recibir reconocimientos y premios.
            </p>
        </div>
        <Button size="sm" onClick={onRequestAccount} className="shrink-0">
            Crear cuenta
        </Button>
    </div>
);
