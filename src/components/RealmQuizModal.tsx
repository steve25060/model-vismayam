import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Compass,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { events, getCommitteeById } from '../data/festData';
import { useSavedSchedule } from '../hooks/useSavedSchedule';
import { renderMultilingualText } from '../lib/textFormat';
import type { FestEvent } from '../types/fest';
import { eventsOverlap, formatEventSlot } from '../utils/clashChecker';
import { formatPerPersonFee, getFeeSplitInfo } from '../utils/feeSplit';
import { toQuizResultWhatsAppHref } from '../utils/whatsapp';

type VibeChoice = 'stage' | 'logic' | 'brand' | 'adventure';
type SquadChoice = 'solo' | 'team' | 'any';
type DayChoice = 'Day 1' | 'Day 2' | 'both';

interface RealmQuizModalProps {
  open: boolean;
  onClose: () => void;
}

const VIBE_OPTIONS: {
  id: VibeChoice;
  title: string;
  subtitle: string;
  committees: string[];
  boostEventIds?: string[];
}[] = [
  {
    id: 'stage',
    title: 'Stage, Art & Spotlight',
    subtitle: 'Dance, singing, mono-acting, anime drawing, clay & collage craft',
    committees: ['cultural', 'wdc'],
    boostEventIds: ['evt-02', 'evt-08'],
  },
  {
    id: 'logic',
    title: 'Code, Maths & Mystery',
    subtitle: 'Web dev, Canva design, puzzles, murder mystery & escape rooms',
    committees: ['bnb', 'maths'],
    boostEventIds: ['evt-07'],
  },
  {
    id: 'brand',
    title: 'Brands, Media & Wit',
    subtitle: 'Advertising, Marathi ads, finance games, memes & pop-culture quizzes',
    committees: ['commerce', 'accounting', 'economics', 'marathi', 'mass-media', 'connexion'],
    boostEventIds: ['evt-01', 'evt-09', 'evt-17', 'evt-19', 'evt-22'],
  },
  {
    id: 'adventure',
    title: 'Treasure Hunts, Science, Law & Mind Games',
    subtitle: 'Campus nature clues, microbiology quests, legal role-play & mind duels',
    committees: ['green-club', 'legal', 'mind-labs', 'microbiology'],
    boostEventIds: ['evt-10', 'evt-14', 'evt-18'],
  },
];

const SQUAD_OPTIONS: { id: SquadChoice; title: string; subtitle: string }[] = [
  {
    id: 'solo',
    title: 'Flying Solo',
    subtitle: 'Just me — show individual & solo-friendly competitions',
  },
  {
    id: 'team',
    title: 'Bringing a Partner or Squad',
    subtitle: 'Duo or team events where we can split the entry fee',
  },
  {
    id: 'any',
    title: 'Either Works',
    subtitle: 'Show my best overall matches across solo & team events',
  },
];

const DAY_OPTIONS: { id: DayChoice; title: string; subtitle: string }[] = [
  {
    id: 'Day 1',
    title: 'Day 1 · 22 Jan 2027',
    subtitle: 'Friday lineup starting 9:00 AM',
  },
  {
    id: 'Day 2',
    title: 'Day 2 · 23 Jan 2027',
    subtitle: 'Saturday lineup starting 9:00 AM',
  },
  {
    id: 'both',
    title: 'Both Days (22–23 Jan)',
    subtitle: 'Open to competing across the full two-day fest',
  },
];

function scoreQuizMatches(
  vibe: VibeChoice,
  squad: SquadChoice,
  day: DayChoice,
  savedEvents: FestEvent[],
): { event: FestEvent; reason: string; clashesWithSaved: boolean }[] {
  const vibeConfig = VIBE_OPTIONS.find((v) => v.id === vibe) ?? VIBE_OPTIONS[0];

  const scored = events.map((evt) => {
    let score = 0;
    const reasons: string[] = [];

    const isPrimaryCommittee = vibeConfig.committees.includes(evt.committeeId);
    const isBoostedEvent = vibeConfig.boostEventIds?.includes(evt.id) ?? false;
    if (isPrimaryCommittee || isBoostedEvent) {
      score += 55;
      reasons.push(vibeConfig.title);
    }

    const allowsSolo = evt.format === 'Solo' || /\bsolo\b/i.test(evt.teamSize);
    const allowsTeam = evt.format === 'Team' || /\b(duo|team|members?)\b/i.test(evt.teamSize);

    if (squad === 'solo') {
      if (allowsSolo) {
        score += 30;
        reasons.push('Solo-friendly');
      }
    } else if (squad === 'team') {
      if (allowsTeam) {
        score += 30;
        reasons.push('Squad event');
      }
    } else {
      score += 15;
    }

    if (day === 'both') {
      score += 15;
    } else if (evt.day === day) {
      score += 28;
      reasons.push(day);
    }

    if (evt.registrationUrl) {
      score += 6;
    }

    const clashesWithSaved = savedEvents.some((saved) => eventsOverlap(evt, saved));
    if (!clashesWithSaved && savedEvents.length > 0) {
      score += 10;
    }

    return {
      event: evt,
      score,
      reason: reasons.slice(0, 2).join(' · ') || 'Top Fest Pick',
      clashesWithSaved,
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.event.title.localeCompare(b.event.title, 'en', { sensitivity: 'base' });
  });

  // Pick top 3 while encouraging committee diversity (max 2 from the same committee)
  const picked: { event: FestEvent; reason: string; clashesWithSaved: boolean }[] = [];
  const committeeCounts: Record<string, number> = {};

  for (const item of scored) {
    if (picked.length >= 3) break;
    const count = committeeCounts[item.event.committeeId] ?? 0;
    if (count >= 2) continue;
    committeeCounts[item.event.committeeId] = count + 1;
    picked.push({
      event: item.event,
      reason: item.reason,
      clashesWithSaved: item.clashesWithSaved,
    });
  }

  return picked;
}

export function RealmQuizModal({ open, onClose }: RealmQuizModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [vibe, setVibe] = useState<VibeChoice | null>(null);
  const [squad, setSquad] = useState<SquadChoice | null>(null);
  const [day, setDay] = useState<DayChoice | null>(null);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const { savedEvents, isSaved, toggleEvent } = useSavedSchedule();

  useEffect(() => {
    if (!open) return;
    const prevFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocused?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open || step === 1) return;
    titleRef.current?.focus();
  }, [open, step]);

  const matches = useMemo(() => {
    if (!vibe || !squad || !day) return [];
    return scoreQuizMatches(vibe, squad, day, savedEvents);
  }, [vibe, squad, day, savedEvents]);

  const vibeLabel = VIBE_OPTIONS.find((v) => v.id === vibe)?.title ?? 'Model Vismayam 2027';

  const handleReset = () => {
    setStep(1);
    setVibe(null);
    setSquad(null);
    setDay(null);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="realm-quiz-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy/80 p-0 sm:items-center sm:p-6 sm:backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="relative max-h-[90svh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-t-3xl border border-gold/65 bg-parchment-elevated p-5 text-navy shadow-medallion sm:rounded-3xl sm:p-7"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-parchment-hairline pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-sand px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-gold-text">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              {step <= 3 ? `15-Sec वलय Quiz · Step ${step} of 3` : 'Your वलय Realm Matches'}
            </span>
            <h2
              ref={titleRef}
              id="realm-quiz-title"
              tabIndex={-1}
              className="mt-2 font-display text-2xl font-extrabold text-navy focus:outline-none sm:text-3xl"
            >
              {step === 1 && 'What sparks your energy?'}
              {step === 2 && 'How are you competing?'}
              {step === 3 && 'Which fest day works best?'}
              {step === 4 && 'Top 3 Competitions Picked for You'}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close Find My Realm quiz"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-parchment-hairline bg-parchment text-navy hover:border-gold hover:bg-parchment-subtle"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Step 1: Vibe */}
        {step === 1 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {VIBE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setVibe(opt.id);
                  setStep(2);
                }}
                className="group flex min-h-[44px] flex-col items-start rounded-2xl border border-parchment-hairline bg-parchment-card p-4 text-left transition-all hover:-translate-y-0.5 hover:border-gold hover:bg-parchment-subtle"
              >
                <span className="font-display text-base font-bold text-navy group-hover:text-gold-text">
                  {opt.title}
                </span>
                <span className="mt-1 text-xs leading-relaxed text-navy/80">{opt.subtitle}</span>
              </button>
            ))}
          </div>
        )}

        {/* Step 2: Squad */}
        {step === 2 && (
          <div className="mt-5 space-y-3">
            {SQUAD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSquad(opt.id);
                  setStep(3);
                }}
                className="group flex min-h-[44px] w-full items-center justify-between gap-3 rounded-2xl border border-parchment-hairline bg-parchment-card p-4 text-left transition-all hover:border-gold hover:bg-parchment-subtle"
              >
                <div>
                  <span className="block font-display text-base font-bold text-navy group-hover:text-gold-text">
                    {opt.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-navy/80">{opt.subtitle}</span>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-gold-text transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            ))}

            <button
              type="button"
              onClick={() => setStep(1)}
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-gold-text hover:text-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Step 1
            </button>
          </div>
        )}

        {/* Step 3: Day */}
        {step === 3 && (
          <div className="mt-5 space-y-3">
            {DAY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setDay(opt.id);
                  setStep(4);
                }}
                className="group flex min-h-[44px] w-full items-center justify-between gap-3 rounded-2xl border border-parchment-hairline bg-parchment-card p-4 text-left transition-all hover:border-gold hover:bg-parchment-subtle"
              >
                <div>
                  <span className="block font-display text-base font-bold text-navy group-hover:text-gold-text">
                    {opt.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-navy/80">{opt.subtitle}</span>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-gold-text transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            ))}

            <button
              type="button"
              onClick={() => setStep(2)}
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-gold-text hover:text-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Step 2
            </button>
          </div>
        )}

        {/* Step 4: Results */}
        {step === 4 && (
          <div className="mt-5 space-y-4">
            <div className="space-y-3">
              {matches.map(({ event, reason, clashesWithSaved }, idx) => {
                const committee = getCommitteeById(event.committeeId);
                const saved = isSaved(event.id);
                const split = getFeeSplitInfo(event);
                const perPerson =
                  event.fee !== null && split.kind === 'fixed' && split.fixedSize
                    ? formatPerPersonFee(event.fee, split.fixedSize)
                    : null;

                return (
                  <article
                    key={event.id}
                    className="rounded-2xl border border-parchment-hairline bg-parchment-card p-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-gold/45 bg-parchment-sand px-2.5 py-0.5 text-xs font-semibold text-gold-text">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        #{idx + 1} · {committee?.shortName ?? event.committeeId}
                      </span>
                      <span className="text-xs font-semibold text-navy/75">{reason}</span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold text-navy">
                      {renderMultilingualText(event.title)}
                    </h3>
                    <p className="mt-1 text-xs text-navy/80 tabular-nums">
                      {formatEventSlot(event)} ·{' '}
                      <span className="inline-flex items-center gap-1">
                        <Users className="inline h-3 w-3 text-gold-text" aria-hidden="true" />
                        {event.teamSize}
                      </span>{' '}
                      ·{' '}
                      <strong>
                        {event.feeLabel ?? (event.fee !== null ? `₹${event.fee}` : 'Fee TBA')}
                      </strong>
                      {perPerson ? ` (${perPerson})` : ''}
                    </p>

                    {clashesWithSaved && (
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-terracotta-soft px-2.5 py-1 text-xs font-semibold text-terracotta">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Overlaps with an event already in your saved schedule
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleEvent(event.id)}
                        aria-pressed={saved}
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                          saved
                            ? 'border-sage bg-sage-soft text-sage'
                            : 'border-parchment-hairline bg-parchment text-navy hover:border-gold'
                        }`}
                      >
                        {saved ? (
                          <>
                            <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                            Saved in Schedule
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                            Add to Schedule
                          </>
                        )}
                      </button>

                      <Link
                        to={`/events/${event.slug}`}
                        onClick={onClose}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-parchment-elevated hover:bg-navy-hover"
                      >
                        View Event &amp; Rules
                        <ArrowRight className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-parchment-hairline pt-4">
              <a
                href={toQuizResultWhatsAppHref(
                  matches.map((m) => m.event),
                  vibeLabel,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-parchment-elevated hover:bg-sage/90"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Share Matches on WhatsApp
              </a>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-parchment-hairline bg-parchment px-3.5 py-2 text-xs font-semibold text-navy hover:border-gold"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retake Quiz
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
