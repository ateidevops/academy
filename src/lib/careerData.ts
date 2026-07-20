// Shared types for study lab + career kit features

export interface QuizAttempt {
  id: string;
  sectionId: string;
  sectionTitle: string;
  score: number;      // correct
  total: number;
  wrongIdx: number[]; // question indices missed
  at: string;         // ISO datetime
}

export interface PomodoroSession {
  id: string;
  focus: string;        // what you worked on
  skillId?: string;     // roadmap skill name
  durationMin: number;
  at: string;           // ISO datetime
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  status: "planned" | "in-progress" | "passed" | "expired";
  examDate?: string;    // YYYY-MM-DD
  passedDate?: string;
  expiryDate?: string;
  credentialUrl?: string;
  screenshotUrl?: string;   // data URL or public URL
  notes?: string;
}

export interface Endorsement {
  skillName: string;
  confident: boolean;   // "I'd feel comfortable being tested on this today"
  at: string;
}

export interface PublicProfile {
  slug: string;              // /u/:slug
  displayName: string;
  headline: string;
  bio: string;
  avatarUrl?: string;
  email?: string;
  linkedin?: string;
  showPortfolio: boolean;
  showRoadmap: boolean;
  showCerts: boolean;
  showEndorsements: boolean;
}

export const DEFAULT_PROFILE: PublicProfile = {
  slug: "",
  displayName: "",
  headline: "Digital Marketing Specialist → CMO",
  bio: "Building a portfolio and mastering marketing skills, one campaign at a time.",
  showPortfolio: true,
  showRoadmap: true,
  showCerts: true,
  showEndorsements: true,
};

// Aggregate weak topics from quiz history
export function computeWeakAreas(history: QuizAttempt[]): { sectionId: string; sectionTitle: string; attempts: number; avgPct: number; missed: number }[] {
  const map = new Map<string, { sectionTitle: string; total: number; correct: number; attempts: number; missed: number }>();
  history.forEach((a) => {
    const cur = map.get(a.sectionId) || { sectionTitle: a.sectionTitle, total: 0, correct: 0, attempts: 0, missed: 0 };
    cur.total += a.total;
    cur.correct += a.score;
    cur.attempts += 1;
    cur.missed += a.total - a.score;
    map.set(a.sectionId, cur);
  });
  return Array.from(map.entries())
    .map(([sectionId, v]) => ({
      sectionId,
      sectionTitle: v.sectionTitle,
      attempts: v.attempts,
      avgPct: v.total > 0 ? Math.round((v.correct / v.total) * 100) : 0,
      missed: v.missed,
    }))
    .sort((a, b) => a.avgPct - b.avgPct);
}
