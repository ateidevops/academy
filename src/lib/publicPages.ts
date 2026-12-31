import { COURSE_COPY, coursePath } from "@/lib/courseOutlines";

/** The site's own address. Google is told that every page lives here. */
export const SITE = "https://academy.ateidevops.co.ke";

export interface PublicPage {
  path: string;
  title: string;
  description: string;
  /** The picture for shared links, when it isn't the academy's own. */
  image?: string;
}

/**
 * The pages people should find on Google. Each one is written to its own HTML file when the site is built (see
 * vite.prerender.ts), and listed in sitemap.xml. A new public page needs a line here and in src/prerender/entry.tsx.
 * A built-in course gets its page from COURSE_COPY.
 * Every other address, such as /auth, /app or a lesson, stays out of search.
 */
export const PUBLIC_PAGES: PublicPage[] = [
  { path: "/", title: "Digital Marketing & Advertising Courses in Kenya | Atei Devops Academy", description: "Learn advertising by making ads. Short marketing courses, weekly projects, quizzes and certificates from Atei Devops Academy in Nairobi. Free to join." },
  { path: "/program", title: "12-Week Digital Marketing Program | Atei Devops Academy", description: "See all 12 weeks of the Digital Marketing and Advertising Program: research, content, campaigns and reporting, with a piece of work for your portfolio every week." },
  { path: "/courses", title: "Free Online Marketing Courses | Atei Devops Academy", description: "Browse every Atei Devops Academy course: digital marketing, social media, SEO, ads, branding, analytics and more. Short, online and free to join, with certificates." },
  { path: "/start", title: "Try a Free Marketing Lesson | Atei Devops Academy", description: "Answer four quick questions, get a marketing course that fits you, and take your first lesson free. No account needed." },
  { path: "/about", title: "About Us | Atei Devops Academy", description: "Atei Devops Academy teaches marketing the way it is actually practised: learn a concept, apply it the same week and record the result. Built for African markets." },
  { path: "/contact", title: "Contact | Atei Devops Academy", description: "Talk to the Atei Devops Academy team in Nairobi about a course, joining a cohort or marketing training for your company. Email, phone or WhatsApp." },
  { path: "/terms", title: "Terms of Service | Atei Devops Academy", description: "The terms for using Atei Devops Academy: accounts, courses, payments and certificates, with a short version first." },
  { path: "/privacy", title: "Privacy Policy | Atei Devops Academy", description: "What Atei Devops Academy keeps about you, why it keeps it, and how to see, change or delete it, with a short version first." },
  ...Object.entries(COURSE_COPY).map(([id, copy]) => ({ path: coursePath(id), title: `${copy.title} | Atei Devops Academy`, description: copy.summary, image: `/videos/${id}.jpg` })),
];

export const publicPage = (path: string) => PUBLIC_PAGES.find((p) => p.path === (path.replace(/\/+$/, "") || "/"));
