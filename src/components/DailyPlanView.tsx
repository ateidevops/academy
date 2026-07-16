import { DailyCheckItem } from "@/lib/store";
import { Sunrise, Briefcase, Brain, Moon, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import ReminderScheduleManager from "./ReminderScheduleManager";


const SECTIONS = [
  { id: "morning" as const, label: "Morning (1–2 hrs)", icon: Sunrise, desc: "Skill + Strategy Growth" },
  { id: "work" as const, label: "Work Hours", icon: Briefcase, desc: "Turn work into RESULTS" },
  { id: "midday" as const, label: "Midday (15–30 min)", icon: Brain, desc: "Business Thinking" },
  { id: "evening" as const, label: "Evening (1–2 hrs)", icon: Moon, desc: "Personal Growth + Positioning" },
];

const DEFAULT_TASKS: Record<string, string[]> = {
  morning: [
    "Study Meta/Google Ads deeper",
    "Break down a real campaign",
    "Watch 1 marketing strategy video",
    "Read about growth/funnels/branding",
  ],
  work: [
    "Track leads generated",
    "Track engagement metrics",
    "Track ad performance",
    "Optimize ads (creatives/audiences)",
    "Optimize content (hooks/captions)",
  ],
  midday: [
    "What is making the company money?",
    "How is marketing contributing?",
    "What would I do as CMO?",
  ],
  evening: [
    "Document a campaign for portfolio",
    "Post on LinkedIn (personal brand)",
    "Study analytics/funnels/copywriting",
  ],
};

interface Props {
  checks: DailyCheckItem[];
  setChecks: (val: DailyCheckItem[] | ((prev: DailyCheckItem[]) => DailyCheckItem[])) => void;
}

export default function DailyPlanView({ checks, setChecks }: Props) {
  const today = new Date().toISOString().split("T")[0];
  const [newTask, setNewTask] = useState<Record<string, string>>({});

  // Auto-seed today's default tasks once per day (idempotent)
  useEffect(() => {
    const hasToday = checks.some((c) => c.date === today);
    if (hasToday) return;
    const initial: DailyCheckItem[] = [];
    for (const [section, tasks] of Object.entries(DEFAULT_TASKS)) {
      tasks.forEach((text, idx) => {
        initial.push({
          id: `${today}-${section}-${idx}`,
          date: today,
          section: section as DailyCheckItem["section"],
          text,
          completed: false,
        });
      });
    }
    setChecks((prev: DailyCheckItem[]) => {
      // guard against a second run before state settles
      if (prev.some((c) => c.date === today)) return prev;
      return [...prev, ...initial];
    });
  }, [today, checks, setChecks]);

  const toggleCheck = (id: string) => {
    setChecks((prev: DailyCheckItem[]) => prev.map((c) => (c.id === id ? { ...c, completed: !c.completed } : c)));
  };

  const addTask = (section: DailyCheckItem["section"]) => {
    const text = newTask[section]?.trim();
    if (!text) return;
    setChecks((prev: DailyCheckItem[]) => [
      ...prev,
      {
        id: `${today}-${section}-${Math.random().toString(36).slice(2, 8)}`,
        date: today,
        section,
        text,
        completed: false,
      },
    ]);
    setNewTask((p) => ({ ...p, [section]: "" }));
  };

  const removeTask = (id: string) => {
    setChecks((prev: DailyCheckItem[]) => prev.filter((c) => c.id !== id));
  };

  const currentChecks = checks.filter((c) => c.date === today);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-gradient-gold">Daily Execution Plan</h2>
        <p className="text-muted-foreground text-sm mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </div>

      <ReminderScheduleManager />

      {SECTIONS.map((section) => {
        const items = currentChecks.filter((c) => c.section === section.id);
        const done = items.filter((i) => i.completed).length;
        return (
          <div key={section.id} className="bg-card border border-border rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <section.icon className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-semibold text-sm">{section.label}</h3>
                <p className="text-xs text-muted-foreground">{section.desc}</p>
              </div>
              <span className="text-xs text-muted-foreground">
                {done}/{items.length}
              </span>
            </div>

            <div className="space-y-1.5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg transition-all group",
                    item.completed ? "bg-success/5" : "hover:bg-secondary"
                  )}
                >
                  <button
                    onClick={() => toggleCheck(item.id)}
                    className={cn(
                      "w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-all",
                      item.completed ? "bg-primary border-primary" : "border-muted-foreground/40"
                    )}
                  >
                    {item.completed && (
                      <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                  <span className={cn("text-sm flex-1", item.completed && "line-through text-muted-foreground")}>
                    {item.text}
                  </span>
                  <button
                    onClick={() => removeTask(item.id)}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="Add custom task..."
                value={newTask[section.id] || ""}
                onChange={(e) => setNewTask((p) => ({ ...p, [section.id]: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && addTask(section.id)}
                className="text-sm bg-secondary border-none"
              />
              <Button size="icon" variant="ghost" onClick={() => addTask(section.id)} className="text-primary hover:bg-primary/10">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
