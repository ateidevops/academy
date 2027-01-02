import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge, Empty, LoadError, Loading, SearchBox, smallButton, td, th } from "@/components/admin/parts";
import { panel, textLink } from "@/components/learn/styles";
import { usePoints } from "@/hooks/useAdminData";
import { personLabel } from "@/lib/admin";
import { POINT_RULES } from "@/lib/leaderboard";
import { cn } from "@/lib/utils";

const STEP = 50;

/** Every student's points, also of those who didn't join the leaderboard that students see. */
export default function PointsView() {
  const { data, error, refetch } = usePoints();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(STEP);

  if (error) return <LoadError title="Couldn't load the points" error={error} retry={refetch} />;
  if (!data) return <Loading>Loading points…</Loading>;

  const q = query.trim().toLowerCase();
  const shown = data.filter((p) => `${p.name} ${p.email}`.toLowerCase().includes(q));
  const joined = data.filter((p) => p.joined).length;

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="mr-auto text-xl font-bold">Points of all students</h2>
        <SearchBox value={query} onChange={setQuery} label="Search by name or email" />
      </div>
      <p className="mt-2 max-w-3xl text-sm leading-6">
        Only admins see this list. {joined} of {data.length} {data.length === 1 ? "student has" : "students have"} joined the <Link to="/app/leaderboard" className={textLink}>leaderboard</Link> that students see.{" "}
        {POINT_RULES.map((r) => `${r.label.split(",")[0]}: ${r.each}`).join(". ")}.
      </p>

      <div className="mt-5">
        {shown.length === 0 ? (
          <Empty>{data.length === 0 ? "There are no students yet." : "Nobody matches."}</Empty>
        ) : (
          <div className={cn(panel, "relative overflow-x-auto")}>
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  {["Place", "Student", "Points", "Lessons", "Quizzes", "Courses", "Projects", "Leaderboard"].map((h) => <th key={h} scope="col" className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {shown.slice(0, limit).map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0">
                    <td className={cn(td, "font-semibold")}>{p.place}</td>
                    <td className={td}>
                      <span className="block font-semibold">{personLabel(p)}</span>
                      {p.name && <span className="block text-xs text-muted-foreground">{p.email}</span>}
                    </td>
                    <td className={cn(td, "font-bold")}>{p.points.toLocaleString("en-GB")}</td>
                    {POINT_RULES.map((r) => <td key={r.key} className={td}>{p[r.key]}</td>)}
                    <td className={td}>{p.joined ? <Badge tone="blue">Joined</Badge> : <Badge>Not joined</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {shown.length > limit && <button type="button" onClick={() => setLimit((n) => n + STEP)} className={cn(smallButton, "mt-4")}>Show more</button>}
      </div>
    </section>
  );
}
