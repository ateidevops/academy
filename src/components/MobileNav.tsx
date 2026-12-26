import { cn } from "@/lib/utils";
import { Award, BookMarked, ShieldCheck, LayoutDashboard, CalendarDays, Map, BarChart3, CheckSquare, Clock, Briefcase, GraduationCap, Trophy, Activity, Sparkles, Brain, UserCircle2 } from "lucide-react";

type Tab = "dashboard" | "daily" | "weekly" | "calendar" | "roadmap" | "kpi" | "portfolio" | "knowledge" | "achievements" | "analytics" | "coach" | "study" | "career" | "courses" | "certificates" | "admin";

const NAV_ITEMS: { id: Tab; icon: React.ElementType; label: string }[] = [
  { id: "dashboard", label: "Home", icon: LayoutDashboard },
  { id: "courses", label: "Courses", icon: BookMarked },
  { id: "certificates", label: "Certs", icon: Award },
  { id: "daily", label: "Daily", icon: CheckSquare },
  { id: "weekly", label: "Weekly", icon: Clock },
  { id: "calendar", label: "Cal", icon: CalendarDays },
  { id: "roadmap", label: "Path", icon: Map },
  { id: "kpi", label: "KPI", icon: BarChart3 },
  { id: "analytics", label: "Stats", icon: Activity },
  { id: "portfolio", label: "Work", icon: Briefcase },
  { id: "achievements", label: "Badges", icon: Trophy },
  { id: "coach", label: "Coach", icon: Sparkles },
  { id: "knowledge", label: "Learn", icon: GraduationCap },
  { id: "study", label: "Study", icon: Brain },
  { id: "career", label: "Kit", icon: UserCircle2 },
  { id: "admin", label: "Admin", icon: ShieldCheck },
];

export default function MobileNav({ active, onChange, isAdmin = false }: { active: Tab; onChange: (t: Tab) => void; isAdmin?: boolean }) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t-2 border-ink flex justify-around py-2 z-50 overflow-x-auto">
      {NAV_ITEMS.filter((item) => item.id !== "admin" || isAdmin).map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "flex flex-col items-center gap-0.5 text-[10px] font-medium py-1 px-2 rounded-xl transition-colors min-w-0",
            active === item.id ? "bg-ink text-background" : "text-muted-foreground"
          )}
        >
          <item.icon className="w-4 h-4" />
          {item.label}
        </button>
      ))}
    </nav>
  );
}
