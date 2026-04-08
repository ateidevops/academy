import { cn } from "@/lib/utils";
import { Lightbulb, Rocket, Settings2, BookOpen, FileText, Sparkles, Coffee } from "lucide-react";

const DAYS = [
  { day: "Monday", theme: "Strategy Day", icon: Lightbulb, color: "text-primary",
    tasks: ["Plan campaigns for the week", "Define goals (leads, sales, reach)", "Identify what to improve"] },
  { day: "Tuesday", theme: "Execution + Testing", icon: Rocket, color: "text-blue-400",
    tasks: ["Launch campaigns", "Test creatives, audiences, copy", "A/B test variations"] },
  { day: "Wednesday", theme: "Optimization", icon: Settings2, color: "text-emerald-400",
    tasks: ["Check performance metrics", "Kill what's not working", "Scale what is working"] },
  { day: "Thursday", theme: "Deep Learning", icon: BookOpen, color: "text-violet-400",
    tasks: ["Study competitors", "Learn new strategies", "Apply 1 new idea immediately"] },
  { day: "Friday", theme: "Reporting + Reflection", icon: FileText, color: "text-rose-400",
    tasks: ["Analyze results", "Document what worked/failed", "Update portfolio with results"] },
  { day: "Saturday", theme: "Career Acceleration", icon: Sparkles, color: "text-amber-300",
    tasks: ["Build portfolio website", "Apply for higher roles", "Network on LinkedIn"] },
  { day: "Sunday", theme: "Rest + Plan", icon: Coffee, color: "text-muted-foreground",
    tasks: ["Light learning or rest", "Review weekly progress", "Plan next week"] },
];

export default function WeeklyPlanView() {
  const todayIndex = new Date().getDay();
  // Convert: JS Sunday=0 → our Monday=0
  const adjustedToday = todayIndex === 0 ? 6 : todayIndex - 1;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-gradient-gold">Weekly Execution Plan</h2>
        <p className="text-muted-foreground text-sm mt-1">Each day has a theme — execute with intention</p>
      </div>

      <div className="grid gap-4">
        {DAYS.map((d, i) => (
          <div
            key={d.day}
            className={cn(
              "bg-card border rounded-xl p-5 transition-all",
              i === adjustedToday ? "border-primary/40 glow-gold" : "border-border hover:border-primary/20"
            )}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={cn("p-2 rounded-lg bg-secondary", d.color)}>
                <d.icon className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-semibold text-sm">{d.day}</h3>
                  {i === adjustedToday && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full gradient-gold text-primary-foreground font-semibold">
                      TODAY
                    </span>
                  )}
                </div>
                <p className={cn("text-xs", d.color)}>{d.theme}</p>
              </div>
            </div>
            <ul className="space-y-1.5 ml-11">
              {d.tasks.map((t) => (
                <li key={t} className="text-sm text-secondary-foreground flex items-start gap-2">
                  <span className="text-muted-foreground mt-1.5 w-1 h-1 rounded-full bg-muted-foreground flex-shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
