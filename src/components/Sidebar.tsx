import { cn } from "@/lib/utils";
import { Award, BookMarked, ShieldCheck, LayoutDashboard, CalendarDays, Map, BarChart3, CheckSquare, Clock, Briefcase, GraduationCap, Trophy, Activity, Sparkles, Brain, UserCircle2, LogOut } from "lucide-react";
import logo from "@/assets/atei-mark.png";
import { useAuth } from "@/hooks/useAuth";

type Tab = "dashboard" | "daily" | "weekly" | "calendar" | "roadmap" | "kpi" | "portfolio" | "knowledge" | "achievements" | "analytics" | "coach" | "study" | "career" | "courses" | "certificates" | "admin";

const NAV_ITEMS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "courses", label: "My courses", icon: BookMarked },
  { id: "certificates", label: "Certificates", icon: Award },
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
  { id: "admin", label: "Admin", icon: ShieldCheck },
];


export default function Sidebar({ active, onChange, isAdmin = false }: { active: Tab; onChange: (t: Tab) => void; isAdmin?: boolean }) {
  const { signOut } = useAuth();
  return (
    <aside className="hidden md:flex flex-col w-64 border-r-2 border-ink bg-card min-h-screen p-4 gap-1">
      <div className="mb-8 px-3 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-card pop-sm">
          <img src={logo} alt="" className="w-7 h-7 object-contain" />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-display font-extrabold">Atei DevOps Academy</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">School of advertising &amp; marketing</p>
        </div>
      </div>
      {NAV_ITEMS.filter((item) => item.id !== "admin" || isAdmin).map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-full text-sm font-medium transition-all",
            active === item.id
              ? "bg-ink text-background font-semibold"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
        >
          <item.icon className="w-4 h-4" />
          {item.label}
        </button>
      ))}
      <button
        onClick={signOut}
        className="mt-auto flex items-center gap-3 px-3 py-2.5 rounded-full text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
      >
        <LogOut className="w-4 h-4" />
        Sign out
      </button>
    </aside>
  );
}
