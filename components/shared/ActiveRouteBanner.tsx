import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import {
  X,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Navigation,
  ChevronUp,
  ChevronDown,
  CheckCircle,
  Award,
  HelpCircle,
  Route as RouteIcon,
  Sparkles,
  Flag,
  Camera,
  Eye,
  Search,
  GitFork
} from 'lucide-react';
import { useI18n } from '../../i18n';
import { cn, getTranslated } from '../../lib/utils';
import { Site, Ruta, Challenge } from '../../types';
import { gamificationService } from '../../services/gamification.service';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';
import { LazyImage } from '../ui/lazy-image';
import { getSiteFallbackImage, getSiteImage } from '../../lib/route-media';

interface ActiveRouteBannerProps {
  route: Ruta;
  currentStep: number;
  sites: Site[];
  onCancel: () => void;
  onNext: () => void;
  onPrev: () => void;
  onComplete: () => void;
  visitedPoints: string[];
  onPointVisited: (siteId: string) => void;
  onSetStep?: (step: number) => void;
  onOpenSiteDetails?: (site: Site) => void;
}

const ActiveRouteBanner: React.FC<ActiveRouteBannerProps> = ({
  route,
  currentStep,
  sites,
  onCancel,
  onNext,
  onPrev,
  onComplete,
  visitedPoints,
  onPointVisited,
  onSetStep,
  onOpenSiteDetails
}) => {
  const { t, language } = useI18n();
  const { user } = useAuth();

  // Bottom Sheet State
  const [isExpanded, setIsExpanded] = useState(false);

  // Challenge / Geolocation State
  const [checkingLocation, setCheckingLocation] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [showManualCheckin, setShowManualCheckin] = useState(false);
  const [userAnswer, setUserAnswer] = useState<string | null>(null);
  const [wrongAnswers, setWrongAnswers] = useState<string[]>([]);
  const [isCorrect, setIsCorrect] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [decisionResponse, setDecisionResponse] = useState<string | null>(null);

  // Active step points
  const currentPointId = route.puntos[currentStep];
  const currentPoint = sites.find(s => s.id === currentPointId);
  const challenge: Challenge | undefined = route.gamificacion ? route.gamificacion[currentStep] : undefined;

  const isFirst = currentStep === 0;
  const isLast = currentStep === route.puntos.length - 1;
  const isCurrentPointVisited = currentPoint ? visitedPoints.includes(currentPoint.id) : false;

  // Reset challenge UI states when currentStep changes
  useEffect(() => {
    setGpsError(null);
    setShowManualCheckin(false);
    setUserAnswer(null);
    setWrongAnswers([]);
    setIsCorrect(false);
    setPhotoPreview(null);
    setPhotoName(null);
    setDecisionResponse(null);
  }, [currentStep]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  if (!route || !currentPoint) return null;

  // Haversine Distance Formula
  const getDistanceInMeters = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) *
        Math.cos(phi2) *
        Math.sin(deltaLambda / 2) *
        Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  // Verify GPS Check-In
  const verifyCheckIn = () => {
    if (!currentPoint) return;
    setCheckingLocation(true);
    setGpsError(null);

    if (!navigator.geolocation) {
      setCheckingLocation(false);
      setGpsError(
        language === 'es'
          ? 'La geolocalización no está soportada por tu navegador.'
          : 'Geolocation is not supported by your browser.'
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        const targetLat = currentPoint.lat;
        const targetLng = currentPoint.lng;

        const distance = getDistanceInMeters(userLat, userLng, targetLat, targetLng);
        const requiredRadius = challenge?.checkin_data?.radius_meters || 100; // strictly 100m

        if (distance <= requiredRadius) {
          setCheckingLocation(false);
          setIsCorrect(true);
          onPointVisited(currentPoint.id);
          if (user && challenge) {
            await gamificationService.claimActionPoints('route_challenge', route.id, currentPoint.id);
          }
          toast.success(language === 'es' ? '¡Llegaste al punto!' : 'You have arrived!');
        } else {
          setCheckingLocation(false);
          const distanceStr =
            distance >= 1000
              ? `${(distance / 1000).toFixed(1)} km`
              : `${Math.round(distance)} m`;

          const errorMsg =
            language === 'es'
              ? `Estás a ${distanceStr} de distancia. Debés estar a menos de ${requiredRadius}m para registrar tu visita.`
              : `You are ${distanceStr} away. You must be within ${requiredRadius}m to register your visit.`;

          setGpsError(errorMsg);
          if (challenge?.allow_manual_trivia) {
            setShowManualCheckin(true);
          }
        }
      },
      (error) => {
        console.error('GPS error:', error);
        setCheckingLocation(false);
        const errorMsg =
          language === 'es'
            ? 'No pudimos obtener tu ubicación. Por favor activá el GPS o usá la validación manual.'
            : 'Could not obtain location. Please enable GPS or use manual validation.';
        setGpsError(errorMsg);
        if (challenge?.allow_manual_trivia) {
          setShowManualCheckin(true);
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Verify Trivia
  const verifyTriviaLogic = async (data: any, actionType: 'route_challenge' | 'route_challenge_manual') => {
    if (!userAnswer || !data) return;

    const correct = getTranslated(data, 'correct_answer', language);

    if (userAnswer === correct) {
      setIsCorrect(true);
      onPointVisited(currentPoint.id);
      if (user) {
        await gamificationService.claimActionPoints(actionType, route.id, currentPoint.id);
      }
      toast.success(language === 'es' ? '¡Respuesta correcta!' : 'Correct answer!');
    } else {
      setWrongAnswers(prev => [...prev, userAnswer]);
      setUserAnswer(null);
    }
  };

  const handleVerifyTrivia = () =>
    verifyTriviaLogic(challenge?.quiz_data, 'route_challenge');

  const handleVerifyManualTrivia = () =>
    verifyTriviaLogic(challenge?.manual_trivia_data, 'route_challenge_manual');

  const completeSituatedChallenge = async () => {
    setIsCorrect(true);
    onPointVisited(currentPoint.id);
    if (user) {
      await gamificationService.claimActionPoints('route_challenge', route.id, currentPoint.id);
    }
    toast.success(
      (challenge ? getTranslated(challenge, 'completed_message', language) : '')
        || (language === 'es' ? '¡Hallazgo registrado!' : 'Discovery recorded!')
    );
  };

  const handlePhotoSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleDecisionSelected = (option: NonNullable<Challenge['decision_data']>['options'][number]) => {
    setUserAnswer(getTranslated(option, 'label', language));
    setDecisionResponse(getTranslated(option, 'response', language));
  };

  const handleNextStep = () => {
    if (allStopsCompleted) {
      onComplete();
    } else if (recommendedNextIndex >= 0 && onSetStep) {
      onSetStep(recommendedNextIndex);
      setIsExpanded(false);
    } else {
      onNext();
    }
  };

  const visitedStopCount = route.puntos.filter(pointId => visitedPoints.includes(pointId)).length;
  const allStopsCompleted = visitedStopCount === route.puntos.length;
  const routeProgress = Math.round((visitedStopCount / Math.max(route.puntos.length, 1)) * 100);
  const recommendedNextIndex = (() => {
    if (allStopsCompleted) return -1;
    for (let offset = 1; offset <= route.puntos.length; offset += 1) {
      const candidate = (currentStep + offset) % route.puntos.length;
      if (!visitedPoints.includes(route.puntos[candidate])) return candidate;
    }
    return -1;
  })();
  const currentImage = getSiteImage(currentPoint, route);
  const routeStops = route.puntos
    .map(pointId => sites.find(site => site.id === pointId))
    .filter(Boolean) as Site[];
  const routeName = getTranslated(route, 'nombre', language);
  const currentPointName = getTranslated(currentPoint, 'nombre', language);
  const ChallengeIcon =
    challenge?.type === 'PHOTO'
      ? Camera
      : challenge?.type === 'OBSERVATION'
        ? Eye
        : challenge?.type === 'DETAIL_HUNT'
          ? Search
          : challenge?.type === 'DECISION'
            ? GitFork
            : Award;

  return (
    <div
      className={cn(
        "absolute bottom-[calc(5.55rem+env(safe-area-inset-bottom))] left-2 right-2 z-[90] transition-all duration-300 ease-in-out md:bottom-5 md:left-auto md:right-5 md:w-[26rem]",
        isExpanded ? "h-[min(64dvh,36rem)] md:h-[min(76vh,43rem)]" : "h-auto"
      )}
    >
      <Card className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border-white/20 bg-background/97 shadow-[0_30px_90px_-34px_rgba(3,63,56,0.9)] ring-1 ring-emerald-950/10 backdrop-blur-xl">
        {/* Slider drag indicator */}
        <button
          type="button"
          className="flex w-full shrink-0 flex-col items-center pb-1 pt-2 transition-colors hover:bg-muted/30"
          onClick={() => setIsExpanded(prev => !prev)}
          aria-label={isExpanded
            ? (language === 'es' ? 'Contraer información de la parada' : 'Collapse stop information')
            : (language === 'es' ? 'Ampliar información de la parada' : 'Expand stop information')}
        >
          <span className="mb-1 h-1 w-12 rounded-full bg-muted-foreground/30" />
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground/60" />
          ) : (
            <ChevronUp className="h-4 w-4 text-muted-foreground/60" />
          )}
        </button>

        {/* Collapsed Header Info */}
        <div className="shrink-0 border-b border-border/40 px-3 pb-3 md:px-4 md:pb-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="h-6 cursor-pointer rounded-full border-emerald-500/30 bg-emerald-500/10 px-2 text-[10px] font-black uppercase tracking-[0.12em] text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                onClick={() => setIsExpanded(prev => !prev)}
              >
                <RouteIcon className="mr-1 h-3 w-3" />
                {t('guidedRoute.activeRoute') || "Ruta activa"}
              </Badge>
              <span className="max-w-[9rem] truncate text-[11px] font-black text-foreground/75 md:hidden">
                {routeName}
              </span>
              
              <div className="flex items-center gap-1 rounded-full bg-muted/80 px-1 py-0.5 shadow-sm">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 rounded-full p-0 hover:bg-background"
                  onClick={onPrev} 
                  disabled={isFirst}
                  title={language === 'es' ? "Anterior" : "Previous"}
                >
                  <ChevronLeft className="h-3.5 w-3.5 text-foreground/75" />
                </Button>
                <span className="select-none px-1 font-mono text-[10px] font-bold text-muted-foreground">
                  {currentStep + 1} / {route.puntos.length}
                </span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 rounded-full p-0 hover:bg-background"
                  onClick={onNext} 
                  disabled={isLast}
                  title={language === 'es' ? "Siguiente" : "Next"}
                >
                  <ChevronRight className="h-3.5 w-3.5 text-foreground/75" />
                </Button>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              className="h-7 rounded-full px-2 text-[10px] font-bold text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              onClick={onCancel}
            >
              {language === 'es' ? "Salir" : "Quit"}
            </Button>
          </div>

          <div className="mb-3 hidden items-center justify-between gap-3 rounded-2xl bg-[#063f38] px-3.5 py-2.5 text-white md:flex">
            <div className="min-w-0">
              <p className="truncate text-xs font-black">{routeName}</p>
              <p className="mt-0.5 text-[10px] font-semibold text-white/65">
                {language === 'es'
                  ? `${visitedStopCount} de ${route.puntos.length} paradas completadas`
                  : `${visitedStopCount} of ${route.puntos.length} stops completed`}
              </p>
            </div>
            <span className="shrink-0 font-mono text-sm font-black text-orange-300">{routeProgress}%</span>
          </div>

          <div className="mb-3 flex items-center gap-2">
            <div className="min-w-0 flex-1 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="flex min-w-max items-center pr-1">
                {routeStops.map((stop, index) => {
                  const isVisited = visitedPoints.includes(stop.id);
                  const isActive = index === currentStep;
                  return (
                    <React.Fragment key={stop.id}>
                      <button
                        type="button"
                        onClick={() => onSetStep?.(index)}
                        className={cn(
                          'relative h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 bg-emerald-100 shadow-sm transition-transform',
                          isActive ? 'scale-110 border-orange-400 ring-2 ring-orange-200' : 'border-white',
                          isVisited && 'ring-2 ring-emerald-400',
                        )}
                        aria-label={`${language === 'es' ? 'Elegir parada' : 'Choose stop'} ${index + 1}: ${getTranslated(stop, 'nombre', language)}`}
                      >
                        <LazyImage
                          src={getSiteImage(stop, route)}
                          fallbackSrc={getSiteFallbackImage(stop, route)}
                          alt=""
                          className="h-full w-full"
                          textFallback={`${index + 1}`}
                        />
                        <span className={cn(
                          'absolute inset-x-0 bottom-0 z-30 grid h-4 place-items-center text-[9px] font-black text-white',
                          isVisited ? 'bg-emerald-600' : isActive ? 'bg-orange-500' : 'bg-slate-900/65',
                        )}>
                          {isVisited ? <CheckCircle className="h-3 w-3" /> : index + 1}
                        </span>
                      </button>
                      {index < routeStops.length - 1 && (
                        <span className={cn(
                          'h-px w-3 shrink-0 border-t-2 border-dotted',
                          isVisited ? 'border-emerald-500' : 'border-emerald-300',
                        )} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
            <div className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-50 ring-1 ring-emerald-200">
              <img
                src="/brand/andi/andi-frontal-512-transparent-v2.png"
                alt=""
                className="h-12 w-12 translate-y-1 object-contain"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-emerald-100 text-left shadow-sm ring-1 ring-emerald-950/10 dark:bg-emerald-950"
              onClick={() => onOpenSiteDetails?.(currentPoint)}
              aria-label={language === 'es' ? 'Ver detalles de la parada' : 'View stop details'}
            >
              <LazyImage
                src={currentImage}
                fallbackSrc={getSiteFallbackImage(currentPoint, route)}
                alt=""
                className="h-full w-full"
                textFallback={currentPointName}
              />
              <span className="absolute bottom-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-orange-400 text-[10px] font-black text-orange-950 shadow">
                {currentStep + 1}
              </span>
            </button>

            <div className="min-w-0 flex-1">
              <button type="button" className="flex items-center gap-1 text-left" onClick={() => setIsExpanded(prev => !prev)}>
                <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-[10px] font-black uppercase leading-none tracking-widest text-emerald-700 dark:text-emerald-300">
                  {isCurrentPointVisited
                    ? (language === 'es' ? "Parada completada" : "Stop completed")
                    : (language === 'es' ? "Parada elegida" : "Selected stop")}
                </span>
              </button>
              <div className="group mt-1 flex select-none items-center gap-1.5">
                <h4 
                  className="flex-1 cursor-pointer truncate text-base font-extrabold leading-tight text-foreground hover:text-primary md:text-lg"
                  onClick={() => onOpenSiteDetails && onOpenSiteDetails(currentPoint)}
                  title={language === 'es' ? "Ver detalles de la parada" : "View stop details"}
                >
                  {currentPointName}
                </h4>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 p-0 text-muted-foreground transition-opacity hover:bg-muted"
                  onClick={() => onOpenSiteDetails && onOpenSiteDetails(currentPoint)}
                  title={language === 'es' ? "Ver detalles" : "View details"}
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

          </div>

          <div
            className="mt-2 h-1 overflow-hidden rounded-full bg-muted md:mt-3 md:h-1.5"
            role="progressbar"
            aria-label={language === 'es' ? 'Progreso de la ruta' : 'Route progress'}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={routeProgress}
          >
            <div className="h-full rounded-full bg-gradient-to-r from-orange-400 to-emerald-500 transition-[width] duration-500" style={{ width: `${routeProgress}%` }} />
          </div>

          <p className="mt-2 text-center text-[10px] font-semibold text-muted-foreground md:hidden">
            {language === 'es' ? 'Orden sugerido · podés elegir cualquier parada' : 'Suggested order · choose any stop'}
          </p>

          <div className="mt-2 grid grid-cols-2 gap-2 md:mt-3">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const queryName = currentPoint.nombre;
                  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryName + ", Cali")}`;
                  window.open(url, '_blank');
                }}
                className="h-10 rounded-xl border-emerald-600/20 bg-background/50 px-3 text-xs font-bold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
              >
                <Navigation className="mr-1.5 h-4 w-4" /> {language === 'es' ? "Cómo llegar" : "Directions"}
              </Button>

              {isCurrentPointVisited || isCorrect ? (
                <Button
                  size="sm"
                  onClick={handleNextStep}
                  className="h-10 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  {allStopsCompleted
                    ? (language === 'es' ? 'Finalizar' : 'Finish')
                    : (language === 'es' ? 'Otra parada' : 'Another stop')}
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => setIsExpanded(true)}
                  className="h-10 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  {language === 'es' ? "Explorar parada" : "Explore stop"}
                </Button>
              )}
          </div>
        </div>

        {/* Scrollable Expanded Content */}
        {isExpanded && (
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-6 pb-6">
              {/* Route Progress Stepper */}
              <div className="rounded-2xl border border-border/40 bg-muted/30 p-3.5">
                <div className="mb-2">
                  <h5 className="text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
                    {language === 'es' ? 'Elegí tu próxima parada' : 'Choose your next stop'}
                  </h5>
                  <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
                    {language === 'es'
                      ? 'El orden numerado es una recomendación. Podés visitar las paradas como te resulte más conveniente.'
                      : 'The numbered order is a recommendation. Visit the stops in whichever order works best for you.'}
                  </p>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {route.puntos.map((puntoId, idx) => {
                    const isVisited = visitedPoints.includes(puntoId);
                    const isActive = idx === currentStep;
                    const site = sites.find(s => s.id === puntoId);
                    return (
                      <button
                        type="button"
                        key={puntoId}
                        className={cn(
                          "flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-full border text-xs font-semibold select-none cursor-pointer",
                          isActive
                            ? "bg-primary/15 border-primary text-primary"
                            : isVisited
                            ? "bg-green-500/10 border-green-500/30 text-green-600"
                            : "bg-background border-border text-foreground hover:border-primary/45 hover:bg-primary/5"
                        )}
                        onClick={() => onSetStep?.(idx)}
                        aria-current={isActive ? 'step' : undefined}
                        aria-label={`${language === 'es' ? 'Elegir parada' : 'Choose stop'} ${idx + 1}: ${site ? getTranslated(site, 'nombre', language) : ''}`}
                      >
                        <span className="w-4 h-4 rounded-full bg-black/5 flex items-center justify-center text-[10px]">
                          {idx + 1}
                        </span>
                        <span className="max-w-[80px] truncate">{site ? getTranslated(site, 'nombre', language) : 'Sitio'}</span>
                        {isVisited && <CheckCircle className="w-3.5 h-3.5 text-green-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {getTranslated(route, 'narrative_question', language) && (
                <div className="rounded-2xl border border-orange-300/45 bg-orange-50/75 p-3.5 text-orange-950 dark:border-orange-500/20 dark:bg-orange-950/25 dark:text-orange-50">
                  <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-orange-700 dark:text-orange-300">
                    <Flag className="h-3.5 w-3.5" />
                    {language === 'es' ? 'Misión del recorrido' : 'Route mission'}
                  </p>
                  <p className="mt-1.5 text-xs font-bold leading-relaxed">
                    {getTranslated(route, 'narrative_question', language)}
                  </p>
                </div>
              )}

              {/* Tramo Narrativo / Walk Story */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                  Relato del Camino
                </h3>
                {challenge?.connection_story ? (
                  <div className="pl-4 border-l-4 border-primary">
                    <p className="text-sm md:text-base text-foreground/90 font-medium leading-relaxed italic">
                      "{getTranslated(challenge, 'connection_story', language)}"
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    Camina hacia el sitio y prepárate para explorar sus rincones más significativos.
                  </p>
                )}
              </div>

              {/* Recommendations Section */}
              {(() => {
                const stepRecs = route.recomendaciones?.filter(rec => !rec.siteId || rec.siteId === currentPoint?.id) || [];
                if (stepRecs.length === 0) return null;
                
                return (
                  <div className="space-y-2.5 pt-2 border-t border-border/40">
                    <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                      Consejos de Exploración
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {stepRecs.map((rec) => (
                        <div key={`${rec.siteId || currentPoint.id}-${rec.titulo}`} className="flex items-start gap-2.5 rounded-xl border border-primary/10 bg-primary/5 p-3">
                          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                          <div>
                            <strong className="text-xs font-bold text-primary block leading-none mb-1">
                              {getTranslated(rec, 'titulo', language)}
                            </strong>
                            <p className="text-xs text-muted-foreground leading-normal">
                              {getTranslated(rec, 'descripcion', language)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Active Challenge (Verification) */}
              <div className="pt-4 border-t border-border/40 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                  Verificar Parada
                </h4>

                {isCurrentPointVisited || isCorrect ? (
                  /* Success State */
                  <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-xl text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-green-500 text-white flex items-center justify-center mx-auto shadow-md">
                      <CheckCircle className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-green-700 dark:text-green-400">
                        ¡Parada Conquistada!
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Has desbloqueado este hito de la ruta.
                      </p>
                    </div>

                    {challenge?.quiz_data?.fun_fact && (
                      <div className="bg-card/80 p-3 rounded-lg text-xs text-foreground/80 text-left border border-border/30">
                        <strong>Dato Curioso:</strong> {getTranslated(challenge.quiz_data, 'fun_fact', language)}
                      </div>
                    )}

                    {allStopsCompleted && getTranslated(route, 'closing_text', language) && (
                      <div className="rounded-lg border border-emerald-500/20 bg-card/80 p-3 text-left text-xs leading-relaxed text-foreground/80">
                        <strong className="mb-1 block text-emerald-700 dark:text-emerald-300">
                          {language === 'es' ? 'La memoria reconstruida' : 'The reconstructed memory'}
                        </strong>
                        {getTranslated(route, 'closing_text', language)}
                      </div>
                    )}

                    <Button
                      onClick={handleNextStep}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold h-11 rounded-lg"
                    >
                      {allStopsCompleted
                        ? (language === 'es' ? 'Finalizar recorrido' : 'Finish route')
                        : (language === 'es' ? 'Elegir otra parada' : 'Choose another stop')}
                    </Button>
                  </div>
                ) : (
                  /* Pending Challenge State */
                  <div className="bg-background border rounded-xl p-4 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-full bg-primary/10 text-primary">
                        <ChallengeIcon className="h-4 w-4" />
                      </div>
                      <h5 className="font-extrabold text-sm">
                        {getTranslated(challenge!, 'title', language) || "Desafío de Parada"}
                      </h5>
                      <span className="ml-auto text-xs font-bold text-yellow-600 dark:text-yellow-500 font-mono">
                        +{challenge?.points_reward} pts
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground leading-normal">
                      {getTranslated(challenge!, 'instruction', language)}
                    </p>

                    {/* GPS CHECKIN VIEW */}
                    {challenge?.type === 'CHECKIN' && (
                      <>
                        {!showManualCheckin ? (
                          <div className="space-y-3">
                            <Button
                              onClick={verifyCheckIn}
                              disabled={checkingLocation}
                              className="w-full bg-primary hover:bg-primary/95 text-white font-bold h-11 rounded-lg"
                            >
                              {checkingLocation ? "Verificando GPS..." : "Registrar Visita (GPS)"}
                            </Button>
                            {gpsError && (
                              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-lg text-center font-medium">
                                {gpsError}
                              </div>
                            )}
                            {challenge.allow_manual_trivia && (
                              <Button
                                variant="link"
                                className="w-full text-xs text-muted-foreground"
                                onClick={() => {
                                  setShowManualCheckin(true);
                                  setUserAnswer(null);
                                  setWrongAnswers([]);
                                }}
                              >
                                ¿Problemas con el GPS? Responder pregunta del lugar
                              </Button>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-3 pt-2 border-t border-dashed">
                            <div className="bg-orange-500/10 border border-orange-500/20 p-2.5 rounded-lg text-xs text-orange-600 font-medium">
                              <strong>Modo Manual:</strong> Respondé esta pregunta de observación para validar tu visita.
                            </div>
                            {challenge.manual_trivia_data && (
                              <div className="space-y-2">
                                <p className="font-bold text-xs text-foreground mb-1">
                                  {getTranslated(challenge.manual_trivia_data, 'question', language)}
                                </p>
                                {(getTranslated(challenge.manual_trivia_data, 'options', language) as string[])?.map(opt => {
                                  const isWrong = wrongAnswers.includes(opt);
                                  const isSelected = userAnswer === opt;
                                  return (
                                    <button
                                      key={opt}
                                      onClick={() => !isWrong && setUserAnswer(opt)}
                                      disabled={isWrong}
                                      className={cn(
                                        "w-full text-left p-3 rounded-lg border text-xs font-semibold transition-all flex items-center justify-between",
                                        isSelected
                                          ? "border-primary bg-primary/10 text-primary"
                                          : isWrong
                                          ? "border-destructive/30 bg-destructive/5 text-destructive/60 opacity-60 cursor-not-allowed"
                                          : "border-border bg-card hover:bg-muted/40"
                                      )}
                                    >
                                      <span>{opt}</span>
                                      {isWrong && <span className="text-[10px] font-bold text-destructive">Incorrecto</span>}
                                    </button>
                                  );
                                })}

                                <Button
                                  onClick={handleVerifyManualTrivia}
                                  disabled={!userAnswer}
                                  className="w-full h-10 mt-2 font-bold"
                                >
                                  Confirmar Respuesta
                                </Button>
                                <Button
                                  variant="ghost"
                                  className="w-full h-9 text-xs"
                                  onClick={() => setShowManualCheckin(false)}
                                >
                                  Volver a intentar con GPS
                                </Button>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {/* Situated question, observation, or detail hunt */}
                    {challenge
                      && ['TRIVIA', 'OBSERVATION', 'DETAIL_HUNT'].includes(challenge.type)
                      && challenge.quiz_data && (
                      <div className="space-y-2.5">
                        <p className="font-bold text-xs text-foreground mb-2">
                          {getTranslated(challenge.quiz_data, 'question', language)}
                        </p>
                        {(getTranslated(challenge.quiz_data, 'options', language) as string[])?.map(opt => {
                          const isWrong = wrongAnswers.includes(opt);
                          const isSelected = userAnswer === opt;
                          return (
                            <button
                              key={opt}
                              onClick={() => !isWrong && setUserAnswer(opt)}
                              disabled={isWrong}
                              className={cn(
                                "w-full text-left p-3 rounded-lg border text-xs font-semibold transition-all flex items-center justify-between",
                                isSelected
                                  ? "border-primary bg-primary/10 text-primary"
                                  : isWrong
                                  ? "border-destructive/30 bg-destructive/5 text-destructive/60 opacity-60 cursor-not-allowed"
                                  : "border-border bg-card hover:bg-muted/40"
                              )}
                            >
                              <span>{opt}</span>
                              {isWrong && <span className="text-[10px] font-bold text-destructive">Incorrecto</span>}
                            </button>
                          );
                        })}

                        <Button
                          onClick={handleVerifyTrivia}
                          disabled={!userAnswer}
                          className="w-full h-10 mt-2 font-bold bg-primary hover:bg-primary/95 text-white"
                        >
                          Confirmar Respuesta
                        </Button>
                      </div>
                    )}

                    {/* Photographic observation */}
                    {challenge?.type === 'PHOTO' && challenge.photo_data && (
                      <div className="space-y-3">
                        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3">
                          <p className="text-xs font-bold leading-relaxed text-emerald-900 dark:text-emerald-100">
                            {getTranslated(challenge.photo_data, 'prompt', language)}
                          </p>
                          {getTranslated(challenge.photo_data, 'subject_hint', language) && (
                            <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/75 dark:text-emerald-100/70">
                              {getTranslated(challenge.photo_data, 'subject_hint', language)}
                            </p>
                          )}
                        </div>

                        <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-primary/30 bg-muted/30 text-center transition-colors hover:bg-primary/5">
                          {photoPreview ? (
                            <img
                              src={photoPreview}
                              alt={language === 'es' ? 'Vista previa de tu hallazgo' : 'Preview of your discovery'}
                              className="h-36 w-full object-cover"
                            />
                          ) : (
                            <span className="flex flex-col items-center gap-2 p-5 text-xs font-bold text-primary">
                              <Camera className="h-7 w-7" />
                              {language === 'es' ? 'Tomar o elegir una foto' : 'Take or choose a photo'}
                            </span>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="sr-only"
                            onChange={handlePhotoSelected}
                          />
                        </label>

                        {photoName && (
                          <p className="truncate text-center text-[10px] text-muted-foreground">{photoName}</p>
                        )}
                        <Button
                          onClick={() => void completeSituatedChallenge()}
                          disabled={!photoPreview}
                          className="h-10 w-full font-bold"
                        >
                          {language === 'es' ? 'Guardar hallazgo' : 'Save discovery'}
                        </Button>
                        <p className="text-center text-[10px] leading-relaxed text-muted-foreground">
                          {language === 'es'
                            ? 'La foto se usa para completar esta observación y permanece en tu dispositivo.'
                            : 'The photo is used to complete this observation and remains on your device.'}
                        </p>
                      </div>
                    )}

                    {/* Narrative decision */}
                    {challenge?.type === 'DECISION' && challenge.decision_data && (
                      <div className="space-y-2.5">
                        <p className="mb-2 text-xs font-bold text-foreground">
                          {getTranslated(challenge.decision_data, 'question', language)}
                        </p>
                        {challenge.decision_data.options.map(option => {
                          const optionLabel = getTranslated(option, 'label', language);
                          const isSelected = userAnswer === optionLabel;
                          return (
                            <button
                              type="button"
                              key={option.label}
                              onClick={() => handleDecisionSelected(option)}
                              className={cn(
                                'w-full rounded-lg border p-3 text-left text-xs font-semibold transition-all',
                                isSelected
                                  ? 'border-primary bg-primary/10 text-primary'
                                  : 'border-border bg-card hover:bg-muted/40'
                              )}
                            >
                              {optionLabel}
                            </button>
                          );
                        })}
                        {decisionResponse && (
                          <div className="rounded-lg border border-orange-400/25 bg-orange-500/10 p-3 text-xs leading-relaxed text-foreground/80">
                            {decisionResponse}
                          </div>
                        )}
                        <Button
                          onClick={() => void completeSituatedChallenge()}
                          disabled={!decisionResponse}
                          className="mt-2 h-10 w-full font-bold"
                        >
                          {language === 'es' ? 'Registrar decisión' : 'Record decision'}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        )}
      </Card>
    </div>
  );
};

export default ActiveRouteBanner;
