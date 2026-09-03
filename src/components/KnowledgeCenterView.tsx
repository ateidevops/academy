import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { BookOpen, CheckCircle2, XCircle, Eye, EyeOff } from "lucide-react";
import { useLocalState } from "@/lib/store";
import { useCloudState } from "@/hooks/useCloudState";
import type { QuizAttempt } from "@/lib/careerData";
import { SPECIALIZATION_SECTIONS } from "@/lib/specializationCourses";
import CourseInsightsPanel from "@/components/CourseInsightsPanel";

interface Term {
  question: string;
  answer: string;
}

interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
}

interface CaseStudy {
  title: string;
  brand: string;
  challenge: string;
  strategy: string;
  results: string;
  takeaway: string;
}

interface Section {
  id: string;
  title: string;
  description: string;
  notes: string;
  terms: Term[];
  caseStudies: CaseStudy[];
  quiz: QuizQuestion[];
}

export interface CourseProgress {
  notesRead: boolean;
  terms: number[];
  cases: number[];
  quizBest: number;
  quizTotal: number;
  startedAt?: string;
  completedAt?: string;
}

export const emptyProgress = (): CourseProgress => ({ notesRead: false, terms: [], cases: [], quizBest: 0, quizTotal: 0 });

export function courseCompletion(section: Section, p?: CourseProgress): number {
  if (!p) return 0;
  const notes = p.notesRead ? 1 : 0;
  const terms = section.terms.length ? Math.min(p.terms.length, section.terms.length) / section.terms.length : 1;
  const cases = section.caseStudies.length ? Math.min(p.cases.length, section.caseStudies.length) / section.caseStudies.length : 1;
  const quiz = section.quiz.length ? Math.min(p.quizBest, section.quiz.length) / section.quiz.length : 1;
  return Math.round(((notes + terms + cases + quiz) / 4) * 100);
}

const BASE_SECTIONS: Section[] = [
  {
    id: "fundamentals",
    title: "Marketing Fundamentals",
    description: "Core concepts every marketer must master",
    notes: `Marketing is the process of creating, communicating, and delivering value to customers. Before running any campaign, you need to understand WHO you're targeting (target audience), WHY they should choose you (value proposition), and HOW you position against competitors.

**Key Concepts:**
• **Target Audience** — The specific group of people most likely to buy your product. Define by demographics, psychographics, and behavior.
• **Value Proposition** — A clear statement of why customers should choose you over competitors. It answers: "What's in it for me?"
• **Branding vs Positioning** — Branding is how people *perceive* your business. Positioning is how you *differentiate* from competitors in their minds.
• **Segmentation** — Dividing your market into distinct groups (geographic, demographic, behavioral, psychographic) to tailor messaging.
• **Buyer Persona** — A semi-fictional profile of your ideal customer based on research and data.
• **Marketing Funnel** — The journey from Awareness → Consideration → Conversion → Retention.
• **CAC (Customer Acquisition Cost)** — Total cost to acquire one customer. Formula: Total Marketing Spend ÷ New Customers.
• **LTV (Lifetime Value)** — Total revenue a customer generates over their relationship with you. LTV should be 3x+ your CAC.
• **ROI** — Return on marketing investment. Formula: (Revenue - Cost) ÷ Cost × 100.
• **USP (Unique Selling Proposition)** — The ONE thing that makes you different and better.
• **Go-to-Market Strategy** — Your plan to launch and sell a product, including pricing, channels, and messaging.`,
    terms: [
      { question: "What is marketing?", answer: "Creating, communicating, and delivering value to customers" },
      { question: "What is a target audience?", answer: "Specific group of ideal customers defined by demographics and behavior" },
      { question: "What is a value proposition?", answer: "Why customers should choose you over competitors" },
      { question: "What is branding?", answer: "Perception of your business in customers' minds" },
      { question: "What is positioning?", answer: "How you stand vs competitors in the market" },
      { question: "What is segmentation?", answer: "Dividing market into distinct groups for tailored messaging" },
      { question: "What is a buyer persona?", answer: "Semi-fictional ideal customer profile based on research" },
      { question: "What is a marketing funnel?", answer: "Journey from awareness to purchase and retention" },
      { question: "What is CAC?", answer: "Cost to acquire a customer (Total Spend ÷ New Customers)" },
      { question: "What is LTV?", answer: "Total value from a customer over their lifetime" },
      { question: "What is ROI?", answer: "Return on marketing investment ((Revenue-Cost)/Cost × 100)" },
      { question: "What is omnichannel?", answer: "Multiple integrated touchpoints providing seamless experience" },
      { question: "What is brand equity?", answer: "The commercial value of brand perception" },
      { question: "What is USP?", answer: "Unique selling proposition — what makes you different" },
      { question: "What is go-to-market strategy?", answer: "Plan to launch and sell a product" },
    ],
    caseStudies: [
      {
        title: "Dollar Shave Club — Disrupting with Positioning",
        brand: "Dollar Shave Club",
        challenge: "Competing against Gillette, a dominant player with 70% market share in razors.",
        strategy: "Positioned as the anti-Gillette: simple, affordable, delivered to your door. Used humor-driven video marketing ('Our Blades Are F***ing Great') to create viral awareness. Clear USP: quality razors at $1/month with no commitment.",
        results: "Launch video got 12M+ views in 48 hours. Acquired 12,000 customers in first 2 days. Grew to $200M+ revenue. Acquired by Unilever for $1 billion in 2016.",
        takeaway: "A clear value proposition and bold positioning can disrupt even the biggest incumbents. You don't need the biggest budget — you need the sharpest message.",
      },
      {
        title: "Apple — The Power of Brand Perception",
        brand: "Apple",
        challenge: "Selling premium-priced electronics in a market full of cheaper alternatives.",
        strategy: "Built an entire brand around simplicity, innovation, and status. 'Think Different' campaign positioned Apple as the brand for creatives and rebels. Focused on emotional storytelling over specs. Controlled the entire customer experience — from packaging to retail stores.",
        results: "Became the world's first $3 trillion company. Commands 80%+ of smartphone industry profits despite ~25% market share. Brand valued at $500B+. Customers pay 2-3x more and stay loyal.",
        takeaway: "Branding isn't about your product — it's about how you make people FEEL. Premium pricing works when your brand represents identity and aspiration, not just features.",
      },
      {
        title: "Airbnb — Redefining Market Segmentation",
        brand: "Airbnb",
        challenge: "Convincing travelers to stay in strangers' homes instead of established hotels.",
        strategy: "Segmented the market by travel motivation rather than demographics. Created the 'Belong Anywhere' campaign targeting experience-seekers over price-shoppers. Built trust through reviews, verified IDs, and host guarantees. Used Craigslist integration to bootstrap initial supply.",
        results: "Grew from air mattress rentals to 7M+ listings worldwide. Valued at $80B+. Disrupted a $600B hotel industry. Created an entirely new category: the sharing economy for travel.",
        takeaway: "Segmentation isn't just demographics — it's about finding unmet needs. Airbnb didn't compete with hotels on price; they competed on experience and belonging.",
      },
    ],
    quiz: [
      { q: "What is the formula for Customer Acquisition Cost (CAC)?", options: ["Revenue ÷ Customers", "Total Marketing Spend ÷ New Customers", "Profit × Conversion Rate", "LTV ÷ Churn Rate"], correct: 1 },
      { q: "In the marketing funnel, what comes after Awareness?", options: ["Conversion", "Retention", "Consideration", "Loyalty"], correct: 2 },
      { q: "LTV should ideally be how many times your CAC?", options: ["Equal to CAC", "2x CAC", "3x+ CAC", "10x CAC"], correct: 2 },
      { q: "What is psychographic segmentation based on?", options: ["Location", "Age and gender", "Lifestyle, values, interests", "Purchase history"], correct: 2 },
      { q: "A value proposition answers which question?", options: ["How much does it cost?", "What's in it for me?", "Who is the CEO?", "When was it founded?"], correct: 1 },
    ],
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    description: "SEO, SEM, PPC, email marketing and more",
    notes: `Digital marketing encompasses all marketing efforts that use electronic devices or the internet. It's where your audience spends their time, so it's where you need to be.

**Search Marketing:**
• **SEO (Search Engine Optimization)** — Optimizing your website to rank higher in organic (unpaid) search results. Includes on-page (content, keywords, meta tags), off-page (backlinks, authority), and technical SEO (site speed, indexing, mobile-friendliness).
• **SEM (Search Engine Marketing)** — Paid search advertising (Google Ads). You bid on keywords to show ads at the top of search results.
• **PPC (Pay Per Click)** — You only pay when someone clicks your ad. Key metric: Cost Per Click (CPC).

**Key Metrics:**
• **CTR (Click-Through Rate)** — % of people who click after seeing your ad/content. Formula: Clicks ÷ Impressions × 100. Good CTR varies by channel (2-5% for search ads).
• **Conversion Rate** — % of visitors who complete a desired action (purchase, signup). Industry average: 2-5%.
• **Bounce Rate** — % of visitors who leave after viewing only one page. High bounce = poor relevance or UX.
• **Open Rate** — % of email recipients who open your email. Average: 20-25%.

**Channels & Tactics:**
• **Email Marketing** — Direct communication channel. Highest ROI of any digital channel ($36 for every $1 spent). Build lists, segment audiences, automate sequences.
• **Content Marketing** — Creating valuable content to attract and retain customers. Blog posts, videos, infographics, podcasts.
• **Retargeting** — Showing ads to people who already visited your site. Uses pixel tracking to follow users across the web.
• **Landing Pages** — Standalone pages designed for ONE specific conversion goal. Remove navigation, focus on CTA.
• **A/B Testing** — Comparing two versions of a page/ad/email to see which performs better. Change ONE variable at a time.`,
    terms: [
      { question: "What is SEO?", answer: "Optimizing for organic search traffic through content, keywords, and technical improvements" },
      { question: "What is SEM?", answer: "Paid search marketing — buying ads on search engines" },
      { question: "What is PPC?", answer: "Pay per click advertising — you pay only when someone clicks" },
      { question: "What is CTR?", answer: "Click-through rate — % of people who click after seeing your content" },
      { question: "What is conversion rate?", answer: "% of users who take a desired action" },
      { question: "What is bounce rate?", answer: "% of users leaving without interaction" },
      { question: "What is keyword research?", answer: "Finding search terms users use to find products/services" },
      { question: "What is on-page SEO?", answer: "Optimizing website content, meta tags, headings, and internal links" },
      { question: "What is off-page SEO?", answer: "Building backlinks and external authority signals" },
      { question: "What is technical SEO?", answer: "Site performance, indexing, mobile-friendliness, and crawlability" },
      { question: "What is email marketing?", answer: "Sending targeted emails to nurture leads and drive conversions" },
      { question: "What is retargeting?", answer: "Showing ads to previous visitors using tracking pixels" },
      { question: "What is a landing page?", answer: "Standalone page designed for a single conversion goal" },
      { question: "What is A/B testing?", answer: "Comparing two versions to determine which performs better" },
      { question: "What is automation?", answer: "Automated marketing workflows triggered by user actions" },
    ],
    caseStudies: [
      {
        title: "HubSpot — Inbound Marketing Mastery",
        brand: "HubSpot",
        challenge: "Competing in a crowded CRM/marketing software space against Salesforce and established players.",
        strategy: "Invented the term 'Inbound Marketing' and built an entire content ecosystem: blog (7M+ monthly visitors), free tools (Website Grader), certification courses, and an annual conference (INBOUND). SEO-driven content strategy targeting every marketing question imaginable.",
        results: "Grew from startup to $1.7B+ annual revenue. Blog generates millions in organic traffic monthly. HubSpot Academy has certified 500,000+ professionals. Became the go-to resource for marketing education.",
        takeaway: "Content marketing and SEO aren't just tactics — they can be your entire growth engine. Give value first, and customers will come to you.",
      },
      {
        title: "Glossier — Email & Community-Driven DTC",
        brand: "Glossier",
        challenge: "Launching a beauty brand with no retail presence against giants like L'Oréal and Estée Lauder.",
        strategy: "Started as a beauty blog (Into The Gloss) to build audience first, product second. Used email marketing with 40%+ open rates by writing like a friend, not a brand. Turned customers into micro-influencers — 70% of sales came from peer referrals and UGC. Every email drove back to community content.",
        results: "Grew to $100M+ revenue with minimal paid advertising. Built a 2.7M+ Instagram following. Valued at $1.8B. Became the poster child of DTC beauty brands.",
        takeaway: "Build your audience before your product. Email marketing with authentic voice beats corporate newsletters. Let your community sell for you.",
      },
      {
        title: "Canva — SEO + Freemium Domination",
        brand: "Canva",
        challenge: "Competing against Adobe in the design tools market as an unknown startup from Australia.",
        strategy: "Created thousands of SEO-optimized landing pages for every design need ('wedding invitation template,' 'Instagram post maker'). Each page offered a free tool — no signup required. Built a massive organic traffic engine. Freemium model converted free users to paid through premium templates and brand kits.",
        results: "130M+ monthly active users. $40B+ valuation. Ranks #1 on Google for thousands of design-related keywords. Organic traffic drives majority of signups. Became the default design tool for non-designers.",
        takeaway: "SEO at scale is a defensible moat. Create a free tool for every search query your audience types, and you'll build an unstoppable acquisition machine.",
      },
    ],
    quiz: [
      { q: "What does CTR stand for?", options: ["Cost To Revenue", "Click-Through Rate", "Customer Tracking Report", "Conversion Tracking Ratio"], correct: 1 },
      { q: "What is the average ROI for email marketing?", options: ["$5 for every $1", "$15 for every $1", "$36 for every $1", "$50 for every $1"], correct: 2 },
      { q: "In A/B testing, how many variables should you change at once?", options: ["As many as possible", "Three", "Two", "One"], correct: 3 },
      { q: "What is a good industry average conversion rate?", options: ["10-15%", "0.1-0.5%", "2-5%", "50%+"], correct: 2 },
      { q: "Retargeting works by using what technology?", options: ["AI chatbots", "Tracking pixels/cookies", "Email lists", "Phone numbers"], correct: 1 },
    ],
  },
  {
    id: "social-media",
    title: "Social Media Marketing",
    description: "Build brand, engage audiences, and go viral",
    notes: `Social media marketing is using platforms (Instagram, LinkedIn, TikTok, Facebook, X, YouTube) to build brand awareness, engage communities, and drive business results.

**Core Metrics:**
• **Engagement Rate** — (Likes + Comments + Shares) ÷ Followers × 100. Measures how much your audience interacts with content. Good rate: 1-5% depending on platform.
• **Reach** — Number of unique people who saw your content. Different from impressions (total views, including repeats).
• **Impressions** — Total number of times your content was displayed, regardless of clicks or engagement.

**Content Strategy:**
• **Content Calendar** — A scheduled posting plan that ensures consistency and strategic variety. Plan 2-4 weeks ahead.
• **Hook** — The first 1-3 seconds of your content that grabs attention. Without a strong hook, nobody watches/reads the rest.
• **CTA (Call-to-Action)** — Tell your audience exactly what to do next: "Comment below," "Link in bio," "Share this."
• **Short-form Content** — Reels, TikToks, Shorts (15-90 seconds). Currently the highest-reach format on every platform.
• **UGC (User-Generated Content)** — Content created by your customers. More trusted than brand content (92% of consumers trust UGC over ads).

**Growth Tactics:**
• **Personal Branding** — Marketing yourself as an expert. Share learnings, behind-the-scenes, and insights consistently.
• **Community Building** — Creating a loyal, engaged audience that advocates for your brand. Comments, DMs, groups.
• **Social Proof** — Reviews, testimonials, case studies that prove your value. People follow what others do.
• **Influencer Marketing** — Partnering with creators who have your target audience. Micro-influencers (10K-100K) often have better engagement than mega-influencers.
• **Brand Voice** — Your consistent tone of communication. Professional? Witty? Bold? Pick one and own it.`,
    terms: [
      { question: "What is social media marketing?", answer: "Using platforms to grow brand awareness and drive business results" },
      { question: "What is engagement rate?", answer: "Likes, shares, comments ratio relative to followers" },
      { question: "What is reach?", answer: "Number of unique viewers who saw your content" },
      { question: "What is impressions?", answer: "Total views including repeat views" },
      { question: "What is virality?", answer: "Rapid content sharing beyond your existing audience" },
      { question: "What is UGC?", answer: "User-generated content — content created by customers" },
      { question: "What is a content calendar?", answer: "Scheduled posting plan for consistent content" },
      { question: "What is a hook?", answer: "Attention-grabbing start that stops the scroll" },
      { question: "What is CTA?", answer: "Call-to-action — telling audience what to do next" },
      { question: "What is personal branding?", answer: "Marketing yourself as an expert in your field" },
      { question: "What is community building?", answer: "Creating loyal, engaged audience that advocates for you" },
      { question: "What is social proof?", answer: "Reviews, testimonials that validate your credibility" },
      { question: "What is influencer marketing?", answer: "Using creators with your target audience to promote" },
      { question: "What is brand voice?", answer: "Your consistent tone of communication across channels" },
      { question: "What is short-form content?", answer: "Reels, TikToks — 15-90 second high-reach videos" },
    ],
    caseStudies: [
      {
        title: "Duolingo — Chaotic TikTok Genius",
        brand: "Duolingo",
        challenge: "A language-learning app trying to stay relevant and attract Gen Z users in a crowded edtech market.",
        strategy: "Their TikTok team gave the Duolingo owl mascot a chaotic, unhinged personality. Posted trending audio, memes, and absurd content that had nothing (and everything) to do with language learning. Strong hook strategy, consistent posting (1-3x daily), and authentic engagement in comments.",
        results: "Grew from 50K to 8M+ TikTok followers. App downloads surged. Brand awareness skyrocketed among 18-25 demographic. Other brands started copying the 'unhinged brand' strategy.",
        takeaway: "Social media success comes from understanding the PLATFORM, not just your product. Adapt your brand voice to where your audience lives. Authenticity and entertainment beat polished corporate content.",
      },
      {
        title: "Wendy's — Roasting the Competition on X/Twitter",
        brand: "Wendy's",
        challenge: "A fast food chain struggling to differentiate from McDonald's and Burger King on social media.",
        strategy: "Developed a savage, witty brand voice on Twitter. Roasted competitors AND fans who asked for it. Turned every interaction into shareable content. #NationalRoastDay became an annual viral event. Combined humor with product promotion ('Our beef is fresh, never frozen — unlike some people').",
        results: "Gained 3.9M+ Twitter followers. Tweets regularly get 100K+ likes. Multiple viral moments reaching mainstream news coverage. Became the gold standard for brand social media. Restaurant traffic increased during viral moments.",
        takeaway: "A distinctive brand voice is your biggest differentiator on social media. Be bold, be consistent, and don't be afraid to have personality. Safe is forgettable.",
      },
      {
        title: "GoPro — UGC as a Content Strategy",
        brand: "GoPro",
        challenge: "Marketing an action camera when the market was dominated by traditional camera brands with bigger budgets.",
        strategy: "Made customers the content creators. Launched the GoPro Awards: users submit their best footage for cash prizes. Curated and reposted UGC across all channels. Created the hashtag #GoPro (50M+ posts on Instagram). Built a community of adventurers who marketed the product by simply using it.",
        results: "19M+ Instagram followers with almost zero brand-created content. #GoPro has 50M+ posts. Customers create thousands of hours of free, authentic marketing content daily. Became synonymous with action/adventure footage.",
        takeaway: "The best marketing content comes from your customers. Build a system that incentivizes sharing, and your community becomes your creative team. Authenticity > production value.",
      },
    ],
    quiz: [
      { q: "What % of consumers trust UGC over traditional ads?", options: ["50%", "72%", "92%", "100%"], correct: 2 },
      { q: "What is a good engagement rate on Instagram?", options: ["0.01-0.1%", "1-5%", "15-20%", "50%+"], correct: 1 },
      { q: "Micro-influencers typically have how many followers?", options: ["100-1,000", "1,000-10,000", "10,000-100,000", "1M+"], correct: 2 },
      { q: "What is the highest-reach content format currently?", options: ["Blog posts", "Podcasts", "Short-form video (Reels/TikToks)", "Email newsletters"], correct: 2 },
      { q: "A content calendar should be planned how far ahead?", options: ["1 day", "2-4 weeks", "6 months", "1 year"], correct: 1 },
    ],
  },
  {
    id: "strategy-growth",
    title: "Strategy & Growth",
    description: "Funnels, retention, scaling, and revenue models",
    notes: `Growth marketing goes beyond traditional marketing by focusing on the entire funnel — not just acquisition, but activation, retention, referral, and revenue (the AARRR framework).

**Growth Concepts:**
• **Growth Marketing** — Data-driven experimentation across the full funnel. Test everything, measure everything, scale what works.
• **Funnel Optimization** — Improving conversion at each stage. Identify where users drop off and fix those leaks.
• **Churn Rate** — % of customers lost over a period. Formula: Lost Customers ÷ Start Customers × 100. Reducing churn is often more profitable than acquiring new customers.
• **Retention Marketing** — Strategies to keep customers engaged and buying. Email sequences, loyalty programs, personalized offers.

**Revenue Strategies:**
• **Upselling** — Selling a higher-value version of what the customer already wants. "Would you like the premium plan?"
• **Cross-selling** — Selling related products. "Customers who bought X also bought Y."
• **Freemium Model** — Offer a free tier to acquire users, then convert them to paid plans. Used by Spotify, Slack, Dropbox.
• **ROAS (Return on Ad Spend)** — Revenue generated per dollar spent on ads. Formula: Revenue ÷ Ad Spend. ROAS of 4:1 means $4 revenue for every $1 spent.

**Strategic Thinking:**
• **Product-Market Fit** — When your product strongly satisfies a real market demand. You know you have it when customers would be very disappointed if your product disappeared.
• **Virality Loop** — A self-growing user cycle where existing users bring new users organically (referrals, sharing, invites).
• **Positioning Strategy** — Controlling how the market perceives you. Own a specific word/concept in your customer's mind.
• **Experimentation** — Systematic testing of hypotheses. Growth teams typically run 20-30 experiments per month.
• **Scalability** — Building systems that grow efficiently without proportional cost increases.`,
    terms: [
      { question: "What is growth marketing?", answer: "Data-driven experimentation across the full customer funnel" },
      { question: "What is funnel optimization?", answer: "Improving conversion rates at each stage of the customer journey" },
      { question: "What is churn rate?", answer: "% of customers lost over a given time period" },
      { question: "What is retention marketing?", answer: "Keeping customers engaged through personalized strategies" },
      { question: "What is upselling?", answer: "Selling higher-value products to existing customers" },
      { question: "What is cross-selling?", answer: "Selling related/complementary products" },
      { question: "What is a virality loop?", answer: "Self-growing cycle where users bring new users" },
      { question: "What is product-market fit?", answer: "When your product strongly satisfies real market demand" },
      { question: "What is ROAS?", answer: "Return on ad spend — revenue generated per dollar spent on ads" },
      { question: "What is scalability?", answer: "Ability to grow efficiently without proportional cost increases" },
      { question: "What is experimentation?", answer: "Systematic testing of hypotheses to find growth levers" },
      { question: "What is pricing strategy?", answer: "Setting optimal price based on value, competition, and demand" },
      { question: "What is freemium model?", answer: "Free basic tier with paid premium upgrades" },
      { question: "What is referral marketing?", answer: "Customers bring new users through incentivized sharing" },
      { question: "What is a KPI?", answer: "Key performance indicator — measurable metric tied to goals" },
    ],
    caseStudies: [
      {
        title: "Dropbox — The Referral Growth Engine",
        brand: "Dropbox",
        challenge: "Competing against Google Drive and Microsoft in cloud storage with limited marketing budget.",
        strategy: "Built a viral referral loop: give 500MB free storage for every friend you invite (both parties get rewarded). Made sharing frictionless — one-click invite. Combined with freemium model (2GB free, upgrade for more).",
        results: "Referral program increased signups by 60%. Grew from 100K to 4M users in 15 months (3,900% growth). Reduced CAC dramatically compared to paid ads. Eventually reached 700M+ users.",
        takeaway: "The best growth comes from making your existing users your marketers. A well-designed referral loop with clear incentives can outperform any ad budget.",
      },
      {
        title: "Slack — Product-Led Growth Masterclass",
        brand: "Slack",
        challenge: "Entering the enterprise communication market dominated by Microsoft (Skype/Teams) and email.",
        strategy: "Focused on product-led growth: make the free product so good that teams adopt it bottom-up without executive approval. Freemium model with generous free tier. Obsessed over user onboarding — the first 2,000 messages sent by a team was the magic activation metric. Built integrations with every tool teams already used.",
        results: "Grew from 0 to 8M daily active users in 4 years. 65% of Fortune 100 companies used Slack. Converted free teams to paid at scale. Acquired by Salesforce for $27.7 billion.",
        takeaway: "Product-led growth works when your product solves a painful problem AND spreads through usage. Find your 'magic number' activation metric and optimize everything around it.",
      },
      {
        title: "Spotify — Data-Driven Retention & Virality",
        brand: "Spotify",
        challenge: "Retaining subscribers in a market where Apple Music and YouTube Music offered similar catalogs.",
        strategy: "Used data to create deeply personal experiences. Spotify Wrapped (year-end listening stats) became a viral annual event. Discover Weekly (personalized playlist) gave users a reason to return every Monday. Made sharing frictionless — every stat, playlist, and wrapped card was designed for social sharing.",
        results: "Spotify Wrapped generates 60M+ social media shares annually — equivalent to $100M+ in free advertising. Discover Weekly drove a 40% increase in listening time. 220M+ paid subscribers, leading the market.",
        takeaway: "Turn your data into shareable moments. When you give users personalized content they're proud to share, you get viral growth AND retention in one move.",
      },
    ],
    quiz: [
      { q: "What does AARRR stand for in growth marketing?", options: ["Ads, Analytics, Revenue, Retention, Referral", "Acquisition, Activation, Retention, Referral, Revenue", "Awareness, Action, Results, Reach, ROI", "Audience, Ads, Retargeting, Revenue, Reporting"], correct: 1 },
      { q: "A ROAS of 4:1 means what?", options: ["$4 spent for every $1 earned", "$4 revenue for every $1 spent", "4% conversion rate", "4 customers per dollar"], correct: 1 },
      { q: "Dropbox's referral program increased signups by how much?", options: ["10%", "30%", "60%", "100%"], correct: 2 },
      { q: "What is the churn rate formula?", options: ["New ÷ Total × 100", "Lost ÷ Start × 100", "Revenue ÷ Customers", "Profit ÷ Spend × 100"], correct: 1 },
      { q: "How many experiments do growth teams typically run per month?", options: ["1-2", "5-10", "20-30", "100+"], correct: 2 },
    ],
  },
  {
    id: "advanced",
    title: "Advanced Marketing",
    description: "AI, neuromarketing, data-driven strategies",
    notes: `Advanced marketing leverages psychology, data science, and emerging technology to create hyper-personalized, high-converting campaigns.

**Psychology-Based Marketing:**
• **Neuromarketing** — Using psychology and neuroscience to understand how people make buying decisions. Colors, placement, wording all trigger specific brain responses.
• **Behavioral Marketing** — Targeting users based on their actions (pages visited, items viewed, emails opened). More effective than demographic targeting.
• **Emotional Branding** — Creating deep emotional connections with customers. People buy with emotion and justify with logic. Apple, Nike, and Coca-Cola are masters of this.

**Data & Technology:**
• **Personalization** — Tailoring content, offers, and experiences to individual users. Amazon's product recommendations drive 35% of their revenue.
• **AI Marketing** — Using artificial intelligence for content generation, predictive analytics, ad optimization, chatbots, and customer insights.
• **Programmatic Ads** — Automated ad buying using algorithms. Real-time bidding determines which ad shows to which user in milliseconds.
• **Data-Driven Marketing** — Making all decisions based on data, not gut feelings. Every campaign should have clear metrics and hypotheses.
• **Predictive Analytics** — Using historical data and AI to forecast future customer behavior, churn risk, and campaign performance.

**Advanced Strategies:**
• **Customer Journey Mapping** — Visualizing every touchpoint a customer has with your brand, from first discovery to post-purchase advocacy.
• **Zero-Party Data** — Information customers intentionally share (preferences, survey answers). Most valuable and privacy-compliant data type.
• **First-Party Data** — Data you collect directly from your audience (website analytics, purchase history, email engagement). Becoming critical as third-party cookies die.
• **Brand Recall** — How easily people remember your brand. Built through consistent messaging, visual identity, and repeated exposure.
• **Growth Loop** — A continuous cycle where output of one action becomes input for the next (e.g., content → traffic → signups → more content → more traffic).`,
    terms: [
      { question: "What is neuromarketing?", answer: "Psychology-based marketing using neuroscience insights" },
      { question: "What is behavioral marketing?", answer: "Targeting based on user actions and behavior patterns" },
      { question: "What is personalization?", answer: "Tailoring experiences to individual users based on data" },
      { question: "What is AI marketing?", answer: "Using AI for automation, prediction, and optimization" },
      { question: "What is programmatic ads?", answer: "Automated ad buying using real-time algorithmic bidding" },
      { question: "What is data-driven marketing?", answer: "Making decisions based on data, not assumptions" },
      { question: "What is predictive analytics?", answer: "Forecasting future behavior using historical data and AI" },
      { question: "What is customer journey mapping?", answer: "Visualizing every touchpoint from discovery to advocacy" },
      { question: "What is zero-party data?", answer: "Data customers intentionally and proactively share" },
      { question: "What is first-party data?", answer: "Data collected directly from your own audience" },
      { question: "What is brand recall?", answer: "How easily people remember your brand unprompted" },
      { question: "What is brand loyalty?", answer: "Repeat preference and purchasing from the same brand" },
      { question: "What is emotional branding?", answer: "Creating deep emotional connections with customers" },
      { question: "What is storytelling marketing?", answer: "Narrative-driven campaigns that engage through stories" },
      { question: "What is a growth loop?", answer: "Continuous cycle where output feeds the next input" },
    ],
    caseStudies: [
      {
        title: "Netflix — Personalization at Scale",
        brand: "Netflix",
        challenge: "Keeping 230M+ subscribers engaged with relevant content from a library of thousands of titles.",
        strategy: "Built an AI-powered recommendation engine that analyzes viewing history, time of day, device, and even how long you hover over thumbnails. Created 2,000+ 'taste communities.' Even the thumbnail artwork is personalized — the same movie shows different images to different users based on their preferences.",
        results: "80% of content watched comes from recommendations. Saved $1B+ per year in customer retention. Reduced churn to industry-leading levels. Personalization became their core competitive advantage.",
        takeaway: "Data-driven personalization isn't a nice-to-have — it's a competitive moat. The more you understand your users' behavior, the better you can serve them and the harder it is for competitors to replicate.",
      },
      {
        title: "Tesla — Zero Ad Budget, Maximum Brand",
        brand: "Tesla",
        challenge: "Launching an electric car company with $0 traditional advertising budget against automakers spending billions on ads.",
        strategy: "Elon Musk became the brand's media channel — every tweet was a product launch. Used storytelling and spectacle (launching a car into space). Built scarcity through waitlists. Turned every owner into a brand evangelist through referral programs. PR stunts replaced TV ads. Product itself was the marketing.",
        results: "$0 spent on traditional advertising. Became the most valuable automaker globally ($800B+ market cap). Waitlists of 400K+ for new models. Dominated electric vehicle market share. Brand recognition rivals century-old automakers.",
        takeaway: "If your product is remarkable enough, it markets itself. Invest in making something worth talking about, build community around your mission, and let your customers be your megaphone.",
      },
      {
        title: "Sephora — Omnichannel Data Mastery",
        brand: "Sephora",
        challenge: "Bridging online and offline beauty retail while competing with Amazon and DTC brands.",
        strategy: "Built the Beauty Insider loyalty program collecting zero-party data (skin type, preferences, concerns). Used AI for virtual try-on (Visual Artist app). Connected in-store behavior with online profiles. Sent hyper-personalized recommendations based on purchase history AND browsing behavior. Trained store associates to access customer profiles for personalized service.",
        results: "Beauty Insider has 34M+ members who spend 15x more than non-members. App has 100M+ virtual try-ons. 80% of transactions come from loyalty members. Successfully competed against Amazon in beauty. Digital sales grew 100%+ during pandemic.",
        takeaway: "First-party and zero-party data are your most valuable assets. When you know your customer deeply, every touchpoint becomes personalized, and personalization drives loyalty that competitors can't steal.",
      },
    ],
    quiz: [
      { q: "What % of Amazon's revenue comes from product recommendations?", options: ["5%", "15%", "35%", "50%"], correct: 2 },
      { q: "What type of data do customers intentionally share?", options: ["Third-party data", "First-party data", "Zero-party data", "Cookie data"], correct: 2 },
      { q: "What % of Netflix content watched comes from recommendations?", options: ["30%", "50%", "80%", "95%"], correct: 2 },
      { q: "Programmatic ads use what to determine ad placement?", options: ["Manual selection", "Real-time bidding algorithms", "Random assignment", "Email lists"], correct: 1 },
      { q: "People buy with ___ and justify with ___.", options: ["Logic, emotion", "Emotion, logic", "Data, intuition", "Price, quality"], correct: 1 },
    ],
  },
  {
    id: "brand-product",
    title: "Brand & Product Marketing",
    description: "Brand Manager, Product Marketing Manager, Category Manager",
    notes: `Brand and product marketing roles sit at the intersection of strategy, creative, and commercial results. These professionals own how a product is perceived, positioned, and sold.

**Brand Manager:**
• Owns the brand identity — visual, verbal, and emotional.
• Develops brand guidelines, messaging frameworks, and positioning statements.
• Manages brand health metrics: awareness, consideration, preference, NPS.
• Protects brand consistency across all touchpoints (ads, packaging, social, retail).
• Works cross-functionally with sales, product, and creative teams.

**Product Marketing Manager:**
• Bridges the gap between Product and Sales/Marketing teams.
• Owns go-to-market (GTM) strategy: positioning, messaging, launch plans.
• Creates sales enablement materials (decks, one-pagers, battle cards).
• Conducts competitive analysis and market research.
• Defines target personas and ideal customer profiles (ICPs).

**Category Manager (E-commerce):**
• Owns a product category's P&L (revenue, margin, growth).
• Manages assortment planning, pricing strategy, and promotional calendars.
• Analyzes market trends and consumer behavior to optimize category performance.
• Works with merchandising, supply chain, and marketing teams.
• Key metrics: category share, average order value, sell-through rate.`,
    terms: [
      { question: "What does a Brand Manager own?", answer: "Brand identity, guidelines, positioning, and health metrics across all touchpoints" },
      { question: "What is a GTM strategy?", answer: "Go-to-market plan covering positioning, messaging, and launch execution" },
      { question: "What is NPS?", answer: "Net Promoter Score — measures customer loyalty and likelihood to recommend" },
      { question: "What are battle cards?", answer: "Sales enablement docs comparing your product vs competitors" },
      { question: "What is assortment planning?", answer: "Selecting the right mix of products to maximize category sales" },
      { question: "What is sell-through rate?", answer: "% of inventory sold in a given period" },
      { question: "What is brand equity?", answer: "Commercial value derived from consumer perception of a brand" },
      { question: "What is ICP?", answer: "Ideal Customer Profile — the perfect-fit customer for your product" },
      { question: "What is product positioning?", answer: "How your product is perceived relative to competitors in buyers' minds" },
      { question: "What is competitive analysis?", answer: "Systematic evaluation of competitors' strengths, weaknesses, and strategies" },
    ],
    caseStudies: [
      {
        title: "Nike — Brand Management Excellence",
        brand: "Nike",
        challenge: "Maintaining brand relevance across generations while competing with Adidas and New Balance resurgence.",
        strategy: "Invested in emotional storytelling ('Just Do It' evolved into social justice campaigns with Colin Kaepernick). Brand managers ensured consistency from flagship stores to Nike App to social media. DTC shift gave them full control of brand experience.",
        results: "Revenue grew to $51B+. Brand valued at $53B. The Kaepernick ad drove $6B in brand value increase despite initial controversy. Nike App became their top revenue channel.",
        takeaway: "Great brand management means taking bold stands that align with your values. Consistency + courage = brand love.",
      },
      {
        title: "Slack — Product Marketing That Built a Category",
        brand: "Slack",
        challenge: "Launching a workplace messaging tool when email was the entrenched default and nobody was searching for 'team chat software.'",
        strategy: "Product marketing positioned Slack not as chat, but as 'where work happens.' Created the concept of replacing email. Sales enablement focused on bottom-up adoption — showing teams value before pitching executives. Competitive battle cards helped sales win against Microsoft Teams.",
        results: "Created an entirely new software category. 750K+ organizations adopted Slack. $27.7B acquisition by Salesforce. 'Slack' became a verb.",
        takeaway: "The best product marketing doesn't sell features — it creates new categories and changes how people think about problems.",
      },
      {
        title: "Amazon — Category Management at Scale",
        brand: "Amazon",
        challenge: "Managing millions of products across thousands of categories while maintaining profitability and customer satisfaction.",
        strategy: "Category managers use data-driven 'flywheel' approach: lower prices → more customers → more sellers → better selection → lower costs. Each category has its own P&L owner who optimizes assortment, pricing, and vendor negotiations. AI-powered demand forecasting and dynamic pricing.",
        results: "60%+ of US e-commerce market share. 350M+ products listed. Category management drives $500B+ in annual revenue. Prime membership retention at 90%+.",
        takeaway: "Category management is about owning the full P&L and using data to make every decision — from which products to stock to how to price them.",
      },
    ],
    quiz: [
      { q: "A Product Marketing Manager primarily bridges which two teams?", options: ["Finance & Legal", "Product & Sales/Marketing", "HR & Engineering", "Design & Support"], correct: 1 },
      { q: "What is the key metric a Category Manager owns?", options: ["Social followers", "Employee satisfaction", "Category P&L", "Website traffic"], correct: 2 },
      { q: "Brand health is measured by which of these?", options: ["Server uptime", "Awareness, consideration, NPS", "Number of employees", "Office locations"], correct: 1 },
      { q: "What does GTM stand for?", options: ["General Target Market", "Go-To-Market", "Growth Through Marketing", "Global Trade Management"], correct: 1 },
      { q: "Sell-through rate measures what?", options: ["Employee turnover", "% of inventory sold", "Ad click rate", "Email open rate"], correct: 1 },
    ],
  },
  {
    id: "sales-leadership",
    title: "Sales & Account Management",
    description: "Sales Manager, KAM, Territory Sales, Inside Sales, Retail Sales",
    notes: `Sales leadership roles focus on revenue generation, team management, and customer relationships. These positions are critical in both B2B and B2C environments.

**Sales Manager:**
• Leads and coaches a sales team to hit revenue targets.
• Builds sales processes, pipeline management, and forecasting models.
• Sets quotas, territories, and incentive structures.
• Key metrics: revenue, quota attainment, win rate, average deal size, sales cycle length.

**Key Account Manager (KAM):**
• Manages relationships with the company's most valuable clients (top 10-20% that drive 80% of revenue).
• Creates account growth plans: upsell, cross-sell, and retention strategies.
• Acts as the client's internal advocate — coordinates across product, support, and delivery teams.
• Measures: account revenue growth, retention rate, customer satisfaction (CSAT), share of wallet.

**Territory Sales Manager:**
• Owns a geographic region's sales performance.
• Manages field reps, distributor relationships, and regional marketing.
• Adapts national strategy to local market conditions.

**Inside Sales Manager (SaaS):**
• Manages remote/phone/video-based sales teams.
• Oversees SDR (Sales Development Reps) and AE (Account Executive) pipelines.
• Optimizes outbound sequences, demo-to-close ratios, and MRR growth.
• Key SaaS metrics: MRR, ARR, churn, expansion revenue, CAC payback period.

**Retail Sales Head:**
• Manages in-store sales teams and performance across multiple locations.
• Owns revenue per square foot, conversion rate, and average transaction value.
• Designs visual merchandising, staff training, and customer experience programs.`,
    terms: [
      { question: "What is pipeline management?", answer: "Tracking and managing deals through each stage of the sales process" },
      { question: "What is quota attainment?", answer: "% of sales target actually achieved by a rep or team" },
      { question: "What is a KAM?", answer: "Key Account Manager — manages top strategic client relationships" },
      { question: "What is share of wallet?", answer: "% of a client's total spend in your category that goes to you" },
      { question: "What is MRR?", answer: "Monthly Recurring Revenue — predictable monthly income from subscriptions" },
      { question: "What is ARR?", answer: "Annual Recurring Revenue — MRR × 12" },
      { question: "What is an SDR?", answer: "Sales Development Rep — focuses on outbound prospecting and qualifying leads" },
      { question: "What is an AE?", answer: "Account Executive — handles demos, negotiations, and closing deals" },
      { question: "What is CAC payback period?", answer: "Time it takes for a customer's revenue to cover their acquisition cost" },
      { question: "What is revenue per square foot?", answer: "Retail metric: total revenue divided by store floor space" },
    ],
    caseStudies: [
      {
        title: "Salesforce — Building the Sales Machine",
        brand: "Salesforce",
        challenge: "Scaling a B2B SaaS sales organization from startup to enterprise without losing efficiency.",
        strategy: "Pioneered the SDR → AE → CSM model that became the SaaS industry standard. Built Trailhead for sales training at scale. Used their own CRM to track every metric obsessively. Territory planning based on TAM (Total Addressable Market) analysis. Multi-tier pricing for SMB through Enterprise.",
        results: "$31B+ annual revenue. 150K+ customers. Created the modern SaaS sales playbook. Became the world's #1 CRM. Sales team of 30K+ reps operates like a machine.",
        takeaway: "Scalable sales isn't about hiring more reps — it's about building repeatable processes, clear handoffs, and relentless measurement.",
      },
      {
        title: "Costco — Retail Sales Through Membership",
        brand: "Costco",
        challenge: "Competing against Walmart and Amazon on price while maintaining profitability.",
        strategy: "Membership model creates upfront revenue and loyalty. Limited SKUs (3,700 vs Walmart's 120,000) means better negotiation power. Treasure hunt merchandising drives repeat visits. Employee investment (highest retail wages) reduces turnover and improves service. Kirkland Signature private label captures margin.",
        results: "$240B+ annual revenue. 120M+ cardholders. 90%+ membership renewal rate. Higher revenue per square foot than any competitor. Stock up 500%+ over 10 years.",
        takeaway: "Retail sales success comes from the business model, not just selling harder. Membership creates loyalty, and limited selection creates urgency.",
      },
      {
        title: "HubSpot — Inside Sales at Scale",
        brand: "HubSpot",
        challenge: "Selling complex marketing/sales software to SMBs who couldn't afford enterprise solutions.",
        strategy: "Built a high-velocity inside sales model: inbound leads from content → SDRs qualify → AEs demo and close → CSMs onboard. Free CRM as top-of-funnel. Transparent pricing online. Sales team trained extensively on consultative selling — help first, sell second.",
        results: "$1.7B+ revenue. 150K+ customers in 120+ countries. Average deal closes in under 30 days for SMB. Created the 'inbound sales' methodology adopted by thousands of companies.",
        takeaway: "Inside sales wins when you combine great inbound lead gen with consultative selling. Help your prospects solve problems, and closing becomes natural.",
      },
    ],
    quiz: [
      { q: "What does KAM stand for?", options: ["Key Analytics Manager", "Key Account Manager", "Knowledge Asset Management", "Key Advertising Metric"], correct: 1 },
      { q: "In SaaS, what is the SDR → AE handoff?", options: ["Design to development", "Prospect qualification to deal closing", "Marketing to finance", "Support to billing"], correct: 1 },
      { q: "MRR × 12 equals what?", options: ["LTV", "CAC", "ARR", "ROAS"], correct: 2 },
      { q: "Share of wallet measures what?", options: ["Your market cap", "% of client's spend going to you", "Employee compensation", "Ad spend efficiency"], correct: 1 },
      { q: "Costco's membership renewal rate is approximately?", options: ["50%", "70%", "90%+", "100%"], correct: 2 },
    ],
  },
  {
    id: "growth-performance",
    title: "Growth & Performance Marketing",
    description: "Growth Marketing Manager, Performance Marketing Manager, Digital Marketing Manager",
    notes: `Growth and performance marketing roles are the engine of modern customer acquisition. These roles are deeply data-driven and focused on measurable results.

**Growth Marketing Manager:**
• Owns the entire acquisition funnel from awareness to activation to revenue.
• Runs rapid experiments (20-50/month) across channels, landing pages, pricing, and messaging.
• Focuses on finding scalable, repeatable growth levers.
• Key frameworks: AARRR (pirate metrics), ICE scoring for experiment prioritization, North Star Metric.
• Works across product, engineering, data, and marketing teams.

**Performance Marketing Manager:**
• Manages paid media channels: Google Ads, Meta Ads, LinkedIn Ads, TikTok Ads, programmatic.
• Owns ROAS, CPA, and CAC targets across all paid channels.
• Builds and optimizes campaign structures, audiences, and creative testing frameworks.
• Manages significant ad budgets ($50K-$10M+/month).
• Key skills: bid strategy optimization, attribution modeling, creative analytics, media mix modeling.

**Digital Marketing Manager:**
• Oversees all digital channels: paid, organic, email, social, content, and website.
• Creates integrated digital strategies that align channels toward business goals.
• Manages a team of channel specialists (SEO, PPC, email, social).
• Owns the marketing tech stack: analytics, automation, CRM, CMS.
• Reports on digital ROI and presents recommendations to leadership.

**Key Metrics Across Roles:**
• **CPA (Cost Per Acquisition)** — Total cost to acquire one customer through a specific channel.
• **Attribution** — Understanding which touchpoints led to a conversion. Models: last-click, first-click, linear, time-decay, data-driven.
• **Media Mix** — How budget is allocated across channels for optimal ROI.
• **North Star Metric** — The one metric that best captures your product's core value (e.g., Airbnb = nights booked).`,
    terms: [
      { question: "What is growth marketing?", answer: "Data-driven experimentation across the full funnel to find scalable growth" },
      { question: "What is performance marketing?", answer: "Paid media management focused on measurable ROI and ROAS targets" },
      { question: "What is CPA?", answer: "Cost Per Acquisition — total cost to acquire one customer" },
      { question: "What is attribution modeling?", answer: "Determining which marketing touchpoints contributed to a conversion" },
      { question: "What is ICE scoring?", answer: "Impact, Confidence, Ease — framework to prioritize growth experiments" },
      { question: "What is North Star Metric?", answer: "The single metric that best captures your product's core value delivery" },
      { question: "What is media mix modeling?", answer: "Statistical analysis to determine optimal budget allocation across channels" },
      { question: "What is bid strategy?", answer: "Automated rules for how much to bid on ad placements" },
      { question: "What is creative testing?", answer: "Systematically testing ad creatives (images, copy, video) to find winners" },
      { question: "What is a marketing tech stack?", answer: "The set of tools used for analytics, automation, CRM, ads, and content" },
    ],
    caseStudies: [
      {
        title: "Uber — Growth Marketing Playbook",
        brand: "Uber",
        challenge: "Launching a ride-hailing service city by city in a market that didn't exist yet.",
        strategy: "Growth team ran hyper-local experiments in each new city: free ride credits for first-timers, referral bonuses for both riders and drivers. Geo-targeted Facebook ads. Strategic event marketing (concerts, sports games). Supply-side growth: signing up drivers first to ensure availability. Data-driven pricing (surge pricing balanced supply/demand).",
        results: "Expanded to 900+ cities in 6 years. 130M+ monthly active users. Referral program drove 50%+ of new rider acquisition in early cities. Created a new $100B+ industry.",
        takeaway: "Growth marketing is about systematic experimentation at speed. Test locally, find what works, then scale globally. Both supply and demand sides need growth strategies.",
      },
      {
        title: "Airbnb — Performance Marketing Mastery",
        brand: "Airbnb",
        challenge: "Scaling paid acquisition profitably while competing with Booking.com's $5B+ annual ad spend.",
        strategy: "Built an in-house performance marketing team of 100+. Created millions of landing pages optimized for long-tail search queries (e.g., 'pet-friendly cabin near Lake Tahoe'). Dynamic ad creative personalized by destination, dates, and user behavior. Sophisticated attribution model tracking the full journey from first click to booking.",
        results: "$8.4B annual revenue. Reduced reliance on paid channels from 50%+ to ~20% of bookings through brand investment. Performance campaigns maintain 5:1+ ROAS. Organic + brand channels now drive majority of bookings.",
        takeaway: "The best performance marketers don't just optimize ads — they build landing page ecosystems and attribution models that make every dollar work harder.",
      },
      {
        title: "Revolut — Digital-First Growth Engine",
        brand: "Revolut",
        challenge: "Growing a fintech challenger bank against established banks with massive brand awareness.",
        strategy: "Referral program with metal card waitlists created urgency. Viral social media content about hidden bank fees. Performance marketing across Meta and Google targeting travelers and expats. In-app referral mechanics made sharing seamless. Growth team ran 100+ experiments per quarter.",
        results: "35M+ customers across 35 countries. Grew faster than any European fintech. Referrals drove 60%+ of new signups. Valued at $33B. Lowest CAC in the fintech industry.",
        takeaway: "Combine viral referral mechanics with targeted performance marketing and rapid experimentation. Make your product's value proposition so clear that users want to share it.",
      },
    ],
    quiz: [
      { q: "How many experiments do growth teams typically run monthly?", options: ["1-5", "5-10", "20-50", "100+"], correct: 2 },
      { q: "What does ROAS stand for?", options: ["Rate Of Ad Success", "Return On Ad Spend", "Revenue Over Average Sales", "Reach Of Audience Segments"], correct: 1 },
      { q: "Which attribution model gives equal credit to all touchpoints?", options: ["Last-click", "First-click", "Linear", "Time-decay"], correct: 2 },
      { q: "A Performance Marketing Manager typically manages budgets of?", options: ["$100-$500/month", "$1K-$5K/month", "$50K-$10M+/month", "No budget"], correct: 2 },
      { q: "ICE stands for?", options: ["Innovation, Cost, Execution", "Impact, Confidence, Ease", "Insight, Creativity, Efficiency", "Input, Conversion, Exit"], correct: 1 },
    ],
  },
  {
    id: "analytics-crm",
    title: "Analytics & CRM",
    description: "Marketing Analytics Manager, CRM Manager",
    notes: `Analytics and CRM roles are the data backbone of modern marketing. These professionals turn raw data into actionable insights and manage the systems that power customer relationships.

**Marketing Analytics Manager:**
• Owns marketing measurement: dashboards, attribution, forecasting, and reporting.
• Builds data models to quantify marketing impact on revenue.
• Conducts deep-dive analyses: cohort analysis, customer segmentation, incrementality testing.
• Partners with data engineering to build marketing data infrastructure.
• Tools: Google Analytics 4, Looker/Tableau, SQL, Python/R, BigQuery, dbt.

**CRM Manager:**
• Manages the Customer Relationship Management system and all customer communication flows.
• Designs lifecycle marketing: onboarding → engagement → retention → win-back sequences.
• Segments customer databases for personalized messaging.
• Owns email, SMS, push notification, and in-app messaging channels.
• Measures: open rates, click rates, conversion rates, revenue per email, list health, deliverability.

**Key Analytics Concepts:**
• **Cohort Analysis** — Grouping users by acquisition date to track behavior over time (e.g., "Users who signed up in January" — what % are still active in month 3?).
• **Incrementality Testing** — Measuring the TRUE impact of marketing by comparing exposed vs. unexposed groups (holdout tests).
• **Customer Segmentation** — RFM (Recency, Frequency, Monetary) analysis to group customers by value and behavior.
• **Marketing Mix Modeling (MMM)** — Statistical models to determine which channels drive the most incremental revenue.
• **Lifecycle Marketing** — Mapping customer stages and automating communications for each stage.
• **Deliverability** — Getting your emails into inboxes, not spam folders. Depends on sender reputation, authentication (SPF, DKIM, DMARC), and list hygiene.`,
    terms: [
      { question: "What is cohort analysis?", answer: "Tracking groups of users acquired at the same time to analyze behavior patterns" },
      { question: "What is incrementality testing?", answer: "Measuring true marketing impact by comparing exposed vs. unexposed groups" },
      { question: "What is RFM analysis?", answer: "Recency, Frequency, Monetary — segmenting customers by value and behavior" },
      { question: "What is lifecycle marketing?", answer: "Automated communication flows for each stage of the customer journey" },
      { question: "What is deliverability?", answer: "Rate at which emails reach inbox vs spam, based on sender reputation" },
      { question: "What is SPF?", answer: "Sender Policy Framework — email authentication to prevent spoofing" },
      { question: "What is a holdout test?", answer: "Keeping a control group unexposed to marketing to measure true impact" },
      { question: "What is marketing mix modeling?", answer: "Statistical models to determine optimal channel budget allocation" },
      { question: "What is GA4?", answer: "Google Analytics 4 — event-based analytics platform for web and app" },
      { question: "What is a data pipeline?", answer: "Automated flow of data from source systems to analytics/reporting tools" },
    ],
    caseStudies: [
      {
        title: "Starbucks — CRM & Loyalty Mastery",
        brand: "Starbucks",
        challenge: "Driving repeat purchases and increasing average transaction value in a commoditized coffee market.",
        strategy: "Built the Starbucks Rewards app — a CRM powerhouse. Personalized offers based on purchase history (your favorite drink, time of day, location). Gamified loyalty: stars, tiers, challenges. Push notifications timed to individual habits. Used CRM data to inform menu innovation and store placement.",
        results: "30M+ active US rewards members. Loyalty members drive 55% of US revenue. Mobile orders = 26% of transactions. Personalized offers have 3x higher redemption than generic ones. App is the 2nd most-used mobile payments platform in the US.",
        takeaway: "CRM isn't just email — it's an ecosystem of personalized touchpoints. When you know your customer's habits, you can serve them before they even ask.",
      },
      {
        title: "Spotify — Analytics-Driven Personalization",
        brand: "Spotify",
        challenge: "Keeping 600M+ users engaged and converting free users to paid subscribers.",
        strategy: "Analytics team built algorithms analyzing 4B+ playlists and listening behaviors. Created Discover Weekly (personalized playlist), Release Radar, and Spotify Wrapped. Used cohort analysis to identify churn signals (skip rate, session length decline). Incrementality testing on every new feature. Data informed artist recommendations, ad targeting, and pricing experiments.",
        results: "Discover Weekly has 40M+ listeners every Monday. Wrapped generates 60M+ social shares annually. Free-to-paid conversion rate of 40%+ (industry-leading). Analytics directly responsible for reducing churn by 25%.",
        takeaway: "Analytics isn't about dashboards — it's about turning data into product experiences. Every data point should lead to an action that improves the user's experience.",
      },
      {
        title: "Sephora — CRM Segmentation Excellence",
        brand: "Sephora",
        challenge: "Personalizing communication for 34M+ Beauty Insider members with vastly different preferences.",
        strategy: "CRM team built 100+ customer segments based on RFM, product preferences, skin type, and engagement level. Each segment receives different email cadences, product recommendations, and offers. Loyalty tiers (Insider → VIB → Rouge) create aspiration. Birthday gifts and early access drive emotional connection. Win-back campaigns target lapsed members with personalized incentives.",
        results: "Beauty Insider members spend 15x more than non-members. Email revenue per send is 3x industry average. Win-back campaigns recover 20%+ of lapsed members. 80% of transactions from loyalty members.",
        takeaway: "The power of CRM is in segmentation depth. The more precisely you segment, the more relevant your messaging, and relevance drives revenue.",
      },
    ],
    quiz: [
      { q: "RFM stands for?", options: ["Rate, Frequency, Market", "Recency, Frequency, Monetary", "Reach, Funnel, Metric", "Revenue, Forecast, Model"], correct: 1 },
      { q: "What is the purpose of a holdout test?", options: ["Test website speed", "Measure true marketing impact", "Check email formatting", "Train new employees"], correct: 1 },
      { q: "Starbucks Rewards members drive what % of US revenue?", options: ["20%", "35%", "55%", "80%"], correct: 2 },
      { q: "Which email authentication protocol prevents spoofing?", options: ["HTTP", "SPF", "CSS", "API"], correct: 1 },
      { q: "Cohort analysis groups users by what?", options: ["Location", "Acquisition date/time period", "Device type", "Company size"], correct: 1 },
    ],
  },
  {
    id: "business-dev",
    title: "Business Development & Leadership",
    description: "Business Development Manager, CMO, Marketing Leadership",
    notes: `Business development and executive marketing roles require strategic thinking, relationship building, and P&L ownership. These roles define company direction and growth.

**Business Development Manager:**
• Identifies and pursues new revenue opportunities: partnerships, new markets, strategic accounts.
• Builds relationships with potential partners, distributors, and enterprise clients.
• Creates proposals, negotiates deals, and manages the BD pipeline.
• Works at the intersection of sales, marketing, and strategy.
• Key skills: networking, negotiation, market analysis, proposal writing, relationship management.

**Chief Marketing Officer (CMO):**
• Owns the entire marketing function and reports to CEO/board.
• Sets marketing vision, brand strategy, and growth targets.
• Manages multi-million dollar budgets across all channels and teams.
• Drives revenue through brand, demand gen, product marketing, and partnerships.
• Responsible for marketing P&L, team building, and organizational design.
• Key CMO metrics: revenue contribution, brand equity, CAC efficiency, market share, team performance.

**Leadership Skills for Marketing Executives:**
• **Strategic Planning** — Setting 1-3 year marketing roadmaps aligned with business objectives.
• **P&L Ownership** — Understanding revenue, costs, margins, and being accountable for financial results.
• **Stakeholder Management** — Communicating with board, investors, C-suite peers, and teams.
• **Team Building** — Hiring, developing, and retaining top marketing talent.
• **Executive Communication** — Board-level presentations, investor updates, and crisis management.
• **Market Expansion** — Identifying new geographies, segments, and products for growth.
• **Martech Strategy** — Building the right technology stack to scale marketing operations.
• **AI & Innovation** — Leveraging emerging technologies for competitive advantage.`,
    terms: [
      { question: "What is business development?", answer: "Identifying and pursuing new revenue opportunities through partnerships and market expansion" },
      { question: "What does a CMO own?", answer: "Entire marketing function: brand, demand gen, budget, team, and revenue contribution" },
      { question: "What is P&L ownership?", answer: "Accountability for profit and loss — revenue, costs, and margins" },
      { question: "What is stakeholder management?", answer: "Communicating effectively with board, investors, executives, and teams" },
      { question: "What is a BD pipeline?", answer: "Tracked list of potential partnerships and deals at various stages" },
      { question: "What is market expansion?", answer: "Entering new geographies, customer segments, or product categories" },
      { question: "What is organizational design?", answer: "Structuring teams and roles for maximum efficiency and output" },
      { question: "What is executive communication?", answer: "Board presentations, investor updates, and strategic narratives" },
      { question: "What is martech?", answer: "Marketing technology — the tools and platforms powering marketing operations" },
      { question: "What is revenue contribution?", answer: "% of company revenue directly attributable to marketing efforts" },
    ],
    caseStudies: [
      {
        title: "Stripe — BD That Built an Ecosystem",
        brand: "Stripe",
        challenge: "Growing a payments platform in a market dominated by PayPal and traditional payment processors.",
        strategy: "BD team focused on developer partnerships — made Stripe the default for every startup. Strategic integrations with Shopify, Squarespace, and every major platform. Partnership-led growth: every new platform integration brought thousands of merchants automatically. Enterprise BD team landed deals with Amazon, Google, and Salesforce.",
        results: "$95B valuation. Processes $1T+ in payments annually. Powers payments for 80%+ of Fortune 500. Partners with every major tech platform. BD-driven growth made paid acquisition almost unnecessary.",
        takeaway: "Business development is about building ecosystems, not just closing deals. When your product becomes infrastructure that others build on, growth becomes exponential and self-sustaining.",
      },
      {
        title: "Apple — CMO-Level Brand Strategy (Phil Schiller Era)",
        brand: "Apple",
        challenge: "Maintaining premium brand positioning while expanding into new categories (Watch, Services, AR).",
        strategy: "CMO Phil Schiller owned the entire narrative: product launches were theatrical events watched by millions. Marketing strategy unified hardware, software, and services under one emotional brand story. 'Shot on iPhone' campaign turned customers into advertisers. Controlled every detail: ad creative, retail experience, packaging, keynote presentations.",
        results: "Apple became world's most valuable brand ($880B+ brand value). Services revenue grew to $85B+. 'Shot on iPhone' became the most awarded campaign in advertising history. Every product launch generates $100M+ in earned media.",
        takeaway: "A great CMO doesn't just run marketing — they architect the entire brand experience. From product design to retail to advertising, every touchpoint tells one cohesive story.",
      },
      {
        title: "Shopify — From BD to Platform Dominance",
        brand: "Shopify",
        challenge: "Competing against Amazon, WooCommerce, and BigCommerce for e-commerce market share.",
        strategy: "BD strategy: build an app ecosystem (8,000+ apps) that makes Shopify indispensable. Partner program turned agencies and developers into a sales force of 100K+ partners. Strategic BD deals: Shopify Payments (powered by Stripe), Shop Pay (accepted everywhere), TikTok/Instagram/Google integrations. CMO-level brand investment: 'Let's Make You a Business' campaign targeted aspiring entrepreneurs.",
        results: "Powers 10%+ of all US e-commerce. 4.5M+ merchants. Partner ecosystem drives 40%+ of merchant acquisition. $7B+ annual revenue. Stock grew 5,000%+ from IPO.",
        takeaway: "The best business development creates platforms, not just products. When partners grow because of you, they bring customers to you. That's the ultimate growth flywheel.",
      },
    ],
    quiz: [
      { q: "A CMO reports to whom?", options: ["Marketing Manager", "VP of Sales", "CEO/Board", "CTO"], correct: 2 },
      { q: "Business Development primarily focuses on?", options: ["Fixing bugs", "New revenue through partnerships & markets", "Employee training", "Office management"], correct: 1 },
      { q: "What is P&L?", options: ["Product & Launch", "Profit & Loss", "Planning & Logistics", "Performance & Learning"], correct: 1 },
      { q: "Stripe's BD strategy focused on?", options: ["TV advertising", "Developer partnerships & platform integrations", "Door-to-door sales", "Print media"], correct: 1 },
      { q: "A CMO's key metrics include?", options: ["Server uptime", "Revenue contribution & brand equity", "Code quality", "Office attendance"], correct: 1 },
    ],
  },
  {
    id: "certifications",
    title: "Certifications Roadmap (60-Day Plan)",
    description: "Free, employer-valued certifications & portfolio projects",
    notes: `A structured 8-week roadmap to earn 10–15 industry-recognized certifications employers in Kenya and internationally trust. Prioritizes FREE, high-ROI credentials first.

**Phase 1 — Foundation (Week 1–2):**
• **Google – Fundamentals of Digital Marketing** ⭐⭐⭐⭐⭐ — SEO, SEM, email, content, analytics, e-commerce.
• **HubSpot – Digital Marketing Certification** ⭐⭐⭐⭐⭐ — Inbound marketing, lead gen, customer journeys.
• **Meta Blueprint – Digital Marketing Associate** ⭐⭐⭐⭐⭐ — Facebook & Instagram advertising fundamentals.

**Phase 2 — Analytics & Measurement (Week 3):**
• **Google Analytics 4 (GA4)** ⭐⭐⭐⭐⭐ — Event tracking, conversions, attribution.
• **Google Ads Search** ⭐⭐⭐⭐⭐ — Bidding, Quality Score, ad copy.
• **Google Ads Display / Video** ⭐⭐⭐⭐☆ — Remarketing, YouTube Ads.

**Phase 3 — Paid Ads Specialist (Week 4):**
• **Meta Media Buying Professional** ⭐⭐⭐⭐⭐ — Advanced FB/IG advertising.
• **Meta Media Planning Professional** ⭐⭐⭐⭐☆ — Budget & campaign planning.

**Phase 4 — Email & Automation (Week 5):**
• HubSpot Email Marketing • HubSpot CRM • Klaviyo (e-commerce).

**Phase 5 — SEO & Content (Week 6):**
• HubSpot SEO • Coursera Content Marketing (UC Davis) • Google Search Console • Semrush SEO Fundamentals.

**Phase 6 — AI for Marketing (Week 7):**
• Google AI Essentials • Microsoft AI Skills Challenge • HubSpot AI for Marketers • Adobe Generative AI.

**Phase 7 — Advanced (Week 8):**
• LinkedIn Learning: Digital Marketing Specialist • Coursera Digital Marketing (UIUC, optional paid) • edX / Udemy Complete Digital Marketing.

**Essential Free Tools to Master:**
GA4, Google Ads, Google Tag Manager, Search Console, Looker Studio, Meta Business Suite, Meta Ads Manager, Canva, Adobe Express, Mailchimp, HubSpot CRM, Klaviyo, Semrush (Free), Ahrefs Webmaster Tools, WordPress, Shopify Basics.

**10 Portfolio Projects Employers Care About:**
1. Complete Meta Ads campaign  2. Google Search Ads campaign  3. Landing page  4. SEO audit for a real site  5. 30-day social content calendar  6. Email automation sequence  7. GA4 dashboard in Looker Studio  8. Monthly performance report  9. Digital strategy for a local business  10. Marketing portfolio site.

**Top Certifications by Employer Value:** Google Ads Search ⭐⭐⭐⭐⭐ · GA4 ⭐⭐⭐⭐⭐ · Meta Blueprint ⭐⭐⭐⭐⭐ · HubSpot Digital Marketing ⭐⭐⭐⭐⭐ · Meta Media Buying ⭐⭐⭐⭐⭐ · HubSpot SEO ⭐⭐⭐⭐☆ · Google AI Essentials ⭐⭐⭐⭐☆ · Google Tag Manager ⭐⭐⭐⭐☆ · Semrush SEO ⭐⭐⭐⭐☆ · HubSpot Email ⭐⭐⭐⭐☆.

By the end: 10–15 recognized certifications, tool fluency, and a portfolio that qualifies you for Digital Marketing Specialist, Performance, Growth, and Digital Marketing Manager roles.`,
    terms: [
      { question: "Which cert covers SEO, SEM, email, and analytics basics?", answer: "Google Fundamentals of Digital Marketing" },
      { question: "Best free cert for inbound marketing?", answer: "HubSpot Digital Marketing Certification" },
      { question: "Cert for Facebook & Instagram advertising?", answer: "Meta Blueprint – Digital Marketing Associate" },
      { question: "Which cert covers event tracking and attribution?", answer: "Google Analytics 4 (GA4) Certification" },
      { question: "Cert for bidding and Quality Score?", answer: "Google Ads Search Certification" },
      { question: "Advanced FB/IG advertising cert?", answer: "Meta Media Buying Professional" },
      { question: "Best cert for e-commerce email marketing?", answer: "Klaviyo Product Certification" },
      { question: "Free tool for tracking website search performance?", answer: "Google Search Console" },
      { question: "Free tool for building marketing dashboards?", answer: "Looker Studio" },
      { question: "Cert covering AI fundamentals from Google?", answer: "Google AI Essentials" },
      { question: "Tool used to deploy tracking pixels without code?", answer: "Google Tag Manager" },
      { question: "Free SEO cert with keyword & competitor tools?", answer: "Semrush SEO Fundamentals" },
      { question: "Portfolio project that proves paid-ads skill?", answer: "Complete Meta Ads or Google Search Ads campaign" },
      { question: "Portfolio project that proves analytics skill?", answer: "GA4 dashboard in Looker Studio" },
      { question: "How many certs by end of 60-day plan?", answer: "10–15 industry-recognized certifications" },
    ],
    caseStudies: [
      {
        title: "Junior Marketer → Performance Specialist in 90 Days",
        brand: "Career Path Example",
        challenge: "Fresh graduate with no paid experience trying to land a Digital Marketing Specialist role in Nairobi.",
        strategy: "Followed the 60-day roadmap: earned Google Fundamentals, HubSpot Digital Marketing, and Meta Blueprint in weeks 1–2, then GA4 and Google Ads Search by week 4. Built a live Meta Ads campaign for a local café ($50 test budget) and documented the results in a Looker Studio dashboard.",
        results: "10 certifications on LinkedIn in 8 weeks. Portfolio with 3 live campaigns and a GA4 dashboard. Landed a Performance Marketing role at 2x the entry-level salary — hired specifically because of the portfolio, not the certificates.",
        takeaway: "Certifications get you the interview. Portfolio projects with real numbers get you hired. Always pair every certification with a hands-on project you can screenshot.",
      },
      {
        title: "HubSpot Academy — Certification as Lead Gen",
        brand: "HubSpot",
        challenge: "Compete against Salesforce and legacy CRMs with a fraction of the sales team.",
        strategy: "Made all core certifications 100% free and highly respected. Marketers put 'HubSpot Certified' on LinkedIn → free brand exposure to millions. Certified users become power users, then recommend HubSpot at their companies.",
        results: "500,000+ certified professionals globally. HubSpot Academy became a top-10 marketing learning destination. Certified marketers convert to paying customers at 5x the rate of non-certified.",
        takeaway: "Free education is the highest-ROI marketing channel that exists. For learners, HubSpot certs are among the most recognized credentials — get them early.",
      },
      {
        title: "Google Skillshop — The Employer Standard",
        brand: "Google",
        challenge: "Ensure agencies and freelancers running Google Ads actually know what they're doing.",
        strategy: "Built Skillshop with free certifications for Ads Search, Display, Video, and GA4. Made certification a requirement for Google Partner agency status. Employers now filter candidates by 'Google Ads Certified' before reading the CV.",
        results: "Google Ads Search + GA4 are the #1 and #2 most-requested marketing certs in job postings globally. Certified marketers earn 15–25% more on average.",
        takeaway: "If you only have time for TWO certifications, make them Google Ads Search and GA4. They are the universal filter every recruiter uses.",
      },
    ],
    quiz: [
      { q: "Which certification should you complete FIRST in the roadmap?", options: ["Meta Media Buying", "Google Fundamentals of Digital Marketing", "Adobe Generative AI", "Klaviyo"], correct: 1 },
      { q: "Which two certs appear in almost every Digital Marketing job posting?", options: ["Canva + WordPress", "Google Ads Search + GA4", "Shopify + Klaviyo", "edX + Udemy"], correct: 1 },
      { q: "Klaviyo certification is especially valuable for which industry?", options: ["Banking", "E-commerce", "Government", "Healthcare"], correct: 1 },
      { q: "What matters MORE than certifications to employers?", options: ["Certificate count", "Portfolio projects with real results", "LinkedIn followers", "College GPA"], correct: 1 },
      { q: "By the end of the 60-day plan you should have how many certifications?", options: ["1–2", "3–5", "10–15", "50+"], correct: 2 },
    ],
  },
];

export const SECTIONS: Section[] = [...BASE_SECTIONS, ...SPECIALIZATION_SECTIONS];

export default function KnowledgeCenterView() {
  const [activeSection, setActiveSection] = useState<string>(SECTIONS[0].id);
  const [activeTab, setActiveTab] = useState<"notes" | "terms" | "case" | "quiz">("notes");
  const [quizAnswers, setQuizAnswers] = useLocalState<Record<string, number | null>>("cmo-kc-answers", {});
  const [revealedTerms, setRevealedTerms] = useLocalState<Record<string, boolean>>("cmo-kc-revealed", {});
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [quizHistory, setQuizHistory] = useCloudState<QuizAttempt[]>("cmo-quiz-history", []);
  const [progress, setProgress] = useCloudState<Record<string, CourseProgress>>("cmo-kc-progress", {});
  const [timeSpent, setTimeSpent] = useCloudState<Record<string, number>>("cmo-kc-time", {});
  const loggedRef = useRef<Set<string>>(new Set());

  // Accumulate study time on the active course (10s ticks, paused when tab hidden)
  useEffect(() => {
    const TICK = 10;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setTimeSpent((prev) => ({ ...prev, [activeSection]: (prev[activeSection] ?? 0) + TICK }));
    }, TICK * 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);


  const section = SECTIONS.find((s) => s.id === activeSection)!;
  const sectionProgress = progress[activeSection] ?? emptyProgress();
  const pct = courseCompletion(section, sectionProgress);

  const updateProgress = (id: string, fn: (p: CourseProgress) => CourseProgress) => {
    setProgress((prev) => {
      const current = prev[id] ?? emptyProgress();
      const next = fn({ ...current, terms: [...current.terms], cases: [...current.cases] });
      if (!next.startedAt) next.startedAt = new Date().toISOString();
      const sec = SECTIONS.find((s) => s.id === id)!;
      const done = courseCompletion(sec, next) >= 100;
      next.completedAt = done ? next.completedAt ?? new Date().toISOString() : undefined;
      return { ...prev, [id]: next };
    });
  };

  // Mark notes as read + case study viewed
  useEffect(() => {
    if (activeTab === "notes") updateProgress(activeSection, (p) => ({ ...p, notesRead: true }));
    if (activeTab === "case") {
      updateProgress(activeSection, (p) => ({ ...p, cases: p.cases.includes(activeCaseIdx) ? p.cases : [...p.cases, activeCaseIdx] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, activeSection, activeCaseIdx]);

  const overall = useMemo(() => {
    const total = SECTIONS.reduce((a, s) => a + courseCompletion(s, progress[s.id]), 0);
    return Math.round(total / SECTIONS.length);
  }, [progress]);


  const toggleTermReveal = (key: string, idx: number) => {
    setRevealedTerms((prev) => ({ ...prev, [key]: !prev[key] }));
    updateProgress(activeSection, (p) => ({ ...p, terms: p.terms.includes(idx) ? p.terms : [...p.terms, idx] }));
  };

  const selectQuizAnswer = (qIdx: number, optIdx: number) => {
    const key = `${activeSection}-${qIdx}`;
    if (quizAnswers[key] !== null && quizAnswers[key] !== undefined) return;
    setQuizAnswers((prev) => ({ ...prev, [key]: optIdx }));
  };

  const quizScore = section.quiz.reduce((acc, q, i) => {
    const key = `${activeSection}-${i}`;
    return acc + (quizAnswers[key] === q.correct ? 1 : 0);
  }, 0);
  const quizAttempted = section.quiz.filter((_, i) => quizAnswers[`${activeSection}-${i}`] !== undefined && quizAnswers[`${activeSection}-${i}`] !== null).length;

  // Log a quiz attempt once when fully answered
  useEffect(() => {
    if (quizAttempted !== section.quiz.length || section.quiz.length === 0) return;
    const answerKey = section.quiz.map((_, i) => quizAnswers[`${activeSection}-${i}`]).join("|");
    const logKey = `${activeSection}::${answerKey}`;
    if (loggedRef.current.has(logKey)) return;
    loggedRef.current.add(logKey);
    const wrongIdx = section.quiz.map((q, i) => (quizAnswers[`${activeSection}-${i}`] === q.correct ? -1 : i)).filter((i) => i >= 0);
    setQuizHistory([
      ...quizHistory,
      {
        id: crypto.randomUUID(),
        sectionId: activeSection,
        sectionTitle: section.title,
        score: quizScore,
        total: section.quiz.length,
        wrongIdx,
        at: new Date().toISOString(),
      },
    ]);
    updateProgress(activeSection, (p) => ({ ...p, quizBest: Math.max(p.quizBest, quizScore), quizTotal: section.quiz.length }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizAttempted, activeSection]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-display font-bold text-gradient-gold">Knowledge Center</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {SECTIONS.length} courses — notes, case studies & self-tests
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Overall progress</p>
          <p className="text-xl font-display font-bold text-primary">{overall}%</p>
        </div>
      </div>

      {/* Section selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {SECTIONS.map((s) => {
          const p = courseCompletion(s, progress[s.id]);
          return (
            <button
              key={s.id}
              onClick={() => { setActiveSection(s.id); setActiveTab("notes"); setActiveCaseIdx(0); }}
              className={cn(
                "shrink-0 flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap",
                activeSection === s.id
                  ? "gradient-gold text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {s.title}
              <span className={cn(
                "text-[10px] px-1.5 py-0.5 rounded-full",
                activeSection === s.id ? "bg-black/20" : p === 100 ? "bg-green-500/20 text-green-400" : p > 0 ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
              )}>
                {p === 100 ? "✓ 100%" : `${p}%`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Section header */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-5">
        <div className="flex items-center gap-3 mb-1">
          <BookOpen className="w-5 h-5 text-primary shrink-0" />
          <h3 className="font-display font-bold text-lg">{section.title}</h3>
          <span className={cn(
            "ml-auto text-[11px] px-2 py-0.5 rounded-full font-medium",
            pct === 100 ? "bg-green-500/20 text-green-400" : pct > 0 ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
          )}>
            {pct === 100 ? "Completed" : pct > 0 ? "In progress" : "Not started"}
          </span>
        </div>
        <p className="text-muted-foreground text-sm">{section.description}</p>
        <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
          <div className="h-full gradient-gold transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
          <span>{sectionProgress.notesRead ? "✓" : "○"} Notes</span>
          <span>{sectionProgress.terms.length}/{section.terms.length} flashcards</span>
          <span>{sectionProgress.cases.length}/{section.caseStudies.length} case studies</span>
          <span>Best quiz: {sectionProgress.quizBest}/{section.quiz.length}</span>
          <span className="ml-auto font-semibold text-primary">{pct}%</span>
        </div>
      </div>


      <CourseInsightsPanel />

      {/* Tab nav */}
      <div className="flex border-b border-border overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        {([
          { id: "notes", label: "📝 Notes" },
          { id: "terms", label: "📖 Flashcards" },
          { id: "case", label: `📊 Case Studies (${section.caseStudies.length})` },
          { id: "quiz", label: "🧠 Self-Test" },
        ] as { id: "notes" | "terms" | "case" | "quiz"; label: string }[]).map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-[1px]",
              activeTab === t.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-card border border-border rounded-xl p-5 sm:p-6">
        {activeTab === "notes" && (
          <div className="prose prose-sm prose-invert max-w-none">
            {section.notes.split("\n\n").map((paragraph, i) => (
              <div key={i} className="mb-4">
                {paragraph.split("\n").map((line, j) => {
                  if (line.startsWith("**") && line.endsWith("**")) {
                    return <h4 key={j} className="text-primary font-display font-bold mt-4 mb-2">{line.replace(/\*\*/g, "")}</h4>;
                  }
                  if (line.startsWith("• **")) {
                    const parts = line.replace("• **", "").split("**");
                    return (
                      <div key={j} className="flex gap-2 mb-2 ml-2">
                        <span className="text-primary mt-1">•</span>
                        <p className="text-sm">
                          <strong className="text-foreground">{parts[0]}</strong>
                          <span className="text-muted-foreground">{parts.slice(1).join("")}</span>
                        </p>
                      </div>
                    );
                  }
                  return <p key={j} className="text-sm text-muted-foreground leading-relaxed">{line}</p>;
                })}
              </div>
            ))}
          </div>
        )}

        {activeTab === "terms" && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground mb-4">Tap each card to reveal the answer. Test yourself!</p>
            {section.terms.map((term, i) => {
              const key = `${activeSection}-term-${i}`;
              const revealed = revealedTerms[key];
              return (
                <button
                  key={i}
                  onClick={() => toggleTermReveal(key, i)}
                  className="w-full text-left bg-secondary/50 hover:bg-secondary rounded-lg p-4 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{term.question}</span>
                    {revealed ? <EyeOff className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <Eye className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                  </div>
                  {revealed && (
                    <p className="text-sm text-primary mt-2 pt-2 border-t border-border">{term.answer}</p>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {activeTab === "case" && (
          <div className="space-y-5">
            {/* Case study selector */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {section.caseStudies.map((cs, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveCaseIdx(idx)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all",
                    activeCaseIdx === idx
                      ? "gradient-gold text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  {cs.brand}
                </button>
              ))}
            </div>
            {(() => {
              const cs = section.caseStudies[activeCaseIdx] || section.caseStudies[0];
              return (
                <>
                  <div>
                    <h4 className="font-display font-bold text-lg text-gradient-gold">{cs.title}</h4>
                    <span className="text-xs text-muted-foreground">Brand: {cs.brand}</span>
                  </div>
                  {([
                    { label: "🎯 Challenge", content: cs.challenge },
                    { label: "📋 Strategy", content: cs.strategy },
                    { label: "📈 Results", content: cs.results },
                    { label: "💡 Key Takeaway", content: cs.takeaway },
                  ]).map((block) => (
                    <div key={block.label} className="bg-secondary/30 rounded-lg p-4">
                      <p className="text-xs font-medium text-primary mb-1">{block.label}</p>
                      <p className="text-sm text-foreground leading-relaxed">{block.content}</p>
                    </div>
                  ))}
                </>
              );
            })()}
          </div>
        )}

        {activeTab === "quiz" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Answer all questions, then check your score.</p>
              {quizAttempted === section.quiz.length && (
                <div className={cn(
                  "px-3 py-1 rounded-full text-sm font-bold",
                  quizScore === section.quiz.length ? "bg-green-500/20 text-green-400" : quizScore >= section.quiz.length * 0.6 ? "bg-yellow-500/20 text-yellow-400" : "bg-red-500/20 text-red-400"
                )}>
                  {quizScore}/{section.quiz.length} correct
                </div>
              )}
            </div>
            {section.quiz.map((q, qIdx) => {
              const key = `${activeSection}-${qIdx}`;
              const answered = quizAnswers[key] !== undefined && quizAnswers[key] !== null;
              const selected = quizAnswers[key];
              return (
                <div key={qIdx} className="space-y-2">
                  <p className="text-sm font-medium">
                    <span className="text-primary mr-2">Q{qIdx + 1}.</span>
                    {q.q}
                  </p>
                  <div className="grid gap-1.5 ml-2">
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = optIdx === q.correct;
                      const isSelected = selected === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => selectQuizAnswer(qIdx, optIdx)}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-all",
                            !answered && "hover:bg-secondary",
                            answered && isCorrect && "bg-green-500/10 text-green-400",
                            answered && isSelected && !isCorrect && "bg-red-500/10 text-red-400",
                            !answered && "bg-secondary/30"
                          )}
                        >
                          {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />}
                          {answered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />}
                          {!answered && <div className="w-4 h-4 rounded-full border border-muted-foreground/40 flex-shrink-0" />}
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {quizAttempted > 0 && quizAttempted < section.quiz.length && (
              <p className="text-xs text-muted-foreground">Answer all {section.quiz.length} questions to see your final score.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
