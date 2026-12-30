import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { LEGAL_VERSION } from "@/lib/legal";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

const updated = new Date(`${LEGAL_VERSION}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** The layout of the terms and the privacy policy: a short version first, then every section with its own link. */
export default function LegalPage({ title, summary, sections, other }: { title: string; summary: string[]; sections: LegalSection[]; other: { to: string; label: string } }) {
  const { hash } = useLocation();

  useEffect(() => {
    document.title = `${title} | Atei Devops Academy`;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [title, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 sm:py-20">
        <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-6xl">{title}</h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated on {updated}</p>

        <section aria-labelledby="short-version" className="mt-10 max-w-3xl rounded-3xl bg-pop-yellow p-6 text-ink pop sm:p-8">
          <h2 id="short-version" className="font-display text-2xl font-extrabold">The short version</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7">
            {summary.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </section>

        <div className="mt-14 grid gap-12 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav aria-label="On this page" className="self-start lg:sticky lg:top-28">
            <p className="font-display text-sm font-bold">On this page</p>
            <ol className="mt-3 space-y-2 text-sm">
              {sections.map((s) => <li key={s.id}><Link to={`#${s.id}`} className="text-muted-foreground hover:text-primary hover:underline">{s.title}</Link></li>)}
            </ol>
          </nav>
          <div className="max-w-2xl space-y-12">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <h2 className="font-display text-2xl font-extrabold">{s.title}</h2>
                <div className="mt-4 space-y-4 text-base leading-7 text-foreground/85 [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">{s.body}</div>
              </section>
            ))}
            <p className="border-t-2 border-ink pt-6 text-base">See also our <Link to={other.to} className="font-semibold text-primary underline underline-offset-4">{other.label}</Link>.</p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
