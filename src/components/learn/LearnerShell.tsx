import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Menu, Search, UserRound } from "lucide-react";
import logo from "@/assets/atei-mark.png";
import SideMenu from "@/components/learn/SideMenu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { useLearnerName } from "@/hooks/useLearnerName";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/app", label: "Home", end: true },
  { to: "/app/learning", label: "My learning" },
  { to: "/app/later", label: "Watch later" },
  { to: "/app/playlists", label: "My playlists" },
  { to: "/app/profile", label: "My profile" },
];

/** The frame around every page a signed-in learner sees: side menu, search, account menu and the academy tabs. */
export default function LearnerShell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const { fullName } = useLearnerName();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const tabs = useRef<HTMLElement>(null);

  // Go home first, or signing out on a course would open the sign-up form.
  const leave = () => {
    navigate("/");
    signOut();
  };

  // On phones the tabs scroll sideways, so bring the current one into view.
  useEffect(() => {
    const current = tabs.current?.querySelector<HTMLElement>("[aria-current]");
    if (current) tabs.current!.scrollLeft = current.offsetLeft - (tabs.current!.clientWidth - current.offsetWidth) / 2;
  }, [pathname]);

  return (
    <div className="learner min-h-screen bg-ink lg:pl-60">
      <a href="#content" className="sr-only z-50 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-2">Skip to content</a>
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-ink lg:flex">
        <Link to="/app" aria-label="Academy home" className="mx-4 my-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-white">
          <img src={logo} alt="" className="h-6 w-6 object-contain" />
        </Link>
        <div className="min-h-0 flex-1"><SideMenu /></div>
      </aside>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 border-0 bg-ink p-0 pt-12 text-white">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Courses, planning, practice and career tools</SheetDescription>
          <SideMenu onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="sticky top-0 z-30 flex h-[52px] items-center gap-3 bg-ink px-3 text-white lg:pl-0">
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg hover:bg-white/10 lg:hidden">
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <form
          role="search"
          className="relative w-full max-w-md"
          onSubmit={(e) => {
            e.preventDefault();
            const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
            navigate(q ? `/app/courses?q=${encodeURIComponent(q)}` : "/app/courses");
          }}
        >
          <input
            type="search"
            name="q"
            aria-label="Find a course"
            placeholder="Find a course"
            className="h-9 w-full rounded-full border border-white/35 bg-white/10 pl-4 pr-10 text-sm text-white placeholder:text-white/75 focus-visible:outline-white"
          />
          <button type="submit" aria-label="Search" className="absolute right-1 top-0.5 flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10">
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Account menu" className="ml-auto flex h-10 shrink-0 items-center gap-2 rounded-lg px-2 text-sm font-medium hover:bg-white/10 focus-visible:outline-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pop-yellow text-xs font-bold text-ink">
              {fullName ? fullName[0].toUpperCase() : <UserRound className="h-4 w-4" aria-hidden="true" />}
            </span>
            <span className="hidden max-w-40 truncate sm:block">{fullName || "Account"}</span>
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <p className="truncate px-2 py-1.5 text-xs text-muted-foreground">{user?.email}</p>
            <DropdownMenuItem onSelect={() => navigate("/app/profile")}><UserRound className="mr-2 h-4 w-4" aria-hidden="true" /> My profile</DropdownMenuItem>
            <DropdownMenuItem onSelect={leave}><LogOut className="mr-2 h-4 w-4" aria-hidden="true" /> Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="min-h-[calc(100vh-52px)] overflow-clip bg-background lg:rounded-tl-2xl">
        <div className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-[1320px] flex-col px-4 sm:px-6 xl:flex-row xl:items-end xl:gap-6">
            <Link to="/app" className="whitespace-nowrap pt-3 font-display text-lg font-extrabold tracking-tight text-primary xl:pb-4 xl:pt-4">
              Atei Devops <span className="font-semibold">Academy</span>
            </Link>
            <nav ref={tabs} aria-label="Academy" className="relative -mx-4 flex overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
              {TABS.map((t) => (
                <NavLink
                  key={t.to}
                  to={t.to}
                  end={t.end}
                  className={({ isActive }) =>
                    cn(
                      "whitespace-nowrap border-b-4 px-4 pb-3 pt-3 text-sm font-medium outline-offset-[-3px] sm:px-6 xl:pt-5",
                      isActive ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                    )
                  }
                >
                  {t.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
        <main id="content" tabIndex={-1} className="outline-none">{children}</main>
        <footer className="mx-auto flex max-w-[1320px] flex-wrap gap-x-6 gap-y-2 px-4 pb-8 pt-4 text-xs text-muted-foreground sm:px-6">
          <Link to="/terms" className="underline-offset-4 hover:underline">Terms of service</Link>
          <Link to="/privacy" className="underline-offset-4 hover:underline">Privacy policy</Link>
        </footer>
      </div>
    </div>
  );
}
