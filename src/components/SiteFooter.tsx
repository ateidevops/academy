import { Link } from "react-router-dom";
import logo from "@/assets/atei-mark.png";
import { useModules } from "@/lib/moduleRegistry";

export default function SiteFooter() {
  const { modules } = useModules();
  const featured = modules.slice(-6);
  const linkClass = "text-background/70 transition-colors hover:text-[hsl(var(--pop-yellow))]";
  return (
    <footer className="bg-ink text-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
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
            <li><Link to="/instructors" className={linkClass}>Instructors</Link></li>
            <li><Link to="/contact" className={linkClass}>Contact</Link></li>
            <li><Link to="/#pricing" className={linkClass}>Pricing</Link></li>
            <li><Link to="/program" className={linkClass}>12-week program</Link></li>
            <li><Link to="/certifications" className={linkClass}>Certifications to join us</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-bold">Popular courses</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {featured.map((m) => (
              <li key={m.id}>
                <Link to={`/course/${m.id}`} className={linkClass}>{m.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-bold">Get started</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/auth" className={linkClass}>Create an account</Link></li>
            <li><Link to="/app" className={linkClass}>Your dashboard</Link></li>
            <li><Link to="/#courses" className={linkClass}>Browse courses</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-background/15 py-6 text-center text-xs text-background/60">
        © {new Date().getFullYear()} Atei Devops Academy
      </div>
    </footer>
  );
}
