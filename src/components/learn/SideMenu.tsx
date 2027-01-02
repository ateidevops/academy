import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { BadgeCheck, BookOpen, ChevronDown, GraduationCap, Home, Medal, ShieldCheck, type LucideIcon } from "lucide-react";
import { useCloudState } from "@/hooks/useCloudState";
import { useEntryAccess } from "@/hooks/useEntry";
import { useRole } from "@/hooks/useRole";
import { PROGRAM_WEEKS } from "@/lib/program";
import { programCompletion, PROGRAM_STATE_KEY, type ProgramProgress } from "@/lib/programProgress";
import { TOOL_GROUPS } from "@/lib/tools";
import { cn } from "@/lib/utils";

function MenuLink({ to, icon: Icon, end, onNavigate, children }: { to: string; icon: LucideIcon; end?: boolean; onNavigate?: () => void; children: string }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium outline-offset-[-2px] transition-colors focus-visible:outline-white",
          isActive ? "bg-white/15 text-white" : "text-white/85 hover:bg-white/10 hover:text-white",
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> {children}
    </NavLink>
  );
}

/** Contents of the dark side menu. The same list opens as a drawer on phones. */
export default function SideMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { isAdmin } = useRole();
  const { canOpen } = useEntryAccess();
  const [closed, setClosed] = useState<string[]>([]);
  const [progress] = useCloudState<ProgramProgress>(PROGRAM_STATE_KEY, {});
  const { pct, next, weeksDone } = programCompletion(PROGRAM_WEEKS, progress);

  return (
    <div className="flex h-full flex-col">
      <nav aria-label="Academy menu" className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        <MenuLink to="/app" end icon={Home} onNavigate={onNavigate}>Home</MenuLink>
        <MenuLink to="/app/courses" icon={BookOpen} onNavigate={onNavigate}>All courses</MenuLink>
        <MenuLink to="/program" icon={GraduationCap} onNavigate={onNavigate}>12-week program</MenuLink>
        <MenuLink to="/app/leaderboard" icon={Medal} onNavigate={onNavigate}>Leaderboard</MenuLink>
        {canOpen && <MenuLink to="/certifications" icon={BadgeCheck} onNavigate={onNavigate}>Certifications</MenuLink>}
        <div className="mx-3 my-3 border-t border-white/20" />
        {TOOL_GROUPS.map((group) => {
          const open = !closed.includes(group.label);
          return (
            <div key={group.label} className="mb-2">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setClosed((prev) => (open ? [...prev, group.label] : prev.filter((l) => l !== group.label)))}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/65 outline-offset-[-2px] hover:text-white focus-visible:outline-white"
              >
                <ChevronDown className={cn("h-4 w-4 transition-transform", !open && "-rotate-90")} aria-hidden="true" /> {group.label}
              </button>
              {open && group.tools.map((t) => (
                <MenuLink key={t.slug} to={`/app/tools/${t.slug}`} icon={t.icon} onNavigate={onNavigate}>{t.label}</MenuLink>
              ))}
            </div>
          );
        })}
        {isAdmin && <MenuLink to={"/app/admin"} icon={ShieldCheck} onNavigate={onNavigate}>Admin</MenuLink>}
      </nav>
      <div className="m-2 rounded-xl bg-primary p-3 text-white">
        <p className="text-sm font-semibold">12-week program</p>
        <p className="mt-0.5 text-xs text-white/85">{pct > 0 ? `${weeksDone} of ${PROGRAM_WEEKS.length} weeks finished` : "A project every week"}</p>
        <Link
          to={next && pct > 0 ? `/program/week/${next.week}` : "/program"}
          onClick={onNavigate}
          className="mt-3 block rounded-full bg-white px-3 py-1.5 text-center text-xs font-semibold text-ink hover:bg-white/90"
        >
          {!next ? "Review it" : pct > 0 ? `Continue week ${next.week}` : "See the program"}
        </Link>
      </div>
    </div>
  );
}
