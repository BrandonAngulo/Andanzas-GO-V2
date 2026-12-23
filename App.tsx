import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { Toaster, toast } from "sonner";
import AuthRequiredDialog from "./components/shared/AuthRequiredDialog";
import { GuestPlayGate } from "./components/shared/GuestPlay";
import { Search, Route, User, Bell, Sparkles, Shield, AlertTriangle, Maximize2, Minimize2, Share2, Star, Phone, Map, X, Settings2, Award, ArrowLeft, Settings, HelpCircle, Info } from "lucide-react";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogHeading, DialogTitle } from "./components/ui/dialog";
import { ScrollArea } from "./components/ui/scroll-area";

import { Site, Evento, Ruta, ActivePanelType } from './types';
import { cn } from './lib/utils';
import BottomNav from "./components/layout/BottomNav";
import SideRail from "./components/layout/SideRail";
import { DiscoverTabs, DISCOVER_PANELS } from "./components/layout/DiscoverTabs";

import MapaGoogle from "./components/map/MapaGoogle";
import { weeklyPicks } from "./lib/imperdibles";
import { openHashRoute, closeHashRoute, panelHistoryState, cleanUrl } from './lib/navigation';
import { handleOverlayPopstate, runAfterBack } from './lib/backStack';
import ExplorarPanel from "./components/panels/ExplorarPanel";
import HoyPanel from "./components/panels/HoyPanel";
import EventosPanel from "./components/panels/EventosPanel";
import TendenciasPanel from "./components/panels/TendenciasPanel";
import FavoritosPanel from "./components/panels/FavoritosPanel";
import ResenasPanel from "./components/panels/ResenasPanel";
import RutasPanel from "./components/panels/RutasPanel";
import PerfilPanel from "./components/panels/PerfilPanel";
import { UserAvatar } from "./components/shared/UserAvatar";
import SobrePanel from "./components/panels/SobrePanel";
import { SupportUsModal } from "./components/panels/SupportUsModal";
import { MenuPane } from "./components/layout/MenuPane";
import { AlliancesModal } from "./components/panels/AlliancesModal";
import SoportePanel from "./components/panels/SoportePanel";
import RightRail from "./components/layout/RightRail";
import NotificationsPanel from "./components/layout/NotificationsPanel";
import FullView from "./components/views/FullView";
import InsigniasModal from "./components/panels/InsigniasModal";
import ActiveRouteBanner from './components/shared/ActiveRouteBanner';
import { InfoHint } from "./components/shared/InfoHint";
import { useHelpContent } from "./hooks/useHelpContent";
import RouteIntroModal from "./components/views/RouteIntroModal";
import Logo from "./components/layout/Logo";
import AccessibilityMenu from "./components/layout/AccessibilityMenu";
import PrivacyPolicy from './components/legal/PrivacyPolicy';
import TermsOfService from './components/legal/TermsOfService';
import { LegalAcceptanceModal } from './components/legal/LegalAcceptanceModal';
import { useI18n } from "./i18n";
import NoticiasPanel from "./components/panels/NoticiasPanel";
import ConfiguracionPanel from "./components/panels/ConfiguracionPanel";
import OnboardingModal, { onboardingDismissed } from "./components/panels/OnboardingModal";
import { AppTutorialModal, TUTORIAL_SEEN_KEY, TUTORIAL_CLOSED_EVENT } from "./components/views/AppTutorialModal";
import { LanguageChooser, hasChosenLanguage } from "./components/views/LanguageChooser";
import ReviewModal from "./components/views/ReviewModal";
import { userService } from './services/user.service';
import { routesService } from './services/routes.service'; // Kept for updateRouteDetails which might not be in hook yet
import { gamificationService } from './services/gamification.service';
import { analyticsService } from './services/analytics.service';
import AprenderHub from './components/panels/AprenderHub';
import PaQueSepasPanel from './components/panels/PaQueSepasPanel';
import PublicaPanel from './components/panels/PublicaPanel';
import { AUTH_REASONS, type AuthReason } from './lib/authReasons';
import { setHeaderSlotElement } from './lib/headerSlot';
import AdminDashboard from './components/panels/admin/AdminDashboard';
import { GameSessionModal } from './components/views/GameSessionModal';
import { JuegosPanel } from './components/panels/JuegosPanel';
import { ChallengeLobby } from './components/views/ChallengeLobby';
import { ChallengeVerdict } from './components/views/ChallengeVerdict';
import { DuelSession } from './components/views/DuelSession';
import { challengeService, DuelPlay } from './services/challenge.service';
import type { GameSessionMode } from './services/games.service';
import { DailyQuestion } from './components/views/DailyQuestion';
import { DictionaryPanel } from './components/panels/DictionaryPanel';
import { EmailConfirmationPage } from './components/auth/EmailConfirmationPage';

// New Imports
import { useAuth } from './contexts/AuthContext';
import { useAppData } from './contexts/AppDataContext';
import { useUserData } from './contexts/UserDataContext';
import { useSearchFilter } from './hooks/useSearchFilter';
import { useRouteNavigation } from './hooks/useRouteNavigation';
import { useTheme } from './hooks/useTheme';
import { useFeatures } from './contexts/FeatureContext';

// Guía viva del sistema de diseño (/sistema): solo en desarrollo, con VITE_ENABLE_STYLEGUIDE=true
// o en previews de rama de Vercel (host con "-git-", salvo el alias de main). Nunca llega a usuarios.
const StyleGuide = React.lazy(() => import('./components/system/StyleGuide'));
const isStyleGuideEnabled = () => {
  if (import.meta.env.DEV || import.meta.env.VITE_ENABLE_STYLEGUIDE === 'true') return true;
  const host = window.location.hostname;
  return host.includes('-git-') && !host.includes('-git-main-');
};

// Helpers
const parseHash = () => {
  const h = (window.location.hash || "").replace(/^#/, "");
  const parts = h.split("/").filter(Boolean);
  if (parts.length >= 2) {
    const [type, id, sub] = parts;
    if (["site", "event", "route", "challenge"].includes(type)) return { type, id, sub };
  }
  return { type: null, id: null, sub: null };
};

const pushHash = (route: { type: string; id: string } | null) => {
  if (!route || !route.type || !route.id) return;
  openHashRoute(`#/${route.type}/${route.id}`);
};

const defaultAccessibilitySettings = {
  fontSize: 1,
  lineHeight: 1,
  highContrast: false,
  grayscale: false,
};

export default function App() {
  // --- routing for legal pages ---
  const path = window.location.pathname;
  if (path === '/privacy') return <PrivacyPolicy />;
  if (path === '/terms') return <TermsOfService />;
  if (path === '/auth/confirmed') return <EmailConfirmationPage />;
  if (path === '/sistema' && isStyleGuideEnabled()) {
    return (
      <React.Suspense fallback={null}>
        <StyleGuide />
      </React.Suspense>
    );
  }

  const { t, language } = useI18n();
  const { getHelp } = useHelpContent();
  const { isAuthenticated, user, signIn, signUp, hasGameAccess, startGuestSession } = useAuth();

  // --- Global State via Contexts ---
  const { sites, eventos, rutasTematicas, feed, allInsignias, learnEntries, isLoading } = useAppData();
  // Imperdibles de la semana: cambian cada lunes; los usan el mapa y «Lugares».
  const imperdibles = useMemo(() => weeklyPicks(sites, eventos, new Date(), language === 'en' ? 'en' : 'es'), [sites, eventos, language]);
  const {
    favIds,
    reviews,
    earnedInsignias,
    notifications,
    routesInProgress,
    routesCompleted,
    toggleFav,
    addReview,
    markAsRead,
    markAsConsulted,
    markAllAsRead,
    addNotification,
    registerEarnedBadge,
    userProfile
  } = useUserData();
  const { theme, setTheme } = useTheme();
  const { dictionaryVisible } = useFeatures();

  // --- Search & Filter Hook ---
  const {
    query, setQuery,
    selectedCategories,
    minRating, setMinRating,
    showAccessibilityOnly, setShowAccessibilityOnly,
    allCategories,
    results,
    handleCategoryChange,
    clearFilters
  } = useSearchFilter();

  // --- Route Navigation Hook ---
  const {
    activeGuidedRoute,
    previewRoute, setPreviewRoute,
    visitedRoutePoints,
    currentRouteStep, setCurrentRouteStep,
    showRouteModal, setShowRouteModal,
    reviewSiteId, setReviewSiteId,
    startRoute,
    confirmStartRoute,
    handlePointVisited,
    handleReviewClose,
    nextStep,
    prevStep,
    completeRouteById,
    abandonActiveRoute
  } = useRouteNavigation();

  // --- Local UI State ---
  const [activePanel, setActivePanel] = useState<ActivePanelType>("hoy");
  // Ref siempre actualizado al panel actual (para leerlo desde listeners con deps []).
  const activePanelRef = useRef<ActivePanelType>("hoy");
  activePanelRef.current = activePanel;
  const [fullView, setFullView] = useState<{ type: string; data: any } | null>(null);
  useEffect(() => {
    // Al cargar (o recargar) esta entrada pasa a ser la raíz de la app: «cerrar» un detalle no retrocede
    // (saldría de la app) y el estado guardado de una visita anterior no devuelve a un panel que ya no se ve.
    window.history.replaceState(panelHistoryState('hoy'), '', window.location.href);
    const handlePopState = (event: PopStateEvent) => {
      // Si «atrás» era para cerrar una ventana (diálogo, juego…), se cierra y el panel de fondo no cambia.
      if (handleOverlayPopstate(event) === 'skip') return;
      const destination = event.state?.andanzasPanel as ActivePanelType | undefined;
      // Al cerrar un overlay de detalle (sitio/evento/ruta) la entrada de historial no
      // lleva panel: conservar el panel actual (el de origen) en vez de saltar al mapa.
      // Los detalles se abren/cierran con el hash (hashchange) y al cambiar de panel (efecto de abajo).
      setActivePanel(destination ?? activePanelRef.current);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  useEffect(() => {
    // Cada panel nuevo es una entrada sin hash: así «volver» regresa al panel desde el que se llegó,
    // y no reabre un detalle que se dejó atrás.
    runAfterBack(() => {
      if (window.history.state?.andanzasPanel !== activePanel) {
        window.history.pushState(panelHistoryState(activePanel), '', cleanUrl());
      }
    });
  }, [activePanel]);
  // Navegar a otro panel cierra cualquier detalle (sitio/evento/ruta) abierto, para que no
  // quede como overlay encima/por debajo del panel nuevo. Abrir un detalle NO cambia
  // activePanel, así que esto no cierra el detalle recién abierto.
  useEffect(() => {
    setFullView(prev => (prev && ['site', 'event', 'route'].includes(prev.type) ? null : prev));
  }, [activePanel]);
  // Entrada de "Pa' que sepás" a abrir directamente al navegar (p. ej. desde un dato curioso).
  const [pendingLearnEntryId, setPendingLearnEntryId] = useState<string | null>(null);
  const [pendingDictionaryEntryId, setPendingDictionaryEntryId] = useState<string | null>(null);
  // Recuerda cuál era el panel activo justo antes de entrar a 'perfil' (sin importar la
  // entrada: avatar del header, Sidebar, BottomNav o clic en notificación), para que el
  // botón de "cerrar perfil" regrese ahí en vez de saltar siempre al mapa.
  const [lastPanelBeforeProfile, setLastPanelBeforeProfile] = useState<ActivePanelType>("hoy");
  const prevActivePanelRef = useRef<ActivePanelType>("hoy");
  useEffect(() => {
    if (activePanel === 'perfil' && prevActivePanelRef.current !== 'perfil') {
      setLastPanelBeforeProfile(prevActivePanelRef.current);
    }
    prevActivePanelRef.current = activePanel;
  }, [activePanel]);
  useEffect(() => {
    // El diccionario es abierto: la ficha completa (no la lista) es lo que pide cuenta.
    if (activePanel === 'diccionario' && !dictionaryVisible) {
      setActivePanel('mapa');
    }
  }, [activePanel, dictionaryVisible]);
  // Cualquier pantalla puede pedir abrir el inicio de sesión / registro (p. ej. la ficha del diccionario).
  useEffect(() => {
    const open = (e: Event) => askAuth((e as CustomEvent).detail?.reason);
    window.addEventListener('open-auth-dialog', open);
    return () => window.removeEventListener('open-auth-dialog', open);
  }, []);
  const [showNotifications, setShowNotifications] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  /** Por qué se pide la cuenta: cambia el texto del diálogo para explicar qué gana la persona en ese momento. */
  const [authReason, setAuthReason] = useState<AuthReason | null>(null);
  const askAuth = (reason?: AuthReason) => { setAuthReason(reason ?? null); setAuthDialogOpen(true); };
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showInsigniasModal, setShowInsigniasModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showAlliancesModal, setShowAlliancesModal] = useState(false);
  const [badgeProgress, setBadgeProgress] = useState<Record<string, number>>({});
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  // Duelo modo propio (autoritativo): set congelado + rol; renderiza DuelSession en pantalla completa.
  const [duelPlay, setDuelPlay] = useState<{ play: DuelPlay; role: 'challenger' | 'rival' } | null>(null);
  const [duelLoading, setDuelLoading] = useState(false);
  // Pregunta del día abierta desde fuera de los paneles (p.ej. clic en una notificación).
  const [showDailyGlobal, setShowDailyGlobal] = useState(false);
  const duelStartingRef = useRef(false);
  const [activeGameMode, setActiveGameMode] = useState<'levels' | 'legend' | 'timed'>('levels');
  const [activeGameTheme, setActiveGameTheme] = useState<string | undefined>(undefined);
  const [activeGameSessionMode, setActiveGameSessionMode] = useState<GameSessionMode>('reto');
  // Se incrementa en cada "Reintentar" para forzar un remount limpio de GameSessionModal
  // (mismo gameId no cambia por sí solo, así que se necesita este nonce en la key).
  const [gameSessionNonce, setGameSessionNonce] = useState(0);

  // Accessibility & Settings
  const [accessibilitySettings, setAccessibilitySettings] = useState(defaultAccessibilitySettings);
  const [showAccessibilityMenu, setShowAccessibilityMenu] = useState(false);

  // Cabecera del celular: se esconde al bajar por una lista y reaparece al subir (más pantalla para el contenido).
  const [headerHidden, setHeaderHidden] = useState(false);
  const headerBarRef = useRef<HTMLDivElement>(null);
  const scrollMemory = useRef(new WeakMap<Element, number>());
  const headerToggledAt = useRef(0);
  const handleMainScroll = useCallback((e: React.UIEvent<HTMLElement>) => {
    if (typeof window === 'undefined' || window.innerWidth >= 768) return;
    const el = e.target as HTMLElement;
    if (!el || el.scrollHeight <= el.clientHeight + 120) return; // solo listas largas (no carruseles ni pantallas cortas)
    const top = el.scrollTop;
    const prev = scrollMemory.current.get(el) ?? 0;
    scrollMemory.current.set(el, top);
    const delta = top - prev;
    const now = Date.now();
    if (Math.abs(delta) < 8 || now - headerToggledAt.current < 450) return;
    if (delta > 0 && top > 96) { headerToggledAt.current = now; setHeaderHidden(true); }
    else if (delta < 0) { headerToggledAt.current = now; setHeaderHidden(false); }
  }, []);
  // Al cambiar de pantalla la cabecera vuelve; escondida no recibe foco ni lectores de pantalla.
  useEffect(() => { setHeaderHidden(false); }, [activePanel]);
  useEffect(() => {
    const bar = headerBarRef.current;
    if (!bar) return;
    if (headerHidden) bar.setAttribute('inert', ''); else bar.removeAttribute('inert');
  }, [headerHidden]);
  const [menuPane, setMenuPane] = useState<null | 'configuracion' | 'soporte' | 'sobre'>(null);
  const accessibilityMenuRef = useRef<HTMLDivElement>(null);

  // UI Layout Refs
  const mainRef = useRef<HTMLElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  // Other UI State
  const [showSOS, setShowSOS] = useState(false);
  const [aiSheetOpen, setAiSheetOpen] = useState(false);
  const [aiTips, setAiTips] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  // Nota de privacidad: se muestra una sola vez (descarte persistente) y solo cuando el
  // tutorial ya no está en pantalla, para no apilar interrupciones en el primer uso.
  const PRIVACY_NOTE_KEY = 'andanzas_privacy_note_v1';
  const [showPrivacyBanner, setShowPrivacyBanner] = useState(() => {
    try {
      return !localStorage.getItem(PRIVACY_NOTE_KEY) && !!localStorage.getItem('hasSeenAppTutorial_v1');
    } catch { return false; }
  });
  useEffect(() => {
    const onTutorialClosed = () => {
      try { if (!localStorage.getItem(PRIVACY_NOTE_KEY)) setShowPrivacyBanner(true); } catch { /* noop */ }
    };
    window.addEventListener('andanzas:tutorial-closed', onTutorialClosed);
    return () => window.removeEventListener('andanzas:tutorial-closed', onTutorialClosed);
  }, []);
  const dismissPrivacyNote = () => {
    try { localStorage.setItem(PRIVACY_NOTE_KEY, '1'); } catch { /* noop */ }
    setShowPrivacyBanner(false);
  };

  // New Routes State (User created - kept local for now/service call wrapper)
  // TODO: Move completely to UserDataContext if desired, or keep as simple wrapper
  const [userRoutes, setUserRoutes] = useState<Ruta[]>([]);
  const [newRoutePoints, setNewRoutePoints] = useState<Site[]>([]);

  // Derived
  const allRutas = useMemo(() => [...rutasTematicas, ...userRoutes], [rutasTematicas, userRoutes]);
  const unreadCount = notifications.filter(n => !n.leida).length;
  const panelTitle = t(`panelTitles.${activePanel}`);
  // Vistas con portada o encabezado editorial propio. En escritorio, la
  // carcasa general no repite el mismo título; en móvil conserva la barra
  // compacta como referencia de navegación.
  const panelOwnsDesktopHeader = [
    'hoy',
    'explorar',
    'aprender',
    'eventos',
    'rutas',
    'perfil',
    'noticias',
    'paquesepas',
    'juegos',
    'diccionario',
    'admin',
  ].includes(activePanel);
  const tendencias = useMemo(() => [...sites].sort((a, b) => b.visitas + b.rating * 100 - (a.visitas + a.rating * 100)).slice(0, 10), [sites]);
  const gridClass = "grid grid-cols-1 md:grid-cols-[260px_1fr]";
  const isFiltered = query.trim() !== '' || selectedCategories.length > 0;

  // --- Effects ---

  // Load User Routes (this part wasn't in UserContext yet, so we keep it here or call service)
  useEffect(() => {
    if (isAuthenticated && user) {
      routesService.getUserRoutes(user.id).then(setUserRoutes);
      // Bienvenida (gustos): solo a quien aún no la completó ni la omitió, y nunca encima del tutorial
      // (una persona nueva en un dispositivo nuevo vería las dos ventanas apiladas).
      let cancelled = false;
      let onTutorialClosed: (() => void) | undefined;
      userService.getProfile(user.id).then(profile => {
        if (cancelled || !profile || (profile.interests && profile.interests.length > 0) || onboardingDismissed(user.id)) return;
        let tutorialSeen = true;
        try { tutorialSeen = !!localStorage.getItem(TUTORIAL_SEEN_KEY); } catch { /* sin almacenamiento: no se espera */ }
        if (tutorialSeen) { setShowOnboarding(true); return; }
        onTutorialClosed = () => setShowOnboarding(true);
        window.addEventListener(TUTORIAL_CLOSED_EVENT, onTutorialClosed, { once: true });
      });
      return () => {
        cancelled = true;
        if (onTutorialClosed) window.removeEventListener(TUTORIAL_CLOSED_EVENT, onTutorialClosed);
      };
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!user) return;
    void analyticsService.trackEvent('session_start', 'app');
    const closeSession = () => { void analyticsService.endSession(user.id); };
    window.addEventListener('pagehide', closeSession);
    return () => {
      window.removeEventListener('pagehide', closeSession);
      closeSession();
    };
  }, [user?.id]);

  // El idioma elegido viaja con la cuenta (profiles.language) al iniciar sesión o cambiarlo.
  useEffect(() => {
    if (user && hasChosenLanguage()) void userService.updateLanguage(user.id, language);
  }, [user?.id, language]);

  useEffect(() => {
    if (user) void analyticsService.trackEvent('panel_view', 'panel', activePanel);
  }, [activePanel, user?.id]);

  // Accessibility Application
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--font-size-multiplier', String(accessibilitySettings.fontSize));
    root.style.setProperty('--line-height-multiplier', String(accessibilitySettings.lineHeight));
    root.dataset.highContrast = String(accessibilitySettings.highContrast);
    root.dataset.grayscale = String(accessibilitySettings.grayscale);
    root.lang = language;
  }, [accessibilitySettings, language]);

  // Focus Management
  useEffect(() => {
    setTimeout(() => { if (mainRef.current) mainRef.current.focus(); }, 100);
  }, [activePanel]);

  // Progreso de insignias por familia (favoritos/reseñas/rutas), para la barra de
  // avance hacia el siguiente tier en InsigniasModal.
  useEffect(() => {
    if (showInsigniasModal && user) {
      gamificationService.getUserBadgeProgress(user.id).then(setBadgeProgress);
    }
  }, [showInsigniasModal, user]);

  // Hash Sync
  useEffect(() => {
    const syncFromHash = () => {
      const r = parseHash();
      const currentViewId = fullView?.data?.id;
      // Los retos se guardan como challenge_lobby / challenge_verdict: se compara con el tipo ya traducido
      // (antes nunca coincidía y la vista se reasignaba en bucle).
      const wantedType = r.type === "challenge" ? (r.sub === "verdict" ? "challenge_verdict" : "challenge_lobby") : r.type;
      if (r.id === currentViewId && wantedType === fullView?.type) return;

      const getSiteById = (id: string) => sites.find(s => s.id === id);
      const getEventById = (id: string) => eventos.find(e => String(e.id) === id);

      if (!r.type || !r.id) { if (fullView !== null) setFullView(null); return; }
      if (r.type === "site") setFullView({ type: "site", data: getSiteById(r.id) });
      if (r.type === "event") setFullView({ type: "event", data: getEventById(r.id) });
      if (r.type === "route") setFullView({ type: "route", data: allRutas.find(route => route.id === r.id) });
      if (r.type === "challenge") {
         if (r.sub === "verdict") {
             setFullView({ type: "challenge_verdict", data: { id: r.id }});
         } else {
             setFullView({ type: "challenge_lobby", data: { id: r.id }});
         }
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [allRutas, fullView, sites, eventos]);

  useEffect(() => {

    const handleOpenGame = (e: CustomEvent) => {
      if (e.detail?.gameId) {
        // Jugar no exige registro: si aún no hay sesión, se crea una de invitado y se reintenta.
        if (!hasGameAccess) {
          const detail = e.detail;
          startGuestSession()
            .then(() => window.setTimeout(() => window.dispatchEvent(new CustomEvent('open-game', { detail })), 150))
            .catch(() => setAuthDialogOpen(true));
          return;
        }
        const m = e.detail.mode;
        const theme = e.detail.theme && e.detail.theme !== 'all' ? e.detail.theme : undefined;
        const inferredSessionMode: GameSessionMode = m === 'timed'
          ? 'contrarreloj'
          : m === 'legend'
            ? 'historia'
            : theme === 'vocabulario'
              ? 'vocabulario'
              : theme
                ? 'lugar'
                : 'reto';
        setActiveGameMode(m === 'legend' || m === 'timed' ? m : 'levels');
        setActiveGameTheme(theme);
        setActiveGameSessionMode(e.detail.sessionMode || inferredSessionMode);
        setActiveGameId(e.detail.gameId);
      }
    };
    window.addEventListener('open-game' as any, handleOpenGame);

    // Inicia un Duelo nuevo (modo propio): congela set + reglas y abre DuelSession como retador.
    const handleStartDuel = async (e: CustomEvent) => {
      if (!e.detail?.gameId) return;
      if (!isAuthenticated) { setAuthDialogOpen(true); return; }
      if (duelStartingRef.current) return;
      duelStartingRef.current = true;
      setDuelLoading(true);
      try {
        const play = await challengeService.createDuel(e.detail.gameId);
        setDuelPlay({ play, role: 'challenger' });
      } catch (err: any) {
        toast.error(String(err?.message || '').includes('NO_QUESTIONS') ? t('app.esteJuegoNo7d0') : t('app.noSePudo060'));
      } finally {
        duelStartingRef.current = false;
        setDuelLoading(false);
      }
    };
    window.addEventListener('start-duel' as any, handleStartDuel);

    return () => {
      window.removeEventListener('open-game' as any, handleOpenGame);
      window.removeEventListener('start-duel' as any, handleStartDuel);
    };
  }, [isAuthenticated, hasGameAccess]);

  useEffect(() => {
    if (hasGameAccess) return;
    setActiveGameId(null);
    setDuelPlay(null);
  }, [hasGameAccess]);

  // --- Handlers ---
  const handleResetFilter = () => { clearFilters(); if (activePanel !== 'mapa') setActivePanel('mapa'); };
  const getSiteById = (id: string) => sites.find(s => s.id === id);
  const openSite = (s: Site) => {
    // If active route
    if (activeGuidedRoute && activeGuidedRoute.puntos.includes(s.id)) {
      const stepIndex = activeGuidedRoute.puntos.indexOf(s.id);
      setCurrentRouteStep(stepIndex);
    }
    pushHash({ type: "site", id: s.id });
  };
  const openEvent = (e: Evento) => pushHash({ type: "event", id: e.id });
  const openRoute = (r: Ruta) => pushHash({ type: "route", id: r.id });
  const closeFull = () => closeHashRoute();
  // «Ver en el mapa»: la entrada del detalle pasa a ser la del mapa (historial [origen, mapa]); no se usa
  // history.back() porque competía con el cambio de panel y podía terminar en el panel de origen.
  const goToPlaceInMap = (placeName: string) => { closeHashRoute('mapa'); setActivePanel("mapa"); setQuery(placeName); };

  const handleAiSearch = () => {
    if (!isAuthenticated) {
      setAuthDialogOpen(true);
      return;
    }
    toast.info(t('app.laFuncionDe9fc'));
  };

  const avatarUrl = userProfile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const firstLetter = user?.email ? user.email.charAt(0).toUpperCase() : '?';

  const startNewRoute = () => {
    if (!isAuthenticated) { askAuth('createRoute'); return; }
    setNewRoutePoints([]); setActivePanel("rutas");
  };

  const saveNewRoute = async (name: string, description: string, emoji?: string) => {
    if (!isAuthenticated || !name || newRoutePoints.length === 0 || !user) return;
    const ruta: Ruta = {
      id: `r_${Date.now()}`,
      nombre: name,
      puntos: newRoutePoints.map((p) => p.id),
      duracionMin: newRoutePoints.length * 20,
      descripcion: description || `Ruta personalizada con ${newRoutePoints.length} puntos.`,
      justificaciones: newRoutePoints.map(p => `Punto añadido: ${p.nombre}.`),
      recomendaciones: [],
      publico: false,
      emoji: emoji || "🗺️"
    };

    setUserRoutes((r) => [ruta, ...r]); // Optimistic
    setNewRoutePoints([]);

    try {
      const savedRoute = await routesService.createRoute(ruta, user.id);
      if (savedRoute) {
        setUserRoutes(prev => prev.map(r => r.id === ruta.id ? savedRoute : r));
      }
      if (!savedRoute) return;
      // insignia-route-1 (familia route_create) nunca se disparaba desde aquí; se conecta ahora.
      const newBadge = await gamificationService.incrementFamilyProgress(user.id, 'route_create');
      if (newBadge) {
        registerEarnedBadge(newBadge.id);
        addNotification({
          titulo: '¡Nueva Insignia!',
          titulo_en: 'New Badge!',
          descripcion: 'Has desbloqueado: ' + newBadge.nombre,
          descripcion_en: 'You unlocked: ' + (newBadge.nombre_en || newBadge.nombre),
          leida: false,
          icono: Award as any,
          icono_name: 'Award',
          tipo: 'badge_earned',
          dedupe_key: `badge:${newBadge.id}`,
          target_type: 'profile',
          target_id: newBadge.id,
        });
      }
    } catch (e) {
      console.error("Error saving route", e);
    }
  };

  const updateRouteDetails = async (id: string, newName: string, newDescription: string, newPoints?: string[], emoji?: string) => {
    setUserRoutes(prevRutas => prevRutas.map(ruta =>
      ruta.id === id
        ? { ...ruta, nombre: newName, descripcion: newDescription, ...(emoji ? { emoji } : {}), ...(newPoints ? { puntos: newPoints, duracionMin: newPoints.length * 20 } : {}) }
        : ruta
    ));
    const updatePayload: any = { id, nombre: newName, descripcion: newDescription };
    if (newPoints) updatePayload.puntos = newPoints;
    if (emoji) updatePayload.emoji = emoji;
    if (isAuthenticated) routesService.updateRoute(updatePayload);
  };

  const deleteRoute = async (id: string) => {
    setUserRoutes(prev => prev.filter(r => r.id !== id));
    if (isAuthenticated) routesService.deleteRoute(id);
  };

  // Keep toggleRutaPrivacy local logic here since it's admin/user specific
  const toggleRutaPrivacy = async (id: string) => {
    const route = userRoutes.find(r => r.id === id);
    if (!route) return;
    const newStatus = !route.publico;
    setUserRoutes(userRoutes.map(ruta => ruta.id === id ? { ...ruta, publico: newStatus } : ruta));
    if (isAuthenticated) routesService.updateRoute({ id, publico: newStatus });
  };

  const handleShowSOS = (open: boolean) => {
    if (open) { setAiSheetOpen(false); setShowNotifications(false); setShowAccessibilityMenu(false); }
    setShowSOS(open);
  };

  const handleShowNotifications = (open: boolean) => {
    if (open) { setShowSOS(false); setAiSheetOpen(false); setShowAccessibilityMenu(false); }
    setShowNotifications(open);
  };

  const handleShowAccessibilityMenu = (open: boolean) => {
    if (open) { setShowSOS(false); setAiSheetOpen(false); setShowNotifications(false); }
    setShowAccessibilityMenu(open);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Andanzas GO', text: t('shareText'), url: window.location.origin }); }
      catch (error) { console.error('Error sharing:', error); }
    } else { toast.error(t('shareNotSupported')); }
  };

  const generateAiRecommendations = () => {
    toast.info(t('app.laFuncionDe9fc'));
  };

  return (
    <div className="h-[100dvh] flex flex-col w-full bg-muted/20 overflow-hidden">
      <Toaster position="top-center" richColors />
      <AuthRequiredDialog
        open={authDialogOpen}
        onOpenChange={setAuthDialogOpen}
        title={authReason ? AUTH_REASONS[authReason][language === 'es' ? 'es' : 'en'].title : undefined}
        description={authReason ? AUTH_REASONS[authReason][language === 'es' ? 'es' : 'en'].description : undefined}
        onLogin={async (email, password, isSignUp) => {
          if (isSignUp) {
            const result = await signUp(email, password, email.split('@')[0]);
            if (result?.session) setAuthDialogOpen(false);
            return result;
          }
          const result = await signIn(email, password);
          // No forzar navegación a 'perfil': el diálogo de login siempre se abre desde una
          // acción contextual (iniciar ruta, dejar reseña, aceptar reto), así que activePanel
          // y fullView ya reflejan correctamente dónde estaba el usuario.
          setAuthDialogOpen(false);
          return result;
        }}
      />

      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[2000] focus:px-4 focus:py-2 focus:bg-background focus:text-primary focus:border focus:rounded-md shadow-lg transition-transform">
        {language === 'es' ? 'Saltar al contenido principal' : 'Skip to main content'}
      </a>

      <div className="mx-auto flex min-h-0 w-full max-w-[110rem] flex-1 flex-col md:flex-row">
      <SideRail
        activePanel={activePanel}
        setActivePanel={setActivePanel}
        profileAvatar={isAuthenticated ? <UserAvatar userProfile={userProfile} className="h-6 w-6 rounded-full border-2 border-primary" /> : undefined}
      />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {/* Header */}
      <header className={cn("z-[1000] mx-auto w-full flex-shrink-0 pt-[env(safe-area-inset-top)] transition-all duration-300 md:max-w-[100rem] md:px-4 md:pt-3", activeGuidedRoute && "hidden", activePanel === 'mapa' && "max-md:hidden")}>
        <div
          ref={headerBarRef}
          className={cn(
            "flex w-full items-center gap-1 bg-background px-3 py-1.5 sm:gap-2 sm:px-3 md:gap-3 md:rounded-2xl md:border md:bg-card md:px-3.5 md:py-2 md:shadow-sm",
            "max-md:overflow-hidden max-md:transition-[max-height,opacity,padding] max-md:duration-200",
            headerHidden ? "max-md:max-h-0 max-md:py-0 max-md:opacity-0" : "max-md:max-h-16",
          )}
        >
          <div className="mr-1 flex shrink-0 items-center gap-2 md:hidden"><Logo /></div>

          {/* Search Bar */}
          <div className="hidden md:flex items-center gap-2 w-full max-w-md" role="search">
            <div className="relative w-full group">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                aria-label={t('app.searchPlaces')}
                placeholder={t('searchPlaceholder')}
                className="rounded-full bg-muted pl-9 border-transparent shadow-none focus-visible:bg-card"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {/* Search Dropdown logic simplified visually since hooking it up is complex, reusing basic logic */}
              {query.length > 0 && (
                <div className="absolute top-full mt-2 left-0 w-full bg-popover rounded-xl border shadow-lg overflow-hidden z-[60] animate-in slide-in-from-top-2">
                  <ScrollArea className="max-h-[300px]">
                    <div className="p-1 space-y-0.5">
                      {(() => {
                        const siteMatches = sites.filter(s => s.nombre.toLowerCase().includes(query.toLowerCase()));
                        if (siteMatches.length === 0) return <div className="px-4 py-8 text-center text-sm text-muted-foreground">{t('app.noMatches3b4')}</div>;
                        return siteMatches.map(s => (
                          <button key={s.id} className="w-full text-left px-3 py-2 text-sm hover:bg-accent rounded-lg flex items-center gap-2"
                            onClick={() => { pushHash({ type: 'site', id: s.id }); setQuery(''); }}>
                            <Map className="h-4 w-4 text-muted-foreground" /><span className="truncate">{s.nombre}</span>
                          </button>
                        ));
                      })()}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </div>
          </div>

          {/* Escritorio: Lugares · Agenda · Aprender junto al buscador (en celular van bajo la cabecera). */}
          {DISCOVER_PANELS.includes(activePanel) && <DiscoverTabs inline activePanel={activePanel} onChange={setActivePanel} />}

          {/* Escritorio: otras pantallas (Rutas, Perfil) ponen aquí su selector de secciones. */}
          <div ref={setHeaderSlotElement} className="hidden shrink-0 md:block empty:hidden" />

          <div className="flex-1" />

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1 md:gap-1.5">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive sm:hidden"
              aria-label={language === 'es' ? 'Abrir ayuda de emergencia' : 'Open emergency help'}
              title={language === 'es' ? 'Ayuda de emergencia' : 'Emergency help'}
              onClick={() => handleShowSOS(true)}
            >
              <AlertTriangle className="h-5 w-5" />
            </Button>

            <div className="relative" ref={notificationsRef}>
              <Button id="notifications-bell" variant="ghost" size="icon" className="rounded-full max-md:border max-md:bg-card max-md:shadow-sm" aria-label={language === 'es' ? 'Notificaciones' : 'Notifications'} onClick={() => handleShowNotifications(!showNotifications)}>
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && <span aria-hidden="true" className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-warm" />}
              </Button>
              <NotificationsPanel open={showNotifications} onOpenChange={handleShowNotifications} 
                  notifications={notifications} 
                  onMarkAsRead={markAsRead} 
                  onMarkAllAsRead={markAllAsRead} 
                  onOpenNews={() => {
                      setActivePanel('noticias');
                      setShowNotifications(false);
                  }}
                  onNotificationClick={(notif) => {
                      markAsConsulted(notif.id);
                      setShowNotifications(false);

                      if (notif.target_type === 'daily_question' || notif.tipo === 'daily_question') {
                          setShowDailyGlobal(true);
                      } else if (notif.target_type === 'dictionary' || notif.tipo === 'word_of_day') {
                          setPendingDictionaryEntryId(notif.target_id || null);
                          setActivePanel('diccionario');
                      } else if (notif.target_type === 'learn') {
                          setPendingLearnEntryId(notif.target_id || null);
                          setActivePanel('paquesepas');
                      } else if (notif.target_type === 'explore' || notif.tipo === 'daily_fact') {
                          setActivePanel('explorar');
                      } else if (notif.tipo === 'curious_fact') {
                          setPendingLearnEntryId(notif.target_id || null);
                          setActivePanel('paquesepas');
                      } else if (notif.target_type === 'route') {
                          const route = rutasTematicas.find(item => item.id === notif.target_id);
                          if (route) openRoute(route);
                          else setActivePanel('rutas');
                      } else if (notif.target_type === 'event') {
                          const event = eventos.find(item => item.id === notif.target_id);
                          if (event) openEvent(event);
                          else setActivePanel('eventos');
                      } else if (notif.target_type === 'game') {
                          setActivePanel('juegos');
                          if (notif.target_id) {
                              window.setTimeout(() => window.dispatchEvent(new CustomEvent('open-game', {
                                  detail: { gameId: notif.target_id },
                              })), 250);
                          }
                      } else if (notif.target_type === 'submission') {
                          setActivePanel('publica');
                      } else if (notif.target_type === 'submission_admin') {
                          setActivePanel('admin');
                      } else if (notif.target_type === 'weekly_goals' || notif.tipo === 'weekly_goal') {
                          setActivePanel('juegos');
                      } else if (notif.target_type === 'url' && notif.target_id) {
                          window.open(notif.target_id, '_blank', 'noopener,noreferrer');
                      } else if (notif.target_type === 'profile' || notif.tipo === 'badge_earned' || notif.tipo === 'reward' || notif.titulo.includes('Insignia') || notif.titulo.includes('Banner')) {
                          setActivePanel('perfil');
                      } else if (notif.tipo === 'broadcast') {
                          setActivePanel('noticias');
                      }
                  }}
              />
            </div>

            <div className="relative" ref={accessibilityMenuRef}>
              <AccessibilityMenu open={showAccessibilityMenu} onOpenChange={handleShowAccessibilityMenu} settings={accessibilitySettings} onSettingsChange={setAccessibilitySettings} onReset={() => setAccessibilitySettings(defaultAccessibilitySettings)} />
            </div>

          </div>
        </div>
      </header>

      <main ref={mainRef} id="main-content" tabIndex={-1} onScrollCapture={handleMainScroll} className={cn("mx-auto w-full max-w-[100rem] flex-1 min-h-0 px-0 pb-[calc(4.6rem+env(safe-area-inset-bottom))] pt-1.5 focus:outline-none md:px-4 md:pb-3 md:pt-3", "gap-2 md:gap-4")}>
        <section className="relative h-full flex flex-col min-h-0 w-full">
          <Card className="flex h-full flex-col overflow-hidden rounded-none border-0 bg-background shadow-none md:rounded-2xl">
            <CardHeader className={cn(
              "flex min-h-[3rem] flex-row items-center justify-between space-y-0 border-b bg-card px-3 py-1.5 md:min-h-0 md:px-4 md:py-2",
              panelOwnsDesktopHeader && "md:hidden",
              // El mapa ocupa toda la pantalla: sus controles (buscador, categorías, crear ruta, ayuda, SOS) van sobre el mapa.
              activePanel === 'mapa' && "hidden",
              // Estas pantallas ya traen su propio título (cabecera compacta o selector): no se repite barra.
              ['hoy', 'explorar', 'eventos', 'aprender', 'paquesepas', 'rutas', 'noticias', 'diccionario', 'juegos', 'perfil'].includes(activePanel) && "hidden",
            )}>
              <CardTitle className="flex min-w-0 items-center gap-1.5 text-heading md:gap-2">
                {!['mapa', 'rutas', 'hoy', 'perfil', ...DISCOVER_PANELS].includes(activePanel) && (
                  <Button type="button" size="icon" variant="ghost" className="-ml-2 shrink-0 rounded-full" aria-label={t('app.volverAlPanelabe')} title="Volver" onClick={() => window.history.back()}>
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                )}
                <span className="truncate">{panelTitle}</span>
                {['mapa', 'favoritos', 'reseñas', 'tendencias', 'noticias', 'diccionario', 'perfil'].includes(activePanel) && (() => {
                  const help = getHelp(activePanel);
                  return <InfoHint size="sm" title={help.title} label={help.title} body={help.body} />;
                })()}
              </CardTitle>
              {activePanel === "mapa" && <Button variant="default" size="sm" onClick={startNewRoute} className="shrink-0 rounded-full px-4"><Route className="mr-1 h-4 w-4" /><span className="hidden min-[390px]:inline">{language === 'es' ? 'Vivir / Crear Ruta' : 'Live / Create Route'}</span><span className="min-[390px]:hidden">{language === 'es' ? 'Crear ruta' : 'Create'}</span></Button>}
            </CardHeader>
            {DISCOVER_PANELS.includes(activePanel) && <DiscoverTabs activePanel={activePanel} onChange={setActivePanel} />}
            <CardContent className="ui-density-balanced relative min-h-0 flex-1 overflow-hidden p-0">
              {/* PANELS */}
              {activePanel === 'mapa' && (
                <MapaGoogle
                  sites={activeGuidedRoute ? sites.filter(s => activeGuidedRoute.puntos.includes(s.id)) : results}
                  onSelect={openSite}
                  allCategories={allCategories}
                  selectedCategories={selectedCategories}
                  onCategoryChange={handleCategoryChange}
                  onClearCategories={clearFilters}
                  isFiltered={isFiltered || minRating > 0 || showAccessibilityOnly}
                  onResetFilter={handleResetFilter}
                  isLoading={isLoading}
                  activeRoute={activeGuidedRoute}
                  activeRouteStep={currentRouteStep}
                  minRating={minRating}
                  onRatingChange={setMinRating}
                  showAccessibilityOnly={showAccessibilityOnly}
                  onAccessibilityChange={setShowAccessibilityOnly}
                  plannedRoutePoints={newRoutePoints}
                  imperdibles={imperdibles}
                  onSOS={() => handleShowSOS(true)}
                  onCreateRoute={startNewRoute}
                  help={getHelp('mapa')}
                />
              )}
              {activePanel === 'hoy' && (
                <HoyPanel
                  sites={sites}
                  eventos={eventos}
                  rutas={rutasTematicas}
                  learnEntries={learnEntries}
                  routesInProgress={routesInProgress}
                  routesCompleted={routesCompleted}
                  dictionaryVisible={dictionaryVisible}
                  isLoading={isLoading}
                  onOpenSite={openSite}
                  onOpenEvent={openEvent}
                  onOpenRoute={openRoute}
                  onOpenLearnEntry={(id) => { setPendingLearnEntryId(id); setActivePanel('paquesepas'); }}
                  onNavigate={setActivePanel}
                />
              )}
              {activePanel === 'aprender' && <AprenderHub learnEntries={learnEntries} dictionaryVisible={dictionaryVisible} onNavigate={setActivePanel} onOpenLearnEntry={(id) => { setPendingLearnEntryId(id); setActivePanel('paquesepas'); }} />}
              {activePanel === 'explorar' && <ExplorarPanel sites={sites} imperdibles={imperdibles} query={query} onOpenSite={openSite} selectedId={fullView?.type === 'site' ? fullView.data?.id : undefined} onOpenRoute={openRoute} onPublish={() => setActivePanel('publica')} onNavigateToRoutes={() => setActivePanel('rutas')} onNavigateToAprende={() => setActivePanel('paquesepas')} onOpenLearnEntry={(id) => { setPendingLearnEntryId(id); setActivePanel('paquesepas'); }} rutasTematicas={rutasTematicas} onNavigateToTab={(tab, itemId) => { setActivePanel(tab as any); if (tab === 'juegos' && itemId) { setTimeout(() => window.dispatchEvent(new CustomEvent('open-game', { detail: { gameId: itemId } })), 300); } }} />}
              {activePanel === 'eventos' && <EventosPanel eventos={eventos} query={query} sites={sites} onOpenEvent={openEvent} selectedId={fullView?.type === 'event' ? fullView.data?.id : undefined} onPublish={() => setActivePanel('publica')} />}
              {activePanel === 'tendencias' && <TendenciasPanel items={tendencias} query={query} onOpenSite={openSite} />}
              {activePanel === 'favoritos' && <FavoritosPanel ids={favIds} query={query} onOpen={(id) => openSite(getSiteById(id)!)} onToggleFav={(id) => toggleFav(id, getSiteById(id)?.nombre || '')} sites={sites} />}
              {activePanel === 'reseñas' && <ResenasPanel reviews={reviews} sites={sites} />}
              {activePanel === 'rutas' && <RutasPanel query={query} rutas={userRoutes} suggestedRoutes={rutasTematicas} newPoints={newRoutePoints} allSites={sites} onAddPoint={(p) => setNewRoutePoints(prev => (prev.find(x => x.id === p.id) ? prev : [...prev, p]))} onRemovePoint={(id) => setNewRoutePoints(prev => prev.filter(x => x.id !== id))} onReorderPoints={setNewRoutePoints} onSave={saveNewRoute} onOpenDetail={openRoute} onTogglePrivacy={toggleRutaPrivacy} onDelete={deleteRoute} onUpdateDetails={updateRouteDetails} onStartRoute={(r) => { const res = startRoute(r); if (!res) { askAuth('route'); } else if (res === 'started') { setActivePanel('mapa'); } }} onCompleteRoute={completeRouteById} routesInProgress={routesInProgress} routesCompleted={routesCompleted} />}
              {activePanel === 'perfil' && <PerfilPanel favCount={favIds.length} reviewsCount={reviews.length} rutasCount={userRoutes.length} insigniasCount={earnedInsignias.length} onOpenInsigniasModal={() => setShowInsigniasModal(true)} routesInProgressCount={routesInProgress.length} routesCompletedCount={routesCompleted.length} routes={[...rutasTematicas, ...userRoutes]} routesInProgressIds={routesInProgress} routesCompletedIds={routesCompleted} onOpenRoute={(r) => { if (r.content_only || !r.puntos || r.puntos.length === 0) { openRoute(r); return; } const res = startRoute(r); if (!res) { askAuth('route'); } else if (res === 'started') { setActivePanel('mapa'); } }} favoriteSiteIds={favIds} sites={sites} toggleFav={(id) => toggleFav(id, getSiteById(id)?.nombre || '')} onOpenSite={openSite} onNavigate={setActivePanel} more={{ onOpenSupport: () => setShowSupportModal(true), onOpenAlliances: () => setShowAlliancesModal(true), onShare: handleShare, onOpenAccessibility: () => handleShowAccessibilityMenu(true), onOpenPane: (k) => setMenuPane(k), onNavigate: setActivePanel }} />}
              {activePanel === 'configuracion' && <ConfiguracionPanel theme={theme} setTheme={setTheme} />}
              {activePanel === 'publica' && <PublicaPanel onRequestAuth={() => askAuth('publish')} />}
              {activePanel === 'sobre' && <SobrePanel />}
              {activePanel === 'soporte' && <SoportePanel />}
              {activePanel === 'noticias' && <NoticiasPanel feed={feed} onOpenSite={openSite} sites={sites} />}
              {activePanel === 'paquesepas' && <PaQueSepasPanel entries={learnEntries} isLoading={isLoading} onOpenSite={(id) => openSite(getSiteById(id)!)} initialEntryId={pendingLearnEntryId} onInitialConsumed={() => setPendingLearnEntryId(null)} dictionaryVisible={dictionaryVisible} onOpenDictionary={() => setActivePanel('diccionario')} onRequestAuth={() => askAuth('story')} />}
              {activePanel === 'juegos' && !hasGameAccess && <GuestPlayGate onRequestAccount={() => setAuthDialogOpen(true)} />}
              {activePanel === 'juegos' && hasGameAccess && <JuegosPanel onRequestAccount={() => setAuthDialogOpen(true)} onPlayGame={(gameId, mode, theme, sessionMode) => window.dispatchEvent(new CustomEvent('open-game', { detail: { gameId, mode, theme, sessionMode } }))} />}
              {activePanel === 'diccionario' && dictionaryVisible && (
                <DictionaryPanel
                  initialEntryId={pendingDictionaryEntryId}
                  onInitialConsumed={() => setPendingDictionaryEntryId(null)}
                />
              )}
              {activePanel === 'admin' && <AdminDashboard />}

              {/* Full View: overlay que cubre el panel dentro del CardContent (no debajo). */}
              {/* Detalle de sitio, evento o ruta: hoja inferior en celular, panel lateral en PC. */}
              {fullView && ["site", "event", "route"].includes(fullView.type) && (
                <FullView view={fullView} onClose={closeFull} isFav={(id) => favIds.includes(id)} toggleFav={(id) => toggleFav(id, getSiteById(id)?.nombre || '')} addReview={addReview} addToRoute={(site) => setNewRoutePoints(prev => (prev.find(p => p.id === site.id) ? prev : [...prev, site]))} goToPlaceInMap={goToPlaceInMap} onStartRoute={(r) => { const res = startRoute(r); if (!res) { askAuth('route'); } else { if (res === 'started') { setActivePanel('mapa'); } closeFull(); } }} onCompleteRoute={() => { }} routesInProgress={routesInProgress} routesCompleted={routesCompleted} sites={sites} onAuthRequired={(r) => askAuth(r)} onNavigateToAprende={() => setActivePanel('aprender')} />
              )}
              {fullView && fullView.type === 'challenge_lobby' && <ChallengeLobby challengeId={fullView.data.id} onClose={closeFull} isAuthenticated={isAuthenticated} onAccept={(_gameId, challengeId) => {
                if (!isAuthenticated) { setAuthDialogOpen(true); return; }
                closeFull();
                duelStartingRef.current = true; setDuelLoading(true);
                challengeService.getDuelPlay(challengeId)
                  .then(play => setDuelPlay({ play, role: 'rival' }))
                  .catch((err: any) => {
                    const m = String(err?.message || '');
                    toast.error(
                      m.includes('NOT_READY') ? t('app.elRetadorAun4e4') :
                      m.includes('EXPIRED') ? t('app.esteRetoYadf4') :
                      m.includes('ALREADY_TAKEN') ? t('app.otraPersonaYa2a3') :
                      m.includes('IS_CHALLENGER') ? t('app.noPodesJugar8e0') :
                      t('app.noSePudod98')
                    );
                  })
                  .finally(() => { duelStartingRef.current = false; setDuelLoading(false); });
              }} />}
              {fullView && fullView.type === 'challenge_verdict' && <ChallengeVerdict challengeId={fullView.data.id} onClose={closeFull} />}
            </CardContent>
          </Card>

          {/* Active Route Banner (Route Companion Panel) */}
          {activeGuidedRoute && (
            <ActiveRouteBanner
              route={activeGuidedRoute}
              currentStep={currentRouteStep}
              sites={sites}
              onCancel={() => setShowCancelConfirmation(true)}
              onNext={nextStep}
              onPrev={prevStep}
              onComplete={() => completeRouteById(activeGuidedRoute.id)}
              visitedPoints={visitedRoutePoints}
              onPointVisited={handlePointVisited}
              onSetStep={setCurrentRouteStep}
              onOpenSiteDetails={openSite}
            />
          )}
        </section>
      </main>
      </div>
      </div>

      <BottomNav activePanel={activePanel} setActivePanel={setActivePanel} />

      {/* Floating Buttons */}
      <div className="fixed bottom-6 right-4 z-nav hidden md:block">
        <Button variant="destructive" size="icon" className="rounded-full shadow-lg" aria-label={language === 'es' ? 'Abrir ayuda de emergencia' : 'Open emergency help'} title={language === 'es' ? 'Ayuda de emergencia' : 'Emergency help'} onClick={() => handleShowSOS(true)}><AlertTriangle className="h-5 w-5" /></Button>
      </div>

      <Dialog open={showSOS} onOpenChange={handleShowSOS}>
        <DialogContent className="max-w-md">
          <DialogHeading icon={AlertTriangle} tone="danger" title={t('sos.title')} description={t('sos.description')} />
          <div className="grid gap-3">
            <Button variant="destructive" size="lg" className="h-auto min-h-14 justify-start whitespace-normal rounded-xl px-5 py-3 text-left" onClick={() => { window.location.href = 'tel:123'; }}><Phone className="mr-3 h-5 w-5 shrink-0" aria-hidden="true" />{t('sos.emergencyLine')}</Button>
            <p className="text-caption text-muted-foreground">{t('sos.disclaimer')}</p>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Nota de privacidad (discreta, una sola vez) */}
      {showPrivacyBanner && (
        <div role="status" className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 right-3 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-2xl border bg-card p-3 text-label shadow-lg md:bottom-4 md:left-auto md:right-4 md:mx-0">
          <Shield className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="flex-1">
            {t('app.cuidamosTusDatos776')} <a href="/privacy" className="font-medium text-primary underline underline-offset-2">{t('app.masInformacionaf8')}</a>
          </span>
          <Button size="sm" variant="secondary" onClick={dismissPrivacyNote}>{t('app.entendido3f3')}</Button>
        </div>
      )}

      {/* Paneles y diálogos */}
      <SupportUsModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
        onOpenAlliances={() => { setShowSupportModal(false); setTimeout(() => setShowAlliancesModal(true), 150); }}
      />

      <MenuPane open={menuPane === 'configuracion'} onClose={() => setMenuPane(null)} title={language === 'es' ? 'Configuración' : 'Settings'} icon={Settings}>
        <ConfiguracionPanel theme={theme} setTheme={setTheme} />
      </MenuPane>
      <MenuPane open={menuPane === 'soporte'} onClose={() => setMenuPane(null)} title={language === 'es' ? 'Ayuda' : 'Help'} icon={HelpCircle}>
        <SoportePanel />
      </MenuPane>
      <MenuPane open={menuPane === 'sobre'} onClose={() => setMenuPane(null)} title={language === 'es' ? 'Sobre Andanzas GO' : 'About Andanzas GO'} icon={Info}>
        <SobrePanel />
      </MenuPane>

      <AlliancesModal isOpen={showAlliancesModal} onClose={() => setShowAlliancesModal(false)} />

      <InsigniasModal open={showInsigniasModal} onOpenChange={setShowInsigniasModal} earnedInsigniaIds={earnedInsignias} allInsignias={allInsignias} badgeProgress={badgeProgress} />

      <ReviewModal
        isOpen={!!reviewSiteId}
        onClose={handleReviewClose}
        site={sites.find(s => s.id === reviewSiteId)}
        onSubmit={addReview}
      />

      <Dialog open={showCancelConfirmation} onOpenChange={setShowCancelConfirmation}>
        <DialogContent>
          <DialogHeader><DialogTitle>{t('app.cancelarMisione2b')}</DialogTitle></DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelConfirmation(false)}>{t('app.continuar64b')}</Button>
            <Button variant="destructive" onClick={() => { abandonActiveRoute(); setShowCancelConfirmation(false); setActivePanel("rutas"); }}>{t('app.siSalirf2b')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {previewRoute && <RouteIntroModal route={previewRoute} sites={sites} badges={allInsignias} onStart={() => { confirmStartRoute(); setActivePanel('mapa'); }} onClose={() => setPreviewRoute(null)} onAuthRequired={() => askAuth('route')} />}
      <OnboardingModal isOpen={showOnboarding} onClose={() => setShowOnboarding(false)} />
      <LanguageChooser />
      <AppTutorialModal />
      <LegalAcceptanceModal />
      {hasGameAccess && activeGameId && <GameSessionModal key={`${activeGameId}-${activeGameMode}-${activeGameSessionMode}-${activeGameTheme || 'all'}-${gameSessionNonce}`} gameId={activeGameId} mode={activeGameMode} theme={activeGameTheme} sessionMode={activeGameSessionMode} onClose={() => { setActiveGameId(null); }} onNavigate={(panel) => { setActivePanel(panel as ActivePanelType); setActiveGameId(null); }} onRetry={() => setGameSessionNonce(n => n + 1)} />}
      {duelLoading && !duelPlay && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background"><div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" /></div>}
      {duelPlay && <DuelSession play={duelPlay.play} role={duelPlay.role} onExit={(submitted) => { setDuelPlay(null); if (submitted) setActivePanel('juegos'); }} />}
      {isAuthenticated && showDailyGlobal && <DailyQuestion onClose={() => setShowDailyGlobal(false)} />}
    </div>
  );
}
