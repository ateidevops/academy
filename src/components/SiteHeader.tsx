import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "@/assets/atei-logo.png.asset.json";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const LINKS = [
  { to: "/#courses", label: "Courses" },
  { to: "/#curriculum", label: "12-week program" },
  { to: "/#certificates", label: "Certificates" },
  { to: "/about", label: "About" },
  { to: "/instructors", label: "Instructors" },
  { to: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const appLink = user ? "/app" : "/auth";

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card pop-sm">
            <img src={logo.url} alt="" className="h-8 w-8 object-contain" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-base font-extrabold tracking-tight">Atei DevOps Academy</span>
            <span className="block text-[11px] text-muted-foreground">School of advertising &amp; marketing</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm lg:flex" aria-label="Main">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={cn(
                "rounded-full px-3 py-1.5 font-medium transition-colors",
                pathname === l.to ? "bg-ink text-background" : "text-foreground/75 hover:bg-secondary hover:text-foreground",
              )}
            >
              {l.label}
            </Link>
          ))}
          <Link to={appLink} className="ml-2 rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground pop-sm pop-press">
            {user ? "Open dashboard" : "Sign in"}
          </Link>
        </nav>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-card pop-sm lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="flex flex-col gap-1 border-t-2 border-ink bg-background px-4 py-3 lg:hidden">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-secondary">
              {l.label}
            </Link>
          ))}
          <Link
            to={appLink}
            onClick={() => setOpen(false)}
            className="mt-2 rounded-full bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground pop-sm"
          >
            {user ? "Open dashboard" : "Sign in"}
          </Link>
        </div>
      )}
    </header>
  );
}
