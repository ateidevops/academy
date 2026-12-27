import { useEffect, type ReactNode } from "react";
import { pageTitle } from "@/components/learn/styles";

/** Heading, one line of help and an optional button, as on every tab of the learner area. */
export default function PageFrame({ title, intro, action, children }: { title: string; intro?: ReactNode; action?: ReactNode; children: ReactNode }) {
  useEffect(() => {
    document.title = `${title} | Atei DevOps Academy`;
  }, [title]);

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className={pageTitle}>{title}</h1>
          {intro && <p className="mt-2 text-sm">{intro}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
