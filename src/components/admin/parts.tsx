import type { ReactNode } from "react";
import { Loader2, Search } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { panel, secondaryButton } from "@/components/learn/styles";
import { cn } from "@/lib/utils";

export const smallButton = "inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-input bg-card px-3.5 text-sm font-semibold hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50";
export const field = "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm";
export const th = "px-3 py-3 font-semibold first:pl-5 last:pr-5";
export const td = "px-3 py-3 first:pl-5 last:pr-5";

export const formatDay = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Never");
export const formatMoment = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function Loading({ children }: { children: ReactNode }) {
  return <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {children}</p>;
}

export function LoadError({ title, error, retry }: { title: string; error: Error; retry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-destructive bg-destructive/10 p-6">
      <p className="font-bold">{title}</p>
      <p className="mt-1 text-sm">{error.message}</p>
      <button type="button" onClick={retry} className={cn(secondaryButton, "mt-4")}>Try again</button>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className={cn(panel, "p-8 text-center text-sm text-muted-foreground shadow-none")}>{children}</p>;
}

export function SearchBox({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return (
    <div className="relative w-full sm:w-72">
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} placeholder={label} className="h-10 w-full rounded-full border border-muted-foreground/60 bg-card pl-4 pr-10 text-sm" />
      <Search className="pointer-events-none absolute right-4 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
    </div>
  );
}

const TONES = { plain: "bg-muted text-foreground", blue: "bg-primary/10 text-primary", red: "bg-destructive/10 text-destructive", yellow: "bg-accent text-accent-foreground" };

export function Badge({ tone = "plain", children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return <span className={cn("inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold", TONES[tone])}>{children}</span>;
}

export interface Confirmation {
  title: string;
  body: string;
  action: string;
  run: () => void;
}

/** Asks before a change that learners will notice. */
export function ConfirmDialog({ ask, close }: { ask: Confirmation | null; close: () => void }) {
  return (
    <AlertDialog open={Boolean(ask)} onOpenChange={(open) => !open && close()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{ask?.title}</AlertDialogTitle>
          <AlertDialogDescription>{ask?.body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => ask?.run()}>{ask?.action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
