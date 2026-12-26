import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import Index from "./pages/Index.tsx";
import Landing from "./pages/Landing.tsx";
import AuthPage from "./pages/Auth.tsx";
import NotFound from "./pages/NotFound.tsx";
import PublicProfile from "./pages/PublicProfile.tsx";
import CoursePage from "./pages/CoursePage.tsx";
import About from "./pages/About.tsx";
import Instructors from "./pages/Instructors.tsx";
import Contact from "./pages/Contact.tsx";
import ResetPassword from "./pages/ResetPassword.tsx";
import Program from "./pages/Program.tsx";
import ProgramWeekPage from "./pages/ProgramWeekPage.tsx";
import CertificatePage from "./pages/CertificatePage.tsx";
import ConfirmEmail from "./pages/ConfirmEmail.tsx";

const queryClient = new QueryClient();

function Protected({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">Loading…</div>;
  }
  if (!user) return <Navigate to="/auth" replace />;
  // Accounts open only after the email address is confirmed.
  if (!user.email_confirmed_at) return <Navigate to="/auth" replace />;
  return children;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/auth/confirm" element={<ConfirmEmail />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route
              path="/app"
              element={
                <Protected>
                  <Index />
                </Protected>
              }
            />
            <Route path="/course/:courseId" element={<CoursePage />} />
            <Route path="/program" element={<Program />} />
            <Route path="/program/week/:week" element={<ProgramWeekPage />} />
            <Route path="/certificate/:code" element={<CertificatePage />} />
            <Route path="/u/:slug" element={<PublicProfile />} />
            <Route path="/about" element={<About />} />
            <Route path="/instructors" element={<Instructors />} />
            <Route path="/contact" element={<Contact />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
