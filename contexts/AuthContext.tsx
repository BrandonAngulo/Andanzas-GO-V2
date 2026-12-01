import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { authService } from '../services/auth.service';

type SignUpExtra = { city?: string; travel_style?: string; birth_date?: string };

interface AuthContextType {
  /** Cuenta registrada. Es `null` para invitados: las funciones de cuenta (favoritos, reseñas, rutas…) siguen cerradas. */
  user: User | null;
  /** Usuario de la sesión actual, sea registrado o invitado. Úsalo solo para juegos. */
  sessionUser: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (e: string, p: string) => Promise<any>;
  signUp: (e: string, p: string, n: string, extra?: SignUpExtra) => Promise<any>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<any>;
  /** true solo para cuentas registradas. */
  isAuthenticated: boolean;
  /** true mientras la persona juega sin registro (sesión anónima). */
  isGuest: boolean;
  /** Puede jugar: tiene cuenta o es invitado. */
  hasGameAccess: boolean;
  /** Crea la sesión de invitado si todavía no hay ninguna. */
  startGuestSession: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Si Supabase tarda o falla (red lenta, sesión vencida), la app no debe quedarse en blanco:
    // se muestra como sin sesión y se actualiza cuando la respuesta llegue.
    const giveUp = window.setTimeout(() => setLoading(false), 4000);
    authService
      .getSession()
      .then((session) => {
        setSession(session);
        setSessionUser(session?.user ?? null);
      })
      .catch((error) => console.error('No se pudo leer la sesión:', error))
      .finally(() => {
        window.clearTimeout(giveUp);
        setLoading(false);
      });

    const { data: { subscription } } = authService.onAuthStateChange((_event, session) => {
      setSession(session);
      setSessionUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const isGuest = !!sessionUser?.is_anonymous;

  // Si el invitado confirmó su correo en otra pestaña o dispositivo, al volver se actualiza la sesión.
  useEffect(() => {
    if (!isGuest) return;
    const onVisible = () => {
      if (document.visibilityState === 'visible') void authService.refreshSession().catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [isGuest]);
  const user = sessionUser && !sessionUser.is_anonymous ? sessionUser : null;

  const startGuestSession = useCallback(async () => {
    if (sessionUser) return sessionUser;
    const data = await authService.signInAsGuest();
    return data.user ?? null;
  }, [sessionUser]);

  const signIn = async (email: string, pass: string) => authService.signIn(email, pass);

  // Si hay una sesión de invitado, registrarse convierte esa misma cuenta y conserva el avance.
  const signUp = async (email: string, pass: string, name: string, extra?: SignUpExtra) =>
    isGuest ? authService.upgradeGuestWithEmail(email, pass, name, extra) : authService.signUp(email, pass, name, extra);

  const logout = async () => authService.signOut();
  const resetPassword = async (email: string) => authService.resetPasswordForEmail(email);
  const signInWithGoogle = async () => (isGuest ? authService.linkGoogleToGuest() : authService.signInWithGoogle());

  const value: AuthContextType = {
    user,
    sessionUser,
    session,
    loading,
    signIn,
    signUp,
    logout,
    resetPassword,
    signInWithGoogle,
    isAuthenticated: !!user,
    isGuest,
    hasGameAccess: !!sessionUser,
    startGuestSession,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
