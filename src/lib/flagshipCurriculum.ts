export interface CurriculumWeek {
  week: number;
  title: string;
  summary: string;
  topics: string[];
  assignment: string;
  phase: string;
}

export const FLAGSHIP_WEEKS: CurriculumWeek[] = [
  { week: 1, title: "Introduction to Digital Marketing", phase: "Foundation", summary: "Understand channels, journeys and the funnel from awareness to retention.", topics: ["Traditional vs digital marketing", "Customer journeys and funnels", "Organic and paid channels"], assignment: "Build a business overview, customer profile, objectives and TOFU–MOFU–BOFU funnel." },
  { week: 2, title: "Branding & Audience Research", phase: "Foundation", summary: "Shape a distinctive brand around evidence about customers and competitors.", topics: ["Positioning and brand identity", "Personas and competitor analysis", "Voice, tone and visual guidelines"], assignment: "Create two personas, a competitor review and a one-page brand profile." },
  { week: 3, title: "Social Media Strategy", phase: "Foundation", summary: "Choose the right platforms and turn goals into a measurable monthly strategy.", topics: ["SMART goals and audits", "Content pillars and algorithms", "Social listening and KPIs"], assignment: "Prepare a complete social strategy with targets, publishing rhythm and engagement plan." },
  { week: 4, title: "Platform Management", phase: "Foundation", summary: "Operate Facebook, Instagram, TikTok, LinkedIn and YouTube professionally.", topics: ["Professional account setup", "Short and long-form publishing", "Scheduling and community responses"], assignment: "Optimise four profiles and publish a practical cross-platform content set." },
  { week: 5, title: "Content Strategy & Planning", phase: "Content production", summary: "Build content pillars, campaigns and a repeatable publishing system.", topics: ["Formats and campaign themes", "Evergreen, trends and repurposing", "30-day editorial calendars"], assignment: "Create a 30-day calendar with funnel stage, format, caption, CTA and status." },
  { week: 6, title: "Copywriting & Storytelling", phase: "Content production", summary: "Write clear, persuasive copy adapted to channels and customer intent.", topics: ["Hooks, benefits and brand stories", "AIDA and PAS frameworks", "Ads, captions, blogs and email"], assignment: "Produce hooks, captions, ads, a brand story, an article and email copy." },
  { week: 7, title: "Content Creation & Design", phase: "Content production", summary: "Turn ideas into accessible graphics, carousels and short-form video.", topics: ["Layout, hierarchy and contrast", "Photography, lighting and sound", "Canva, CapCut and Adobe Express"], assignment: "Create static designs, a carousel, vertical videos and reusable branded templates." },
  { week: 8, title: "SEO & Blogging", phase: "Content production", summary: "Create useful content that matches search intent and earns discovery.", topics: ["Keyword research and intent", "On-page and local SEO", "TikTok and YouTube search"], assignment: "Research keywords, publish an optimised article and repurpose it for social." },
  { week: 9, title: "Paid Digital Advertising", phase: "Advertising & analytics", summary: "Plan accountable campaigns across Meta, Google, TikTok, LinkedIn and Spotify.", topics: ["Objectives, targeting and budgets", "Creative and A/B testing", "Tracking, retargeting and acquisition cost"], assignment: "Design awareness, lead, sales and audio campaigns with creative, budget and KPIs." },
  { week: 10, title: "Email & Event Marketing", phase: "Advertising & analytics", summary: "Nurture audiences and promote events before, during and after launch.", topics: ["Lists, lead magnets and segments", "Welcome and promotional email", "Eventbrite and event campaigns"], assignment: "Build a lead magnet, welcome sequence, newsletter and event content plan." },
  { week: 11, title: "Analytics & Optimisation", phase: "Professional practice", summary: "Translate campaign data into decisions, reports and next actions.", topics: ["Reach, engagement and retention", "CTR, conversion, CAC and ROAS", "Reporting and recommendations"], assignment: "Create an executive monthly report with performance findings and recommendations." },
  { week: 12, title: "Portfolio, Career & Clients", phase: "Professional practice", summary: "Package your work into proof that wins interviews and client conversations.", topics: ["Case studies and portfolios", "Proposals, pricing and onboarding", "CV, LinkedIn and interviews"], assignment: "Submit a complete practice-brand campaign, report, case study and client proposal." },
];

export const CURRICULUM_PHASES = [
  { title: "Build the foundation", weeks: "Weeks 1–4", outcome: "A branded practice account and complete social media strategy." },
  { title: "Create portfolio work", weeks: "Weeks 5–8", outcome: "A content calendar, designs, videos, captions and an SEO article." },
  { title: "Plan campaigns", weeks: "Weeks 9–10", outcome: "Paid, email and event campaign plans with budgets and KPIs." },
  { title: "Become job-ready", weeks: "Weeks 11–12", outcome: "A report, CV, portfolio, proposal and complete marketing case study." },
];