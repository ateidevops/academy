import { addMonths, format, parseISO, subDays } from "date-fns";

/**
 * The "Atei Devops Certification Curriculum 2026": free certifications from other providers, and the entry rules for
 * joining Atei Devops. The courses belong to their providers, so the academy only links to them.
 * The entry_catalog table holds the same ids, core marks and categories; src/test/certifications.test.ts keeps them equal.
 */
export type CategoryId = "A1" | "A2" | "A3" | "A4" | "A5" | "A6" | "B1" | "B2" | "B3" | "B4" | "B5";

export interface Certification {
  id: string;
  name: string;
  provider: string;
  skills: string;
  time: string;
  url: string;
  /** Semrush AI Visibility Essentials is in both tracks. It counts once, towards both categories. */
  categories: CategoryId[];
  core?: true;
  /** What we found when the links were checked in December 2026, where it differs from the printed curriculum. */
  note?: string;
}

export const REQUIRED = 15;
/** Certificates older than this have to be renewed where the provider offers it. */
export const VALID_MONTHS = 24;
const REMIND_DAYS = 60;

export const CATEGORIES: { id: CategoryId; name: string; track: string }[] = [
  { id: "A1", name: "Paid search", track: "Performance marketing" },
  { id: "A2", name: "Paid social", track: "Performance marketing" },
  { id: "A3", name: "Display, video and programmatic", track: "Performance marketing" },
  { id: "A4", name: "E-commerce and retail media", track: "Performance marketing" },
  { id: "A5", name: "Analytics, attribution and optimisation", track: "Performance marketing" },
  { id: "A6", name: "Retention and lifecycle marketing", track: "Performance marketing" },
  { id: "B1", name: "Foundations and platforms", track: "Search engine optimisation" },
  { id: "B2", name: "Technical SEO", track: "Search engine optimisation" },
  { id: "B3", name: "Content and authority building", track: "Search engine optimisation" },
  { id: "B4", name: "Tool mastery and hands-on practice", track: "Search engine optimisation" },
  { id: "B5", name: "Local, niche and emerging SEO", track: "Search engine optimisation" },
];

const SKILLSHOP = "https://skillshop.docebosaas.com/learn/dashboard/channel";
const MICROSOFT = "https://about.ads.microsoft.com/en/resources/training-certification/learning-lab";
const SEMRUSH = "https://academy.semrush.com";
const HUBSPOT = "https://academy.hubspot.com";
const YOAST = "https://yoast.com/academy";
const EMARKETING = "https://www.emarketinginstitute.org";
const EMARKETING_NOTE = "eMarketing Institute is moving to a new site and isn't taking new students or exams for now. Pick another one unless you already hold it.";
const TIKTOK_NOTE = "TikTok doesn't say whether its courses come with a certificate. Check what proof you'll get before you start.";

export const CERTIFICATIONS: Certification[] = [
  // A1
  { id: "google-ads-search", name: "Google Ads Search Certification", provider: "Google Skillshop", skills: "Search campaign setup, bidding strategy, keyword targeting", time: "3-5 h", url: `${SKILLSHOP}/43`, categories: ["A1"], core: true },
  { id: "google-ads-measurement", name: "Google Ads Measurement Certification", provider: "Google Skillshop", skills: "Conversion tracking, attribution, measurement strategy", time: "3-4 h", url: `${SKILLSHOP}/48`, categories: ["A1"] },
  { id: "microsoft-search", name: "Microsoft Advertising Search Certification", provider: "Microsoft Advertising Learning Lab", skills: "Search ads ecosystem, platform mechanics, best practices", time: "3-5 h", url: MICROSOFT, categories: ["A1"] },
  { id: "semrush-ppc", name: "Semrush PPC Fundamentals Certification", provider: "Semrush Academy", skills: "Paid search strategy, competitive research, PPC basics", time: "3-4 h", url: `${SEMRUSH}/page/all-learning`, categories: ["A1"], note: "Semrush seems to have retired this course: its page now opens a blog article. Pick another one unless you already hold it." },
  { id: "hubspot-digital-advertising", name: "HubSpot Digital Advertising Certification", provider: "HubSpot Academy", skills: "Paid search, paid social, display fundamentals", time: "3-4 h", url: `${HUBSPOT}/courses/digital-advertising`, categories: ["A1"] },
  // A2
  { id: "meta-ai-marketers", name: "Meta Blueprint - AI for Marketers", provider: "Meta", skills: "AI tools inside Meta's ad platform for targeting and creative", time: "1-2 h", url: "https://www.facebookblueprint.com/student/path/628781-generative-ai-for-marketers", categories: ["A2"], core: true, note: "Meta lists it as “Generative AI for marketers”." },
  { id: "tiktok-ads", name: "TikTok Ads Fundamentals", provider: "TikTok Academy", skills: "Ad formats, campaign objectives, targeting basics", time: "~1 h", url: "https://www.tiktokacademy.com/student/collection/2079614-courses", categories: ["A2"], note: TIKTOK_NOTE },
  { id: "x-ads", name: "X (Twitter) Ads Academy Certification", provider: "X (Twitter)", skills: "Campaign setup, targeting, real-time marketing tactics", time: "2-4 h", url: "https://www.xadsacademy.com", categories: ["A2"] },
  { id: "linkedin-marketing-labs", name: "LinkedIn Marketing Labs Certification", provider: "LinkedIn", skills: "B2B strategy, LinkedIn Ads, audience targeting", time: "2-4 h", url: "https://training.marketing.linkedin.com/page/certifications", categories: ["A2"], note: "Now called LinkedIn Marketing Academy. Any of its certifications counts, once." },
  { id: "pinterest-academy", name: "Pinterest Academy Certification", provider: "Pinterest", skills: "Pinterest Ads, shoppable pins, visual campaign strategy", time: "2-3 h", url: "https://business.pinterest.com/pinterest-academy", categories: ["A2"] },
  // A3
  { id: "google-ads-display", name: "Google Ads Display Certification", provider: "Google Skillshop", skills: "Display campaigns, audience targeting, creative formats", time: "3-5 h", url: `${SKILLSHOP}/45`, categories: ["A3"] },
  { id: "google-ads-video", name: "Google Ads Video Certification", provider: "Google Skillshop", skills: "YouTube ad formats, video campaign strategy, targeting", time: "3-4 h", url: `${SKILLSHOP}/46`, categories: ["A3"] },
  { id: "microsoft-display", name: "Microsoft Advertising Native & Display Certification", provider: "Microsoft Advertising Learning Lab", skills: "Native and display ads, programmatic basics, creative formats", time: "3-5 h", url: MICROSOFT, categories: ["A3"], note: "Microsoft now calls it “Display & Video”." },
  { id: "ttd-programmatic", name: "The Trade Desk Edge Academy - Programmatic Principles", provider: "The Trade Desk", skills: "RTB, campaign planning, private marketplace contracts, 1st-party data", time: "Self-paced", url: "https://edgeacademy.thetradedesk.com/programmatic-101", categories: ["A3"], note: "No longer listed under this name. The closest course is Programmatic 101." },
  { id: "ttd-foundations", name: "The Trade Desk Edge Academy - Marketing Foundations", provider: "The Trade Desk", skills: "Programmatic vocabulary, ad ops, tracking tags, data collection", time: "Self-paced", url: "https://edgeacademy.thetradedesk.com/marketing-essentials", categories: ["A3"], note: "No longer listed under this name. The closest course is Marketing Essentials." },
  // A4
  { id: "google-ads-shopping", name: "Google Ads Shopping Ads Certification", provider: "Google Skillshop", skills: "Product feeds, Shopping campaign setup, e-commerce ads", time: "3-4 h", url: `${SKILLSHOP}/47`, categories: ["A4"], note: "Google now calls it “AI-Powered Shopping ads”." },
  { id: "microsoft-retail", name: "Microsoft Advertising Retail (Shopping) Certification", provider: "Microsoft Advertising Learning Lab", skills: "Product ads, Microsoft Shopping campaigns, retail media", time: "3-5 h", url: MICROSOFT, categories: ["A4"], note: "Microsoft now calls it “Retail Advertising”." },
  { id: "amazon-ads", name: "Amazon Ads Certification", provider: "Amazon Ads", skills: "Sponsored Products and Brands, campaign optimisation, retail media", time: "3-5 h", url: "https://advertising.amazon.com/academy/certifications", categories: ["A4"] },
  { id: "amazon-dsp", name: "Amazon DSP Certification", provider: "Amazon Ads Academy", skills: "Programmatic buying in Amazon's ecosystem, bid strategies", time: "Self-paced", url: "https://advertising.amazon.com/academy/certifications", categories: ["A4"] },
  { id: "tiktok-shop", name: "TikTok Shop Ads Academy", provider: "TikTok Academy", skills: "TikTok Shop setup, shoppable content, conversion ads", time: "~1 h", url: "https://ads.tiktok.com/business/en/academy", categories: ["A4"], note: TIKTOK_NOTE },
  // A5
  { id: "google-analytics-4", name: "Google Analytics 4 (GA4) Certification", provider: "Google Skillshop", skills: "GA4 setup, event tracking, audiences, conversion measurement", time: "4-6 h", url: "https://skillshop.docebosaas.com/learn/courses/18609/google-analytics-certification-2026", categories: ["A5"], core: true },
  { id: "simplilearn-cro", name: "Simplilearn SkillUp - Conversion Rate Optimization (CRO)", provider: "Simplilearn", skills: "A/B testing, funnel optimisation, landing page conversion", time: "~2 h", url: "https://www.simplilearn.com/free-conversion-rate-optimization-course-skillup", categories: ["A5"] },
  { id: "google-ads-apps", name: "Google Ads Apps Certification", provider: "Google Skillshop", skills: "App campaign setup, install and engagement targeting", time: "3-4 h", url: `${SKILLSHOP}/49`, categories: ["A5"] },
  { id: "semrush-ai-visibility", name: "Semrush AI Visibility Essentials Certification", provider: "Semrush Academy", skills: "Brand presence in AI answers, citation-worthy content", time: "~1 h", url: `${SEMRUSH}/page/all-learning`, categories: ["A5", "B5"] },
  { id: "hubspot-marketing-hub", name: "HubSpot Marketing Hub Software Certification", provider: "HubSpot Academy", skills: "Marketing Hub workflows, forms, reporting", time: "3-4 h", url: `${HUBSPOT}/courses/hubspot-marketing-hub-software`, categories: ["A5"] },
  // A6
  { id: "klaviyo-email", name: "Klaviyo Email Marketing Certification", provider: "Klaviyo Academy", skills: "Email and SMS automation, segmentation, e-commerce retention", time: "4-6 h", url: "https://academy.klaviyo.com/en-us/certificates/klaviyo-practitioner-certificate", categories: ["A6"], note: "Now called the Klaviyo practitioner certificate." },
  { id: "klaviyo-sms", name: "Klaviyo SMS Marketing Certification", provider: "Klaviyo Academy", skills: "SMS strategy, compliance basics, SMS and email flows", time: "2-3 h", url: "https://academy.klaviyo.com/en-us/courses/getting-started-with-sms-campaigns", categories: ["A6"], note: "Klaviyo has SMS courses, but we found no separate SMS certificate. Check what proof you'll get before you start." },
  { id: "salesforce-marketing-cloud", name: "Salesforce Trailhead - Marketing Cloud Basics Badge", provider: "Salesforce Trailhead", skills: "Marketing Cloud navigation, Email Studio, CRM fundamentals", time: "2-3 h", url: "https://trailhead.salesforce.com/content/learn/modules/mrkt_cloud_basics", categories: ["A6"], note: "Now called Marketing Cloud Engagement Basics." },
  { id: "constant-contact-email", name: "Constant Contact Academy - Email Marketing Course", provider: "Constant Contact", skills: "Email design, list segmentation, small-business retention", time: "2-3 h", url: "https://community.constantcontact.com/academy", categories: ["A6"], note: "Free for customers and members of its community. Check what proof you'll get before you start." },
  { id: "meta-community", name: "Meta Blueprint - Community Management Fundamentals", provider: "Meta", skills: "Moderation, brand voice, crisis handling, engagement", time: "1-2 h", url: "https://www.facebookblueprint.com/student/path/205897-facebook-community-manager-online-courses", categories: ["A6"], note: "Meta lists it as “Meta Community Management Online Courses”." },
  // B1
  { id: "semrush-seo-fundamentals", name: "Semrush SEO Fundamentals Certification", provider: "Semrush Academy", skills: "Keyword research, on-page SEO, strategy basics", time: "4-5 h", url: `${SEMRUSH}/seo-fundamentals-course`, categories: ["B1"], core: true, note: "Now called SEO Essentials with Semrush." },
  { id: "hubspot-seo", name: "HubSpot SEO Certification", provider: "HubSpot Academy", skills: "On-page SEO, technical basics, keyword research", time: "3-4 h", url: `${HUBSPOT}/courses/seo-training`, categories: ["B1"], note: "HubSpot replaced it with AEO Fundamentals, about getting found in AI answers." },
  { id: "yoast-seo-beginners", name: "Yoast SEO for Beginners", provider: "Yoast SEO Academy", skills: "How SEO works, keyword use, writing for search, crawlability", time: "2 h", url: `${YOAST}/free-seo-training-seo-for-beginners/`, categories: ["B1"] },
  { id: "emarketing-seo", name: "eMarketing Institute SEO Certified Professional", provider: "eMarketing Institute", skills: "Keyword research, on-page and off-page SEO, link building", time: "4-6 h", url: `${EMARKETING}/free-courses/seo-certification-course/`, categories: ["B1"], note: EMARKETING_NOTE },
  { id: "google-digital-garage", name: "Google Digital Garage - Fundamentals of Digital Marketing", provider: "Google", skills: "SEO foundations within a broad digital marketing course", time: "~40 h", url: "https://skillshop.exceedlms.com/student/collection/1384851?locale=en", categories: ["B1"], note: "Now on Google Skillshop. You earn an award you can share or save as a PDF." },
  // B2
  { id: "semrush-technical-seo", name: "Technical SEO Course with Bastian Grimm", provider: "Semrush Academy", skills: "Crawling, indexation, HTTP codes, logs, JS SEO, Core Web Vitals, schema", time: "5 h", url: `${SEMRUSH}/technical-seo-course`, categories: ["B2"], core: true, note: "Semrush replaced it with Technical SEO and AI Search Essentials." },
  { id: "semrush-on-page", name: "On-Page and Technical SEO Course", provider: "Semrush Academy", skills: "Website health, content optimisation for users and search", time: "~1 h", url: `${SEMRUSH}/on-page-seo-course`, categories: ["B2"], note: "The closest course is now On-Page SEO and AI Search Essentials." },
  { id: "semrush-seo-toolkit", name: "Semrush SEO Toolkit Certification", provider: "Semrush Academy", skills: "Hands-on audits, tracking and reporting with real workflows", time: "3-5 h", url: `${SEMRUSH}/seo-toolkit-crash-course`, categories: ["B2"], note: "Now called SEO Toolkit Crash Course." },
  { id: "yoast-structured-data", name: "Yoast Academy - Structured Data for Beginners", provider: "Yoast SEO Academy", skills: "Schema.org basics, structured data implementation", time: "1-2 h", url: `${YOAST}/free-seo-training-structured-data-for-beginners/`, categories: ["B2"] },
  { id: "wordpress-seo", name: "WordPress.com - Intro to SEO", provider: "WordPress.com", skills: "Technical setup, plugin configuration, site structure", time: "~1 h", url: "https://wordpress.com/support/courses/seo/", categories: ["B2"], note: "Now called Master SEO & AI Optimization. Its page doesn't mention a certificate, so check what proof you'll get." },
  // B3
  { id: "semrush-brian-dean", name: "SEO Content Marketing Course with Brian Dean", provider: "Semrush Academy", skills: "Backlinko content frameworks, link earning, conversion copy", time: "5 h", url: `${SEMRUSH}/content-marketing-course`, categories: ["B3"], note: "Semrush now sends this to the same course as its Content Marketing Certification. One certificate can't count for both." },
  { id: "semrush-content-marketing", name: "Semrush Content Marketing Certification", provider: "Semrush Academy", skills: "Content strategy, performance measurement, planning", time: "3-4 h", url: `${SEMRUSH}/content-marketing-course`, categories: ["B3"], note: "Now called Content Marketing Essentials for SEO and AI Search." },
  { id: "ahrefs-blogging", name: "Ahrefs Blogging for Business Course", provider: "Ahrefs Academy", skills: "Case-study content SEO, keyword-to-content mapping", time: "~5 h", url: "https://ahrefs.com/academy/blogging-for-business", categories: ["B3"] },
  { id: "emarketing-content", name: "eMarketing Institute Content Marketing Certified Professional", provider: "eMarketing Institute", skills: "Content strategy, storytelling, distribution basics", time: "3-5 h", url: `${EMARKETING}/free-courses/content-marketing-certification-course/`, categories: ["B3"], note: EMARKETING_NOTE },
  { id: "hubspot-content-marketing", name: "HubSpot Content Marketing Certification", provider: "HubSpot Academy", skills: "Content strategy, blogging, promotion, SEO basics", time: "4-5 h", url: `${HUBSPOT}/academy/public/courses/content-marketing`, categories: ["B3"], core: true },
  // B4
  { id: "ahrefs-seo-beginners", name: "Ahrefs SEO Course for Beginners", provider: "Ahrefs Academy", skills: "Keyword research and technical SEO with live Ahrefs data", time: "2-4 h", url: "https://ahrefs.com/academy/seo-training-course", categories: ["B4"] },
  { id: "yoast-plugin", name: "Yoast SEO for WordPress Plugin Training", provider: "Yoast SEO Academy", skills: "Plugin setup, configuration, on-page workflow", time: "1-2 h", url: `${YOAST}/yoast-seo-wordpress-training/`, categories: ["B4"] },
  { id: "yoast-wordpress", name: "Yoast Academy - WordPress for Beginners", provider: "Yoast SEO Academy", skills: "WordPress fundamentals behind on-site SEO", time: "1-2 h", url: `${YOAST}/free-training-wordpress-for-beginners/`, categories: ["B4"] },
  { id: "yoast-block-editor", name: "Yoast Academy - Block Editor Training", provider: "Yoast SEO Academy", skills: "Structuring content in the block editor for SEO", time: "1 h", url: `${YOAST}/free-block-editor-training/`, categories: ["B4"] },
  { id: "se-ranking-basics", name: "SE Ranking Academy - SEO Basics", provider: "SE Ranking", skills: "Core SEO concepts, on-page and off-page fundamentals", time: "~2 h", url: "https://seranking.com/academy/seo-basics.html", categories: ["B4"], note: "Free only with a paid or trial SE Ranking account, and now about 6 hours long." },
  // B5
  { id: "semrush-local-seo", name: "Semrush Local SEO Essentials Certification", provider: "Semrush Academy", skills: "Google Business Profile, local citations, ranking factors", time: "2-3 h", url: `${SEMRUSH}/local-seo-course`, categories: ["B5"] },
  { id: "ibm-digital-marketing", name: "IBM SkillsBuild - Digital Marketing Fundamentals", provider: "IBM SkillsBuild", skills: "Digital marketing basics with SEO as a core pillar", time: "4-6 h", url: "https://skillsbuild.org/adult-learners", categories: ["B5"], note: "We couldn't find this course on IBM's public pages. Look for it after you sign in, before you plan around it." },
  { id: "emarketing-dmcp", name: "eMarketing Institute Digital Marketing Certified Professional (DMCP)", provider: "eMarketing Institute", skills: "Broad marketing overview including SEO fundamentals", time: "8-10 h", url: `${EMARKETING}/`, categories: ["B5"], note: EMARKETING_NOTE },
  { id: "hubspot-inbound-marketing", name: "HubSpot Inbound Marketing Certification", provider: "HubSpot Academy", skills: "Lead generation, content strategy, SEO-driven journeys", time: "3-4 h", url: `${HUBSPOT}/courses/inbound-marketing`, categories: ["B5"] },
];

const BY_ID = new Map(CERTIFICATIONS.map((c) => [c.id, c]));
export const findCertification = (id: string) => BY_ID.get(id);
export const CORE = CERTIFICATIONS.filter((c) => c.core);

/** One certificate a learner holds. Dates are YYYY-MM-DD. */
export interface HeldCertification {
  certification_id: string;
  earned_on: string;
  proof_url: string;
}

export function entryProgress(held: Pick<HeldCertification, "certification_id">[]) {
  const mine = [...new Set(held.map((h) => h.certification_id))].map(findCertification).filter((c) => c !== undefined);
  const covered = new Set(mine.flatMap((c) => c.categories));
  const missingCore = CORE.filter((c) => !mine.includes(c));
  const missingCategories = CATEGORIES.filter((c) => !covered.has(c.id));
  return { count: mine.length, covered, missingCore, missingCategories, ready: mine.length >= REQUIRED && missingCore.length === 0 && missingCategories.length === 0 };
}

export const renewBy = (earnedOn: string) => addMonths(parseISO(earnedOn), VALID_MONTHS);

/** "old" once a certificate passes 24 months, and "soon" in the 60 days before that. */
export function renewal(earnedOn: string, now = new Date()): "old" | "soon" | null {
  const due = renewBy(earnedOn);
  if (now >= due) return "old";
  return now >= subDays(due, REMIND_DAYS) ? "soon" : null;
}

export const formatDate = (date: Date | string) => format(typeof date === "string" ? parseISO(date) : date, "d MMM yyyy");

// ===== 10-week pathway =====
/** Any one of the options finishes a step. A step without options is an elective. */
export interface PathwayStep {
  options: string[];
}
export interface PathwayWeek {
  week: number;
  steps: PathwayStep[];
}
const step = (...options: string[]): PathwayStep => ({ options });

/** The curriculum gives the phases. How each phase is split into weeks follows its 4-6 hours a week. */
export const PATHWAY: { name: string; weeks: PathwayWeek[] }[] = [
  {
    name: "Foundations",
    weeks: [
      { week: 1, steps: [step("semrush-seo-fundamentals"), step("meta-ai-marketers")] },
      { week: 2, steps: [step("hubspot-digital-advertising"), step("yoast-seo-beginners")] },
      { week: 3, steps: [step("google-analytics-4")] },
    ],
  },
  {
    name: "Channel skills",
    weeks: [
      { week: 4, steps: [step("google-ads-search")] },
      { week: 5, steps: [step("semrush-technical-seo")] },
      { week: 6, steps: [step("hubspot-content-marketing")] },
      { week: 7, steps: [step("google-ads-display", "google-ads-video"), step("google-ads-shopping")] },
    ],
  },
  {
    name: "Specialisation",
    weeks: [
      { week: 8, steps: [step("klaviyo-email")] },
      { week: 9, steps: [step("ahrefs-seo-beginners"), step("semrush-local-seo")] },
      { week: 10, steps: [step(), step()] },
    ],
  },
];

/**
 * Which held certification finishes each step. Exact matches go first, then a swap within the same category for
 * steps that aren't core, and whatever is left fills the electives. Nothing is used twice.
 */
export function matchPathway(heldIds: string[]): Map<PathwayStep, Certification> {
  const left = new Set(heldIds.map(findCertification).filter((c) => c !== undefined));
  const done = new Map<PathwayStep, Certification>();
  const steps = PATHWAY.flatMap((p) => p.weeks.flatMap((w) => w.steps));
  const fill = (open: PathwayStep[], fits: (s: PathwayStep, c: Certification) => boolean) => {
    for (const s of open) {
      const match = [...left].find((c) => fits(s, c));
      if (!match || done.has(s)) continue;
      done.set(s, match);
      left.delete(match);
    }
  };
  const named = steps.filter((s) => s.options.length > 0);
  fill(named, (s, c) => s.options.includes(c.id));
  fill(
    named.filter((s) => !findCertification(s.options[0])!.core),
    (s, c) => findCertification(s.options[0])!.categories.some((id) => c.categories.includes(id)),
  );
  fill(steps.filter((s) => s.options.length === 0), () => true);
  return done;
}
