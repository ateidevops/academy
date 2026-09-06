import type { CourseSection } from "@/lib/specializationCourses";

export type ContentOverride = Partial<Pick<CourseSection, "notes" | "terms" | "quiz">>;

export const GROUP_B_CONTENT: Record<string, ContentOverride> = {
  advanced: {
    notes: `Advanced marketing is where psychology, data science, and emerging technology converge to build hyper-personalized, high-converting, defensible growth systems. In 2026, a marketer who can't speak the language of data and AI tooling will be capped at mid-level roles — hiring managers for Senior Marketing Manager and Head of Growth positions expect fluency in all of the below.

**Psychology-Based Marketing:**
• **Neuromarketing** — Using psychology and neuroscience (eye-tracking, EEG, facial coding) to understand subconscious buying triggers. Colors, price framing ($9.99 vs $10), scarcity, and social proof all activate measurable brain responses before conscious reasoning kicks in.
• **Behavioral Marketing** — Targeting based on observed actions (pages visited, cart abandonment, dwell time) rather than stated demographics. Behavioral signals convert 2-3x better than demographic-only targeting.
• **Cognitive Biases in Marketing** — Anchoring (show the expensive option first), loss aversion (frame offers as "don't miss out" not "gain"), the decoy effect (a third pricing tier makes the target tier look better), and the Zeigarnik effect (progress bars increase completion).
• **Emotional Branding** — People buy with emotion and justify with logic (Antonio Damasio's somatic marker research). Apple, Nike, and Coca-Cola build campaigns around identity and belonging, not specs.

**Data & Technology Stack:**
• **Personalization Engines** — Tailoring content, offers, and UX to individual users using real-time behavioral + transactional data. Amazon's recommendation engine drives ~35% of revenue; Netflix's personalizes even thumbnail artwork.
• **AI Marketing (2026 landscape)** — Generative AI (ChatGPT/Claude/Gemini) for content ideation and drafting, AI creative tools (Midjourney, Runway, Adobe Firefly) for visual assets, AI-driven media buying (Google Performance Max, Meta Advantage+) that auto-optimizes creative/audience/budget, and conversational AI chatbots/agents for personalized service at scale. The skill that matters is *prompt engineering + editorial judgment* — knowing what to generate, what to reject, and how to keep brand voice consistent.
• **Programmatic Advertising** — Automated ad buying through DSPs (The Trade Desk, DV360) using real-time bidding (RTB); an ad auction and creative match happens in under 100 milliseconds per impression.
• **Marketing Mix Modeling (MMM) vs Multi-Touch Attribution (MTA)** — As cookies deprecate and privacy regulation (GDPR, CCPA, iOS ATT) limits tracking, MMM (aggregate, statistical, privacy-safe) is regaining importance alongside incrementality testing (geo-holdout tests, PSA/ghost ads) to prove true causal lift, not just correlated attribution.
• **Predictive & Prescriptive Analytics** — Machine learning models forecast churn risk, LTV, and next-best-action. Prescriptive analytics goes further, recommending the specific intervention (discount, content, channel) to prevent churn or drive upsell.

**Data Strategy in a Privacy-First World:**
• **Zero-Party Data** — Information customers intentionally share (preference centers, quizzes, surveys). Highest trust, highest accuracy, fully privacy-compliant. Collect it via interactive quizzes, loyalty program preference settings, and post-purchase surveys.
• **First-Party Data** — Data collected directly (site analytics, CRM, purchase history, email engagement). Now the backbone of targeting as third-party cookies are deprecated in Chrome and blocked by Safari/Firefox ITP.
• **Data Clean Rooms** — Privacy-safe environments (Google Ads Data Hub, Amazon Marketing Cloud, LiveRamp) where brands and platforms match first-party data without exposing raw PII — the enterprise standard for 2026 measurement.
• **Consent Management Platforms (CMPs)** — Tools (OneTrust, Cookiebot) required for GDPR/CCPA compliance; marketers must understand consent rate optimization since it directly gates addressable audience size.

**Advanced Strategic Frameworks:**
• **Customer Journey Mapping** — Documenting every touchpoint (owned, earned, paid) across awareness, consideration, purchase, onboarding, and advocacy, identifying friction and moments of truth.
• **Growth Loops (vs funnels)** — A closed system where output of one cycle becomes input for the next (e.g., Content → SEO traffic → Signups → UGC → more content). Loops compound; funnels leak. Reforge popularized this framework and it's now standard vocabulary at growth-stage companies.
• **Jobs-to-be-Done (JTBD)** — Understanding the underlying "job" a customer hires your product to do (Clayton Christensen's framework), used to reframe positioning around outcomes rather than features.
• **Brand Recall & Mental Availability** — Byron Sharp's "How Brands Grow" research shows brand growth comes primarily from mental + physical availability (being easy to think of and easy to buy), not just loyalty — a foundational read for senior marketers.

**Common Mistakes Hiring Managers Flag:**
Over-indexing on last-click attribution; treating AI output as final copy without brand editing; ignoring incrementality (spending on channels that would have converted anyway); collecting data without a clear activation plan; conflating personalization with "using someone's first name in an email."

**Career Benchmark:** Advanced/Senior Marketing Manager roles (2026, US market) typically pay $110K-$160K base + bonus; Head of Growth / Director roles $160K-$230K+. Employers expect a portfolio showing measurable lift (%) from a specific data or AI initiative you personally owned, not just "familiarity" with tools.`,
    terms: [
      { question: "What is neuromarketing?", answer: "Psychology/neuroscience-based marketing that studies subconscious buying triggers" },
      { question: "What is behavioral marketing?", answer: "Targeting based on observed user actions rather than demographics" },
      { question: "What is the decoy effect?", answer: "A pricing bias where a third, less-attractive option makes the target option look better" },
      { question: "What is personalization?", answer: "Tailoring content/offers to individuals using behavioral and transactional data" },
      { question: "What is AI marketing in 2026?", answer: "Using generative AI, AI creative tools, and AI-driven media buying (e.g. Performance Max) with human editorial oversight" },
      { question: "What is programmatic advertising?", answer: "Automated ad buying via DSPs using real-time bidding auctions" },
      { question: "What is Marketing Mix Modeling (MMM)?", answer: "Aggregate statistical modeling of channel impact on sales, privacy-safe and used alongside MTA" },
      { question: "What is incrementality testing?", answer: "Geo-holdout or ghost-ad experiments that prove true causal lift vs correlated attribution" },
      { question: "What is a data clean room?", answer: "A privacy-safe environment where first-party data is matched without exposing raw PII" },
      { question: "What is predictive analytics?", answer: "Using historical data and ML to forecast future behavior like churn or LTV" },
      { question: "What is prescriptive analytics?", answer: "Analytics that recommends the specific next action to take, beyond just predicting outcomes" },
      { question: "What is zero-party data?", answer: "Data customers intentionally and proactively share, e.g. via preference centers" },
      { question: "What is first-party data?", answer: "Data collected directly from your own audience via site, CRM, or app" },
      { question: "What is a growth loop?", answer: "A closed, compounding system where output feeds the next cycle's input, unlike a leaky funnel" },
      { question: "What is Jobs-to-be-Done (JTBD)?", answer: "A framework for understanding the underlying outcome a customer hires a product to achieve" },
      { question: "What is mental availability (Byron Sharp)?", answer: "How easily a brand comes to mind in buying situations; a key driver of brand growth" },
      { question: "What is a Consent Management Platform (CMP)?", answer: "A tool that manages user consent for data collection to comply with GDPR/CCPA" },
      { question: "What is emotional branding?", answer: "Creating deep emotional connections with customers so they buy with emotion and justify with logic" },
    ],
    quiz: [
      { q: "What % of Amazon's revenue comes from product recommendations?", options: ["5%", "15%", "35%", "50%"], correct: 2 },
      { q: "What type of data do customers intentionally and proactively share?", options: ["Third-party data", "First-party data", "Zero-party data", "Cookie data"], correct: 2 },
      { q: "What % of Netflix content watched comes from recommendations?", options: ["30%", "50%", "80%", "95%"], correct: 2 },
      { q: "Programmatic ads use what to determine ad placement?", options: ["Manual selection", "Real-time bidding algorithms", "Random assignment", "Email lists"], correct: 1 },
      { q: "People buy with ___ and justify with ___.", options: ["Logic, emotion", "Emotion, logic", "Data, intuition", "Price, quality"], correct: 1 },
      { q: "What does MMM stand for in advanced analytics?", options: ["Market Media Management", "Marketing Mix Modeling", "Multi-Model Measurement", "Media Mix Metrics"], correct: 1 },
      { q: "What is the purpose of a data clean room?", options: ["Deleting old customer data", "Matching first-party data between parties without exposing raw PII", "Cleaning spreadsheets", "Removing bot traffic"], correct: 1 },
      { q: "The decoy effect describes:", options: ["A fake product used in A/B testing", "A third pricing option that makes another option look more attractive", "A discount that decoys competitors", "An AI-generated ad variant"], correct: 1 },
      { q: "Byron Sharp's research argues brand growth mainly comes from:", options: ["Loyalty programs alone", "Mental and physical availability", "Lower prices only", "Influencer partnerships"], correct: 1 },
      { q: "What replaces last-click attribution as tracking becomes harder due to privacy rules?", options: ["Guesswork", "Incrementality testing and MMM", "Ignoring measurement entirely", "Only using CTR"], correct: 1 },
    ],
  },

  "brand-product": {
    notes: `Brand and product marketing sit at the intersection of strategy, creative, and commercial results. These are among the most competitive marketing career tracks because they require both strategic thinking and hands-on execution across cross-functional teams.

**Brand Manager — Deep Dive:**
• Owns brand identity (visual, verbal, emotional) and enforces brand guidelines across every touchpoint — packaging, ads, retail, social, and customer service scripts.
• Builds messaging frameworks and positioning statements using the classic template: "For [target], who [need], [brand] is the [category] that [key benefit] because [reason to believe]."
• Tracks brand health with a funnel: Awareness → Familiarity → Consideration → Preference → Purchase → Loyalty (the "brand funnel"), plus NPS and unaided/aided recall studies (typically via Kantar, Ipsos, or in-house trackers).
• Manages brand architecture decisions: house of brands (P&G) vs branded house (FedEx) vs endorsed brands (Marriott/Courtyard).
• Owns the annual brand plan and budget allocation across paid, earned, and owned media; partners with agencies on campaign development.
• Hiring managers expect a portfolio case: "I repositioned X, brand awareness moved from Y% to Z%, and it contributed to $N in incremental revenue."

**Product Marketing Manager (PMM) — Deep Dive:**
• Bridges Product, Sales, and Marketing. The PMM answers three questions: Who buys this? Why do they buy it? How do we tell them?
• Owns go-to-market (GTM) strategy for launches: positioning canvas, messaging hierarchy, launch tiering (Tier 1 major launch vs Tier 3 minor feature), and cross-functional launch plans (RACI charts with Sales, CS, Support, PR).
• Builds sales enablement: pitch decks, one-pagers, ROI calculators, and **battle cards** (structured competitor comparisons: their strengths, weaknesses, objection-handling scripts, and landmine questions to plant in a deal).
• Runs win/loss analysis — interviewing recently closed-won and closed-lost deals to understand real buying criteria, not assumed ones.
• Defines Ideal Customer Profile (ICP) and buyer personas using firmographic + behavioral data (common in B2B SaaS).
• Common frameworks: April Dunford's "Obviously Awesome" positioning method (identify true competitive alternatives → unique attributes → value → target market characteristics → market category).
• Key metrics: product adoption rate, feature usage, sales win rate, deal velocity, and message testing (which value prop converts better in A/B tested landing pages/decks).

**Category Manager (Retail/E-commerce) — Deep Dive:**
• Owns a category's full P&L: revenue, gross margin, inventory turns, and growth targets.
• Runs assortment planning (which SKUs to stock/cut), pricing architecture (good-better-best tiers), and promotional calendars aligned to seasonality.
• Uses market basket analysis and syndicated data (Nielsen, Circana/IRI) to identify white space and cannibalization risk.
• Negotiates with vendors on cost, co-op marketing funds, and terms; balances private label margin vs national brand traffic-driving power.
• Key metrics: category share, average order value (AOV), sell-through rate, inventory turnover, gross margin return on investment (GMROI = Gross Margin ÷ Average Inventory Cost).

**Brand vs Performance Tension:** A recurring interview topic — brand marketing builds long-term price elasticity and mental availability (60-70% of budget per the "60/40 rule" from Les Binet & Peter Field's IPA research), while performance marketing captures short-term, in-market demand (30-40%). Senior candidates should be able to argue both sides and explain how they'd allocate budget by category maturity.

**Common Mistakes:** Confusing brand awareness with brand preference; launching products without sales enablement ready; ignoring win/loss data; treating positioning as a tagline instead of a strategic document; category managers over-indexing on price promotions that erode margin without building loyalty.

**Career Benchmark (2026, US):** Brand Manager $95K-$140K; Senior PMM $120K-$170K; Category Manager $100K-$150K; Director-level in any track $160K-$220K+. Interviewers almost always ask for a live positioning exercise or a mock battle card — practice building one for a product you use.`,
    terms: [
      { question: "What does a Brand Manager own?", answer: "Brand identity, guidelines, positioning, and health metrics across all touchpoints" },
      { question: "What is a GTM strategy?", answer: "Go-to-market plan covering positioning, messaging, and launch execution" },
      { question: "What is NPS?", answer: "Net Promoter Score — measures customer loyalty and likelihood to recommend" },
      { question: "What are battle cards?", answer: "Sales enablement docs comparing your product vs competitors with objection-handling scripts" },
      { question: "What is assortment planning?", answer: "Selecting the right mix of products to maximize category sales" },
      { question: "What is sell-through rate?", answer: "% of inventory sold in a given period" },
      { question: "What is brand equity?", answer: "Commercial value derived from consumer perception of a brand" },
      { question: "What is ICP?", answer: "Ideal Customer Profile — the perfect-fit customer for your product" },
      { question: "What is product positioning?", answer: "How your product is perceived relative to competitors in buyers' minds" },
      { question: "What is competitive analysis?", answer: "Systematic evaluation of competitors' strengths, weaknesses, and strategies" },
      { question: "What is the brand funnel?", answer: "Awareness → Familiarity → Consideration → Preference → Purchase → Loyalty" },
      { question: "What is brand architecture?", answer: "How a company structures its brand portfolio: house of brands, branded house, or endorsed brands" },
      { question: "What is win/loss analysis?", answer: "Interviewing closed-won and closed-lost deals to understand real buying criteria" },
      { question: "What is April Dunford's positioning method?", answer: "A 5-step process: alternatives, unique attributes, value, target market, market category" },
      { question: "What is GMROI?", answer: "Gross Margin Return on Investment — Gross Margin ÷ Average Inventory Cost" },
      { question: "What is the 60/40 rule (Binet & Field)?", answer: "Roughly 60% of budget to brand-building, 40% to performance/activation" },
      { question: "What is a launch tiering system?", answer: "Classifying product launches (Tier 1/2/3) by scope to determine cross-functional investment" },
      { question: "What is category cannibalization?", answer: "When a new or promoted SKU steals sales from another SKU rather than growing the category" },
    ],
    quiz: [
      { q: "A Product Marketing Manager primarily bridges which two teams?", options: ["Finance & Legal", "Product & Sales/Marketing", "HR & Engineering", "Design & Support"], correct: 1 },
      { q: "What is the key metric a Category Manager owns?", options: ["Social followers", "Employee satisfaction", "Category P&L", "Website traffic"], correct: 2 },
      { q: "Brand health is measured by which of these?", options: ["Server uptime", "Awareness, consideration, NPS", "Number of employees", "Office locations"], correct: 1 },
      { q: "What does GTM stand for?", options: ["General Target Market", "Go-To-Market", "Growth Through Marketing", "Global Trade Management"], correct: 1 },
      { q: "Sell-through rate measures what?", options: ["Employee turnover", "% of inventory sold", "Ad click rate", "Email open rate"], correct: 1 },
      { q: "Battle cards are primarily used to help:", options: ["HR onboarding", "Sales teams win competitive deals", "Category pricing", "Brand tracking surveys"], correct: 1 },
      { q: "Per Binet & Field's IPA research, the recommended brand:performance budget split is roughly:", options: ["10/90", "60/40", "90/10", "50/50 always"], correct: 1 },
      { q: "GMROI is calculated as:", options: ["Revenue ÷ Employees", "Gross Margin ÷ Average Inventory Cost", "Ad Spend ÷ Impressions", "Net Profit ÷ Marketing Spend"], correct: 1 },
      { q: "'House of brands' (e.g. P&G) refers to:", options: ["One master brand for all products", "Distinct brands with no visible parent-brand connection", "A retail store layout", "A pricing strategy"], correct: 1 },
      { q: "Win/loss analysis is best used to:", options: ["Set employee bonuses", "Understand real reasons deals are won or lost", "Track website uptime", "Plan office relocations"], correct: 1 },
    ],
  },

  "sales-leadership": {
    notes: `Sales leadership roles own revenue generation, team performance, and customer relationships — and they are where marketing strategy meets the P&L. Even marketers who aren't in sales roles are expected to understand this vocabulary fluently, since Marketing-Sales alignment is a top priority at every growth-stage company.

**Sales Manager — Deep Dive:**
• Leads and coaches a rep team against quota; runs pipeline reviews, forecast calls, and 1:1 coaching using frameworks like MEDDIC/MEDDPICC (Metrics, Economic Buyer, Decision Criteria, Decision Process, Identify Pain, Champion, Competition) or BANT (Budget, Authority, Need, Timeline) to qualify deals.
• Builds territory and quota design (top-down vs bottom-up), and incentive/comp plans (base + variable, accelerators above 100% attainment, SPIFs for short-term pushes).
• Key metrics: quota attainment (target 60-70%+ of reps hitting quota is considered healthy), win rate (typically 20-30% for competitive B2B), average deal size, sales cycle length, pipeline coverage ratio (aim for 3-4x pipeline vs target to hit number).

**Key Account Manager (KAM) — Deep Dive:**
• Owns the top 10-20% of clients that typically generate 70-80% of revenue (Pareto principle applied to accounts).
• Builds account growth plans using land-and-expand: land with initial deal, expand via upsell (more seats/volume) and cross-sell (new product lines).
• Acts as the client's internal advocate, running Quarterly Business Reviews (QBRs) that tie product usage to business outcomes.
• Key metrics: Net Revenue Retention (NRR) — target 110%+ is considered excellent for B2B SaaS; Gross Revenue Retention (GRR); share of wallet; CSAT/CES (Customer Effort Score).

**Territory Sales Manager — Deep Dive:**
• Owns geographic P&L, manages field reps and distributor relationships, and adapts national strategy to regional buying behavior, regulation, and competitive intensity.
• Balances direct vs channel/distributor sales mix and manages co-op marketing funds with local partners.

**Inside Sales / SaaS Sales Manager — Deep Dive:**
• Manages SDRs (outbound prospecting, cold call/email sequencing, meeting-set quotas) and AEs (demo, negotiation, close).
• Owns the full-funnel SaaS metric stack: MRR, ARR (MRR × 12), Net New ARR, churn rate, expansion revenue, CAC payback period (months to recover acquisition cost — best-in-class is under 12 months), and the Rule of 40 (growth rate % + profit margin % should exceed 40 for a healthy SaaS business).
• Modern stack: Salesforce/HubSpot CRM, Outreach/Salesloft for sequencing, Gong/Chorus for conversation intelligence, Clari for forecasting.

**Retail Sales Head — Deep Dive:**
• Owns revenue per square foot, conversion rate (store visitors → purchasers, typically 20-40% in specialty retail), average transaction value (ATV), and units per transaction (UPT).
• Runs visual merchandising strategy, staff scheduling against footfall patterns, and clienteling programs (CRM-driven personalized outreach from store associates).

**Sales Leadership Frameworks Every Manager Should Know:**
• **Sales funnel/pipeline stages**: Lead → MQL → SQL → Opportunity → Proposal → Negotiation → Closed-Won/Lost.
• **Forecast categories**: Commit, Best Case, Pipeline, Omitted — used to build accurate revenue forecasts for leadership.
• **The Challenger Sale** (Dixon & Adamson) — teaching, tailoring, and taking control of the sales conversation outperforms relationship-building alone in complex B2B sales.
• **SPIN Selling** (Neil Rackham) — Situation, Problem, Implication, Need-payoff questioning sequence for consultative selling.

**Common Mistakes:** Sandbagging or sugar-coating forecasts; comp plans that reward bookings without retention accountability; KAMs treating QBRs as status updates instead of value conversations; ignoring pipeline coverage ratio until it's too late in the quarter.

**Career Benchmark (2026, US):** Sales Manager $90K-$140K base + commission (OTE often $150K-$220K); KAM $85K-$130K + commission; Inside Sales/SaaS Sales Manager $100K-$150K base (OTE $180K-$260K); Retail Sales Head $80K-$120K. Interviewers expect candidates to speak fluently in quota attainment %, win rate, and NRR — not just "I hit my numbers."`,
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
      { question: "What is MEDDIC?", answer: "A B2B deal qualification framework: Metrics, Economic Buyer, Decision Criteria, Decision Process, Identify Pain, Champion" },
      { question: "What is Net Revenue Retention (NRR)?", answer: "Revenue retained plus expansion from existing customers, minus churn/downgrades, over a period" },
      { question: "What is the Rule of 40 in SaaS?", answer: "Growth rate % + profit margin % should exceed 40 for a healthy SaaS company" },
      { question: "What is pipeline coverage ratio?", answer: "Total pipeline value divided by sales target, typically targeted at 3-4x" },
      { question: "What is a Quarterly Business Review (QBR)?", answer: "A recurring meeting where a KAM ties product usage to the client's business outcomes" },
      { question: "What is the Challenger Sale approach?", answer: "A sales method emphasizing teaching, tailoring, and taking control of the customer conversation" },
      { question: "What is SPIN Selling?", answer: "A consultative questioning framework: Situation, Problem, Implication, Need-payoff" },
      { question: "What is land-and-expand?", answer: "A growth strategy: win an initial small deal, then expand via upsell and cross-sell" },
    ],
    quiz: [
      { q: "What does KAM stand for?", options: ["Key Account Manager", "Key Acquisition Metric", "Known Account Model", "Key Analytics Manager"], correct: 0 },
      { q: "What is a healthy pipeline coverage ratio typically targeted at?", options: ["1x target", "3-4x target", "10x target", "0.5x target"], correct: 1 },
      { q: "The Rule of 40 states that:", options: ["Growth rate alone must exceed 40%", "Growth rate % + profit margin % should exceed 40", "You need 40 sales reps to scale", "Churn must stay under 40%"], correct: 1 },
      { q: "In MEDDIC, what does the 'C' stand for (second one in MEDDIC)?", options: ["Competition", "Champion", "Cost", "Contract"], correct: 1 },
      { q: "Net Revenue Retention (NRR) of 110%+ is generally considered:", options: ["Poor", "Excellent for B2B SaaS", "Irrelevant", "Only relevant for retail"], correct: 1 },
      { q: "CAC payback period measures:", options: ["Total lifetime revenue of a customer", "Time to recover acquisition cost from customer revenue", "Number of sales calls made", "Employee retention rate"], correct: 1 },
      { q: "SPIN Selling's question sequence is:", options: ["Sell, Pitch, Inform, Negotiate", "Situation, Problem, Implication, Need-payoff", "Scope, Price, Invoice, Notify", "Segment, Position, Iterate, Nurture"], correct: 1 },
      { q: "A Territory Sales Manager primarily owns:", options: ["Global brand strategy", "A geographic region's sales performance", "Product roadmap", "Legal compliance"], correct: 1 },
      { q: "Which framework emphasizes teaching, tailoring, and taking control of the sales conversation?", options: ["SPIN Selling", "The Challenger Sale", "BANT", "AARRR"], correct: 1 },
      { q: "Average transaction value (ATV) and units per transaction (UPT) are core metrics for:", options: ["SaaS churn analysis", "Retail Sales Head performance", "SEO ranking", "Brand equity tracking"], correct: 1 },
    ],
  },

  "growth-performance": {
    notes: `Growth and performance marketing roles are the engine of modern customer acquisition — deeply data-driven, experimentation-obsessed, and directly accountable to revenue and efficiency metrics. In 2026, these roles increasingly blend with AI-powered media buying, making both statistical rigor and tool fluency essential.

**Growth Marketing Manager — Deep Dive:**
• Owns the entire acquisition-to-revenue funnel, not just top-of-funnel awareness. Runs 20-50+ experiments per month across channels, landing pages, pricing, onboarding, and messaging.
• Uses the **AARRR framework** ("Pirate Metrics" — Dave McClure): Acquisition, Activation, Retention, Referral, Revenue — mapping metrics and owners to each stage.
• Prioritizes experiments with **ICE scoring** (Impact, Confidence, Ease, each scored 1-10, summed or averaged) or **PIE** (Potential, Importance, Ease) to decide what to test next.
• Defines and rallies the org around a **North Star Metric** — the single metric that best reflects value delivered (Airbnb: nights booked; Spotify: time spent listening; Slack: messages sent between teams).
• Growth loops > funnels: builds compounding systems (e.g., referral loop, content/SEO loop, viral loop) where each cycle's output feeds the next cycle's input.
• Works cross-functionally with product and engineering — growth is often embedded as its own pod with a PM, engineer, designer, and analyst (the "growth team" model pioneered at Facebook/Uber/Airbnb).

**Performance Marketing Manager — Deep Dive:**
• Manages paid media across Google Ads (Search, PMax, YouTube), Meta Ads (Advantage+), LinkedIn Ads, TikTok Ads, Amazon Ads, and programmatic/DSPs.
• Owns hard efficiency targets: **ROAS** (Revenue ÷ Ad Spend — target varies by margin, commonly 3:1 to 5:1+ for e-commerce), **CPA** (Cost Per Acquisition), and blended CAC across channels.
• In the AI-driven bidding era (Performance Max, Advantage+ Shopping), the marketer's job has shifted from manual bid/keyword management to **feeding the algorithm better inputs**: creative diversity, audience seed lists, conversion API (server-side) data quality, and guardrails (budget caps, brand exclusions, negative keywords).
• Builds structured **creative testing frameworks** — testing hooks, formats (UGC vs polished), and CTAs on a rolling basis since ad fatigue sets in within 1-3 weeks on paid social.
• Manages budgets from $50K to $10M+/month at scale; must model **media mix** allocation and diminishing returns curves (each channel eventually saturates — the marginal CAC rises as you spend more into the same audience).
• Attribution literacy: understands last-click, first-click, linear, time-decay, U-shaped, and data-driven attribution (Google's DDA), plus the limitations of each in a cookieless, privacy-restricted environment — hence the parallel use of **incrementality testing** (geo holdouts, conversion lift studies) to validate what attribution models claim.

**Digital Marketing Manager — Deep Dive:**
• Owns the full digital mix: paid, organic (SEO/content), email/lifecycle, social, and website/CRO — and the marketing technology stack (GA4, CRM, marketing automation like HubSpot/Marketo, CDP like Segment).
• Builds integrated campaigns where channels reinforce each other (retargeting warm traffic from organic content, syncing email sends with paid promos).
• Reports digital ROI to leadership using dashboards (Looker Studio, Tableau) and translates metrics into business language (revenue, payback period, LTV:CAC) rather than vanity metrics (impressions, followers).

**Core Metrics & Formulas Every Practitioner Must Know:**
• **CPA** = Total Spend ÷ Conversions.
• **ROAS** = Revenue ÷ Ad Spend.
• **LTV:CAC ratio** — healthy benchmark is 3:1 or higher; below 1:1 means you're losing money on every customer.
• **Attribution models**: last-click (simple but overcredits bottom-funnel), first-click (overcredits top-funnel), linear (spreads credit evenly), time-decay (more credit closer to conversion), data-driven (ML-based, Google's default in GA4).
• **Media Mix Modeling (MMM)** — regression-based, privacy-safe method to measure channel contribution to overall sales, increasingly required as pixel-based tracking degrades.
• **North Star Metric** — must be a leading indicator of revenue, tied to user value, and something the whole company can rally behind.

**Common Mistakes:** Chasing vanity metrics (impressions, followers) instead of revenue-linked ones; over-optimizing to last-click and killing upper-funnel channels that actually drive assisted conversions; running too many experiments without statistical significance (need adequate sample size and a pre-registered hypothesis); ignoring ad fatigue and creative refresh cadence; not building a control group for incrementality.

**Career Benchmark (2026, US):** Growth Marketing Manager $100K-$150K; Performance Marketing Manager $95K-$145K; Digital Marketing Manager $90K-$135K; Director/Head of Growth $160K-$230K+. Interviews commonly include a case study: "Here's a funnel with these conversion rates at each stage — where would you focus first and why?" Practice identifying the biggest percentage drop-off (the highest-leverage stage) rather than optimizing the easiest one.`,
    terms: [
      { question: "What is growth marketing?", answer: "Data-driven experimentation across the full funnel to find scalable growth" },
      { question: "What is performance marketing?", answer: "Paid media management focused on measurable ROI and ROAS targets" },
      { question: "What is CPA?", answer: "Cost Per Acquisition — total cost to acquire one customer" },
      { question: "What is attribution modeling?", answer: "Determining which marketing touchpoints contributed to a conversion" },
      { question: "What is ICE scoring?", answer: "Impact, Confidence, Ease — framework to prioritize growth experiments" },
      { question: "What is North Star Metric?", answer: "The single metric that best captures your product's core value delivery" },
      { question: "What is media mix modeling?", answer: "Statistical, privacy-safe analysis to determine channel contribution and optimal budget allocation" },
      { question: "What is bid strategy?", answer: "Automated rules/algorithms for how much to bid on ad placements, now largely AI-driven" },
      { question: "What is creative testing?", answer: "Systematically testing ad creatives (images, copy, video, hooks) to find winners before fatigue sets in" },
      { question: "What is a marketing tech stack?", answer: "The set of tools used for analytics, automation, CRM, ads, and content" },
      { question: "What is the AARRR framework?", answer: "Pirate Metrics: Acquisition, Activation, Retention, Referral, Revenue" },
      { question: "What is ROAS?", answer: "Return On Ad Spend — Revenue ÷ Ad Spend" },
      { question: "What is a healthy LTV:CAC ratio?", answer: "3:1 or higher is generally considered healthy" },
      { question: "What is incrementality testing?", answer: "Geo-holdout or lift studies that isolate the true causal impact of a channel, beyond attribution" },
      { question: "What is a growth loop?", answer: "A compounding system where each cycle's output becomes the next cycle's input" },
      { question: "What is Performance Max / Advantage+?", answer: "AI-driven automated campaign types from Google/Meta that optimize creative, audience, and budget together" },
      { question: "What is data-driven attribution (DDA)?", answer: "A machine-learning-based attribution model that distributes conversion credit using observed patterns, now default in GA4" },
      { question: "What causes ad fatigue?", answer: "Repeated exposure to the same creative causing declining CTR/performance, typically within 1-3 weeks" },
    ],
    quiz: [
      { q: "How many experiments do growth teams typically run monthly?", options: ["1-5", "5-10", "20-50", "100+"], correct: 2 },
      { q: "What does ROAS stand for?", options: ["Rate Of Ad Success", "Return On Ad Spend", "Revenue Over Average Sales", "Reach Of Audience Segments"], correct: 1 },
      { q: "Which attribution model gives equal credit to all touchpoints?", options: ["Last-click", "First-click", "Linear", "Time-decay"], correct: 2 },
      { q: "A Performance Marketing Manager typically manages budgets of?", options: ["$100-$500/month", "$1K-$5K/month", "$50K-$10M+/month", "No budget"], correct: 2 },
      { q: "ICE stands for?", options: ["Innovation, Cost, Execution", "Impact, Confidence, Ease", "Insight, Creativity, Efficiency", "Input, Conversion, Exit"], correct: 1 },
      { q: "In the AARRR framework, what does the second 'R' stand for?", options: ["Revenue", "Retention", "Reach", "ROI"], correct: 1 },
      { q: "A generally healthy LTV:CAC ratio benchmark is:", options: ["1:1", "3:1 or higher", "10:1 minimum required", "It doesn't matter"], correct: 1 },
      { q: "Why has incrementality testing become more important?", options: ["It's cheaper than ads", "Cookie deprecation and privacy rules make click-based attribution less reliable", "It replaces the need for creative", "It's required by law in all countries"], correct: 1 },
      { q: "AI-driven tools like Performance Max shift the marketer's role toward:", options: ["Manual keyword bidding only", "Feeding the algorithm better creative and data inputs", "Eliminating the need for any strategy", "Only writing ad copy"], correct: 1 },
      { q: "When analyzing a funnel, where should you typically focus optimization first?", options: ["The easiest stage to fix", "The stage with the largest percentage drop-off", "The first stage always", "The last stage always"], correct: 1 },
    ],
  },
};
