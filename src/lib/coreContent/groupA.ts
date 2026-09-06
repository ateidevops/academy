import type { CourseSection } from "@/lib/specializationCourses";

export type ContentOverride = Partial<Pick<CourseSection, "notes" | "terms" | "quiz">>;

export const GROUP_A_CONTENT: Record<string, ContentOverride> = {
  fundamentals: {
    notes: `Marketing is the discipline of creating, communicating, and delivering value profitably. In 2026, the fundamentals haven't changed — but the operating environment has: AI-assisted research, privacy-first data, and audience fragmentation mean the strategist who nails the fundamentals wins faster than the one chasing tactics.

**Foundational Concepts**
• **Target Audience** — The specific group most likely to buy. Define with demographics (age, income, location), psychographics (values, lifestyle, attitudes), and behavior (purchase history, intent signals). Hiring managers expect you to build this from real data (CRM exports, GA4 audiences, survey tools like Typeform), not guesswork.
• **Value Proposition** — A single, testable sentence answering "why us, why now, why you." Use the Value Proposition Canvas (Strategyzer): map customer Jobs, Pains, Gains against your Pain Relievers and Gain Creators.
• **Branding vs Positioning** — Branding = perception; Positioning = the deliberate claim you own in the customer's mind (Ries & Trout). Positioning statement template: "For [target], [brand] is the [category] that [unique benefit] because [reason to believe]."
• **Segmentation** — Geographic, demographic, behavioral, psychographic, and increasingly **needs-based** segmentation (Jobs-to-be-Done). Score segments on size, reachability, and profitability before committing budget.
• **Buyer Persona** — Built from 8-12 real customer interviews, not internal assumptions. Include goals, objections, preferred channels, and a real quote.
• **Marketing Funnel / Full-Funnel Thinking** — Awareness → Consideration → Conversion → Retention → Advocacy. Modern practice treats this as a *flywheel*, not a linear funnel — retained customers fuel acquisition through referrals and reviews.

**The Core Metrics Every Marketer Must Know Cold**
• **CAC (Customer Acquisition Cost)** = Total Sales & Marketing Spend ÷ New Customers Acquired. Fully-loaded CAC includes salaries, tools, and agency fees — not just ad spend. Interviewers will ask you to distinguish "blended CAC" (all channels) from "paid CAC" (paid channels only).
• **LTV (Lifetime Value)** = Average Order Value × Purchase Frequency × Customer Lifespan (or, for subscription: ARPU ÷ Churn Rate). Healthy LTV:CAC ratio is 3:1 or higher; below 1:1 means you're losing money on every customer; above 5:1 can signal under-investment in growth.
• **Payback Period** — Months required to recoup CAC from gross margin. SaaS benchmark: under 12 months is strong.
• **ROI** = (Revenue − Cost) ÷ Cost × 100. Always clarify whether "Revenue" means gross revenue or gross profit — this distinction trips up junior marketers in interviews.
• **Contribution Margin** — Revenue minus variable costs (COGS + variable marketing). The real number that determines whether growth is sustainable.
• **Market Share & TAM/SAM/SOM** — Total Addressable Market, Serviceable Addressable Market, Serviceable Obtainable Market. Every strategy deck starts here.

**Step-by-Step: Building a Go-to-Market (GTM) Strategy**
1. Define the ICP (Ideal Customer Profile) and buyer persona.
2. Size the market (TAM/SAM/SOM) using tools like Statista, IBISWorld, or bottoms-up calculation.
3. Craft positioning and messaging (use a messaging hierarchy: category → value prop → proof points → CTA).
4. Choose channels based on where the ICP already spends attention — don't spread thin.
5. Set pricing using value-based, cost-plus, or competitive benchmarking.
6. Define launch KPIs and a 90-day measurement plan.
7. Run a pilot/soft launch, gather signal, then scale spend.

**Frameworks Every Practitioner Should Know**
• **4Ps / 7Ps** — Product, Price, Place, Promotion (+ People, Process, Physical Evidence for services).
• **STP Model** — Segmentation, Targeting, Positioning.
• **AIDA** — Attention, Interest, Desire, Action — still the backbone of copywriting structure.
• **RACE Framework** (Smart Insights) — Reach, Act, Convert, Engage — used for planning integrated digital campaigns.
• **Jobs-to-be-Done (JTBD)** — Customers "hire" products to do a job; understand the job, not just the demographic.

**Common Mistakes**
• Confusing "brand awareness" with a strategy — awareness is an input, not an outcome.
• Ignoring gross margin when calculating "acceptable" CAC.
• Building personas from assumptions instead of interviews or CRM data.
• Treating positioning as a tagline instead of a strategic commitment that shapes product, pricing, and sales motion.

**What Hiring Managers Actually Test**
They want you to reason from unit economics (can you calculate CAC, LTV, payback period on a whiteboard?), articulate a value proposition in one sentence, and show you understand that marketing exists to drive a business outcome — not just "look good." Be ready to defend a positioning statement and show how you'd validate it with real customers before spending budget.`,
    terms: [
      { question: "What is marketing?", answer: "Creating, communicating, and delivering value to customers profitably" },
      { question: "What is a target audience?", answer: "Specific group of ideal customers defined by demographics, psychographics, and behavior" },
      { question: "What is a value proposition?", answer: "A single testable claim of why customers should choose you over alternatives" },
      { question: "What is branding vs positioning?", answer: "Branding is perception; positioning is the deliberate claim you own in the customer's mind" },
      { question: "What is segmentation?", answer: "Dividing the market into distinct, actionable groups for tailored strategy" },
      { question: "What is Jobs-to-be-Done (JTBD)?", answer: "A framework where customers 'hire' products to accomplish a specific job" },
      { question: "What is a buyer persona?", answer: "A semi-fictional ideal customer profile built from real interviews and data" },
      { question: "What is the marketing flywheel?", answer: "A model where retained, delighted customers fuel new acquisition via referrals" },
      { question: "What is CAC?", answer: "Fully-loaded cost to acquire a customer, including salaries and tools, not just ad spend" },
      { question: "What is LTV?", answer: "Average Order Value × Purchase Frequency × Customer Lifespan" },
      { question: "What is a healthy LTV:CAC ratio?", answer: "3:1 or higher" },
      { question: "What is payback period?", answer: "Months needed to recoup CAC from gross margin; under 12 months is strong for SaaS" },
      { question: "What is ROI?", answer: "(Revenue − Cost) ÷ Cost × 100" },
      { question: "What is contribution margin?", answer: "Revenue minus variable costs, showing true growth sustainability" },
      { question: "What is TAM/SAM/SOM?", answer: "Total, Serviceable, and Obtainable Addressable Market sizing" },
      { question: "What is the STP model?", answer: "Segmentation, Targeting, Positioning" },
      { question: "What is AIDA?", answer: "Attention, Interest, Desire, Action — a copywriting/funnel structure" },
      { question: "What is the RACE framework?", answer: "Reach, Act, Convert, Engage — a digital campaign planning model" },
    ],
    quiz: [
      { q: "What is the formula for Customer Acquisition Cost (CAC)?", options: ["Revenue ÷ Customers", "Total Sales & Marketing Spend ÷ New Customers", "Profit × Conversion Rate", "LTV ÷ Churn Rate"], correct: 1 },
      { q: "In the marketing funnel, what comes after Awareness?", options: ["Conversion", "Retention", "Consideration", "Advocacy"], correct: 2 },
      { q: "LTV should ideally be how many times your CAC?", options: ["Equal to CAC", "2x CAC", "3x+ CAC", "10x CAC"], correct: 2 },
      { q: "What is psychographic segmentation based on?", options: ["Location", "Age and gender", "Lifestyle, values, interests", "Purchase history"], correct: 2 },
      { q: "A value proposition should primarily answer which question?", options: ["How much does it cost?", "Why us, why now, why you?", "Who is the CEO?", "When was it founded?"], correct: 1 },
      { q: "What does JTBD stand for?", options: ["Joint Task-Based Development", "Jobs-to-be-Done", "Journey Targeting & Brand Design", "Just-in-Time Business Delivery"], correct: 1 },
      { q: "What is a strong SaaS CAC payback period benchmark?", options: ["Under 12 months", "36+ months", "5 years", "There is no benchmark"], correct: 0 },
      { q: "What does TAM stand for?", options: ["Total Ad Metrics", "Total Addressable Market", "Target Audience Model", "Tactical Acquisition Metric"], correct: 1 },
      { q: "Positioning is best described as:", options: ["A tagline", "The claim you own in the customer's mind", "Your logo and colors", "Your pricing tier"], correct: 1 },
      { q: "Which framework maps customer Jobs, Pains, and Gains against your offer?", options: ["AIDA", "RACE", "Value Proposition Canvas", "4Ps"], correct: 2 },
    ],
  },

  "digital-marketing": {
    notes: `Digital marketing is the execution layer of strategy — the channels, metrics, and technical mechanics that turn positioning into pipeline. In 2026, the discipline is shaped by AI-driven search (AI Overviews, ChatGPT/Perplexity referral traffic), privacy-first tracking, and rising acquisition costs, so operators must be fluent in both classic and emerging tactics.

**Search Marketing**
• **SEO** — On-page (content quality, keyword intent match, internal linking, structured data/schema markup), off-page (backlinks, digital PR, brand mentions), and technical SEO (Core Web Vitals, crawl budget, indexation, mobile-first rendering). In 2026, **GEO (Generative Engine Optimization)** matters too — optimizing content to be cited by AI answer engines like Google AI Overviews, ChatGPT, and Perplexity.
• **SEM/PPC** — Google Ads and Microsoft Ads auction mechanics run on Ad Rank = Bid × Quality Score. Quality Score is driven by expected CTR, ad relevance, and landing page experience. Improving Quality Score lowers your effective CPC.
• **Keyword Intent** — Classify as informational, navigational, commercial, or transactional; match content/landing pages to intent or you'll bleed budget.

**Core Metrics & Formulas**
• **CTR** = Clicks ÷ Impressions × 100. Benchmark: 2-5% for search ads, 0.5-1.5% for display.
• **CPC** = Ad Spend ÷ Clicks. **CPM** = Ad Spend ÷ Impressions × 1000. **CPA** = Ad Spend ÷ Conversions.
• **Conversion Rate** = Conversions ÷ Visitors × 100. Industry average 2-5%, but varies wildly by vertical (ecommerce ~2.5%, SaaS free trial ~15-25%).
• **ROAS** = Revenue ÷ Ad Spend. A 4:1 ROAS is often the minimum bar for scaling paid campaigns.
• **Bounce Rate / Engagement Rate (GA4)** — GA4 replaced bounce rate with "engaged sessions" (sessions lasting 10+ seconds, with a conversion event, or 2+ pageviews).
• **Open Rate / CTR (Email)** — Average open rate ~20-25% (lower post-iOS Mail Privacy Protection, which inflates opens artificially — track click-to-open rate instead).

**Channels & Tactics**
• **Email Marketing** — Still the highest-ROI channel (~$36-42 per $1 spent). Build segmented lists, use lifecycle automation (welcome series, abandoned cart, win-back), and monitor deliverability (SPF/DKIM/DMARC authentication is now mandatory for Gmail/Yahoo bulk senders).
• **Content Marketing** — Pillar-and-cluster content architecture for topical authority; repurpose one pillar asset into 10+ formats.
• **Paid Social** — Meta Ads (Advantage+ campaigns use AI-driven audience expansion), LinkedIn Ads (B2B, higher CPC but stronger intent), TikTok Ads Manager, Google Performance Max (fully automated, cross-channel).
• **Retargeting** — Server-side tracking (via Conversions API/CAPI) has replaced pure pixel tracking as third-party cookies phase out; first-party data and CRM-based audiences are now essential.
• **Landing Pages** — One offer, one CTA, remove nav. Tools: Unbounce, Instapage, Webflow. Test above-the-fold clarity first.
• **A/B / Multivariate Testing** — Change one variable at a time for A/B; use multivariate only with sufficient traffic (thousands of sessions/week) to reach statistical significance (95% confidence).
• **Marketing Automation & CRM** — HubSpot, Marketo, ActiveCampaign for lead scoring and nurture sequences tied to sales handoff.

**Step-by-Step: Launching a Paid Search Campaign**
1. Keyword research (Google Keyword Planner, Ahrefs, SEMrush) grouped into tight ad groups by intent.
2. Write 3-5 ad variations per group; use Responsive Search Ads with strong asset diversity.
3. Build dedicated landing pages matching ad copy 1:1 (message match increases Quality Score and conversion rate).
4. Set conversion tracking (GA4 + Google Ads conversion actions, server-side where possible).
5. Launch with a testing budget, monitor Search Terms Report daily for negative keywords.
6. Optimize bids/budgets based on CPA and ROAS after gathering 2-4 weeks of data (avoid changing too fast — the algorithm needs a learning period).

**Common Mistakes**
• Treating "impressions" as a success metric without tying to pipeline/revenue.
• Ignoring landing page message match, tanking Quality Score and CPC.
• Not setting up server-side/CAPI tracking, leading to under-reported conversions post-iOS14.5/cookie deprecation.
• Running A/B tests without reaching statistical significance and calling results too early.

**What Hiring Managers Expect**
Fluency in GA4, at least one ad platform (Google Ads/Meta Ads Manager) at a hands-on level, and the ability to explain a full-funnel measurement plan — not just vanity metrics. They'll test whether you can diagnose "why did conversions drop" using a metrics tree (Traffic → CTR → Conversion Rate → AOV → Revenue).`,
    terms: [
      { question: "What is SEO?", answer: "Optimizing for organic search traffic through content, keywords, and technical improvements" },
      { question: "What is GEO (Generative Engine Optimization)?", answer: "Optimizing content to be cited by AI answer engines like AI Overviews and ChatGPT" },
      { question: "What is SEM?", answer: "Paid search marketing — buying ads on search engines" },
      { question: "What is Quality Score?", answer: "Google Ads metric based on expected CTR, ad relevance, and landing page experience" },
      { question: "What is CTR?", answer: "Click-through rate — Clicks ÷ Impressions × 100" },
      { question: "What is CPA?", answer: "Cost per acquisition — Ad Spend ÷ Conversions" },
      { question: "What is ROAS?", answer: "Return on ad spend — Revenue ÷ Ad Spend" },
      { question: "What is conversion rate?", answer: "% of visitors who take a desired action" },
      { question: "What replaced bounce rate in GA4?", answer: "Engaged sessions (10+ sec, conversion event, or 2+ pageviews)" },
      { question: "What is on-page SEO?", answer: "Optimizing website content, meta tags, headings, and internal links" },
      { question: "What is off-page SEO?", answer: "Building backlinks and external authority signals like digital PR" },
      { question: "What is technical SEO?", answer: "Core Web Vitals, crawlability, indexation, and mobile-first rendering" },
      { question: "What is Conversions API (CAPI)?", answer: "Server-side tracking that sends conversion data directly to ad platforms, bypassing cookie limits" },
      { question: "What is a pillar-and-cluster content strategy?", answer: "One comprehensive pillar page linked to supporting cluster content for topical authority" },
      { question: "What is message match?", answer: "Aligning ad copy with landing page content to boost Quality Score and conversions" },
      { question: "What is click-to-open rate?", answer: "Clicks ÷ Opens — more reliable than open rate after Apple Mail Privacy Protection" },
      { question: "What is A/B testing?", answer: "Comparing two versions, changing one variable, to determine which performs better" },
      { question: "What is Performance Max?", answer: "Google's fully automated, cross-channel ad campaign type" },
    ],
    quiz: [
      { q: "What does CTR stand for?", options: ["Cost To Revenue", "Click-Through Rate", "Customer Tracking Report", "Conversion Tracking Ratio"], correct: 1 },
      { q: "What is the average ROI for email marketing?", options: ["$5 for every $1", "$15 for every $1", "$36 for every $1", "$50 for every $1"], correct: 2 },
      { q: "In A/B testing, how many variables should you change at once?", options: ["As many as possible", "Three", "Two", "One"], correct: 3 },
      { q: "What is a good industry average conversion rate?", options: ["10-15%", "0.1-0.5%", "2-5%", "50%+"], correct: 2 },
      { q: "What determines Google Ads Quality Score?", options: ["Only bid amount", "Expected CTR, ad relevance, landing page experience", "Company size", "Number of keywords"], correct: 1 },
      { q: "What did GA4 replace bounce rate with?", options: ["Session duration only", "Engaged sessions", "Pageviews", "Exit rate"], correct: 1 },
      { q: "What is GEO in a 2026 marketing context?", options: ["Geographic targeting", "Generative Engine Optimization", "Global Export Operations", "Growth Efficiency Optimization"], correct: 1 },
      { q: "What is Conversions API (CAPI) used for?", options: ["Email automation", "Server-side conversion tracking bypassing cookie limits", "Keyword research", "Social scheduling"], correct: 1 },
      { q: "A minimum ROAS commonly used before scaling paid campaigns is:", options: ["1:1", "2:1", "4:1", "10:1"], correct: 2 },
      { q: "Message match refers to:", options: ["Matching brand colors across ads", "Aligning ad copy with landing page content", "Matching competitors' pricing", "Syncing email send times"], correct: 1 },
    ],
  },

  "social-media": {
    notes: `Social media marketing in 2026 is platform-native storytelling backed by data. Algorithms increasingly reward authentic, entertaining, or useful content over polished brand messaging, and creators/community have become as important as owned channels.

**Core Metrics**
• **Engagement Rate** = (Likes + Comments + Shares + Saves) ÷ Followers (or ÷ Reach) × 100. Saves and shares are now weighted more heavily by algorithms than likes because they signal genuine value.
• **Reach vs Impressions** — Reach = unique viewers; Impressions = total views including repeats. Watch reach-to-follower ratio to gauge algorithmic favor.
• **Average Watch Time / Completion Rate** — The top-ranking signal for short-form video; platforms reward content people watch to the end or rewatch.
• **Share Rate** — Shares ÷ Reach; the strongest predictor of organic virality on TikTok, Reels, and X.
• **Follower Growth Rate** = New Followers ÷ Starting Followers × 100 over a period — track trend, not just totals.

**Content Strategy**
• **Content Pillars** — 3-5 recurring themes (e.g., education, behind-the-scenes, product, community, trends) that keep content strategic, not random.
• **Hook** — First 1-3 seconds (video) or first line (caption/post) must earn attention. Pattern interrupts, bold claims, or questions outperform generic openers.
• **CTA** — Explicit next action: "Save this," "Comment your city," "Link in bio."
• **Short-form Video** — Reels, TikTok, YouTube Shorts (15s-3min) dominate reach; native, vertical, captioned content outperforms repurposed ads.
• **UGC** — 92%+ of consumers trust UGC over branded ads; incentivize creation via contests, hashtags, and creator partnerships.
• **Social SEO** — Gen Z increasingly searches TikTok/Instagram instead of Google; caption and on-screen text keyword optimization now matters for discoverability.

**Growth & Community Tactics**
• **Personal Branding** — Founders and employees posting authentically often outperform corporate accounts (the "CEO as creator" trend).
• **Community Building** — Close Friends lists, Discord/Circle communities, comment-reply culture; community is now a retention channel, not just a vanity metric.
• **Social Proof** — Reviews, testimonials, UGC compilations, and creator endorsements.
• **Influencer Marketing** — Tiers: nano (1K-10K), micro (10K-100K), mid (100K-500K), macro (500K-1M), mega (1M+). Micro/nano influencers typically deliver 2-5x higher engagement rates and better ROI per dollar than mega-influencers. Structure deals with clear usage rights, whitelisting/paid amplification, and performance-based bonuses.
• **Brand Voice & Tone** — Consistent personality across channels; document it in a style guide (vocabulary, humor level, do's/don'ts).
• **Platform-Native Strategy** — What works on LinkedIn (thought leadership, carousels) fails on TikTok (trend-driven, entertainment-first); never cross-post without adapting format.

**Step-by-Step: Building a Social Content Engine**
1. Audit current channels and competitor benchmarks.
2. Define 3-5 content pillars tied to business goals (awareness, consideration, community, conversion).
3. Build a content calendar 2-4 weeks out, batching production (film/write in bulk sessions).
4. Test hooks and formats weekly; track share rate and watch time, not just likes.
5. Repurpose top performers across platforms (with format-specific edits).
6. Review analytics monthly; double down on top content pillars, cut what underperforms.

**Common Mistakes**
• Posting the same asset unedited across every platform.
• Optimizing for vanity metrics (likes/followers) instead of share rate and conversions.
• Ignoring the comments section — algorithms reward accounts that reply quickly and often.
• Partnering with influencers purely on follower count instead of engagement quality and audience fit.

**What Hiring Managers Expect**
Ability to read a native analytics dashboard (Meta Business Suite, TikTok Analytics, LinkedIn Analytics), tie social metrics to business outcomes, and demonstrate platform fluency — not just "I post content." They'll ask you to critique a real post and explain what you'd change and why, using specific metrics.`,
    terms: [
      { question: "What is social media marketing?", answer: "Using platforms to grow brand awareness, community, and drive business results" },
      { question: "What is engagement rate?", answer: "(Likes + Comments + Shares + Saves) ÷ Followers or Reach × 100" },
      { question: "What is reach?", answer: "Number of unique viewers who saw your content" },
      { question: "What is impressions?", answer: "Total views including repeat views" },
      { question: "What is share rate?", answer: "Shares ÷ Reach — the strongest predictor of organic virality" },
      { question: "What is UGC?", answer: "User-generated content — content created by customers, more trusted than brand ads" },
      { question: "What is a content pillar?", answer: "A recurring strategic theme that organizes content planning" },
      { question: "What is a hook?", answer: "The first 1-3 seconds or opening line that stops the scroll" },
      { question: "What is CTA?", answer: "Call-to-action — telling audience exactly what to do next" },
      { question: "What is personal branding?", answer: "Marketing yourself or founders as experts/creators" },
      { question: "What is community building?", answer: "Creating a loyal, engaged audience through direct interaction" },
      { question: "What is social proof?", answer: "Reviews, testimonials, UGC that validate credibility" },
      { question: "What are micro-influencers?", answer: "Creators with 10,000-100,000 followers, often higher ROI than mega-influencers" },
      { question: "What is social SEO?", answer: "Optimizing captions/on-screen text so content surfaces in in-platform search" },
      { question: "What is brand voice?", answer: "Consistent tone and personality documented in a style guide" },
      { question: "What is platform-native strategy?", answer: "Adapting content format and tone to each platform instead of cross-posting identically" },
      { question: "What is watch time/completion rate?", answer: "The top algorithmic ranking signal for short-form video" },
      { question: "What is whitelisting in influencer marketing?", answer: "Running paid ads through a creator's handle for expanded reach" },
    ],
    quiz: [
      { q: "What % of consumers trust UGC over traditional ads?", options: ["50%", "72%", "92%", "100%"], correct: 2 },
      { q: "What is a good engagement rate on Instagram?", options: ["0.01-0.1%", "1-5%", "15-20%", "50%+"], correct: 1 },
      { q: "Micro-influencers typically have how many followers?", options: ["100-1,000", "1,000-10,000", "10,000-100,000", "1M+"], correct: 2 },
      { q: "What is the highest-reach content format currently?", options: ["Blog posts", "Podcasts", "Short-form video (Reels/TikToks)", "Email newsletters"], correct: 2 },
      { q: "A content calendar should be planned how far ahead?", options: ["1 day", "2-4 weeks", "6 months", "1 year"], correct: 1 },
      { q: "Which metric is the strongest predictor of organic virality?", options: ["Likes", "Share rate", "Follower count", "Profile visits"], correct: 1 },
      { q: "What is social SEO?", options: ["Buying ads on social platforms", "Optimizing captions/text for in-platform search", "Boosting a post", "Tagging influencers"], correct: 1 },
      { q: "Why do algorithms weight saves and shares heavily?", options: ["They're easier to track", "They signal genuine value more than likes", "They cost more", "They are required by platform policy"], correct: 1 },
      { q: "What defines 'whitelisting' in influencer marketing?", options: ["Blocking fake followers", "Running paid ads through a creator's account", "Verifying a creator's identity", "A list of approved hashtags"], correct: 1 },
      { q: "What is a content pillar?", options: ["A single viral post", "A recurring strategic content theme", "A paid ad format", "A social platform's algorithm"], correct: 1 },
    ],
  },

  "strategy-growth": {
    notes: `Growth marketing extends beyond acquisition into the full customer lifecycle. The AARRR framework (Dave McClure's "Pirate Metrics") — Acquisition, Activation, Retention, Referral, Revenue — remains the backbone, but 2026 practice adds AI-driven experimentation velocity and a heavier emphasis on retention economics as acquisition costs keep climbing.

**Growth Concepts**
• **Growth Marketing** — Cross-functional, data-driven experimentation spanning product, marketing, and data science — not just top-of-funnel ads.
• **North Star Metric** — The single metric that best captures the core value your product delivers (e.g., Airbnb: nights booked; Spotify: time spent listening). Every team's experiments should ladder up to moving this number.
• **Funnel Optimization** — Map conversion rate at each funnel stage; the biggest drop-off stage is your highest-leverage fix, not necessarily the top of funnel.
• **Churn Rate** = Lost Customers ÷ Starting Customers × 100. **Revenue Churn** (weighted by $) often matters more than logo churn for SaaS. **Net Revenue Retention (NRR)** above 100% means expansion revenue outpaces churn — a top SaaS benchmark is 110-120%+.
• **Retention Marketing** — Lifecycle email/push sequences, loyalty programs, win-back campaigns triggered by behavioral signals (e.g., usage drop-off).

**Revenue & Pricing Strategies**
• **Upselling / Cross-selling** — Upsell = higher-tier version; cross-sell = complementary product. Both are cheaper to execute than new acquisition.
• **Freemium & PLG (Product-Led Growth)** — Free tier drives adoption; conversion depends on finding the "aha moment" / activation metric (e.g., Slack's 2,000-messages threshold). PLG pairs with sales-assisted expansion for enterprise ("PLG + Sales-Led hybrid," the dominant 2026 SaaS motion).
• **ROAS** = Revenue ÷ Ad Spend; track blended ROAS company-wide alongside channel-level ROAS.
• **LTV:CAC and Payback Period** — Central to any growth strategy deck; growth teams model these before scaling any channel.
• **Pricing Strategy** — Value-based pricing (tied to perceived/quantified customer value) generally outperforms cost-plus; test with Van Westendorp price sensitivity surveys or conjoint analysis before a major pricing change.

**Strategic Thinking & Frameworks**
• **Product-Market Fit (PMF)** — Sean Ellis test: if 40%+ of users would be "very disappointed" without your product, you likely have PMF.
• **Virality / Growth Loops** — A loop where the output of one user's action becomes the input driving the next user's acquisition (e.g., Dropbox referral, Spotify Wrapped shares). Measure with the **Viral Coefficient (K-factor)**: K = invites sent per user × conversion rate of invites. K > 1 means exponential organic growth.
• **ICE / RICE Prioritization** — Score growth experiments by Impact, Confidence, Ease (ICE) or Reach, Impact, Confidence, Effort (RICE) to prioritize the experiment backlog.
• **Experimentation Cadence** — Mature growth teams run 20-30+ experiments per month using a documented hypothesis template: "We believe [change] will cause [impact] because [insight]; we'll know this is true when [metric] moves by [amount]."
• **Cohort Analysis** — Track retention/revenue by signup cohort (weekly/monthly) rather than blended averages to spot true retention curves.

**Step-by-Step: Running a Growth Experimentation Program**
1. Define your North Star Metric and supporting input metrics.
2. Map the funnel and identify the highest-leverage drop-off stage using cohort and funnel analytics (Amplitude, Mixpanel, GA4).
3. Generate a backlog of experiment hypotheses; prioritize with ICE/RICE.
4. Run experiments with proper statistical rigor (minimum sample size, defined run-time, one variable at a time where possible).
5. Document results (win/loss/inconclusive) in a shared learning repository — most experiments will fail; the compounding value comes from institutional learning.
6. Scale winners across channels/segments; kill or iterate on losers fast.

**Common Mistakes**
• Optimizing acquisition while ignoring retention — "leaky bucket" growth that never compounds.
• Treating growth hacking as gimmicks instead of disciplined, hypothesis-driven experimentation.
• Using blended metrics (average churn, average LTV) that mask cohort-level problems.
• Chasing K-factor virality without a genuinely valuable core product — virality amplifies, it doesn't create, product-market fit.

**What Hiring Managers Expect**
Fluency in unit economics (LTV, CAC, payback, NRR), the ability to design and prioritize an experiment backlog, and a bias toward retention/expansion economics over vanity acquisition numbers. Be ready to walk through a real (or case-study) funnel, identify the biggest leak, and propose a testable hypothesis with a defined success metric.`,
    terms: [
      { question: "What is growth marketing?", answer: "Cross-functional, data-driven experimentation across the full customer funnel" },
      { question: "What is a North Star Metric?", answer: "The single metric best capturing the core value your product delivers" },
      { question: "What is funnel optimization?", answer: "Improving conversion rates at each stage, prioritizing the biggest drop-off" },
      { question: "What is churn rate?", answer: "Lost Customers ÷ Starting Customers × 100" },
      { question: "What is Net Revenue Retention (NRR)?", answer: "Revenue retained plus expansion minus churn; 110-120%+ is a strong SaaS benchmark" },
      { question: "What is upselling?", answer: "Selling a higher-value version to existing customers" },
      { question: "What is cross-selling?", answer: "Selling related/complementary products" },
      { question: "What is a growth loop?", answer: "A cycle where one user's action output becomes the input driving the next user's acquisition" },
      { question: "What is the Viral Coefficient (K-factor)?", answer: "Invites sent per user × conversion rate of invites; K>1 means exponential growth" },
      { question: "What is product-market fit (Sean Ellis test)?", answer: "40%+ of users say they'd be 'very disappointed' without your product" },
      { question: "What is ROAS?", answer: "Return on ad spend — Revenue ÷ Ad Spend" },
      { question: "What is PLG (Product-Led Growth)?", answer: "Growth strategy where the product itself drives acquisition, conversion, and expansion" },
      { question: "What is ICE/RICE prioritization?", answer: "Scoring frameworks (Impact/Confidence/Ease or Reach/Impact/Confidence/Effort) for ranking growth experiments" },
      { question: "What is cohort analysis?", answer: "Tracking retention/revenue by signup group rather than blended averages" },
      { question: "What is freemium model?", answer: "Free basic tier with paid premium upgrades" },
      { question: "What is referral marketing?", answer: "Customers bring new users through incentivized sharing" },
      { question: "What is payback period?", answer: "Months required to recoup CAC from gross margin" },
      { question: "What is a KPI?", answer: "Key performance indicator — measurable metric tied to strategic goals" },
    ],
    quiz: [
      { q: "What does AARRR stand for in growth marketing?", options: ["Ads, Analytics, Revenue, Retention, Referral", "Acquisition, Activation, Retention, Referral, Revenue", "Awareness, Action, Results, Reach, ROI", "Audience, Ads, Retargeting, Revenue, Reporting"], correct: 1 },
      { q: "A ROAS of 4:1 means what?", options: ["$4 spent for every $1 earned", "$4 revenue for every $1 spent", "4% conversion rate", "4 customers per dollar"], correct: 1 },
      { q: "Dropbox's referral program increased signups by how much?", options: ["10%", "30%", "60%", "100%"], correct: 2 },
      { q: "What is the churn rate formula?", options: ["New ÷ Total × 100", "Lost ÷ Start × 100", "Revenue ÷ Customers", "Profit ÷ Spend × 100"], correct: 1 },
      { q: "How many experiments do mature growth teams typically run per month?", options: ["1-2", "5-10", "20-30", "100+"], correct: 2 },
      { q: "A Net Revenue Retention (NRR) above 100% means:", options: ["The company is losing money", "Expansion revenue outpaces churn", "Churn is 100%", "New customers pay less than old ones"], correct: 1 },
      { q: "The Sean Ellis test measures product-market fit by asking:", options: ["Net Promoter Score", "% of users who'd be 'very disappointed' without the product", "Customer satisfaction survey", "Revenue growth rate"], correct: 1 },
      { q: "What does a Viral Coefficient (K-factor) greater than 1 indicate?", options: ["Declining growth", "Exponential organic growth", "Break-even growth", "High churn"], correct: 1 },
      { q: "What is the North Star Metric?", options: ["Total revenue only", "The single metric best capturing core product value delivered", "Number of employees", "Total ad spend"], correct: 1 },
      { q: "ICE prioritization scores experiments on:", options: ["Income, Cost, Efficiency", "Impact, Confidence, Ease", "Interest, Clicks, Engagement", "Investment, Conversion, Exposure"], correct: 1 },
    ],
  },
};
