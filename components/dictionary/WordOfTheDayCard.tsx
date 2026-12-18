import { useEffect, useState } from 'react';
import { BookOpen, ChevronRight, Flame, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { dictionaryService } from '../../services/dictionary.service';
import { useAuth } from '../../contexts/AuthContext';
import { useUserData } from '../../contexts/UserDataContext';
import type { DictionaryEntry } from '../../types';
import { notifyUserProgressUpdated } from '../../lib/user-progress';
import { cn } from '../../lib/utils';

import { useI18n } from '../../i18n';
interface WordOfTheDayCardProps {
  onOpen: (entry: DictionaryEntry) => void;
  /** Versión baja para pantallas que muestran varias cosas a la vez (Aprender). */
  compact?: boolean;
}

export function WordOfTheDayCard({ onOpen, compact = false }: WordOfTheDayCardProps): JSX.Element | null {
    const { t } = useI18n();
  const { user } = useAuth();
  const { addNotification, registerEarnedBadge, markMatchingAsConsulted } = useUserData();
  const [entry, setEntry] = useState<DictionaryEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [streak, setStreak] = useState(0);
  const [claimedToday, setClaimedToday] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    dictionaryService.getWordOfTheDay()
      .then((value) => { if (active) setEntry(value); })
      .catch(() => { if (active) setEntry(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user?.id) { setStreak(0); setClaimedToday(false); return; }
    let active = true;
    dictionaryService.getWordStreak(user.id).then((s) => {
      if (active && s) { setStreak(s.currentStreak); setClaimedToday(s.claimedToday); }
    });
    return () => { active = false; };
  }, [user?.id]);

  if (loading) {
    return (
      <div className="flex min-h-28 items-center justify-center rounded-2xl border bg-card">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }
  if (!entry) return null;

  const discover = async () => {
    if (user?.id && !claimedToday) {
      setBusy(true);
      try {
        const result = await dictionaryService.claimWordOfTheDay();
        if (result.ok && !result.alreadyClaimed) {
          setClaimedToday(true);
          setStreak(result.streak);
          toast.success(t('dict.pointsStreak', { p: result.awardedPoints, s: result.streak, d: t(result.streak === 1 ? 'dict.dayWord1' : 'dict.dayWordN') }));
          if (result.badgeUnlocked) {
            registerEarnedBadge('badge-calenologo');
            addNotification({
              titulo: t('dict.nuevaInsigniabf8'),
              titulo_en: 'New badge!',
              descripcion: `Has desbloqueado: ${result.badgeName ?? 'Caleñólogo'}`,
              descripcion_en: `You unlocked: ${result.badgeName ?? 'Caleñólogo'}`,
              leida: false,
              icono: Sparkles as any,
              icono_name: 'Award',
              tipo: 'badge_earned',
              dedupe_key: 'badge:badge-calenologo',
              target_type: 'profile',
              target_id: 'badge-calenologo',
            });
            toast.success(t('dict.badgeToast', { name: result.badgeName ?? 'Caleñólogo' }));
          }
          markMatchingAsConsulted('word_of_day');
          notifyUserProgressUpdated('word_of_the_day');
        } else if (result.alreadyClaimed) {
          setClaimedToday(true);
          setStreak(result.streak);
          markMatchingAsConsulted('word_of_day');
        }
      } catch (error) {
        console.error('No se pudo reclamar la palabra del día:', error);
      } finally {
        setBusy(false);
      }
    }
    onOpen(entry);
  };

  return (
    <div className={cn('relative overflow-hidden rounded-2xl bg-ink text-ink-foreground', compact ? 'p-4' : 'p-6')}>
      <div className="pointer-events-none absolute -right-6 -top-16 font-serif text-[14rem] font-bold leading-none text-white/5" aria-hidden="true">{entry.term.charAt(0)}</div>
      <div className={cn('relative flex gap-4', compact ? 'items-center justify-between' : 'flex-col')}>
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="type-overline inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-2.5 py-1 text-ink-foreground">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> {t('dict.palabraDelDia63a')}
            </span>
            {streak > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-warm/20 px-2.5 py-1 text-caption font-semibold text-warm">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" /> {t(streak === 1 ? 'dict.dayOne' : 'dict.dayMany', { n: streak })}
              </span>
            )}
          </div>
          <h2 className={cn('truncate font-serif text-ink-foreground', compact ? 'text-title' : 'text-display')}>{entry.term}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {entry.word_class && <Badge className="border-white/20 bg-white/10 text-ink-foreground hover:bg-white/15">{entry.word_class}</Badge>}
          </div>
          {claimedToday && !compact && entry.short_definition && (
            <p className="mt-3 line-clamp-2 max-w-xl text-label text-ink-foreground/85">{entry.short_definition}</p>
          )}
        </div>
        <Button onClick={() => void discover()} disabled={busy} variant="secondary" className={cn('shrink-0 rounded-full', compact ? 'h-10 px-4' : 'self-start')}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {!busy && !compact && <BookOpen className="mr-2 h-4 w-4" />}
          {compact ? (claimedToday ? t('dict.explorar671') : t('dict.descubrirf95')) : (claimedToday ? t('dict.explorarLaPalabracbe') : t('dict.descubrirLaPalabrac94'))}
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
      {!user && !compact && (
        <p className="relative mt-3 text-caption text-ink-foreground/75">{t('dict.laPalabraEs5b6')}</p>
      )}
    </div>
  );
}
