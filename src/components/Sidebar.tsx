import { cn } from "@/lib/utils";
import { LayoutDashboard, CalendarDays, Map, BarChart3, CheckSquare, Clock, Briefcase, GraduationCap, Trophy, Activity, Sparkles, Brain, UserCircle2 } from "lucide-react";

type Tab = "dashboard" | "daily" | "weekly" | "calendar" | "roadmap" | "kpi" | "portfolio" | "knowledge" | "achievements" | "analytics" | "coach" | "study" | "career";

const NAV_ITEMS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "daily", label: "Daily Plan", icon: CheckSquare },
  { id: "weekly", label: "Weekly Plan", icon: Clock },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "roadmap", label: "Roadmap", icon: Map },
  { id: "kpi", label: "Weekly KPI", icon: BarChart3 },
  { id: "analytics", label: "Analytics", icon: Activity },
  { id: "portfolio", label: "Portfolio", icon: Briefcase },
  { id: "achievements", label: "Achievements", icon: Trophy },
  { id: "coach", label: "AI Coach", icon: Sparkles },
  { id: "knowledge", label: "Knowledge Center", icon: GraduationCap },
  { id: "study", label: "Study Lab", icon: Brain },
  { id: "career", label: "Career Kit", icon: UserCircle2 },
];


export default function Sidebar({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card min-h-screen p-4 gap-1">
      <div className="mb-8 px-3">
        <h1 className="text-xl font-display font-bold text-gradient-gold">CMO Ascent</h1>
        <p className="text-xs text-muted-foreground mt-1">Your path to the C-suite</p>
      </div>
      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
            active === item.id
              ? "bg-primary/10 text-primary glow-gold"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
        >
          <item.icon className="w-4 h-4" />
          {item.label}
        </button>
      ))}
    </aside>
  );
}
