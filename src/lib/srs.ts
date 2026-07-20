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
}

export type Grade = 0 | 1 | 2 | 3;

const today = () => new Date().toISOString().split("T")[0];
const addDays = (base: string, days: number) => {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};

export function gradeCard(card: SrsCard, grade: Grade): SrsCard {
  let { ease, interval, reps } = card;
  if (grade === 0) {
    reps = 0;
    interval = 1;
    ease = Math.max(1.3, ease - 0.2);
  } else {
    reps += 1;
    if (reps === 1) interval = grade === 3 ? 3 : 1;
    else if (reps === 2) interval = grade === 3 ? 7 : 4;
    else interval = Math.round(interval * ease);
    ease = Math.max(1.3, ease + (grade === 3 ? 0.15 : grade === 2 ? 0 : -0.15));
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
