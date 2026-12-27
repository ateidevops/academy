import {
  Activity, BarChart3, Brain, Briefcase, CalendarDays, CheckSquare, Clock, LayoutDashboard, Map, ShieldCheck, Sparkles, Timer, Trophy, UserCircle2,
  type LucideIcon,
} from "lucide-react";

export interface Tool {
  slug: string;
  label: string;
  icon: LucideIcon;
}

/** The planning, practice and career tools listed in the side menu. Each opens at /app/tools/<slug>. */
export const TOOL_GROUPS: { label: string; tools: Tool[] }[] = [
  {
    label: "Planning",
    tools: [
      { slug: "overview", label: "Overview", icon: LayoutDashboard },
      { slug: "daily", label: "Daily plan", icon: CheckSquare },
      { slug: "weekly", label: "Weekly plan", icon: Clock },
      { slug: "calendar", label: "Calendar", icon: CalendarDays },
    ],
  },
  {
    label: "Practice",
    tools: [
      { slug: "study", label: "Study lab", icon: Brain },
      { slug: "coach", label: "AI coach", icon: Sparkles },
      { slug: "insights", label: "Course insights", icon: Timer },
    ],
  },
  {
    label: "Career",
    tools: [
      { slug: "roadmap", label: "Roadmap", icon: Map },
      { slug: "portfolio", label: "Portfolio", icon: Briefcase },
      { slug: "career", label: "Career kit", icon: UserCircle2 },
      { slug: "kpi", label: "Weekly KPI", icon: BarChart3 },
      { slug: "analytics", label: "Analytics", icon: Activity },
      { slug: "achievements", label: "Achievements", icon: Trophy },
    ],
  },
];

export const ADMIN_TOOL: Tool = { slug: "admin", label: "Admin", icon: ShieldCheck };
