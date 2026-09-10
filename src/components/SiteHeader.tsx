import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "@/assets/atei-logo.png.asset.json";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/#curriculum", label: "Curriculum" },
  { to: "/#courses", label: "Modules" },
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
    <header className="border-b border-border sticky top-0 z-30 bg-background/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo.url} alt="Atei DevOps Academy logo" className="w-10 h-10 object-contain" />
          <div className="leading-tight">
            <p className="font-display font-bold text-sm sm:text-base">Atei DevOps Academy</p>
            <p className="text-[11px] text-muted-foreground">We did it before</p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-5 text-sm">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={cn(
                "transition-colors",
                pathname === l.to ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {l.label}
            </Link>
          ))}
          <Button asChild size="sm"><Link to={appLink}>{user ? "Open dashboard" : "Sign in"}</Link></Button>
        </nav>

        <Button
          variant="outline"
          size="icon"
          className="md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </Button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background px-4 py-3 flex flex-col gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={cn(
                "py-2 text-sm",
                pathname === l.to ? "text-primary font-medium" : "text-muted-foreground",
              )}
            >
              {l.label}
            </Link>
          ))}
          <Link
            to={appLink}
            onClick={() => setOpen(false)}
            className="mt-2 px-4 py-2.5 rounded-lg gradient-gold text-primary-foreground text-sm font-medium text-center"
          >
            {user ? "Open dashboard" : "Sign in"}
          </Link>
        </div>
      )}
    </header>
  );
}
