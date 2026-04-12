import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, BookOpen, CheckCircle2, XCircle, Eye, EyeOff } from "lucide-react";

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
  caseStudy: CaseStudy;
  quiz: QuizQuestion[];
}

const SECTIONS: Section[] = [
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
    caseStudy: {
      title: "Dollar Shave Club — Disrupting with Positioning",
      brand: "Dollar Shave Club",
      challenge: "Competing against Gillette, a dominant player with 70% market share in razors.",
      strategy: "Positioned as the anti-Gillette: simple, affordable, delivered to your door. Used humor-driven video marketing ('Our Blades Are F***ing Great') to create viral awareness. Clear USP: quality razors at $1/month with no commitment.",
      results: "Launch video got 12M+ views in 48 hours. Acquired 12,000 customers in first 2 days. Grew to $200M+ revenue. Acquired by Unilever for $1 billion in 2016.",
      takeaway: "A clear value proposition and bold positioning can disrupt even the biggest incumbents. You don't need the biggest budget — you need the sharpest message.",
    },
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
    caseStudy: {
      title: "HubSpot — Inbound Marketing Mastery",
      brand: "HubSpot",
      challenge: "Competing in a crowded CRM/marketing software space against Salesforce and established players.",
      strategy: "Invented the term 'Inbound Marketing' and built an entire content ecosystem: blog (7M+ monthly visitors), free tools (Website Grader), certification courses, and an annual conference (INBOUND). SEO-driven content strategy targeting every marketing question imaginable.",
      results: "Grew from startup to $1.7B+ annual revenue. Blog generates millions in organic traffic monthly. HubSpot Academy has certified 500,000+ professionals. Became the go-to resource for marketing education.",
      takeaway: "Content marketing and SEO aren't just tactics — they can be your entire growth engine. Give value first, and customers will come to you.",
    },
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
    caseStudy: {
      title: "Duolingo — Chaotic TikTok Genius",
      brand: "Duolingo",
      challenge: "A language-learning app trying to stay relevant and attract Gen Z users in a crowded edtech market.",
      strategy: "Their TikTok team gave the Duolingo owl mascot a chaotic, unhinged personality. Posted trending audio, memes, and absurd content that had nothing (and everything) to do with language learning. Strong hook strategy, consistent posting (1-3x daily), and authentic engagement in comments.",
      results: "Grew from 50K to 8M+ TikTok followers. App downloads surged. Brand awareness skyrocketed among 18-25 demographic. Other brands started copying the 'unhinged brand' strategy.",
      takeaway: "Social media success comes from understanding the PLATFORM, not just your product. Adapt your brand voice to where your audience lives. Authenticity and entertainment beat polished corporate content.",
    },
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
    caseStudy: {
      title: "Dropbox — The Referral Growth Engine",
      brand: "Dropbox",
      challenge: "Competing against Google Drive and Microsoft in cloud storage with limited marketing budget.",
      strategy: "Built a viral referral loop: give 500MB free storage for every friend you invite (both parties get rewarded). Made sharing frictionless — one-click invite. Combined with freemium model (2GB free, upgrade for more).",
      results: "Referral program increased signups by 60%. Grew from 100K to 4M users in 15 months (3,900% growth). Reduced CAC dramatically compared to paid ads. Eventually reached 700M+ users.",
      takeaway: "The best growth comes from making your existing users your marketers. A well-designed referral loop with clear incentives can outperform any ad budget.",
    },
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
    caseStudy: {
      title: "Netflix — Personalization at Scale",
      brand: "Netflix",
      challenge: "Keeping 230M+ subscribers engaged with relevant content from a library of thousands of titles.",
      strategy: "Built an AI-powered recommendation engine that analyzes viewing history, time of day, device, and even how long you hover over thumbnails. Created 2,000+ 'taste communities.' Even the thumbnail artwork is personalized — the same movie shows different images to different users based on their preferences.",
      results: "80% of content watched comes from recommendations. Saved $1B+ per year in customer retention. Reduced churn to industry-leading levels. Personalization became their core competitive advantage.",
      takeaway: "Data-driven personalization isn't a nice-to-have — it's a competitive moat. The more you understand your users' behavior, the better you can serve them and the harder it is for competitors to replicate.",
    },
    quiz: [
      { q: "What % of Amazon's revenue comes from product recommendations?", options: ["5%", "15%", "35%", "50%"], correct: 2 },
      { q: "What type of data do customers intentionally share?", options: ["Third-party data", "First-party data", "Zero-party data", "Cookie data"], correct: 2 },
      { q: "What % of Netflix content watched comes from recommendations?", options: ["30%", "50%", "80%", "95%"], correct: 2 },
      { q: "Programmatic ads use what to determine ad placement?", options: ["Manual selection", "Real-time bidding algorithms", "Random assignment", "Email lists"], correct: 1 },
      { q: "People buy with ___ and justify with ___.", options: ["Logic, emotion", "Emotion, logic", "Data, intuition", "Price, quality"], correct: 1 },
    ],
  },
];

export default function KnowledgeCenterView() {
  const [activeSection, setActiveSection] = useState<string>(SECTIONS[0].id);
  const [activeTab, setActiveTab] = useState<"notes" | "terms" | "case" | "quiz">("notes");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number | null>>({});
  const [showAnswers, setShowAnswers] = useState<Record<string, boolean>>({});
  const [revealedTerms, setRevealedTerms] = useState<Record<string, boolean>>({});

  const section = SECTIONS.find((s) => s.id === activeSection)!;

  const toggleTermReveal = (key: string) => {
    setRevealedTerms((prev) => ({ ...prev, [key]: !prev[key] }));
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-gradient-gold">Knowledge Center</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Master digital marketing — notes, case studies & self-tests
        </p>
      </div>

      {/* Section selector */}
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => { setActiveSection(s.id); setActiveTab("notes"); }}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all",
              activeSection === s.id
                ? "gradient-gold text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            {s.title}
          </button>
        ))}
      </div>

      {/* Section header */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center gap-3 mb-1">
          <BookOpen className="w-5 h-5 text-primary" />
          <h3 className="font-display font-bold text-lg">{section.title}</h3>
        </div>
        <p className="text-muted-foreground text-sm">{section.description}</p>
      </div>

      {/* Tab nav */}
      <div className="flex border-b border-border">
        {([
          { id: "notes", label: "📝 Notes" },
          { id: "terms", label: "📖 Flashcards" },
          { id: "case", label: "📊 Case Study" },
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
                  onClick={() => toggleTermReveal(key)}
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
            <div>
              <h4 className="font-display font-bold text-lg text-gradient-gold">{section.caseStudy.title}</h4>
              <span className="text-xs text-muted-foreground">Brand: {section.caseStudy.brand}</span>
            </div>
            {([
              { label: "🎯 Challenge", content: section.caseStudy.challenge },
              { label: "📋 Strategy", content: section.caseStudy.strategy },
              { label: "📈 Results", content: section.caseStudy.results },
              { label: "💡 Key Takeaway", content: section.caseStudy.takeaway },
            ]).map((block) => (
              <div key={block.label} className="bg-secondary/30 rounded-lg p-4">
                <p className="text-xs font-medium text-primary mb-1">{block.label}</p>
                <p className="text-sm text-foreground leading-relaxed">{block.content}</p>
              </div>
            ))}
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
