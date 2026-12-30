import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import PageLoader from "@/components/PageLoader";
import { lazyPage } from "@/lib/lazyPage";
import { ROADMAP_DATA, useLocalState } from "@/lib/store";
import type { CalendarEvent, DailyCheckItem, PortfolioEntry, RoadmapItem, WeeklyKPI } from "@/lib/store";
import { TOOL_GROUPS } from "@/lib/tools";

// Each tool is downloaded when it is opened. The charts and the PDF maker are large.
const AchievementsView = lazyPage(() => import("@/components/AchievementsView"));
const AICoachView = lazyPage(() => import("@/components/AICoachView"));
const AnalyticsView = lazyPage(() => import("@/components/AnalyticsView"));
const CalendarView = lazyPage(() => import("@/components/CalendarView"));
const CareerKitView = lazyPage(() => import("@/components/CareerKitView"));
const CourseInsightsPanel = lazyPage(() => import("@/components/CourseInsightsPanel"));
const DailyPlanView = lazyPage(() => import("@/components/DailyPlanView"));
const DashboardView = lazyPage(() => import("@/components/DashboardView"));
const KPIView = lazyPage(() => import("@/components/KPIView"));
const PortfolioView = lazyPage(() => import("@/components/PortfolioView"));
const RoadmapView = lazyPage(() => import("@/components/RoadmapView"));
const StudyLabView = lazyPage(() => import("@/components/StudyLabView"));
const WeeklyPlanView = lazyPage(() => import("@/components/WeeklyPlanView"));

const TOOLS = TOOL_GROUPS.flatMap((g) => g.tools);

export default function ToolPage() {
  const { tool = "" } = useParams<{ tool: string }>();
  const [events, setEvents] = useLocalState<CalendarEvent[]>("cmo-events", []);
  const [dailyChecks, setDailyChecks] = useLocalState<DailyCheckItem[]>("cmo-daily", []);
  const [roadmap, setRoadmap] = useLocalState<RoadmapItem[]>("cmo-roadmap", ROADMAP_DATA);
  const [kpis, setKpis] = useLocalState<WeeklyKPI[]>("cmo-kpis", []);
  const [portfolio, setPortfolio] = useLocalState<PortfolioEntry[]>("cmo-portfolio", []);
  const current = TOOLS.find((t) => t.slug === tool);

  useEffect(() => {
    if (current) document.title = `${current.label} | Atei Devops Academy`;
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
  };

  return <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6"><PageLoader>{views[current.slug]()}</PageLoader></div>;
}
