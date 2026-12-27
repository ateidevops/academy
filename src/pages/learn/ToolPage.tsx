import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import AchievementsView from "@/components/AchievementsView";
import AdminPanel from "@/components/AdminPanel";
import AICoachView from "@/components/AICoachView";
import AnalyticsView from "@/components/AnalyticsView";
import CalendarView from "@/components/CalendarView";
import CareerKitView from "@/components/CareerKitView";
import CourseInsightsPanel from "@/components/CourseInsightsPanel";
import DailyPlanView from "@/components/DailyPlanView";
import DashboardView from "@/components/DashboardView";
import KPIView from "@/components/KPIView";
import PortfolioView from "@/components/PortfolioView";
import RoadmapView from "@/components/RoadmapView";
import StudyLabView from "@/components/StudyLabView";
import WeeklyPlanView from "@/components/WeeklyPlanView";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { ROADMAP_DATA, useLocalState } from "@/lib/store";
import type { CalendarEvent, DailyCheckItem, PortfolioEntry, RoadmapItem, WeeklyKPI } from "@/lib/store";
import { ADMIN_TOOL, TOOL_GROUPS } from "@/lib/tools";

const TOOLS = [...TOOL_GROUPS.flatMap((g) => g.tools), ADMIN_TOOL];

export default function ToolPage() {
  const { tool = "" } = useParams<{ tool: string }>();
  const { isAdmin } = useIsAdmin();
  const [events, setEvents] = useLocalState<CalendarEvent[]>("cmo-events", []);
  const [dailyChecks, setDailyChecks] = useLocalState<DailyCheckItem[]>("cmo-daily", []);
  const [roadmap, setRoadmap] = useLocalState<RoadmapItem[]>("cmo-roadmap", ROADMAP_DATA);
  const [kpis, setKpis] = useLocalState<WeeklyKPI[]>("cmo-kpis", []);
  const [portfolio, setPortfolio] = useLocalState<PortfolioEntry[]>("cmo-portfolio", []);
  const current = TOOLS.find((t) => t.slug === tool);

  useEffect(() => {
    if (current) document.title = `${current.label} | Atei DevOps Academy`;
  }, [current]);

  if (!current) return <Navigate to="/app" replace />;

  const views: Record<string, () => JSX.Element | null> = {
    overview: () => <DashboardView events={events} dailyChecks={dailyChecks} roadmap={roadmap} kpis={kpis} portfolio={portfolio} />,
    daily: () => <DailyPlanView checks={dailyChecks} setChecks={setDailyChecks} />,
    weekly: () => <WeeklyPlanView />,
    calendar: () => <CalendarView events={events} setEvents={setEvents} />,
    study: () => <StudyLabView />,
    coach: () => <AICoachView />,
    insights: () => <CourseInsightsPanel />,
    roadmap: () => <RoadmapView roadmap={roadmap} setRoadmap={setRoadmap} />,
    portfolio: () => <PortfolioView entries={portfolio} setEntries={setPortfolio} />,
    career: () => <CareerKitView />,
    kpi: () => <KPIView kpis={kpis} setKpis={setKpis} />,
    analytics: () => <AnalyticsView dailyChecks={dailyChecks} kpis={kpis} />,
    achievements: () => <AchievementsView dailyChecks={dailyChecks} roadmap={roadmap} portfolio={portfolio} kpis={kpis} />,
    admin: () => (isAdmin ? <AdminPanel /> : <p className="text-sm text-muted-foreground">Only academy admins can open this page.</p>),
  };

  return <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">{views[current.slug]()}</div>;
}
