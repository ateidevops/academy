import { RoadmapItem } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface Props {
  roadmap: RoadmapItem[];
  setRoadmap: (val: RoadmapItem[] | ((prev: RoadmapItem[]) => RoadmapItem[])) => void;
}

export default function RoadmapView({ roadmap, setRoadmap }: Props) {
  const [openPhase, setOpenPhase] = useState<string>(roadmap[0]?.id || "");

  const toggleSkill = (phaseId: string, skillIdx: number) => {
    setRoadmap((prev: RoadmapItem[]) =>
      prev.map((p) => {
        if (p.id !== phaseId) return p;
        const skills = p.skills.map((s, i) => (i === skillIdx ? { ...s, completed: !s.completed } : s));
        return { ...p, skills, completed: skills.every((s) => s.completed) };
      })
    );
  };

  const totalSkills = roadmap.reduce((a, r) => a + r.skills.length, 0);
  const learnedSkills = roadmap.reduce((a, r) => a + r.skills.filter((s) => s.completed).length, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-gradient-gold">Career Roadmap</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Digital Marketing Specialist → CMO • {learnedSkills}/{totalSkills} skills mastered
        </p>
      </div>

      {/* Overall progress */}
      <div className="h-3 bg-secondary rounded-full overflow-hidden">
        <div
          className="h-full gradient-gold rounded-full transition-all duration-700"
          style={{ width: `${totalSkills > 0 ? (learnedSkills / totalSkills) * 100 : 0}%` }}
        />
      </div>

      <div className="space-y-4">
        {roadmap.map((phase, phaseIdx) => {
          const done = phase.skills.filter((s) => s.completed).length;
          const pct = phase.skills.length > 0 ? Math.round((done / phase.skills.length) * 100) : 0;
          const isOpen = openPhase === phase.id;

          return (
            <div
              key={phase.id}
              className={cn(
                "bg-card border rounded-xl overflow-hidden transition-all",
                phase.completed ? "border-primary/30 glow-gold" : "border-border"
              )}
            >
              <button
                onClick={() => setOpenPhase(isOpen ? "" : phase.id)}
                className="w-full flex items-center gap-4 p-5 text-left"
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-display font-bold flex-shrink-0",
                    phase.completed ? "gradient-gold text-primary-foreground" : "bg-secondary text-muted-foreground"
                  )}
                >
                  {phaseIdx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-primary font-medium">{phase.phase}</p>
                  <p className="font-display font-semibold text-sm">{phase.title}</p>
                  <p className="text-xs text-muted-foreground">{phase.description}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">{pct}%</span>
                  <ChevronDown
                    className={cn("w-4 h-4 text-muted-foreground transition-transform", isOpen && "rotate-180")}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 space-y-2">
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden mb-4">
                    <div
                      className="h-full gradient-gold rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {phase.skills.map((skill, skillIdx) => (
                    <button
                      key={skillIdx}
                      onClick={() => toggleSkill(phase.id, skillIdx)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left",
                        skill.completed ? "bg-success/5" : "hover:bg-secondary"
                      )}
                    >
                      <div
                        className={cn(
                          "w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-all",
                          skill.completed ? "bg-primary border-primary" : "border-muted-foreground/40"
                        )}
                      >
                        {skill.completed && (
                          <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                      <span className={cn("text-sm", skill.completed && "line-through text-muted-foreground")}>
                        {skill.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
