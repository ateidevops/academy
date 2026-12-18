import { useState } from "react";
import { Award, Shuffle } from "lucide-react";
import { BUILTIN_MODULES } from "@/lib/moduleRegistry";

const SKINS = [
  { card: "bg-pop-blue text-white", seal: "bg-pop-yellow text-ink" },
  { card: "bg-pop-pink text-ink", seal: "bg-card text-ink" },
  { card: "bg-pop-yellow text-ink", seal: "bg-pop-blue text-white" },
  { card: "bg-pop-mint text-ink", seal: "bg-pop-pink text-ink" },
];

/** Positions for the cards under the top one: a loose, hand-placed pile. */
const PILE = [
  "rotate-[-3deg] translate-x-0 translate-y-0",
  "rotate-[5deg] translate-x-6 -translate-y-5",
  "rotate-[-9deg] -translate-x-6 -translate-y-9",
  "rotate-[11deg] translate-x-10 -translate-y-12",
];

/** A pile of course certificates. Clicking it brings the next one to the top. */
export default function CertificateStack() {
  const courses = BUILTIN_MODULES.slice(0, 4);
  const [order, setOrder] = useState(() => courses.map((_, i) => i));
  const next = () => setOrder((o) => [...o.slice(1), o[0]]);
  const top = courses[order[0]];

  return (
    <div className="relative mx-auto w-[85%] max-w-md sm:w-full">
      <button
        type="button"
        onClick={next}
        aria-label={`Certificate for ${top.title}. Show the next certificate.`}
        className="group relative block aspect-[4/3] w-full text-left"
      >
        {[...order].reverse().map((courseIndex) => {
          const depth = order.indexOf(courseIndex);
          const course = courses[courseIndex];
          const skin = SKINS[courseIndex % SKINS.length];
          return (
            <div
              key={course.id}
              aria-hidden={depth !== 0}
              className={`absolute inset-0 flex flex-col rounded-3xl p-6 pop-lg transition-transform duration-500 ease-[cubic-bezier(.2,.9,.3,1.3)] sm:p-8 ${skin.card} ${PILE[depth]} ${depth === 0 ? "group-hover:rotate-[-1deg]" : ""}`}
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm font-semibold opacity-80">Certificate of completion</p>
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full pop-sm ${skin.seal}`}>
                  <Award className="h-7 w-7" strokeWidth={2.2} />
                </span>
              </div>
              <p className="mt-auto font-display text-2xl font-extrabold leading-tight sm:text-3xl">{course.title}</p>
              <div className="mt-5 flex items-end justify-between gap-4 border-t-2 border-dashed pt-4 text-xs font-medium" style={{ borderColor: "currentColor" }}>
                <span>
                  {course.quiz.length} quiz questions passed
                  <br />
                  {course.caseStudies.length} case studies reviewed
                </span>
                <span className="font-display text-base font-bold">Atei Academy</span>
              </div>
            </div>
          );
        })}
      </button>
      <p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <Shuffle className="h-3.5 w-3.5" aria-hidden="true" /> Tap the pile to flip through certificates
      </p>
    </div>
  );
}
