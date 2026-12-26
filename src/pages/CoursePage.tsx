import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Eye, EyeOff, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocalState } from "@/lib/store";
import { useModules } from "@/lib/moduleRegistry";
import { useCloudState } from "@/hooks/useCloudState";
import ClaimCertificate from "@/components/ClaimCertificate";
import { catalogEntry } from "@/lib/certificateCatalog";
import { passScore } from "@/lib/passMark";
import { useAuth } from "@/hooks/useAuth";
import type { QuizAttempt } from "@/lib/careerData";
import { emptyProgress, courseCompletion, type CourseProgress } from "@/components/KnowledgeCenterView";
import logo from "@/assets/atei-mark.png";

function Notes({ notes }: { notes: string }) {
  return (
    <div className="prose prose-sm prose-invert max-w-none">
      {notes.split("\n\n").map((paragraph, i) => (
        <div key={i} className="mb-4">
          {paragraph.split("\n").map((line, j) => {
            if (line.startsWith("**") && line.endsWith("**")) {
              return <h3 key={j} className="text-primary font-display font-bold mt-4 mb-2">{line.replace(/\*\*/g, "")}</h3>;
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
  );
}

export default function CoursePage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { hash } = useLocation();
  const { modules: SECTIONS } = useModules();
  const section = SECTIONS.find((s) => s.id === courseId);

  const [progress, setProgress, synced] = useCloudState<Record<string, CourseProgress>>("cmo-kc-progress", {});
  const [quizHistory, setQuizHistory] = useCloudState<QuizAttempt[]>("cmo-quiz-history", []);
  const [quizAnswers, setQuizAnswers] = useLocalState<Record<string, number | null>>("cmo-kc-answers", {});
  const [revealedTerms, setRevealedTerms] = useLocalState<Record<string, boolean>>("cmo-kc-revealed", {});
  const [openCase, setOpenCase] = useState(0);
  const loggedRef = useRef<Set<string>>(new Set());

  const id = section?.id ?? "";
  const sectionProgress = progress[id] ?? emptyProgress();
  const pct = section ? courseCompletion(section, sectionProgress) : 0;

  const updateProgress = (fn: (p: CourseProgress) => CourseProgress) => {
    if (!section) return;
    setProgress((prev) => {
      const current = prev[id] ?? emptyProgress();
      const next = fn({ ...current, terms: [...current.terms], cases: [...current.cases] });
      if (!next.startedAt) next.startedAt = new Date().toISOString();
      const done = courseCompletion(section, next) >= 100;
      next.completedAt = done ? next.completedAt ?? new Date().toISOString() : undefined;
      return { ...prev, [id]: next };
    });
  };

  // Runs again once the saved progress has loaded, so that loading cannot undo it.
  // Opening the page counts as reading the lesson, and the open case study as viewed
  useEffect(() => {
    if (!section) return;
    updateProgress((p) => ({
      ...p,
      notesRead: true,
      cases: p.cases.includes(openCase) ? p.cases : [...p.cases, openCase],
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, openCase, synced]);

  // Links to #certificate arrive before the certificate section exists.
  useEffect(() => {
    if (hash === "#certificate" && pct === 100) document.getElementById("certificate")?.scrollIntoView();
  }, [hash, pct]);

  const quizScore = useMemo(
    () => (section ? section.quiz.reduce((acc, q, i) => acc + (quizAnswers[`${id}-${i}`] === q.correct ? 1 : 0), 0) : 0),
    [section, quizAnswers, id],
  );
  const quizAttempted = section
    ? section.quiz.filter((_, i) => quizAnswers[`${id}-${i}`] !== undefined && quizAnswers[`${id}-${i}`] !== null).length
    : 0;

  useEffect(() => {
    if (!section || section.quiz.length === 0 || quizAttempted !== section.quiz.length) return;
    const answerKey = section.quiz.map((_, i) => quizAnswers[`${id}-${i}`]).join("|");
    const logKey = `${id}::${answerKey}`;
    if (loggedRef.current.has(logKey)) return;
    loggedRef.current.add(logKey);
    const wrongIdx = section.quiz.map((q, i) => (quizAnswers[`${id}-${i}`] === q.correct ? -1 : i)).filter((i) => i >= 0);
    setQuizHistory([
      ...quizHistory,
      { id: crypto.randomUUID(), sectionId: id, sectionTitle: section.title, score: quizScore, total: section.quiz.length, wrongIdx, at: new Date().toISOString() },
    ]);
    updateProgress((p) => ({ ...p, quizBest: Math.max(p.quizBest, quizScore), quizTotal: section.quiz.length }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizAttempted, id]);

  const retakeQuiz = () => {
    setQuizAnswers((prev) => {
      const next = { ...prev };
      section?.quiz.forEach((_, i) => delete next[`${id}-${i}`]);
      return next;
    });
  };

  if (!section) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6">
        <p className="text-muted-foreground text-sm">That course doesn't exist.</p>
        <Link to="/" className="text-primary text-sm font-medium">Back to the academy</Link>
      </div>
    );
  }

  const idx = SECTIONS.findIndex((s) => s.id === id);
  const next = SECTIONS[idx + 1];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 z-30 bg-background/90 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-lg hover:bg-secondary transition-colors" aria-label="Go back">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <img src={logo} alt="Atei DevOps Academy logo" className="w-7 h-7 object-contain" />
            <span className="font-display font-bold text-sm truncate">Atei DevOps Academy</span>
          </Link>
          <Link
            to={user ? "/app" : "/auth"}
            className="ml-auto px-3 py-1.5 rounded-lg gradient-gold text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            {user ? "Dashboard" : "Sign in to save"}
          </Link>
        </div>
        <div className="h-1 bg-secondary">
          <div className="h-full gradient-gold transition-all" style={{ width: `${pct}%` }} />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <section>
          <div className="flex items-center gap-2 text-primary">
            <BookOpen className="w-5 h-5" />
            <span className="text-xs uppercase tracking-widest">Specialization course</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold mt-2">{section.title}</h1>
          <p className="text-muted-foreground text-sm mt-2">{section.description}</p>

          <div className="mt-5 bg-card border border-border rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-sm">
              <span className={cn("font-medium", pct === 100 ? "text-green-700" : "text-primary")}>
                {pct === 100 ? "Completed" : pct > 0 ? "In progress" : "Not started"}
              </span>
              <span className="font-display font-bold text-primary">{pct}%</span>
            </div>
            <div className="mt-3 h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full gradient-gold transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
              <span>{sectionProgress.notesRead ? "✓" : "○"} Lesson</span>
              <span>{sectionProgress.terms.length}/{section.terms.length} flashcards</span>
              <span>{sectionProgress.cases.length}/{section.caseStudies.length} case studies</span>
              <span>Best quiz: {sectionProgress.quizBest}/{section.quiz.length}</span>
            </div>
            {!user && (
              <p className="mt-3 text-[11px] text-muted-foreground">
                <Link to="/auth" className="text-primary underline">Sign in</Link> to save this progress to your account.
              </p>
            )}
          </div>
        </section>

        <section id="lesson" className="bg-card border border-border rounded-xl p-5 sm:p-6">
          <h2 className="font-display font-bold text-lg mb-4">📝 Lessons</h2>
          <Notes notes={section.notes} />
        </section>

        <section id="flashcards" className="bg-card border border-border rounded-xl p-5 sm:p-6">
          <h2 className="font-display font-bold text-lg">📖 Flashcards</h2>
          <p className="text-xs text-muted-foreground mt-1 mb-4">Tap a card to reveal the answer — revealed cards count toward your progress.</p>
          <div className="space-y-2">
            {section.terms.map((term, i) => {
              const key = `${id}-term-${i}`;
              const revealed = revealedTerms[key];
              return (
                <button
                  key={i}
                  onClick={() => {
                    setRevealedTerms((prev) => ({ ...prev, [key]: !prev[key] }));
                    updateProgress((p) => ({ ...p, terms: p.terms.includes(i) ? p.terms : [...p.terms, i] }));
                  }}
                  className="w-full text-left bg-secondary/50 hover:bg-secondary rounded-lg p-4 transition-all"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">{term.question}</span>
                    {revealed ? <EyeOff className="w-4 h-4 text-muted-foreground shrink-0" /> : <Eye className="w-4 h-4 text-muted-foreground shrink-0" />}
                  </div>
                  {revealed && <p className="text-sm text-primary mt-2 pt-2 border-t border-border">{term.answer}</p>}
                </button>
              );
            })}
          </div>
        </section>

        <section id="cases" className="bg-card border border-border rounded-xl p-5 sm:p-6">
          <h2 className="font-display font-bold text-lg mb-4">📊 Case studies</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {section.caseStudies.map((cs, i) => (
              <button
                key={i}
                onClick={() => setOpenCase(i)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all",
                  openCase === i ? "gradient-gold text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground",
                )}
              >
                {cs.brand}
              </button>
            ))}
          </div>
          {(() => {
            const cs = section.caseStudies[openCase] || section.caseStudies[0];
            if (!cs) return null;
            return (
              <div className="mt-4 space-y-4">
                <div>
                  <h3 className="font-display font-bold text-base text-gradient-gold">{cs.title}</h3>
                  <span className="text-xs text-muted-foreground">Brand: {cs.brand}</span>
                </div>
                {[
                  { label: "🎯 Challenge", content: cs.challenge },
                  { label: "📋 Strategy", content: cs.strategy },
                  { label: "📈 Results", content: cs.results },
                  { label: "💡 Key takeaway", content: cs.takeaway },
                ].map((b) => (
                  <div key={b.label} className="bg-secondary/30 rounded-lg p-4">
                    <p className="text-xs font-medium text-primary mb-1">{b.label}</p>
                    <p className="text-sm leading-relaxed">{b.content}</p>
                  </div>
                ))}
              </div>
            );
          })()}
        </section>

        <section id="quiz" className="bg-card border border-border rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display font-bold text-lg">🧠 Quiz</h2>
            {quizAttempted === section.quiz.length && section.quiz.length > 0 && (
              <span className={cn(
                "px-3 py-1 rounded-full text-sm font-bold",
                quizScore === section.quiz.length ? "bg-green-500/20 text-green-700" : quizScore >= passScore(section.quiz.length) ? "bg-yellow-500/20 text-yellow-700" : "bg-red-500/20 text-red-700",
              )}>
                {quizScore}/{section.quiz.length} correct
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Get {passScore(section.quiz.length)} of {section.quiz.length} right to pass. You can retake it as often as you like.</p>
          <div className="mt-5 space-y-6">
            {section.quiz.map((q, qIdx) => {
              const key = `${id}-${qIdx}`;
              const answered = quizAnswers[key] !== undefined && quizAnswers[key] !== null;
              const selected = quizAnswers[key];
              return (
                <div key={qIdx} className="space-y-2">
                  <p className="text-sm font-medium"><span className="text-primary mr-2">Q{qIdx + 1}.</span>{q.q}</p>
                  <div className="grid gap-1.5 ml-2">
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = optIdx === q.correct;
                      const isSelected = selected === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => {
                            if (answered) return;
                            setQuizAnswers((prev) => ({ ...prev, [key]: optIdx }));
                          }}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-all",
                            !answered && "bg-secondary/30 hover:bg-secondary",
                            answered && isCorrect && "bg-green-500/10 text-green-700",
                            answered && isSelected && !isCorrect && "bg-red-500/10 text-red-700",
                          )}
                        >
                          {answered && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                          {answered && isSelected && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
                          {!answered && <div className="w-4 h-4 rounded-full border border-muted-foreground/40 shrink-0" />}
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
          </div>
        </section>

        {pct === 100 && catalogEntry(id) && (
          <div id="certificate" className="scroll-mt-24">
            <ClaimCertificate catalogId={id} title={section.title} stateKey="cmo-kc-progress" state={progress} />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
          <Link to="/#courses" className="text-sm text-muted-foreground hover:text-foreground transition-colors">← All courses</Link>
          {next && (
            <Link to={`/course/${next.id}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg gradient-gold text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
              Next: {next.title} <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
