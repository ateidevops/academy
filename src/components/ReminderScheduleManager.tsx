import { useMemo } from "react";
import { Bell, BellOff, Calendar, Clock, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalState } from "@/lib/store";
import { cn } from "@/lib/utils";

export interface ReminderSettings {
  paused: boolean;
  time: string; // "HH:MM" 24h
  days: number[]; // 0=Sun ... 6=Sat
}

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const DEFAULT_SETTINGS: ReminderSettings = {
  paused: false,
  time: "07:00",
  days: [1, 2, 3, 4, 5],
};

function nextOccurrences(settings: ReminderSettings, count = 7): Date[] {
  if (settings.paused || settings.days.length === 0) return [];
  const [hh, mm] = settings.time.split(":").map(Number);
  const results: Date[] = [];
  const cursor = new Date();
  cursor.setSeconds(0, 0);
  for (let i = 0; i < 60 && results.length < count; i++) {
    const d = new Date(cursor);
    d.setDate(cursor.getDate() + i);
    d.setHours(hh, mm, 0, 0);
    if (settings.days.includes(d.getDay()) && d.getTime() > Date.now()) {
      results.push(d);
    }
  }
  return results;
}

function formatWhen(d: Date): string {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const isToday = d.toDateString() === today.toDateString();
  const isTomorrow = d.toDateString() === tomorrow.toDateString();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (isToday) return `Today · ${time}`;
  if (isTomorrow) return `Tomorrow · ${time}`;
  return `${d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })} · ${time}`;
}

export default function ReminderScheduleManager() {
  const [settings, setSettings] = useLocalState<ReminderSettings>("cmo-reminder-settings", DEFAULT_SETTINGS);

  const upcoming = useMemo(() => nextOccurrences(settings, 7), [settings]);

  const toggleDay = (day: number) => {
    setSettings((prev) => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter((d) => d !== day) : [...prev.days, day].sort(),
    }));
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={cn("p-2 rounded-lg", settings.paused ? "bg-muted" : "bg-primary/10")}>
            {settings.paused ? (
              <BellOff className="w-4 h-4 text-muted-foreground" />
            ) : (
              <Bell className="w-4 h-4 text-primary" />
            )}
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm">Reminder Schedule</h3>
            <p className="text-xs text-muted-foreground">
              {settings.paused ? "Reminders paused" : `Next reminder ${upcoming[0] ? formatWhen(upcoming[0]).toLowerCase() : "not scheduled"}`}
            </p>
          </div>
        </div>
        <Button
          size="sm"
          variant={settings.paused ? "default" : "outline"}
          onClick={() => setSettings((p) => ({ ...p, paused: !p.paused }))}
          className="gap-2"
        >
          {settings.paused ? (
            <>
              <Play className="w-3.5 h-3.5" /> Resume
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5" /> Pause
            </>
          )}
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Clock className="w-3.5 h-3.5" /> Time of day
          </label>
          <Input
            type="time"
            value={settings.time}
            onChange={(e) => setSettings((p) => ({ ...p, time: e.target.value }))}
            className="bg-secondary border-none"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" /> Days
          </label>
          <div className="flex gap-1.5">
            {DAY_LABELS.map((label, idx) => {
              const active = settings.days.includes(idx);
              return (
                <button
                  key={idx}
                  onClick={() => toggleDay(idx)}
                  aria-label={DAY_FULL[idx]}
                  className={cn(
                    "flex-1 h-9 rounded-md text-xs font-semibold transition-all border",
                    active
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary text-muted-foreground border-transparent hover:text-foreground"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Upcoming reminders
          </h4>
          <span className="text-xs text-muted-foreground">Next 7</span>
        </div>
        {upcoming.length === 0 ? (
          <div className="text-sm text-muted-foreground bg-secondary/50 rounded-lg px-3 py-4 text-center">
            {settings.paused
              ? "Reminders are paused. Resume to see upcoming times."
              : "Pick at least one day to schedule reminders."}
          </div>
        ) : (
          <ul className="space-y-1.5">
            {upcoming.map((d, i) => (
              <li
                key={d.toISOString()}
                className={cn(
                  "flex items-center justify-between px-3 py-2 rounded-lg text-sm",
                  i === 0 ? "bg-primary/10 border border-primary/20" : "bg-secondary/50"
                )}
              >
                <span className={cn(i === 0 && "text-primary font-medium")}>{formatWhen(d)}</span>
                {i === 0 && <span className="text-xs text-primary/80">Next up</span>}
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-[11px] text-muted-foreground leading-relaxed">
        Times are shown in your local timezone. Reminders are stored on this device — email delivery will
        activate once your sender domain is verified.
      </p>
    </div>
  );
}
