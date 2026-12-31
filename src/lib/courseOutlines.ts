import type { CourseSection } from "@/lib/specializationCourses";

export const COURSE_TOPICS = ["Start here", "Channels and ads", "Brand and creative", "Data and growth", "Clients, sales and career"] as const;

interface CourseCopy {
  topic: (typeof COURSE_TOPICS)[number];
  /** The title in search results, without the academy's name. */
  title: string;
  /** The text under the title in search results. */
  summary: string;
  /** The opening of the public page. */
  intro: string;
}

/**
 * What visitors and search engines read about each built-in course, by course id. Its page is /courses/<id>. The rest of
 * the page comes from the course itself, and shows headings and questions only: the lessons and answers are for members.
 */
export const COURSE_COPY: Record<string, CourseCopy> = {
  fundamentals: {
    topic: "Start here",
    title: "Marketing Fundamentals Course",
    summary: "Learn who to sell to, what to promise them and how to measure it. A free online marketing fundamentals course with a quiz and a certificate.",
    intro: "Learn how to choose a customer, make them a clear promise and check that the numbers work. It's the best place to begin if marketing is new to you.",
  },
  "digital-marketing": {
    topic: "Start here",
    title: "Digital Marketing Course",
    summary: "A free online digital marketing course covering SEO, paid search, email, content and landing pages, with the metrics behind each. Quiz and certificate included.",
    intro: "Get to know the main digital channels, from search and email to paid social, and the numbers that tell you if they work. You also plan a paid search campaign from start to finish.",
  },
  "social-media": {
    topic: "Start here",
    title: "Social Media Marketing Course",
    summary: "Learn why some posts spread, how to plan content and which numbers to watch. A free online social media marketing course with a quiz and a certificate.",
    intro: "Learn why some posts spread and others don't, then build a content routine you can keep up. It covers hooks, short videos, community and the numbers worth watching.",
  },
  advanced: {
    topic: "Data and growth",
    title: "Advanced Marketing Course",
    summary: "Pricing psychology, personalization, AI in marketing and privacy-first data. A free online advanced marketing course with a quiz and a certificate.",
    intro: "See how psychology, data and AI shape what people buy. This one suits you if you already know the basics and want to understand why campaigns work.",
  },
  "strategy-growth": {
    topic: "Data and growth",
    title: "Marketing Strategy & Growth Course",
    summary: "Learn funnels, retention, pricing and growth experiments, and how to stop losing the customers you win. Free online course with a quiz and a certificate.",
    intro: "Winning new customers is expensive if the old ones keep leaving. Learn to find the leak, keep more people and test new ideas in a sensible order.",
  },
  "brand-product": {
    topic: "Brand and creative",
    title: "Brand & Product Marketing Course",
    summary: "What brand managers, product marketing managers and category managers do, and the skills each job needs. Free online course with a quiz and a certificate.",
    intro: "Look closely at three jobs: brand manager, product marketing manager and category manager. You learn what each one owns and how to turn product features into reasons to buy.",
  },
  "sales-leadership": {
    topic: "Clients, sales and career",
    title: "Sales & Account Management Course",
    summary: "Learn pipelines, forecasts, key accounts and sales leadership across retail, territory and inside sales. Free online course with a quiz and a certificate.",
    intro: "Learn how sales teams build a pipeline, forecast honestly and look after their biggest customers. It covers field, retail and inside sales roles.",
  },
  "growth-performance": {
    topic: "Data and growth",
    title: "Performance Marketing Course",
    summary: "Work out what you can afford to pay for a customer, then plan paid campaigns around it. Free online growth and performance marketing course with a certificate.",
    intro: "Work out what you can afford to pay for a customer, then judge every campaign against it. This course is for people who run ads or want a growth marketing job.",
  },
  "analytics-crm": {
    topic: "Data and growth",
    title: "Marketing Analytics & CRM Course",
    summary: "Learn attribution, cohorts, customer segments and lifecycle marketing, and what employers ask in interviews. Free online course with a quiz and a certificate.",
    intro: "Find out which marketing deserves the credit for a sale, and how to look after customers once you have them. It also prepares you for analytics and CRM interviews.",
  },
  "business-dev": {
    topic: "Clients, sales and career",
    title: "Business Development Course",
    summary: "Partnerships, deals, negotiation and the skills a head of marketing needs. Free online business development and leadership course with a quiz and a certificate.",
    intro: "Learn how to open partnerships, negotiate with a good plan B and lead a marketing team. It suits people moving from doing the work to being responsible for results.",
  },
  certifications: {
    topic: "Clients, sales and career",
    title: "Digital Marketing Certifications Roadmap",
    summary: "A 60-day plan for the free Google, HubSpot and Meta certifications employers look for, plus portfolio projects that prove your skills.",
    intro: "Follow a 60-day plan through certifications from Google, HubSpot, Meta and others, starting with the free ones. Each phase also points you to work you can show an employer.",
  },
  "market-research": {
    topic: "Data and growth",
    title: "Market Research Course",
    summary: "Learn to plan interviews and surveys, choose a sample and turn answers into a recommendation. Free online market research course with a quiz and a certificate.",
    intro: "Learn to ask questions that get honest answers, choose who to ask and turn what you hear into a clear recommendation.",
  },
  "social-media-specialist": {
    topic: "Channels and ads",
    title: "Social Media Specialist Course",
    summary: "Hooks, filming, editing, scheduling and reporting for people who run social pages. Free online social media specialist course with a quiz and a certificate.",
    intro: "This is the working routine of a social media specialist: plan, film, edit, publish and report. Take it after Social Media Marketing, or start here if you already run a page.",
  },
  "creative-strategy": {
    topic: "Brand and creative",
    title: "Creative Strategy Course",
    summary: "Learn to find an insight, write a creative brief and judge ideas before they are made. Free online creative strategy course with a quiz and a certificate.",
    intro: "Learn to find the insight behind a good ad and write a brief that a creative team can use. It's for planners, copywriters, designers and anyone who approves their work.",
  },
  "influencer-marketing": {
    topic: "Channels and ads",
    title: "Influencer Marketing Course",
    summary: "Choose creators, check their followers are real, agree a price and measure the result. Free online influencer marketing course with a quiz and a certificate.",
    intro: "Learn to choose creators people trust, spot bought followers, agree a fair price and measure what you got for it.",
  },
  "experiential-marketing": {
    topic: "Brand and creative",
    title: "Experiential Marketing Course",
    summary: "Plan pop-ups, activations and launch events that people photograph and share. Free online experiential and event marketing course with a certificate.",
    intro: "Plan pop-ups, activations and events around one moment people want to share. You also learn how to run the day and measure what it brought in.",
  },
  "marketing-pm": {
    topic: "Clients, sales and career",
    title: "Marketing Project Management Course",
    summary: "Plan campaigns backwards from the launch date, manage budgets and keep approvals moving. Free online marketing project management course with a certificate.",
    intro: "Learn to plan a campaign backwards from its launch date, share out the work clearly and keep the budget and approvals under control.",
  },
  "brand-marketing": {
    topic: "Brand and creative",
    title: "Brand Marketing Course",
    summary: "Positioning, identity, brand equity and rebranding, and how to be the brand people remember first. Free online brand marketing course with a certificate.",
    intro: "Learn what makes a brand the first one people remember, from positioning and identity to measuring whether it's growing.",
  },
  "client-acquisition": {
    topic: "Clients, sales and career",
    title: "How to Find Clients: Client Acquisition Course",
    summary: "Eleven ways to find clients as a freelancer or agency, from past clients and referrals to outreach and ads. Free online course with a quiz and a certificate.",
    intro: "Work through eleven ways to find clients, in order from the cheapest and fastest to the slowest. It's written for freelancers, consultants and small agencies.",
  },
  "technical-seo": {
    topic: "Channels and ads",
    title: "Technical SEO Course",
    summary: "Learn crawling, indexing, redirects, Core Web Vitals and structured data, then audit a real site. Free online technical SEO course with a certificate.",
    intro: "Learn how a page gets into Google, what stops it and how to fix it. You finish able to audit a site and explain the faults in order of importance.",
  },
  "ecommerce-retail-ads": {
    topic: "Channels and ads",
    title: "E-commerce Ads Course",
    summary: "Product feeds, Google Shopping, marketplaces and the profit behind each order, with what is available in Kenya. Free online course with a certificate.",
    intro: "Start with the profit on one order, then use it to run product ads on Google, social media and marketplaces. It covers what is available to sellers in Kenya.",
  },
  "programmatic-advertising": {
    topic: "Channels and ads",
    title: "Programmatic Advertising Course",
    summary: "How ad space is bought by software: DSPs, auctions, private deals, targeting and ad fraud. Free online programmatic advertising course with a certificate.",
    intro: "See what happens in the blink before an ad appears, who takes part and where money gets wasted. You learn when programmatic is worth it and how to protect the budget.",
  },
  "google-analytics-4": {
    topic: "Channels and ads",
    title: "Google Analytics 4 (GA4) Course",
    summary: "Set up GA4, plan what to measure, read the right reports and track campaigns properly. Free online Google Analytics 4 course with a quiz and a certificate.",
    intro: "Set up GA4 properly, decide what to measure and find the report that answers your question. You finish by writing a report that people will actually read.",
  },
};

export const coursePath = (id: string) => `/courses/${id}`;

export const courseTopic = (id: string) => COURSE_COPY[id]?.topic ?? "Channels and ads";

/** The headings of the lesson, tidied up for a list. */
export function lessonHeadings(course: CourseSection): string[] {
  return course.notes
    .split("\n")
    .map((line) => line.trim().match(/^\*\*([^*]+)\*\*$/)?.[1])
    .filter((heading) => heading !== undefined)
    .map((heading) => heading.replace(/^\d+\.\s*/, "").replace(/:$/, "").replace(/\s+— (Deep Dive|Core Mandate)$/, "").replace(/\s+— /g, ": "));
}

/** "Duolingo — Chaotic TikTok Genius" under the name Duolingo reads better without the name in front. */
export const caseHeadline = (title: string) => title.replace(/^.{2,40}? — /, "");
