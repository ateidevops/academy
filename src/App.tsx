import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import PageLoader from "@/components/PageLoader";
import PublicTitle from "@/components/PublicTitle";
import MembersOnly from "@/components/learn/MembersOnly";
import { lazyPage } from "@/lib/lazyPage";
import Landing from "./pages/Landing.tsx";

// Visitors land here first, so only this page is part of the first download.
const AcademyFrame = lazyPage(() => import("@/components/learn/AcademyFrame"));
const Admin = lazyPage(() => import("./pages/learn/Admin.tsx"));
const AllCourses = lazyPage(() => import("./pages/learn/AllCourses.tsx"));
const Home = lazyPage(() => import("./pages/learn/Home.tsx"));
const Leaderboard = lazyPage(() => import("./pages/learn/Leaderboard.tsx"));
const MyLearning = lazyPage(() => import("./pages/learn/MyLearning.tsx"));
const Profile = lazyPage(() => import("./pages/learn/Profile.tsx"));
const ToolPage = lazyPage(() => import("./pages/learn/ToolPage.tsx"));
const WatchLater = lazyPage(() => import("./pages/learn/WatchLater.tsx"));
const AuthPage = lazyPage(() => import("./pages/Auth.tsx"));
const NotFound = lazyPage(() => import("./pages/NotFound.tsx"));
const PublicProfile = lazyPage(() => import("./pages/PublicProfile.tsx"));
const CoursePage = lazyPage(() => import("./pages/CoursePage.tsx"));
const Courses = lazyPage(() => import("./pages/Courses.tsx"));
const CourseOutline = lazyPage(() => import("./pages/CourseOutline.tsx"));
const About = lazyPage(() => import("./pages/About.tsx"));
const Instructors = lazyPage(() => import("./pages/Instructors.tsx"));
const Contact = lazyPage(() => import("./pages/Contact.tsx"));
const Privacy = lazyPage(() => import("./pages/Privacy.tsx"));
const Terms = lazyPage(() => import("./pages/Terms.tsx"));
const ResetPassword = lazyPage(() => import("./pages/ResetPassword.tsx"));
const Program = lazyPage(() => import("./pages/Program.tsx"));
const ProgramWeekPage = lazyPage(() => import("./pages/ProgramWeekPage.tsx"));
const Certifications = lazyPage(() => import("./pages/Certifications.tsx"));
const CertificatePage = lazyPage(() => import("./pages/CertificatePage.tsx"));
const Start = lazyPage(() => import("./pages/Start.tsx"));
const StopReminders = lazyPage(() => import("./pages/StopReminders.tsx"));
const GoogleReturn = lazyPage(() => import("./pages/GoogleReturn.tsx"));
const AccountDeleted = lazyPage(() => import("./pages/AccountDeleted.tsx"));
const ConfirmEmail = lazyPage(() => import("./pages/ConfirmEmail.tsx"));
const Playlists = lazyPage(() => import("./pages/learn/Playlists.tsx").then((m) => ({ default: m.Playlists })));
const PlaylistPage = lazyPage(() => import("./pages/learn/Playlists.tsx").then((m) => ({ default: m.PlaylistPage })));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <PublicTitle />
        <AuthProvider>
          <PageLoader>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/start" element={<Start />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/auth/confirm" element={<ConfirmEmail />} />
            <Route path="/auth/google" element={<GoogleReturn />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route element={<AcademyFrame />}>
              {/* AcademyFrame sends visitors who aren't signed in from /app to the sign-in page. */}
              <Route path="/app" element={<Home />} />
              <Route path="/app/learning" element={<MyLearning />} />
              <Route path="/app/courses" element={<AllCourses />} />
              <Route path="/app/leaderboard" element={<Leaderboard />} />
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
            <Route path="/account-deleted" element={<AccountDeleted />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:courseId" element={<CourseOutline />} />
            <Route path="/about" element={<About />} />
            <Route path="/instructors" element={<Instructors />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </PageLoader>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
