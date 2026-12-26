import { useState } from "react";
import { useLocalState, ROADMAP_DATA } from "@/lib/store";
import type { CalendarEvent, DailyCheckItem, RoadmapItem, WeeklyKPI, PortfolioEntry } from "@/lib/store";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import DashboardView from "@/components/DashboardView";
import DailyPlanView from "@/components/DailyPlanView";
import WeeklyPlanView from "@/components/WeeklyPlanView";
import CalendarView from "@/components/CalendarView";
import RoadmapView from "@/components/RoadmapView";
import KPIView from "@/components/KPIView";
import PortfolioView from "@/components/PortfolioView";
import KnowledgeCenterView from "@/components/KnowledgeCenterView";
import AchievementsView from "@/components/AchievementsView";
import AnalyticsView from "@/components/AnalyticsView";
import AICoachView from "@/components/AICoachView";
import StudyLabView from "@/components/StudyLabView";
import CareerKitView from "@/components/CareerKitView";
import AdminPanel from "@/components/AdminPanel";
import CertificatesView from "@/components/CertificatesView";
import MyCoursesView from "@/components/MyCoursesView";
import { useIsAdmin } from "@/hooks/useIsAdmin";

type Tab = "dashboard" | "daily" | "weekly" | "calendar" | "roadmap" | "kpi" | "portfolio" | "knowledge" | "achievements" | "analytics" | "coach" | "study" | "career" | "courses" | "certificates" | "admin";


export default function Index() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const { isAdmin } = useIsAdmin();
  const [events, setEvents] = useLocalState<CalendarEvent[]>("cmo-events", []);
  const [dailyChecks, setDailyChecks] = useLocalState<DailyCheckItem[]>("cmo-daily", []);
  const [roadmap, setRoadmap] = useLocalState<RoadmapItem[]>("cmo-roadmap", ROADMAP_DATA);
  const [kpis, setKpis] = useLocalState<WeeklyKPI[]>("cmo-kpis", []);
  const [portfolio, setPortfolio] = useLocalState<PortfolioEntry[]>("cmo-portfolio", []);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar active={tab} onChange={setTab} isAdmin={isAdmin} />
      <main className="flex-1 overflow-auto pb-20 md:pb-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
          {tab === "dashboard" && (
            <DashboardView events={events} dailyChecks={dailyChecks} roadmap={roadmap} kpis={kpis} portfolio={portfolio} />
          )}
          {tab === "daily" && <DailyPlanView checks={dailyChecks} setChecks={setDailyChecks} />}
          {tab === "weekly" && <WeeklyPlanView />}
          {tab === "calendar" && <CalendarView events={events} setEvents={setEvents} />}
          {tab === "roadmap" && <RoadmapView roadmap={roadmap} setRoadmap={setRoadmap} />}
          {tab === "kpi" && <KPIView kpis={kpis} setKpis={setKpis} />}
          {tab === "analytics" && <AnalyticsView dailyChecks={dailyChecks} kpis={kpis} />}
          {tab === "portfolio" && <PortfolioView entries={portfolio} setEntries={setPortfolio} />}
          {tab === "achievements" && (
            <AchievementsView dailyChecks={dailyChecks} roadmap={roadmap} portfolio={portfolio} kpis={kpis} />
          )}
          {tab === "coach" && <AICoachView />}
          {tab === "knowledge" && <KnowledgeCenterView />}
          {tab === "study" && <StudyLabView />}
          {tab === "career" && <CareerKitView />}
          {tab === "courses" && <MyCoursesView />}
          {tab === "certificates" && <CertificatesView />}
          {tab === "admin" && <AdminPanel />}


        </div>
      </main>
      <MobileNav active={tab} onChange={setTab} isAdmin={isAdmin} />
    </div>
  );
}
