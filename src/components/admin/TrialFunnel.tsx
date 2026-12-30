import { useQuery } from "@tanstack/react-query";
import { Empty, LoadError, Loading } from "@/components/admin/parts";
import { panel } from "@/components/learn/styles";
import { fetchTrialFunnel, type TrialStep } from "@/lib/trial";
import { cn } from "@/lib/utils";

const LABELS: Record<TrialStep, string> = {
  opened: "Opened the questions",
  goal: "Chose a goal",
  level: "Chose a level",
  topic: "Chose a topic",
  time: "Set a weekly goal",
  lesson: "Opened the free lesson",
  finished: "Finished the lesson",
  joined: "Created an account",
};

/** Shows where visitors stop between the first question and their account. */
export default function TrialFunnel() {
  const { data, error, refetch } = useQuery({ queryKey: ["admin", "trial-funnel"], queryFn: fetchTrialFunnel });
  const began = data?.[0].people ?? 0;

  return (
    <section>
      <h2 className="text-xl font-bold">Free first lesson</h2>
      <p className="mt-1 text-sm text-muted-foreground">How far visitors got, of those who began in the last 30 days.</p>
      <div className="mt-4">
        {error ? <LoadError title="Couldn't load these numbers" error={error} retry={refetch} /> : !data ? <Loading>Loading…</Loading> : began === 0 ? <Empty>No visitor has tried the free lesson yet.</Empty> : (
          <ol className={cn(panel, "divide-y divide-border")}>
            {data.map(({ step, people }, i) => {
              const left = i > 0 ? data[i - 1].people - people : 0;
              return (
                <li key={step} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3 text-sm sm:grid-cols-[13rem_minmax(0,1fr)_5rem_6rem]">
                  <span className="font-semibold">{LABELS[step]}</span>
                  <span aria-hidden="true" className="order-last col-span-2 h-2.5 overflow-hidden rounded-full bg-muted sm:order-none sm:col-span-1">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${(people / began) * 100}%` }} />
                  </span>
                  <span className="text-right"><strong>{people}</strong> <span className="text-xs text-muted-foreground">{Math.round((people / began) * 100)}%</span></span>
                  <span className="hidden text-right text-xs text-muted-foreground sm:block">{left > 0 && `${left} stopped`}</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
