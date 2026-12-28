import { Link } from "react-router-dom";
import { Award, Check, Hammer } from "lucide-react";
import CourseArt from "@/components/learn/CourseArt";
import ItemMenu from "@/components/learn/ItemMenu";
import { textLink } from "@/components/learn/styles";
import { formatMinutes, timeLeft, type LearningItem } from "@/lib/learningItems";

/** Where a finished item's certificate is, or where to collect it. */
export function certificateLink(item: LearningItem) {
  if (item.kind === "week") return null;
  if (item.certificate) return { to: `/certificate/${item.certificate.code}`, label: "Show certificate" };
  if (item.awaitingReview) return { to: "/program#certificate", label: "See project reviews" };
  return { to: item.kind === "program" ? "/program#certificate" : `${item.href}?step=result`, label: "Get certificate" };
}

export default function ItemCard({ item }: { item: LearningItem }) {
  const done = item.pct >= 100;
  const cert = done ? certificateLink(item) : null;

  return (
    <li className="group relative flex flex-col rounded-2xl border border-border bg-card shadow-sm transition-shadow focus-within:shadow-md hover:shadow-md">
      <div className="relative overflow-hidden rounded-t-2xl">
        <CourseArt id={item.id} week={item.week} title={item.title} className="aspect-[16/9]" />
        {item.pct > 0 && (
          <div
            role="progressbar"
            aria-label={`${item.title} progress`}
            aria-valuenow={item.pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="absolute inset-x-0 bottom-0 h-1.5 bg-black/25"
          >
            <div className="h-full bg-success" style={{ width: `${item.pct}%` }} />
          </div>
        )}
      </div>
      <ItemMenu
        id={item.id}
        title={item.title}
        className="absolute right-3 top-3 z-10 transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 data-[state=open]:opacity-100"
      />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="min-h-10 text-[15px] font-bold leading-5 tracking-normal">
          <Link to={item.href} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-primary">
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          {item.kind === "week" ? <Hammer className="h-4 w-4 text-primary" aria-hidden="true" /> : <Award className="h-4 w-4 text-primary" aria-hidden="true" />}
          {item.kind === "week" ? "Exercise" : "Certification"}
          <span className="h-4 w-px bg-foreground/40" aria-hidden="true" />
          {formatMinutes(item.minutes)}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          {done ? (
            <>
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-success" aria-hidden="true" /> Completed</span>
              {cert && <Link to={cert.to} className={`relative z-[1] ${textLink} underline`}>{cert.label}</Link>}
            </>
          ) : item.pct > 0 ? (
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-success" aria-hidden="true" /> {timeLeft(item)} left</span>
          ) : (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold">{item.tag}</span>
          )}
        </div>
      </div>
    </li>
  );
}

export function ItemGrid({ items }: { items: LearningItem[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => <ItemCard key={item.id} item={item} />)}
    </ul>
  );
}
