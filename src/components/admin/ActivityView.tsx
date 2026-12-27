import { useState } from "react";
import { Empty, formatMoment, LoadError, Loading, smallButton } from "@/components/admin/parts";
import { panel } from "@/components/learn/styles";
import { useActivity } from "@/hooks/useAdminData";
import { describeActivity, type ActivityRow } from "@/lib/admin";
import { cn } from "@/lib/utils";

const STEP = 50;

export function ActivityList({ rows }: { rows: ActivityRow[] }) {
  return (
    <ol className={cn(panel, "divide-y divide-border")}>
      {rows.map((a) => (
        <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-3.5 text-sm">
          <span className="min-w-0 break-words"><strong>{a.actor_email}</strong> {describeActivity(a)}</span>
          <time dateTime={a.created_at} className="text-xs text-muted-foreground">{formatMoment(a.created_at)}</time>
        </li>
      ))}
    </ol>
  );
}

export default function ActivityView() {
  const [limit, setLimit] = useState(STEP);
  const { data, error, refetch } = useActivity(limit);

  return (
    <section>
      <h2 className="text-xl font-bold">Activity log</h2>
      <p className="mt-1 text-sm text-muted-foreground">Every change made in this area, newest first. It can't be edited.</p>
      <div className="mt-5">
        {error ? <LoadError title="Couldn't load the log" error={error} retry={refetch} /> : !data ? <Loading>Loading the log…</Loading> : data.length === 0 ? <Empty>No changes yet.</Empty> : <ActivityList rows={data} />}
      </div>
      {data && data.length === limit && <button type="button" onClick={() => setLimit(limit + STEP)} className={cn(smallButton, "mt-4")}>Show more</button>}
    </section>
  );
}
