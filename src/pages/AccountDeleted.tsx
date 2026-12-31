import { useEffect } from "react";
import { Link } from "react-router-dom";
import logo from "@/assets/atei-mark.png";

/** Where people land after they delete their account. */
export default function AccountDeleted() {
  useEffect(() => {
    document.title = "Account deleted | Atei Devops Academy";
  }, []);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <main className="w-full max-w-md">
        <Link to="/" className="mb-10 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card pop-sm"><img src={logo} alt="" className="h-8 w-8 object-contain" /></span>
          <span className="font-display text-lg font-extrabold">Atei Devops Academy</span>
        </Link>
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">Your account is deleted</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">Your progress, projects and certificates are gone, and you won't get any more reminders. Thank you for learning with us. You're welcome back any time with a new account.</p>
        <Link to="/" className="mt-8 inline-flex rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground pop pop-press">Go to the home page</Link>
      </main>
    </div>
  );
}
