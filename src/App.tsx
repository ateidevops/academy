import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import AcademyFrame from "@/components/learn/AcademyFrame";
import MembersOnly from "@/components/learn/MembersOnly";
import Admin from "./pages/learn/Admin.tsx";
import AllCourses from "./pages/learn/AllCourses.tsx";
import Home from "./pages/learn/Home.tsx";
import MyLearning from "./pages/learn/MyLearning.tsx";
import { PlaylistPage, Playlists } from "./pages/learn/Playlists.tsx";
import Profile from "./pages/learn/Profile.tsx";
import ToolPage from "./pages/learn/ToolPage.tsx";
import WatchLater from "./pages/learn/WatchLater.tsx";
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
import Certifications from "./pages/Certifications.tsx";
import CertificatePage from "./pages/CertificatePage.tsx";
import Start from "./pages/Start.tsx";
import StopReminders from "./pages/StopReminders.tsx";
import ConfirmEmail from "./pages/ConfirmEmail.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/start" element={<Start />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/auth/confirm" element={<ConfirmEmail />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route element={<AcademyFrame />}>
              {/* AcademyFrame sends visitors who aren't signed in from /app to the sign-in page. */}
              <Route path="/app" element={<Home />} />
              <Route path="/app/learning" element={<MyLearning />} />
              <Route path="/app/courses" element={<AllCourses />} />
              <Route path="/app/later" element={<WatchLater />} />
              <Route path="/app/playlists" element={<Playlists />} />
              <Route path="/app/playlists/:id" element={<PlaylistPage />} />
              <Route path="/app/profile" element={<Profile />} />
              <Route path="/app/admin/:section?" element={<Admin />} />
              <Route path="/app/tools/admin" element={<Navigate to="/app/admin" replace />} />
              <Route path="/app/tools/:tool" element={<ToolPage />} />
              <Route element={<MembersOnly />}>
                <Route path="/course/:courseId" element={<CoursePage />} />
                <Route path="/program/week/:week" element={<ProgramWeekPage />} />
              </Route>
              <Route path="/program" element={<Program />} />
              <Route path="/certifications/:view?" element={<Certifications />} />
              <Route path="/certificate/:code" element={<CertificatePage />} />
              <Route path="/u/:slug" element={<PublicProfile />} />
            </Route>
            <Route path="/stop-reminders" element={<StopReminders />} />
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
