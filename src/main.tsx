import { createRoot } from "react-dom/client";
import "@fontsource-variable/bricolage-grotesque/wdth.css";
import "@fontsource/caveat/600.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import App from "./App.tsx";
import "./index.css";

// Public pages arrive with their text already in place. It stays on screen until the code for that page is here.
const PAGE_CODE: Record<string, () => Promise<unknown>> = {
  "/program": () => Promise.all([import("@/components/learn/AcademyFrame"), import("./pages/Program.tsx")]),
  "/courses": () => import("./pages/Courses.tsx"),
  "/start": () => import("./pages/Start.tsx"),
  "/about": () => import("./pages/About.tsx"),
  "/contact": () => import("./pages/Contact.tsx"),
  "/terms": () => import("./pages/Terms.tsx"),
  "/privacy": () => import("./pages/Privacy.tsx"),
};

const root = document.getElementById("root");
if (root) {
  const show = () => createRoot(root).render(<App />);
  const path = window.location.pathname.replace(/\/+$/, "");
  const load = path.startsWith("/courses/") ? () => import("./pages/CourseOutline.tsx") : PAGE_CODE[path];
  if (load) load().then(show, show);
  else show();
}
