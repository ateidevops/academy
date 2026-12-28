import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Award, BadgeCheck, Linkedin, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ownText } from "@/lib/careerData";
import { formatIssued } from "@/lib/certificates";
import { PROGRAM_WEEKS } from "@/lib/program";
import { isWebLink } from "@/lib/programProgress";
import { fetchSharedProfile } from "@/lib/publicProfile";

const BUTTON = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold pop-sm pop-press";

/** The page a learner shares with employers. It exists only while they have sharing turned on. */
export default function PublicProfile() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { user, loading } = useAuth();
  const { data: profile, isLoading, error, refetch } = useQuery({
    queryKey: ["shared-profile", slug, user?.id],
    queryFn: () => fetchSharedProfile(slug),
    enabled: !loading,
  });

  useEffect(() => {
    document.title = `${profile?.name || "Learner profile"} | Atei Devops Academy`;
  }, [profile?.name]);

  // Learners share the link with people they choose, so search engines shouldn't list the page.
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.append(robots);
    return () => robots.remove();
  }, []);

  if (loading || isLoading) {
    return (
      <p className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-14 text-sm text-muted-foreground sm:px-6">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading the profile…
      </p>
    );
  }
  if (error || !profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl bg-card p-8 pop">
          <h1 className="font-display text-2xl font-extrabold">{error ? "This profile can't be loaded right now" : "There's no shared profile here"}</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {error ? "The academy's records didn't respond." : "The link may be mistyped, or the learner may have stopped sharing their profile."}
          </p>
          {error
            ? <button type="button" onClick={() => refetch()} className={`${BUTTON} mt-5 bg-card`}>Try again</button>
            : <Link to="/" className={`${BUTTON} mt-5 bg-card`}>Go to the academy</Link>}
        </div>
      </div>
    );
  }

  const { headline, bio } = ownText(profile);
  const projects = profile.projects.filter((p) => isWebLink(p.link) && PROGRAM_WEEKS[p.week - 1]);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      {profile.is_owner && (
        <p className="mb-8 rounded-2xl bg-secondary px-5 py-3 text-sm">
          This is your page as others see it. <Link to="/app/profile#share" className="font-semibold text-primary underline">Change what it shows</Link>
        </p>
      )}

      <header className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <span aria-hidden="true" className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-pop-yellow font-display text-4xl font-extrabold text-ink pop">
          {[...profile.name][0]?.toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="break-words font-display text-4xl font-extrabold leading-tight tracking-[-0.03em] sm:text-5xl">{profile.name}</h1>
          {headline && <p className="mt-2 break-words text-lg">{headline}</p>}
          {bio && <p className="mt-4 max-w-2xl whitespace-pre-line break-words text-[15px] leading-7 text-foreground/85">{bio}</p>}
          {isWebLink(profile.linkedin) && (
            <a href={profile.linkedin} target="_blank" rel="noreferrer nofollow" className={`${BUTTON} mt-5 bg-card`}>
              <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
            </a>
          )}
        </div>
      </header>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-extrabold">Certificates</h2>
        {profile.certificates.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No certificates yet.</p>
        ) : (
          <>
            <p className="mt-2 text-sm text-muted-foreground">Issued by Atei Devops Academy. Open one to check that it's genuine.</p>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {profile.certificates.map((c) => (
                <li key={c.code} className={c.kind === "program" ? "sm:col-span-2" : undefined}>
                  <Link to={`/certificate/${c.code}`} className={`flex h-full items-center gap-4 rounded-2xl p-5 pop-sm pop-press ${c.kind === "program" ? "bg-pop-yellow text-ink" : "bg-card"}`}>
                    <Award className="h-8 w-8 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block font-display text-lg font-bold leading-snug">{c.title}</span>
                      <span className="mt-1 block text-sm opacity-80">{formatIssued(c.issued_at)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {projects.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-extrabold">Projects</h2>
          <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" /> Made in the 12-week program, then reviewed and approved by the academy.
          </p>
          <ul className="mt-5 divide-y-2 divide-ink overflow-hidden rounded-2xl bg-card pop-sm">
            {projects.map((p) => {
              const { title, project } = PROGRAM_WEEKS[p.week - 1];
              return (
                <li key={p.week}>
                  <a href={p.link} target="_blank" rel="noreferrer nofollow" className="flex items-center justify-between gap-4 p-5 hover:bg-secondary">
                    <span className="min-w-0">
                      <span className="block font-display text-lg font-bold leading-snug">{project.title}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">Week {p.week}: {title}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary">See the work <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {!user && (
        <section className="mt-16 flex flex-col items-start justify-between gap-5 rounded-3xl bg-ink p-7 text-background sm:flex-row sm:items-center sm:p-9">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Learn advertising and marketing by doing it</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 opacity-85">Atei Devops Academy teaches with short courses and a 12-week program that has a real project every week.</p>
          </div>
          <Link to="/program" className={`${BUTTON} shrink-0 bg-pop-yellow text-ink`}>See the program <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </section>
      )}
    </div>
  );
}
