import { Link } from "react-router-dom";
import logo from "@/assets/atei-mark.png";
import { joinLink } from "@/lib/joinLink";

export default function SiteFooter() {
  const linkClass = "text-background/70 transition-colors hover:text-[hsl(var(--pop-yellow))]";
  return (
    <footer className="bg-ink text-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-background">
              <img src={logo} alt="" className="h-8 w-8 object-contain" />
            </span>
            <p className="font-display text-lg font-extrabold">Atei Devops Academy</p>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-6 text-background/70">
            A school of advertising and marketing. You learn by making real campaigns, and leave with a portfolio and certificates to prove it.
          </p>
          <p className="mt-5 font-display text-2xl font-extrabold text-[hsl(var(--pop-yellow))]">We did it before.</p>
        </div>

        <div>
          <p className="font-display text-sm font-bold">Academy</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/about" className={linkClass}>About us</Link></li>
            <li><Link to="/contact" className={linkClass}>Contact</Link></li>
            <li><Link to="/#pricing" className={linkClass}>Pricing</Link></li>
            <li><Link to="/program" className={linkClass}>12-week program</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-bold">Get started</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to={joinLink()} className={linkClass}>Join the academy</Link></li>
            <li><Link to="/app" className={linkClass}>Your dashboard</Link></li>
            <li><Link to="/#courses" className={linkClass}>Course sneak peek</Link></li>
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-background/15 px-4 py-6 text-xs text-background/70">
        <span>© {new Date().getFullYear()} Atei Devops Academy</span>
        <Link to="/terms" className="underline-offset-4 hover:underline">Terms of service</Link>
        <Link to="/privacy" className="underline-offset-4 hover:underline">Privacy policy</Link>
      </div>
    </footer>
  );
}
