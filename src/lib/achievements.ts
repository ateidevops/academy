import type { DailyCheckItem, RoadmapItem, PortfolioEntry, WeeklyKPI } from "./store";
import { calcStreak, calcCompletionRate } from "./store";

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string; // emoji
  tier: "bronze" | "silver" | "gold" | "platinum";
  progress: number; // 0..1
  unlocked: boolean;
  current: number;
  target: number;
}

interface Ctx {
  dailyChecks: DailyCheckItem[];
  roadmap: RoadmapItem[];
  portfolio: PortfolioEntry[];
  kpis: WeeklyKPI[];
}

function bar(current: number, target: number) {
  return Math.max(0, Math.min(1, current / target));
}

export function computeBadges({ dailyChecks, roadmap, portfolio, kpis }: Ctx): Badge[] {
  const streak = calcStreak(dailyChecks);
  const completionRate = calcCompletionRate(dailyChecks);
  const tasksDone = dailyChecks.filter((c) => c.completed).length;

  const badges: Omit<Badge, "progress" | "unlocked">[] = [
    // Streak tier
    { id: "streak-3", title: "Getting Started", description: "3-day streak", icon: "🔥", tier: "bronze", current: streak, target: 3 },
    { id: "streak-7", title: "Week Warrior", description: "7-day streak", icon: "⚡", tier: "silver", current: streak, target: 7 },
    { id: "streak-30", title: "Unstoppable", description: "30-day streak", icon: "🏆", tier: "gold", current: streak, target: 30 },
    { id: "streak-100", title: "Legend", description: "100-day streak", icon: "👑", tier: "platinum", current: streak, target: 100 },

    // Task volume
    { id: "tasks-10", title: "First Steps", description: "Complete 10 daily tasks", icon: "✅", tier: "bronze", current: tasksDone, target: 10 },
    { id: "tasks-100", title: "Century Club", description: "Complete 100 daily tasks", icon: "💯", tier: "silver", current: tasksDone, target: 100 },
    { id: "tasks-500", title: "Task Master", description: "Complete 500 daily tasks", icon: "🎯", tier: "gold", current: tasksDone, target: 500 },

    // Consistency
    { id: "rate-70", title: "Consistent", description: "70% overall completion rate", icon: "📈", tier: "silver", current: completionRate, target: 70 },
    { id: "rate-90", title: "Disciplined", description: "90% overall completion rate", icon: "🎖️", tier: "gold", current: completionRate, target: 90 },
  ];

  // Roadmap phase badges — one per phase
  roadmap.forEach((phase, i) => {
    const done = phase.skills.filter((s) => s.completed).length;
    const total = phase.skills.length;
    badges.push({
      id: `phase-${phase.id}`,
      title: `${phase.title} Complete`,
      description: `Finish all skills in ${phase.phase.split(":")[0]}`,
      icon: ["🌱", "🚀", "💼", "👔", "🎓", "📜"][i] || "🏅",
      tier: i < 2 ? "silver" : i < 4 ? "gold" : "platinum",
      current: done,
      target: total,
    });
  });

  // Skills mastered
  const totalSkills = roadmap.reduce((a, r) => a + r.skills.length, 0);
  const learnedSkills = roadmap.reduce((a, r) => a + r.skills.filter((s) => s.completed).length, 0);
  badges.push(
    { id: "skills-10", title: "Skill Collector", description: "Master 10 skills", icon: "🧠", tier: "bronze", current: learnedSkills, target: 10 },
    { id: "skills-50", title: "Multi-Disciplined", description: "Master 50 skills", icon: "🎨", tier: "gold", current: learnedSkills, target: 50 },
    { id: "skills-all", title: "Full Stack Marketer", description: "Master every skill", icon: "🌟", tier: "platinum", current: learnedSkills, target: totalSkills || 1 },
  );

  // Portfolio
  badges.push(
    { id: "portfolio-1", title: "First Case Study", description: "Document your first campaign", icon: "📁", tier: "bronze", current: portfolio.length, target: 1 },
    { id: "portfolio-5", title: "Portfolio Builder", description: "Document 5 campaigns", icon: "📚", tier: "silver", current: portfolio.length, target: 5 },
    { id: "portfolio-15", title: "Seasoned Marketer", description: "Document 15 campaigns", icon: "🏛️", tier: "gold", current: portfolio.length, target: 15 },
  );

  // KPI tracking
  badges.push(
    { id: "kpi-1", title: "Data Driven", description: "Log your first weekly KPI report", icon: "📊", tier: "bronze", current: kpis.length, target: 1 },
    { id: "kpi-12", title: "Quarter Tracked", description: "Log 12 weeks of KPIs", icon: "📉", tier: "silver", current: kpis.length, target: 12 },
    { id: "kpi-52", title: "Year in Review", description: "Log 52 weeks of KPIs", icon: "🗓️", tier: "gold", current: kpis.length, target: 52 },
  );

  return badges.map((b) => ({
    ...b,
    progress: bar(b.current, b.target),
    unlocked: b.current >= b.target && b.target > 0,
  }));
}
