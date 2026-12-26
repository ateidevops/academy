import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { BookOpen, CheckCircle2, XCircle, Eye, EyeOff } from "lucide-react";
import { useLocalState } from "@/lib/store";
import { useCloudState } from "@/hooks/useCloudState";
import type { QuizAttempt } from "@/lib/careerData";
import { BUILTIN_MODULES, useModules } from "@/lib/moduleRegistry";
import { passScore } from "@/lib/passMark";
import CourseInsightsPanel from "@/components/CourseInsightsPanel";

interface Term {
  question: string;
  answer: string;
}

interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
}

interface CaseStudy {
  title: string;
  brand: string;
  challenge: string;
  strategy: string;
  results: string;
  takeaway: string;
}

interface Section {
  id: string;
  title: string;
  description: string;
  notes: string;
  terms: Term[];
  caseStudies: CaseStudy[];
  quiz: QuizQuestion[];
}

export interface CourseProgress {
  notesRead: boolean;
  terms: number[];
  cases: number[];
  quizBest: number;
  quizTotal: number;
  startedAt?: string;
  completedAt?: string;
}

export const emptyProgress = (): CourseProgress => ({ notesRead: false, terms: [], cases: [], quizBest: 0, quizTotal: 0 });

/** The quiz step is complete at the pass mark, so a learner does not need a perfect score to finish. */
export function courseCompletion(section: Section, p?: CourseProgress): number {
  if (!p) return 0;
  const notes = p.notesRead ? 1 : 0;
  const terms = section.terms.length ? Math.min(p.terms.length, section.terms.length) / section.terms.length : 1;
  const cases = section.caseStudies.length ? Math.min(p.cases.length, section.caseStudies.length) / section.caseStudies.length : 1;
  const quiz = section.quiz.length ? Math.min(1, p.quizBest / passScore(section.quiz.length)) : 1;
  return Math.round(((notes + terms + cases + quiz) / 4) * 100);
}

export const SECTIONS: Section[] = BUILTIN_MODULES;

export default function KnowledgeCenterView() {
  const { modules: SECTIONS } = useModules();
  const [activeSection, setActiveSection] = useState<string>(SECTIONS[0].id);
  const [activeTab, setActiveTab] = useState<"notes" | "terms" | "case" | "quiz">("notes");
  const [quizAnswers, setQuizAnswers] = useLocalState<Record<string, number | null>>("cmo-kc-answers", {});
  const [revealedTerms, setRevealedTerms] = useLocalState<Record<string, boolean>>("cmo-kc-revealed", {});
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [quizHistory, setQuizHistory] = useCloudState<QuizAttempt[]>("cmo-quiz-history", []);
  const [progress, setProgress, synced] = useCloudState<Record<string, CourseProgress>>("cmo-kc-progress", {});
  const [timeSpent, setTimeSpent] = useCloudState<Record<string, number>>("cmo-kc-time", {});
  const loggedRef = useRef<Set<string>>(new Set());

  // Accumulate study time on the active course (10s ticks, paused when tab hidden)
  useEffect(() => {
    const TICK = 10;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setTimeSpent((prev) => ({ ...prev, [activeSection]: (prev[activeSection] ?? 0) + TICK }));
    }, TICK * 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);


  const section = SECTIONS.find((s) => s.id === activeSection)!;
  const sectionProgress = progress[activeSection] ?? emptyProgress();
  const pct = courseCompletion(section, sectionProgress);

  const updateProgress = (id: string, fn: (p: CourseProgress) => CourseProgress) => {
    setProgress((prev) => {
      const current = prev[id] ?? emptyProgress();
      const next = fn({ ...current, terms: [...current.terms], cases: [...current.cases] });
      if (!next.startedAt) next.startedAt = new Date().toISOString();
      const sec = SECTIONS.find((s) => s.id === id)!;
      const done = courseCompletion(sec, next) >= 100;
      next.completedAt = done ? next.completedAt ?? new Date().toISOString() : undefined;
      return { ...prev, [id]: next };
    });
  };

  // Mark notes as read + case study viewed
  useEffect(() => {
    if (activeTab === "notes") updateProgress(activeSection, (p) => ({ ...p, notesRead: true }));
    if (activeTab === "case") {
      updateProgress(activeSection, (p) => ({ ...p, cases: p.cases.includes(activeCaseIdx) ? p.cases : [...p.cases, activeCaseIdx] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, activeSection, activeCaseIdx, synced]);

  const overall = useMemo(() => {
    const total = SECTIONS.reduce((a, s) => a + courseCompletion(s, progress[s.id]), 0);
    return Math.round(total / SECTIONS.length);
  }, [progress]);


  const toggleTermReveal = (key: string, idx: number) => {
    setRevealedTerms((prev) => ({ ...prev, [key]: !prev[key] }));
    updateProgress(activeSection, (p) => ({ ...p, terms: p.terms.includes(idx) ? p.terms : [...p.terms, idx] }));
  };

  const selectQuizAnswer = (qIdx: number, optIdx: number) => {
    const key = `${activeSection}-${qIdx}`;
    if (quizAnswers[key] !== null && quizAnswers[key] !== undefined) return;
    setQuizAnswers((prev) => ({ ...prev, [key]: optIdx }));
  };

  const retakeQuiz = () => {
    setQuizAnswers((prev) => {
      const next = { ...prev };
      section.quiz.forEach((_, i) => delete next[`${activeSection}-${i}`]);
      return next;
    });
  };

  const quizScore = section.quiz.reduce((acc, q, i) => {
    const key = `${activeSection}-${i}`;
    return acc + (quizAnswers[key] === q.correct ? 1 : 0);
  }, 0);
  const quizAttempted = section.quiz.filter((_, i) => quizAnswers[`${activeSection}-${i}`] !== undefined && quizAnswers[`${activeSection}-${i}`] !== null).length;

  // Log a quiz attempt once when fully answered
  useEffect(() => {
    if (quizAttempted !== section.quiz.length || section.quiz.length === 0) return;
    const answerKey = section.quiz.map((_, i) => quizAnswers[`${activeSection}-${i}`]).join("|");
    const logKey = `${activeSection}::${answerKey}`;
    if (loggedRef.current.has(logKey)) return;
    loggedRef.current.add(logKey);
    const wrongIdx = section.quiz.map((q, i) => (quizAnswers[`${activeSection}-${i}`] === q.correct ? -1 : i)).filter((i) => i >= 0);
    setQuizHistory([
      ...quizHistory,
      {
        id: crypto.randomUUID(),
        sectionId: activeSection,
        sectionTitle: section.title,
        score: quizScore,
        total: section.quiz.length,
        wrongIdx,
        at: new Date().toISOString(),
      },
    ]);
    updateProgress(activeSection, (p) => ({ ...p, quizBest: Math.max(p.quizBest, quizScore), quizTotal: section.quiz.length }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizAttempted, activeSection]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-display font-bold text-gradient-gold">Knowledge Center</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {SECTIONS.length} courses — notes, case studies & self-tests
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Overall progress</p>
          <p className="text-xl font-display font-bold text-primary">{overall}%</p>
        </div>
      </div>

      {/* Section selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {SECTIONS.map((s) => {
          const p = courseCompletion(s, progress[s.id]);
          return (
            <button
              key={s.id}
              onClick={() => { setActiveSection(s.id); setActiveTab("notes"); setActiveCaseIdx(0); }}
              className={cn(
                "shrink-0 flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap",
                activeSection === s.id
                  ? "gradient-gold text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {s.title}
              <span className={cn(
                "text-[10px] px-1.5 py-0.5 rounded-full",
                activeSection === s.id ? "bg-black/20" : p === 100 ? "bg-green-500/20 text-green-700" : p > 0 ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
              )}>
                {p === 100 ? "✓ 100%" : `${p}%`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Section header */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-5">
        <div className="flex items-center gap-3 mb-1">
          <BookOpen className="w-5 h-5 text-primary shrink-0" />
          <h3 className="font-display font-bold text-lg">{section.title}</h3>
          <span className={cn(
            "ml-auto text-[11px] px-2 py-0.5 rounded-full font-medium",
            pct === 100 ? "bg-green-500/20 text-green-700" : pct > 0 ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
          )}>
            {pct === 100 ? "Completed" : pct > 0 ? "In progress" : "Not started"}
          </span>
        </div>
        <p className="text-muted-foreground text-sm">{section.description}</p>
        <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
          <div className="h-full gradient-gold transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
          <span>{sectionProgress.notesRead ? "✓" : "○"} Notes</span>
          <span>{sectionProgress.terms.length}/{section.terms.length} flashcards</span>
          <span>{sectionProgress.cases.length}/{section.caseStudies.length} case studies</span>
          <span>Best quiz: {sectionProgress.quizBest}/{section.quiz.length}</span>
          <span className="ml-auto font-semibold text-primary">{pct}%</span>
        </div>
      </div>


      <CourseInsightsPanel />

      {/* Tab nav */}
      <div className="flex border-b border-border overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        {([
          { id: "notes", label: "📝 Notes" },
          { id: "terms", label: "📖 Flashcards" },
          { id: "case", label: `📊 Case Studies (${section.caseStudies.length})` },
          { id: "quiz", label: "🧠 Self-Test" },
        ] as { id: "notes" | "terms" | "case" | "quiz"; label: string }[]).map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-[1px]",
              activeTab === t.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-card border border-border rounded-xl p-5 sm:p-6">
        {activeTab === "notes" && (
          <div className="prose prose-sm prose-invert max-w-none">
            {section.notes.split("\n\n").map((paragraph, i) => (
              <div key={i} className="mb-4">
                {paragraph.split("\n").map((line, j) => {
                  if (line.startsWith("**") && line.endsWith("**")) {
                    return <h4 key={j} className="text-primary font-display font-bold mt-4 mb-2">{line.replace(/\*\*/g, "")}</h4>;
                  }
                  if (line.startsWith("• **")) {
                    const parts = line.replace("• **", "").split("**");
                    return (
                      <div key={j} className="flex gap-2 mb-2 ml-2">
                        <span className="text-primary mt-1">•</span>
                        <p className="text-sm">
                          <strong className="text-foreground">{parts[0]}</strong>
                          <span className="text-muted-foreground">{parts.slice(1).join("")}</span>
                        </p>
                      </div>
                    );
                  }
                  return <p key={j} className="text-sm text-muted-foreground leading-relaxed">{line}</p>;
                })}
              </div>
            ))}
          </div>
        )}

        {activeTab === "terms" && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground mb-4">Tap each card to reveal the answer. Test yourself!</p>
            {section.terms.map((term, i) => {
              const key = `${activeSection}-term-${i}`;
              const revealed = revealedTerms[key];
              return (
                <button
                  key={i}
                  onClick={() => toggleTermReveal(key, i)}
                  className="w-full text-left bg-secondary/50 hover:bg-secondary rounded-lg p-4 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{term.question}</span>
                    {revealed ? <EyeOff className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <Eye className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                  </div>
                  {revealed && (
                    <p className="text-sm text-primary mt-2 pt-2 border-t border-border">{term.answer}</p>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {activeTab === "case" && (
          <div className="space-y-5">
            {/* Case study selector */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {section.caseStudies.map((cs, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveCaseIdx(idx)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all",
                    activeCaseIdx === idx
                      ? "gradient-gold text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  {cs.brand}
                </button>
              ))}
            </div>
            {(() => {
              const cs = section.caseStudies[activeCaseIdx] || section.caseStudies[0];
              return (
                <>
                  <div>
                    <h4 className="font-display font-bold text-lg text-gradient-gold">{cs.title}</h4>
                    <span className="text-xs text-muted-foreground">Brand: {cs.brand}</span>
                  </div>
                  {([
                    { label: "🎯 Challenge", content: cs.challenge },
                    { label: "📋 Strategy", content: cs.strategy },
                    { label: "📈 Results", content: cs.results },
                    { label: "💡 Key Takeaway", content: cs.takeaway },
                  ]).map((block) => (
                    <div key={block.label} className="bg-secondary/30 rounded-lg p-4">
                      <p className="text-xs font-medium text-primary mb-1">{block.label}</p>
                      <p className="text-sm text-foreground leading-relaxed">{block.content}</p>
                    </div>
                  ))}
                </>
              );
            })()}
          </div>
        )}

        {activeTab === "quiz" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Answer all questions, then check your score.</p>
              {quizAttempted === section.quiz.length && (
                <div className={cn(
                  "px-3 py-1 rounded-full text-sm font-bold",
                  quizScore === section.quiz.length ? "bg-green-500/20 text-green-700" : quizScore >= passScore(section.quiz.length) ? "bg-yellow-500/20 text-yellow-700" : "bg-red-500/20 text-red-700"
                )}>
                  {quizScore}/{section.quiz.length} correct
                </div>
              )}
            </div>
            {section.quiz.map((q, qIdx) => {
              const key = `${activeSection}-${qIdx}`;
              const answered = quizAnswers[key] !== undefined && quizAnswers[key] !== null;
              const selected = quizAnswers[key];
              return (
                <div key={qIdx} className="space-y-2">
                  <p className="text-sm font-medium">
                    <span className="text-primary mr-2">Q{qIdx + 1}.</span>
                    {q.q}
                  </p>
                  <div className="grid gap-1.5 ml-2">
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = optIdx === q.correct;
                      const isSelected = selected === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => selectQuizAnswer(qIdx, optIdx)}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-all",
                            !answered && "hover:bg-secondary",
                            answered && isCorrect && "bg-green-500/10 text-green-700",
                            answered && isSelected && !isCorrect && "bg-red-500/10 text-red-700",
                            !answered && "bg-secondary/30"
                          )}
                        >
                          {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-green-700 flex-shrink-0" />}
                          {answered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-700 flex-shrink-0" />}
                          {!answered && <div className="w-4 h-4 rounded-full border border-muted-foreground/40 flex-shrink-0" />}
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {quizAttempted === section.quiz.length && quizScore < section.quiz.length && (
              <button type="button" onClick={retakeQuiz} className="rounded-full bg-card px-5 py-2.5 text-sm font-semibold pop-sm pop-press">
                Retake quiz
              </button>
            )}
            {quizAttempted > 0 && quizAttempted < section.quiz.length && (
              <p className="text-xs text-muted-foreground">Answer all {section.quiz.length} questions to see your final score.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
