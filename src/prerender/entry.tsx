import type { ReactElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { Route, Routes } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server";
import AcademyFrame from "@/components/learn/AcademyFrame";
import { AuthProvider } from "@/hooks/useAuth";
import { coursePath } from "@/lib/courseOutlines";
import { BUILTIN_MODULES } from "@/lib/moduleRegistry";
import { PUBLIC_PAGES, publicPage, SITE } from "@/lib/publicPages";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import CourseOutline from "@/pages/CourseOutline";
import Courses from "@/pages/Courses";
import Landing from "@/pages/Landing";
import Privacy from "@/pages/Privacy";
import Program from "@/pages/Program";
import Start from "@/pages/Start";
import Terms from "@/pages/Terms";

const PAGES: Record<string, ReactElement> = {
  "/": <Landing />,
  "/courses": <Courses />,
  "/courses/:courseId": <CourseOutline />,
  "/start": <Start />,
  "/about": <About />,
  "/contact": <Contact />,
  "/terms": <Terms />,
  "/privacy": <Privacy />,
};

/** A public page as a visitor without an account sees it. */
export function render(path: string): string {
  return renderToString(
    <QueryClientProvider client={new QueryClient()}>
      <StaticRouter location={path}>
        <AuthProvider signedOut>
          <Routes>
            <Route element={<AcademyFrame />}>
              <Route path="/program" element={<Program />} />
            </Route>
            {Object.entries(PAGES).map(([p, element]) => <Route key={p} path={p} element={element} />)}
          </Routes>
        </AuthProvider>
      </StaticRouter>
    </QueryClientProvider>,
  );
}

const ACADEMY = {
  "@type": "EducationalOrganization",
  name: "Atei Devops Academy",
  url: `${SITE}/`,
  logo: `${SITE}/favicon.png`,
  email: "academy@ateidevops.co.ke",
  address: { "@type": "PostalAddress", addressLocality: "Nairobi", addressCountry: "KE" },
  parentOrganization: { "@type": "Organization", name: "Atei Devops", url: "https://ateidevops.co.ke/" },
};

/** The facts about a page that search engines read, for the pages that have some. */
export function facts(path: string): object | undefined {
  if (path === "/") return { "@context": "https://schema.org", ...ACADEMY };
  const course = BUILTIN_MODULES.find((m) => coursePath(m.id) === path);
  if (!course) return undefined;
  return { "@context": "https://schema.org", "@type": "Course", name: course.title, description: publicPage(path)?.description, url: SITE + path, inLanguage: "en", provider: ACADEMY };
}

export { PUBLIC_PAGES, SITE };
