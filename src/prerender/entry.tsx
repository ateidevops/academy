import type { ReactElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToString } from "react-dom/server";
import { Route, Routes } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server";
import AcademyFrame from "@/components/learn/AcademyFrame";
import { AuthProvider } from "@/hooks/useAuth";
import { PUBLIC_PAGES, SITE } from "@/lib/publicPages";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Landing from "@/pages/Landing";
import Privacy from "@/pages/Privacy";
import Program from "@/pages/Program";
import Start from "@/pages/Start";
import Terms from "@/pages/Terms";

const PAGES: Record<string, ReactElement> = {
  "/": <Landing />,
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

export { PUBLIC_PAGES, SITE };
