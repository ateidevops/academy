import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import PageFrame from "@/components/learn/PageFrame";
import { panel, primaryButton, secondaryButton, textLink } from "@/components/learn/styles";
import { useAuth } from "@/hooks/useAuth";
import { fetchLeaderboard, POINT_RULES, setLeaderboard, type Leaderboard as Board, type LeaderboardRow } from "@/lib/leaderboard";
import { cn } from "@/lib/utils";

const MEDALS: Record<number, string> = { 1: "bg-pop-yellow", 2: "bg-pop-mint", 3: "bg-pop-pink" };
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

export default function Leaderboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ["leaderboard", user?.id];
  const board = useQuery({ queryKey, enabled: Boolean(user), queryFn: fetchLeaderboard, refetchOnMount: "always" });
  const change = useMutation({
    mutationFn: setLeaderboard,
    onSuccess: async (_, on) => {
      await queryClient.invalidateQueries({ queryKey });
      toast.success(on ? "You're on the leaderboard" : "You've left the leaderboard");
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <PageFrame title="Leaderboard" intro="Learn, earn points and see how you compare with other students.">
      {board.data ? (
        <div className="mt-8 grid items-start gap-4 lg:grid-cols-[1fr_340px]">
          <div className="lg:order-2">
            <MyPoints board={board.data} busy={change.isPending} onChange={change.mutate} />
          </div>
          <Ranking board={board.data} />
        </div>
      ) : board.error ? (
        <div className={`mt-8 p-6 text-sm ${panel}`}>
          <p>The leaderboard couldn't be loaded. Your points are safe.</p>
          <button type="button" onClick={() => board.refetch()} className={`mt-3 ${secondaryButton}`}>Try again</button>
        </div>
      ) : (
        <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading…</p>
      )}
    </PageFrame>
  );
}

function MyPoints({ board, busy, onChange }: { board: Board; busy: boolean; onChange: (on: boolean) => void }) {
  const { mine, joined, team, name } = board;
  const me = board.rows.find((r) => r.me);
  return (
    <section aria-label="Your points" className={`p-6 ${panel}`}>
      <h2 className="text-sm font-semibold">Your points</h2>
      <p className="mt-1 font-display text-5xl font-bold">{mine.points.toLocaleString("en-GB")}</p>
      {me && <p className="mt-1 text-sm font-semibold">Place {me.place} of {board.total}</p>}

      {team ? (
        <p className="mt-4 text-sm leading-6">You're on the academy's team, so you aren't ranked. Students choose for themselves whether to join. <Link to="/app/admin/points" className={textLink}>See every student's points</Link></p>
      ) : joined ? (
        <p className="mt-4 text-sm leading-6">
          <strong>{name}</strong> is how other students see you.{" "}
          <button type="button" disabled={busy} onClick={() => onChange(false)} className={textLink}>Leave the leaderboard</button>
        </p>
      ) : name ? (
        <>
          <p className="mt-4 text-sm leading-6">Other students can't see this. If you join, they see you as <strong>{name}</strong> with your points, courses and projects. You can leave at any time.</p>
          <button type="button" disabled={busy} onClick={() => onChange(true)} className={`mt-4 w-full ${primaryButton}`}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Join the leaderboard
          </button>
        </>
      ) : (
        <p className="mt-4 text-sm leading-6">To join the leaderboard, first add your name in <Link to="/app/profile" className={textLink}>My profile</Link>.</p>
      )}

      <h3 className="mt-6 border-t border-border pt-5 text-sm font-bold">How you earn points</h3>
      <ul className="mt-3 space-y-3 text-sm">
        {POINT_RULES.map((rule) => (
          <li key={rule.key} className="flex items-start justify-between gap-4">
            <span>
              {rule.label}
              <span className="block text-xs text-muted-foreground">You have {mine[rule.key]}</span>
            </span>
            <strong className="shrink-0">+{rule.each}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Ranking({ board }: { board: Board }) {
  if (board.rows.length === 0) {
    return (
      <section className={`p-6 sm:p-10 ${panel}`}>
        <h2 className="text-xl font-bold">Nobody has joined yet</h2>
        <p className="mt-2 max-w-md text-sm leading-6">{board.team ? "Students appear here once they join." : "Be the first name on the board."}</p>
      </section>
    );
  }
  return (
    <section aria-label="Ranking" className={`overflow-hidden ${panel}`}>
      <ol>
        {board.rows.map((row, i) => <Row key={i} row={row} gap={i > 0 && i >= 50} />)}
      </ol>
      {board.total > board.rows.length && <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-6">{count(board.total, "student")} on the leaderboard. The first 50 are shown.</p>}
    </section>
  );
}

function Row({ row, gap }: { row: LeaderboardRow; gap: boolean }) {
  // Without points everyone shares first place, which is nothing to give a medal for.
  const medal = row.points > 0 && MEDALS[row.place];
  return (
    <li className={cn("flex items-center gap-4 border-border px-4 py-3.5 sm:px-6", gap ? "border-t-4 border-double" : "border-t first:border-t-0", row.me && "bg-secondary")}>
      <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold", medal && `text-ink ${medal}`)}>
        <span className="sr-only">Place </span>{row.place}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-words font-semibold">{row.name}{row.me && <span className="font-normal text-muted-foreground"> (you)</span>}</span>
        <span className="block text-xs text-muted-foreground">{count(row.courses, "course")}, {count(row.projects, "project")}</span>
      </span>
      <span className="shrink-0 text-right font-bold">{row.points.toLocaleString("en-GB")} <span className="text-xs font-normal text-muted-foreground">points</span></span>
    </li>
  );
}
