import { Link } from "react-router-dom";
import logo from "@/assets/atei-logo.png.asset.json";
import { BUILTIN_MODULES } from "@/lib/moduleRegistry";

export default function SiteFooter() {
  const featured = BUILTIN_MODULES.slice(-6);
  return (
    <footer className="border-t border-border mt-4">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <img src={logo.url} alt="Atei DevOps Academy logo" className="w-9 h-9 object-contain" />
            <p className="font-display font-bold text-sm">Atei DevOps Academy</p>
          </div>
          <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
            Practical, portfolio-led marketing education built around a 12-week path from beginner to job-ready.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Academy</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/about" className="text-muted-foreground hover:text-primary transition-colors">About us</Link></li>
            <li><Link to="/instructors" className="text-muted-foreground hover:text-primary transition-colors">Instructors</Link></li>
            <li><Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
            <li><Link to="/#pricing" className="text-muted-foreground hover:text-primary transition-colors">Pricing</Link></li>
            <li><Link to="/#curriculum" className="text-muted-foreground hover:text-primary transition-colors">12-week curriculum</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Popular modules</p>
          <ul className="mt-3 space-y-2 text-sm">
            {featured.map((m) => (
              <li key={m.id}>
                <Link to={`/course/${m.id}`} className="text-muted-foreground hover:text-primary transition-colors">
                  {m.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Get started</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/auth" className="text-muted-foreground hover:text-primary transition-colors">Create an account</Link></li>
            <li><Link to="/app" className="text-muted-foreground hover:text-primary transition-colors">Your dashboard</Link></li>
            <li><Link to="/#courses" className="text-muted-foreground hover:text-primary transition-colors">Browse courses</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Atei DevOps Academy — We did it before.
      </div>
    </footer>
  );
}
