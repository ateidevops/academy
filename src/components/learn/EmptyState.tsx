import type { ReactNode } from "react";
import { MotifArt, type Motif } from "@/components/learn/CourseArt";

export default function EmptyState({ title, motif, children }: { title: string; motif: Motif; children: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col-reverse items-center gap-8 py-12 sm:flex-row sm:justify-between">
      <div className="max-w-md text-[15px] leading-7">
        <h2 className="text-xl font-bold">{title}</h2>
        {children}
      </div>
      <MotifArt motif={motif} className="w-40 shrink-0" />
    </div>
  );
}
