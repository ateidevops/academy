import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useLocalState } from "@/lib/store";
import { useModules } from "@/lib/moduleRegistry";
import { dueCards, gradeCard, limitedQueue, newCard, DEFAULT_SRS_SETTINGS, type SrsCard, type SrsSettings, type Grade } from "@/lib/srs";
import { computeWeakAreas, type QuizAttempt, type PomodoroSession, type Certification } from "@/lib/careerData";
import {
  Brain, Timer, Play, Pause, RotateCcw, Trophy, Award, Plus, Trash2, ExternalLink, AlertTriangle, CheckCircle2, Settings2, RefreshCw,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

type Sub = "srs" | "history" | "pomodoro" | "certs";

const TABS: { id: Sub; label: string; icon: React.ElementType }[] = [
  { id: "srs", label: "Spaced Repetition", icon: Brain },
  { id: "history", label: "Quiz History", icon: Trophy },
  { id: "pomodoro", label: "Pomodoro", icon: Timer },
  { id: "certs", label: "Certifications", icon: Award },
];

export default function StudyLabView() {
  const [sub, setSub] = useState<Sub>("srs");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-gradient-gold">Study Lab</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Spaced repetition, weak-area tracking, focus timers, and certification progress.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setSub(t.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition whitespace-nowrap",
              sub === t.id
                ? "bg-primary/10 text-primary border-primary/40 glow-gold"
                : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {sub === "srs" && <SrsPanel />}
      {sub === "history" && <QuizHistoryPanel />}
      {sub === "pomodoro" && <PomodoroPanel />}
      {sub === "certs" && <CertsPanel />}
    </div>
  );
}

/* -------------------- Spaced Repetition -------------------- */

function SrsPanel() {
  const { modules } = useModules();
  const [deck, setDeck] = useLocalState<SrsCard[]>("cmo-srs-deck", []);
  const [settings, setSettings] = useLocalState<SrsSettings>("cmo-srs-settings", DEFAULT_SRS_SETTINGS);
  const [introducedLog, setIntroducedLog] = useLocalState<{ date: string; ids: string[] }>(
    "cmo-srs-introduced-today",
    { date: new Date().toISOString().split("T")[0], ids: [] }
  );
  const [revealed, setRevealed] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string>("all");
  const [showSettings, setShowSettings] = useState(false);

  // Backfill any missing settings keys if user has partial saved settings
  useEffect(() => {
    const merged = { ...DEFAULT_SRS_SETTINGS, ...settings };
    if (JSON.stringify(merged) !== JSON.stringify(settings)) setSettings(merged);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync: ensure every knowledge flashcard exists in the deck, with the wording the course has now
  useEffect(() => {
    const byId = new Map(deck.map((c) => [c.id, c]));
    let changed = false;
    modules.forEach((s) => {
      s.terms.forEach((t, i) => {
        const id = `${s.id}::${i}`;
        const card = byId.get(id);
        if (card && card.question === t.question && card.answer === t.answer) return;
        byId.set(id, card ? { ...card, question: t.question, answer: t.answer } : newCard(id, s.id, t.question, t.answer));
        changed = true;
      });
    });
    if (changed) setDeck([...byId.values()]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modules]);

  // Reset introduced-today log on new day
  const today = new Date().toISOString().split("T")[0];
  useEffect(() => {
    if (introducedLog.date !== today) setIntroducedLog({ date: today, ids: [] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  const filtered = useMemo(
    () => (selectedSection === "all" ? deck : deck.filter((c) => c.sectionId === selectedSection)),
    [deck, selectedSection]
  );
  const queueInfo = useMemo(
    () => limitedQueue(filtered, settings, introducedLog.date === today ? introducedLog.ids : []),
    [filtered, settings, introducedLog, today]
  );
  const current = queueInfo.queue[0];

  const grade = (g: Grade) => {
    if (!current) return;
    const wasNew = current.reps === 0;
    setDeck(deck.map((c) => (c.id === current.id ? gradeCard(current, g, settings) : c)));
    if (wasNew && !introducedLog.ids.includes(current.id)) {
      setIntroducedLog({ date: today, ids: [...introducedLog.ids, current.id] });
    }
    setRevealed(false);
  };

  const learned = deck.filter((c) => c.reps >= 3).length;
  const totalDue = dueCards(deck).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-3">
        <StatCard label="Due Today" value={`${totalDue}`} />
        <StatCard label="New Left" value={`${queueInfo.newRemaining}`} />
        <StatCard label="Learned" value={`${learned}`} />
        <StatCard label="Total" value={`${deck.length}`} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setSelectedSection("all")}
          className={cn(
            "px-2.5 py-1 text-xs rounded-md border",
            selectedSection === "all" ? "border-primary text-primary" : "border-border text-muted-foreground"
          )}
        >
          All sections
        </button>
        {modules.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelectedSection(s.id)}
            className={cn(
              "px-2.5 py-1 text-xs rounded-md border",
              selectedSection === s.id ? "border-primary text-primary" : "border-border text-muted-foreground"
            )}
          >
            {s.title}
          </button>
        ))}
        <button
          onClick={() => setShowSettings((v) => !v)}
          className="ml-auto flex items-center gap-1 px-2.5 py-1 text-xs rounded-md border border-primary/40 text-primary hover:bg-primary/10"
        >
          <Settings2 className="w-3.5 h-3.5" /> SRS Settings
        </button>
      </div>

      {showSettings && (
        <SrsSettingsPanel
          settings={settings}
          onChange={setSettings}
          onReset={() => setSettings(DEFAULT_SRS_SETTINGS)}
        />
      )}

      {current ? (
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {modules.find((s) => s.id === current.sectionId)?.title} • Reps {current.reps} • Ease {current.ease.toFixed(2)}
            </span>
            <span className={cn(current.reps === 0 ? "text-primary" : "text-muted-foreground")}>
              {current.reps === 0 ? "NEW" : "REVIEW"} • {queueInfo.reviewCount} rev / {queueInfo.newCount} new queued
            </span>
          </div>
          <div className="text-lg font-medium">{current.question}</div>
          {revealed ? (
            <div className="p-4 rounded-lg bg-secondary text-secondary-foreground">{current.answer}</div>
          ) : (
            <button
              onClick={() => setRevealed(true)}
              className="w-full py-8 rounded-lg border-2 border-dashed border-border text-muted-foreground hover:text-primary hover:border-primary transition text-sm"
            >
              Tap to reveal answer
            </button>
          )}
          {revealed && (
            <div className="grid grid-cols-4 gap-2">
              <GradeBtn label="Again" sub="1d" onClick={() => grade(0)} tone="bg-destructive/20 text-destructive border-destructive/40" />
              <GradeBtn label="Hard" sub="~1d" onClick={() => grade(1)} tone="bg-orange-500/15 text-orange-700 border-orange-500/40" />
              <GradeBtn label="Good" sub="~4d" onClick={() => grade(2)} tone="bg-primary/15 text-primary border-primary/40" />
              <GradeBtn label="Easy" sub="~7d" onClick={() => grade(3)} tone="bg-green-500/15 text-green-700 border-green-500/40" />
            </div>
          )}
        </div>
      ) : (
        <div className="p-8 text-center bg-card border border-border rounded-xl">
          <CheckCircle2 className="w-8 h-8 mx-auto text-primary mb-2" />
          <div className="font-medium">
            {totalDue === 0 ? "No cards due right now" : "Daily limit reached"}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {totalDue === 0
              ? "Come back later — the algorithm resurfaces cards you're likely to forget."
              : `You still have ${totalDue} due, but you've hit today's limits. Raise them in SRS Settings.`}
          </div>
        </div>
      )}
    </div>
  );
}

function SrsSettingsPanel({
  settings,
  onChange,
  onReset,
}: {
  settings: SrsSettings;
  onChange: (s: SrsSettings) => void;
  onReset: () => void;
}) {
  const update = <K extends keyof SrsSettings>(k: K, v: SrsSettings[K]) => onChange({ ...settings, [k]: v });

  const preset = (name: "gentle" | "balanced" | "aggressive") => {
    if (name === "gentle") onChange({ ...settings, easeBonus: 0.10, hardPenalty: 0.10, againPenalty: 0.15, intervalModifier: 0.85, minEase: 1.4 });
    if (name === "balanced") onChange({ ...settings, easeBonus: 0.15, hardPenalty: 0.15, againPenalty: 0.20, intervalModifier: 1.0, minEase: 1.3 });
    if (name === "aggressive") onChange({ ...settings, easeBonus: 0.20, hardPenalty: 0.20, againPenalty: 0.25, intervalModifier: 1.2, minEase: 1.3 });
  };

  return (
    <div className="bg-card border border-primary/30 rounded-xl p-4 space-y-4">
      <div className="flex justify-between items-center">
        <div className="text-sm font-medium flex items-center gap-1.5">
          <Settings2 className="w-4 h-4 text-primary" /> Spaced Repetition Settings
        </div>
        <button onClick={onReset} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1">
          <RefreshCw className="w-3 h-3" /> Reset defaults
        </button>
      </div>

      <div>
        <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1.5">Daily limits</div>
        <div className="grid sm:grid-cols-2 gap-3">
          <NumberField
            label="New cards / day"
            hint="Fresh cards introduced each day"
            value={settings.newPerDay}
            min={0}
            max={200}
            onChange={(v) => update("newPerDay", v)}
          />
          <NumberField
            label="Reviews / day"
            hint="Cap on due review cards shown"
            value={settings.reviewsPerDay}
            min={0}
            max={1000}
            onChange={(v) => update("reviewsPerDay", v)}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground">SM-2 aggressiveness</div>
          <div className="flex gap-1">
            <button onClick={() => preset("gentle")} className="text-[10px] px-2 py-0.5 rounded border border-border hover:text-primary hover:border-primary">Gentle</button>
            <button onClick={() => preset("balanced")} className="text-[10px] px-2 py-0.5 rounded border border-border hover:text-primary hover:border-primary">Balanced</button>
            <button onClick={() => preset("aggressive")} className="text-[10px] px-2 py-0.5 rounded border border-border hover:text-primary hover:border-primary">Aggressive</button>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <SliderField
            label="Interval modifier"
            hint="Global multiplier on next-review gap (higher = longer gaps)"
            value={settings.intervalModifier}
            min={0.5} max={2} step={0.05}
            onChange={(v) => update("intervalModifier", v)}
            format={(v) => `${v.toFixed(2)}×`}
          />
          <SliderField
            label="Easy bonus"
            hint="Ease gained on 'Easy' answers"
            value={settings.easeBonus}
            min={0.05} max={0.4} step={0.01}
            onChange={(v) => update("easeBonus", v)}
            format={(v) => `+${v.toFixed(2)}`}
          />
          <SliderField
            label="Hard penalty"
            hint="Ease lost on 'Hard' answers"
            value={settings.hardPenalty}
            min={0.05} max={0.4} step={0.01}
            onChange={(v) => update("hardPenalty", v)}
            format={(v) => `-${v.toFixed(2)}`}
          />
          <SliderField
            label="Again penalty"
            hint="Ease lost on 'Again' (failed) answers"
            value={settings.againPenalty}
            min={0.05} max={0.5} step={0.01}
            onChange={(v) => update("againPenalty", v)}
            format={(v) => `-${v.toFixed(2)}`}
          />
          <SliderField
            label="Minimum ease"
            hint="Floor for ease factor — lower means cards can get punishingly frequent"
            value={settings.minEase}
            min={1.1} max={2.0} step={0.05}
            onChange={(v) => update("minEase", v)}
            format={(v) => v.toFixed(2)}
          />
        </div>
      </div>
    </div>
  );
}

function NumberField({
  label, hint, value, min, max, onChange,
}: { label: string; hint?: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="text-xs font-medium mb-1">{label}</div>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          if (!isNaN(n)) onChange(Math.max(min, Math.min(max, n)));
        }}
        className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm"
      />
      {hint && <div className="text-[10px] text-muted-foreground mt-1">{hint}</div>}
    </label>
  );
}

function SliderField({
  label, hint, value, min, max, step, onChange, format,
}: {
  label: string; hint?: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; format: (v: number) => string;
}) {
  return (
    <label className="block">
      <div className="flex justify-between text-xs font-medium mb-1">
        <span>{label}</span>
        <span className="text-primary font-mono">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-primary"
      />
      {hint && <div className="text-[10px] text-muted-foreground mt-1">{hint}</div>}
    </label>
  );
}

function GradeBtn({ label, sub, onClick, tone }: { label: string; sub: string; onClick: () => void; tone: string }) {
  return (
    <button onClick={onClick} className={cn("py-2 rounded-lg border text-xs font-medium transition hover:opacity-80", tone)}>
      <div>{label}</div>
      <div className="text-[10px] opacity-70">{sub}</div>
    </button>
  );
}

/* -------------------- Quiz History -------------------- */

function QuizHistoryPanel() {
  const [history, setHistory] = useLocalState<QuizAttempt[]>("cmo-quiz-history", []);
  const weak = computeWeakAreas(history);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Quiz attempts are logged automatically. Weak areas are the sections with the lowest average score.
        </p>
        {history.length > 0 && (
          <button
            onClick={() => setHistory([])}
            className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" /> Clear
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="p-8 text-center bg-card border border-border rounded-xl text-sm text-muted-foreground">
          Take a quiz in the Knowledge Center — your scores will show up here.
        </div>
      ) : (
        <>
          <div>
            <div className="text-sm font-medium mb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-orange-700" /> Weakest topics
            </div>
            <div className="space-y-2">
              {weak.slice(0, 5).map((w) => (
                <div key={w.sectionId} className="bg-card border border-border rounded-lg p-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{w.sectionTitle}</span>
                    <span className={cn("font-mono", w.avgPct < 60 ? "text-destructive" : w.avgPct < 80 ? "text-orange-700" : "text-green-700")}>
                      {w.avgPct}%
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {w.attempts} attempt(s) • {w.missed} missed
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full gradient-gold" style={{ width: `${w.avgPct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-sm font-medium mb-2">Recent attempts</div>
            <div className="space-y-1.5">
              {[...history].reverse().slice(0, 15).map((a) => {
                const pct = Math.round((a.score / a.total) * 100);
                return (
                  <div key={a.id} className="flex justify-between text-xs bg-card border border-border rounded px-3 py-2">
                    <div>
                      <div className="font-medium">{a.sectionTitle}</div>
                      <div className="text-muted-foreground">{new Date(a.at).toLocaleString()}</div>
                    </div>
                    <div className={cn("font-mono", pct < 60 ? "text-destructive" : pct < 80 ? "text-orange-700" : "text-green-700")}>
                      {a.score}/{a.total} · {pct}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* -------------------- Pomodoro -------------------- */

function PomodoroPanel() {
  const [sessions, setSessions] = useLocalState<PomodoroSession[]>("cmo-pomodoro", []);
  const [focus, setFocus] = useState("");
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          setRunning(false);
          const done: PomodoroSession = {
            id: crypto.randomUUID(),
            focus: focus.trim() || "Focus block",
            durationMin: minutes,
            at: new Date().toISOString(),
          };
          setSessions((cur) => [...cur, done]);
          toast({ title: "Pomodoro complete", description: `${minutes} min on "${done.focus}"` });
          try { new Audio("data:audio/wav;base64,UklGRlIAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YS4AAAAA").play(); } catch { /* noop */ }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, focus, minutes, setSessions]);

  const reset = () => {
    setRunning(false);
    setSecondsLeft(minutes * 60);
  };
  useEffect(() => { setSecondsLeft(minutes * 60); }, [minutes]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const todayCount = sessions.filter((s) => s.at.startsWith(new Date().toISOString().split("T")[0])).length;
  const totalMin = sessions.reduce((a, s) => a + s.durationMin, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Today" value={`${todayCount}`} />
        <StatCard label="Total sessions" value={`${sessions.length}`} />
        <StatCard label="Total minutes" value={`${totalMin}`} />
      </div>

      <div className="bg-card border border-border rounded-xl p-6 space-y-4 text-center">
        <input
          type="text"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="What are you focusing on? (e.g. Meta Ads certification)"
          className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-center"
        />
        <div className="text-6xl font-mono font-bold text-gradient-gold py-4">{mm}:{ss}</div>
        <div className="flex justify-center gap-2 flex-wrap">
          {[15, 25, 45, 60].map((m) => (
            <button
              key={m}
              onClick={() => setMinutes(m)}
              className={cn(
                "px-3 py-1 text-xs rounded-md border",
                minutes === m ? "border-primary text-primary" : "border-border text-muted-foreground"
              )}
            >
              {m}m
            </button>
          ))}
        </div>
        <div className="flex justify-center gap-3">
          <button onClick={() => setRunning((r) => !r)} className="px-6 py-2 gradient-gold text-primary-foreground rounded-lg font-medium flex items-center gap-2">
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? "Pause" : "Start"}
          </button>
          <button onClick={reset} className="px-4 py-2 border border-border rounded-lg flex items-center gap-2 text-sm">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>
      </div>

      {sessions.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="text-sm font-medium">Recent sessions</div>
            <button onClick={() => setSessions([])} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1">
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          </div>
          <div className="space-y-1.5">
            {[...sessions].reverse().slice(0, 10).map((s) => (
              <div key={s.id} className="flex justify-between text-xs bg-card border border-border rounded px-3 py-2">
                <span>{s.focus}</span>
                <span className="text-muted-foreground">
                  {s.durationMin}m • {new Date(s.at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------- Certifications -------------------- */

function CertsPanel() {
  const [certs, setCerts] = useLocalState<Certification[]>("cmo-certs", []);
  const [form, setForm] = useState<Partial<Certification>>({ status: "planned" });

  const add = () => {
    if (!form.name || !form.issuer) {
      toast({ title: "Name and issuer required", variant: "destructive" });
      return;
    }
    const c: Certification = {
      id: crypto.randomUUID(),
      name: form.name,
      issuer: form.issuer,
      status: form.status as Certification["status"],
      examDate: form.examDate,
      passedDate: form.passedDate,
      expiryDate: form.expiryDate,
      credentialUrl: form.credentialUrl,
      screenshotUrl: form.screenshotUrl,
      notes: form.notes,
    };
    setCerts([...certs, c]);
    setForm({ status: "planned" });
    toast({ title: "Certification added" });
  };

  const remove = (id: string) => setCerts(certs.filter((c) => c.id !== id));
  const update = (id: string, patch: Partial<Certification>) =>
    setCerts(certs.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const upload = async (file: File | null, cb: (url: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => cb(reader.result as string);
    reader.readAsDataURL(file);
  };

  const now = new Date().toISOString().split("T")[0];
  const passed = certs.filter((c) => c.status === "passed").length;
  const expiring = certs.filter((c) => c.expiryDate && c.expiryDate < addDaysStr(now, 60) && c.status === "passed").length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Passed" value={`${passed}`} />
        <StatCard label="Total tracked" value={`${certs.length}`} />
        <StatCard label="Expiring ≤60d" value={`${expiring}`} />
      </div>

      <div className="bg-card border border-border rounded-xl p-4 space-y-2">
        <div className="text-sm font-medium">Add certification</div>
        <div className="grid sm:grid-cols-2 gap-2">
          <input className="input-field" placeholder="Name (e.g. Google Ads Search)" value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input-field" placeholder="Issuer (e.g. Google)" value={form.issuer || ""} onChange={(e) => setForm({ ...form, issuer: e.target.value })} />
          <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Certification["status"] })}>
            <option value="planned">Planned</option>
            <option value="in-progress">In progress</option>
            <option value="passed">Passed</option>
            <option value="expired">Expired</option>
          </select>
          <input type="date" className="input-field" placeholder="Exam date" value={form.examDate || ""} onChange={(e) => setForm({ ...form, examDate: e.target.value })} />
          <input type="date" className="input-field" placeholder="Passed" value={form.passedDate || ""} onChange={(e) => setForm({ ...form, passedDate: e.target.value })} />
          <input type="date" className="input-field" placeholder="Expiry" value={form.expiryDate || ""} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
          <input className="input-field sm:col-span-2" placeholder="Credential URL" value={form.credentialUrl || ""} onChange={(e) => setForm({ ...form, credentialUrl: e.target.value })} />
          <input type="file" accept="image/*" className="text-xs sm:col-span-2" onChange={(e) => upload(e.target.files?.[0] || null, (u) => setForm({ ...form, screenshotUrl: u }))} />
        </div>
        <button onClick={add} className="w-full py-2 gradient-gold text-primary-foreground rounded-lg text-sm font-medium flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      <div className="space-y-2">
        {certs.map((c) => (
          <div key={c.id} className="bg-card border border-border rounded-lg p-3 flex gap-3">
            {c.screenshotUrl && <img src={c.screenshotUrl} alt="" className="w-16 h-16 rounded object-cover" />}
            <div className="flex-1 min-w-0">
              <div className="flex justify-between gap-2">
                <div>
                  <div className="font-medium text-sm">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.issuer}</div>
                </div>
                <div className="flex items-center gap-1">
                  <select
                    value={c.status}
                    onChange={(e) => update(c.id, { status: e.target.value as Certification["status"] })}
                    className={cn(
                      "text-xs rounded px-1.5 py-0.5 border bg-transparent",
                      c.status === "passed" && "border-green-500/40 text-green-700",
                      c.status === "in-progress" && "border-primary/40 text-primary",
                      c.status === "planned" && "border-border text-muted-foreground",
                      c.status === "expired" && "border-destructive/40 text-destructive"
                    )}
                  >
                    <option value="planned">Planned</option>
                    <option value="in-progress">In progress</option>
                    <option value="passed">Passed</option>
                    <option value="expired">Expired</option>
                  </select>
                  <button onClick={() => remove(c.id)} className="text-muted-foreground hover:text-destructive p-1">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="text-[11px] text-muted-foreground mt-1 flex flex-wrap gap-x-3">
                {c.examDate && <span>Exam: {c.examDate}</span>}
                {c.passedDate && <span>Passed: {c.passedDate}</span>}
                {c.expiryDate && <span>Expires: {c.expiryDate}</span>}
                {c.credentialUrl && (
                  <a href={c.credentialUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-0.5">
                    Credential <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------- Shared -------------------- */

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card border border-border rounded-lg p-3 text-center">
      <div className="text-xl font-bold text-primary">{value}</div>
      <div className="text-[10px] text-muted-foreground uppercase tracking-wide mt-0.5">{label}</div>
    </div>
  );
}

function addDaysStr(base: string, days: number) {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}
