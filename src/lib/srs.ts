// Lightweight SM-2-inspired spaced repetition
export interface SrsCard {
  id: string;             // sectionId::cardIndex
  sectionId: string;
  question: string;
  answer: string;
  ease: number;           // 1.3 - 2.8
  interval: number;       // days until next review
  reps: number;
  due: string;            // ISO date (YYYY-MM-DD)
  lastGrade?: 0 | 1 | 2 | 3; // 0 again, 1 hard, 2 good, 3 easy
  introducedAt?: string;  // ISO date the card was first shown
}

export type Grade = 0 | 1 | 2 | 3;

export interface SrsSettings {
  newPerDay: number;         // max brand-new cards to introduce per day
  reviewsPerDay: number;     // max review cards per day
  easeBonus: number;         // added to ease change on Easy (default 0.15)
  hardPenalty: number;       // subtracted from ease on Hard (default 0.15)
  againPenalty: number;      // subtracted from ease on Again (default 0.20)
  intervalModifier: number;  // multiplier on computed interval, e.g. 0.8 = shorter, 1.2 = longer
  minEase: number;           // floor for ease (default 1.3)
}

export const DEFAULT_SRS_SETTINGS: SrsSettings = {
  newPerDay: 10,
  reviewsPerDay: 100,
  easeBonus: 0.15,
  hardPenalty: 0.15,
  againPenalty: 0.20,
  intervalModifier: 1.0,
  minEase: 1.3,
};

const today = () => new Date().toISOString().split("T")[0];
const addDays = (base: string, days: number) => {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};

export function gradeCard(card: SrsCard, grade: Grade, settings: SrsSettings = DEFAULT_SRS_SETTINGS): SrsCard {
  let { ease, interval, reps } = card;
  const mod = settings.intervalModifier;
  if (grade === 0) {
    reps = 0;
    interval = 1;
    ease = Math.max(settings.minEase, ease - settings.againPenalty);
  } else {
    reps += 1;
    if (reps === 1) interval = grade === 3 ? 3 : 1;
    else if (reps === 2) interval = grade === 3 ? 7 : 4;
    else interval = Math.max(1, Math.round(interval * ease * mod));
    ease = Math.max(
      settings.minEase,
      ease + (grade === 3 ? settings.easeBonus : grade === 2 ? 0 : -settings.hardPenalty)
    );
  }
  return { ...card, ease, interval, reps, due: addDays(today(), interval), lastGrade: grade };
}

export function newCard(id: string, sectionId: string, question: string, answer: string): SrsCard {
  return { id, sectionId, question, answer, ease: 2.5, interval: 0, reps: 0, due: today() };
}

export function dueCards(cards: SrsCard[]): SrsCard[] {
  const t = today();
  return cards.filter((c) => c.due <= t);
}

/**
 * Apply daily new-card and review limits.
 * - "New" = reps === 0 and not yet introduced today (unless already introduced)
 * - "Review" = reps > 0 and due
 * Cards already introduced today still count against the new limit for that day.
 */
export function limitedQueue(
  cards: SrsCard[],
  settings: SrsSettings,
  introducedTodayIds: string[] = []
): { queue: SrsCard[]; newCount: number; reviewCount: number; newRemaining: number; reviewRemaining: number } {
  const t = today();
  const due = cards.filter((c) => c.due <= t);
  const reviews = due.filter((c) => c.reps > 0).slice(0, settings.reviewsPerDay);

  const introducedSet = new Set(introducedTodayIds);
  const alreadyIntroducedDue = due.filter((c) => c.reps === 0 && introducedSet.has(c.id));
  const freshCandidates = due.filter((c) => c.reps === 0 && !introducedSet.has(c.id));
  const newSlotsLeft = Math.max(0, settings.newPerDay - alreadyIntroducedDue.length);
  const freshPicked = freshCandidates.slice(0, newSlotsLeft);
  const newCards = [...alreadyIntroducedDue, ...freshPicked];

  return {
    queue: [...reviews, ...newCards],
    newCount: newCards.length,
    reviewCount: reviews.length,
    newRemaining: Math.max(0, settings.newPerDay - newCards.length),
    reviewRemaining: Math.max(0, settings.reviewsPerDay - reviews.length),
  };
}
