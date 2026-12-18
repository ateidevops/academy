import { CalendarEvent } from "@/lib/store";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { format } from "date-fns";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORIES: { value: CalendarEvent["category"]; label: string; color: string }[] = [
  { value: "learning", label: "📚 Learning", color: "bg-violet-500/20 text-violet-700" },
  { value: "execution", label: "🚀 Execution", color: "bg-blue-500/20 text-blue-700" },
  { value: "portfolio", label: "💼 Portfolio", color: "bg-amber-500/20 text-amber-700" },
  { value: "networking", label: "🤝 Networking", color: "bg-emerald-500/20 text-emerald-700" },
  { value: "personal", label: "🧘 Personal", color: "bg-rose-500/20 text-rose-700" },
];

interface Props {
  events: CalendarEvent[];
  setEvents: (val: CalendarEvent[] | ((prev: CalendarEvent[]) => CalendarEvent[])) => void;
}

export default function CalendarView({ events, setEvents }: Props) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [category, setCategory] = useState<CalendarEvent["category"]>("learning");

  const dateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : "";
  const dayEvents = events.filter((e) => e.date === dateStr);

  const eventDates = new Set(events.map((e) => e.date));

  const addEvent = () => {
    if (!title.trim() || !dateStr) return;
    setEvents((prev: CalendarEvent[]) => [
      ...prev,
      {
        id: Math.random().toString(36).slice(2, 10),
        title: title.trim(),
        date: dateStr,
        time: time || undefined,
        category,
        completed: false,
      },
    ]);
    setTitle("");
    setTime("");
  };

  const toggleEvent = (id: string) => {
    setEvents((prev: CalendarEvent[]) => prev.map((e) => (e.id === id ? { ...e, completed: !e.completed } : e)));
  };

  const removeEvent = (id: string) => {
    setEvents((prev: CalendarEvent[]) => prev.filter((e) => e.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-gradient-gold">Calendar</h2>
        <p className="text-muted-foreground text-sm mt-1">Plan and track your marketing activities</p>
      </div>

      <div className="grid lg:grid-cols-[auto_1fr] gap-6">
        <div className="bg-card border border-border rounded-xl p-4">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            className="pointer-events-auto"
            modifiers={{ hasEvent: (date: Date) => eventDates.has(format(date, "yyyy-MM-dd")) }}
            modifiersClassNames={{ hasEvent: "bg-primary/20 text-primary font-bold" }}
          />
        </div>

        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <h3 className="font-display font-semibold text-sm">
              {selectedDate ? format(selectedDate, "EEEE, MMMM d") : "Select a date"}
            </h3>

            {/* Add event form */}
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="Event title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addEvent()}
                className="bg-secondary border-none text-sm"
              />
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="bg-secondary border-none text-sm w-full sm:w-32"
              />
              <Select value={category} onValueChange={(v) => setCategory(v as CalendarEvent["category"])}>
                <SelectTrigger className="bg-secondary border-none text-sm w-full sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={addEvent} size="icon" className="gradient-gold text-primary-foreground flex-shrink-0">
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {/* Events list */}
            <div className="space-y-2">
              {dayEvents.length === 0 && (
                <p className="text-sm text-muted-foreground py-4 text-center">No events for this day</p>
              )}
              {dayEvents.map((ev) => {
                const cat = CATEGORIES.find((c) => c.value === ev.category);
                return (
                  <div
                    key={ev.id}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-secondary/50 group"
                  >
                    <button
                      onClick={() => toggleEvent(ev.id)}
                      className={cn(
                        "w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-all",
                        ev.completed ? "bg-primary border-primary" : "border-muted-foreground/40"
                      )}
                    >
                      {ev.completed && (
                        <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm truncate", ev.completed && "line-through text-muted-foreground")}>
                        {ev.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {ev.time && <span className="text-xs text-muted-foreground">{ev.time}</span>}
                        {cat && (
                          <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full", cat.color)}>
                            {cat.label}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => removeEvent(ev.id)}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
