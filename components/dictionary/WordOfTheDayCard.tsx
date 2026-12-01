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

interface WordOfTheDayCardProps {
  onOpen: (entry: DictionaryEntry) => void;
}

export function WordOfTheDayCard({ onOpen }: WordOfTheDayCardProps): JSX.Element | null {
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
          toast.success(`+${result.awardedPoints} puntos · Racha de ${result.streak} día${result.streak === 1 ? '' : 's'} 🔥`);
          if (result.badgeUnlocked) {
            registerEarnedBadge('badge-calenologo');
            addNotification({
              titulo: '¡Nueva insignia!',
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
            toast.success(`¡Insignia desbloqueada: ${result.badgeName ?? 'Caleñólogo'}! 🏅`);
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
    <div className="relative overflow-hidden rounded-2xl bg-ink p-6 text-ink-foreground">
      <div className="pointer-events-none absolute -right-6 -top-16 font-serif text-[14rem] font-bold leading-none text-white/5" aria-hidden="true">{entry.term.charAt(0)}</div>
      <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="type-overline inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-ink-foreground">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Palabra del día
            </span>
            {streak > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-warm/20 px-2.5 py-1 text-caption font-semibold text-warm">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" /> {streak} día{streak === 1 ? '' : 's'}
              </span>
            )}
          </div>
          <h2 className="truncate font-serif text-display text-ink-foreground">{entry.term}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {entry.word_class && <Badge className="border-white/20 bg-white/10 text-ink-foreground hover:bg-white/15">{entry.word_class}</Badge>}
          </div>
          {claimedToday && entry.short_definition && (
            <p className="mt-3 line-clamp-2 max-w-xl text-label text-ink-foreground/85">{entry.short_definition}</p>
          )}
        </div>
        <Button onClick={() => void discover()} disabled={busy} variant="secondary" className="shrink-0 rounded-full">
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {!busy && <BookOpen className="mr-2 h-4 w-4" />}
          {claimedToday ? 'Explorar la palabra' : 'Descubrir la palabra'}
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
      {!user && (
        <p className="relative mt-3 text-caption text-ink-foreground/75">La palabra es pública. Inicia sesión para ganar puntos y mantener tu racha.</p>
      )}
    </div>
  );
}
