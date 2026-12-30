import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import LearnerShell from "@/components/learn/LearnerShell";
import PageLoader from "@/components/PageLoader";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { useAuth } from "@/hooks/useAuth";
import { useGoogleReturn } from "@/hooks/useGoogleReturn";
import { useTrialCarryOver } from "@/hooks/useTrialCarryOver";
import { useWelcomeEmail } from "@/hooks/useWelcomeEmail";

/** Signed-in learners get the learner area around the page. Visitors get the public header and footer. */
export default function AcademyFrame() {
  const { user, loading } = useAuth();
  const { pathname, hash } = useLocation();
  useWelcomeEmail();
  useTrialCarryOver();
  useGoogleReturn();

  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: "instant" });
    // Only a new page scrolls to the top, not a link within the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Loading…</div>;
  }
  // Accounts open only after the email address is confirmed.
  if (user?.email_confirmed_at) return <LearnerShell><PageLoader><Outlet /></PageLoader></LearnerShell>;
  if (pathname === "/app" || pathname.startsWith("/app/")) return <Navigate to="/auth" replace />;
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1"><PageLoader><Outlet /></PageLoader></main>
      <SiteFooter />
    </div>
  );
}
