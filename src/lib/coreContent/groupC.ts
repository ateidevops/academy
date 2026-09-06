import type { CourseSection } from "@/lib/specializationCourses";

export type ContentOverride = Partial<Pick<CourseSection, "notes" | "terms" | "quiz">>;

export const GROUP_C_CONTENT: Record<string, ContentOverride> = {
  "analytics-crm": {
    notes: `Analytics and CRM roles are the data backbone of modern marketing. These professionals turn raw data into revenue-defensible decisions and own the systems that manage every customer relationship at scale. In 2026, this is one of the highest-paid non-management marketing tracks because it sits directly on top of the P&L.

**Marketing Analytics Manager — Core Mandate**
• Owns marketing measurement end-to-end: dashboards, attribution modeling, forecasting, and executive reporting.
• Builds data models that quantify marketing's causal impact on revenue — not just correlation.
• Runs deep-dive analyses: cohort analysis, RFM/behavioral segmentation, incrementality testing, media mix modeling.
• Partners with data engineering/analytics engineering to build and maintain the marketing data warehouse.
• Core stack: Google Analytics 4, Looker Studio / Looker / Tableau / Power BI, SQL (daily, non-negotiable), Python or R for modeling, BigQuery or Snowflake, dbt for transformation, GA4 + server-side GTM for tracking.

**CRM Manager — Core Mandate**
• Owns the CRM platform (HubSpot, Salesforce Marketing Cloud, Braze, Klaviyo, Iterable) and every customer communication flow that runs through it.
• Designs full lifecycle marketing: acquisition → onboarding → activation → engagement → retention → win-back → advocacy.
• Segments the database for 1:1 personalization at scale, not batch-and-blast.
• Owns email, SMS, push, in-app messaging, and increasingly WhatsApp Business API in markets like Kenya, Nigeria, India, Brazil.
• Reports on: open rate, click-through rate (CTR), click-to-open rate (CTOR), conversion rate, revenue per email (RPE), revenue per recipient (RPR), unsubscribe rate, spam complaint rate, list growth rate, deliverability/inbox placement rate.

**Attribution Models You Must Be Able to Explain in an Interview**
• **Last-click** — 100% credit to the final touchpoint. Simple but overstates bottom-funnel channels like branded search and retargeting.
• **First-click** — 100% credit to the first touchpoint. Overstates discovery channels.
• **Linear** — Equal credit across all touchpoints. Fair but ignores real influence differences.
• **Time-decay** — More credit to touchpoints closer to conversion. Good default for longer sales cycles.
• **Position-based (U-shaped)** — 40% first touch, 40% last touch, 20% middle. Balances discovery and closing.
• **Data-driven attribution (DDA)** — GA4's default model; uses machine learning (Shapley-value-style credit allocation) based on actual conversion paths in your account's own data. Requires sufficient volume (GA4 needs a minimum of ~300 conversions with both a converting and non-converting path within 30 days to activate DDA reliably).
• **Media Mix Modeling (MMM)** — Regression-based, works even with heavy privacy restrictions and no cookies/IDs, measures incremental lift per channel across weeks/months of spend and sales data (or search interest as a proxy). Increasingly the default for the walled-garden, cookieless, iOS-ATT-restricted world of 2026 — used alongside incrementality tests, not attribution alone.

**Key Analytics Concepts (deep)**
• **Cohort Analysis** — Group users by acquisition date or event date to track behavior longitudinally. E.g., "Of users who signed up in January, what % were still active/paying in month 3?" Reveals retention curves and product-market fit signals attribution can't show.
• **Incrementality Testing (the gold standard)** — Randomly split your audience into an exposed group and a geo- or user-level holdout (control) group. Compare actual outcome (revenue, signups) between groups. The difference is the TRUE incremental lift of the channel — filters out people who would have converted anyway. Meta Conversion Lift, Google's Geo Experiments, and CausalImpact (R package) are the standard tools.
• **RFM Segmentation** — Score customers 1–5 on Recency, Frequency, Monetary value, then combine scores (e.g., 555 = champions, 111 = lost). Drives differentiated CRM treatment: champions get early access, at-risk get win-back offers.
• **Marketing Mix Modeling (MMM)** — Statistical (often Bayesian) models using weekly/monthly spend, external factors (seasonality, price, weather, competitor activity) to estimate each channel's incremental contribution to revenue with diminishing-returns curves, then optimize budget allocation. Tools: Robyn (Meta's open-source MMM), LightweightMMM (Google), Recast.
• **Lifecycle Marketing** — Map every customer stage and automate triggered (not just scheduled) communications: welcome series, browse abandonment, cart abandonment, post-purchase, replenishment, win-back, VIP/loyalty escalation.
• **Deliverability** — Inbox placement depends on: sender reputation (domain + IP), authentication (SPF, DKIM, DMARC — DMARC enforcement is now mandatory for bulk senders per Google/Yahoo's 2024 sender guidelines), list hygiene (suppress hard bounces immediately, sunset inactive subscribers after 90–180 days), engagement rate, and spam complaint rate (keep under 0.1%).
• **Customer Lifetime Value (LTV) and LTV:CAC ratio** — LTV = (Average Order Value × Purchase Frequency × Customer Lifespan). A healthy LTV:CAC ratio is 3:1 or better; below 1:1 means you are losing money on every customer acquired.
• **North Star Metric** — The single metric that best captures the value you deliver to customers (e.g., Spotify's "time spent listening," Airbnb's "nights booked"). Analytics managers build the full metric tree beneath it.

**Tooling Fluency Expected at Interview**
SQL: JOINs, window functions (RANK, LAG/LEAD), CTEs — expect a live SQL test at mid-to-senior level. GA4: custom events, conversion setup, exploration reports, audience building for remarketing, BigQuery export. Looker Studio/Tableau: building an executive dashboard from a blended data source. Excel/Sheets: pivot tables, VLOOKUP/XLOOKUP, basic regression.

**Common Mistakes That Get Candidates Rejected**
• Reporting vanity metrics (impressions, followers) without connecting them to revenue.
• Confusing correlation with causation — "conversions went up after we ran the campaign" without a control group.
• Not knowing the difference between attribution and incrementality (a very common interview trap question).
• Segmenting customers by demographics alone instead of behavior/value (RFM).
• Ignoring deliverability until the sender's domain is already blacklisted.

**What Hiring Managers Actually Screen For**
A portfolio artifact: a real GA4 + Looker Studio dashboard, a documented A/B or holdout test with a clear hypothesis and result, and one written case of how a segmentation or lifecycle change moved a specific number (retention, RPE, conversion rate). Certifications (GA4, HubSpot, Salesforce Marketing Cloud, Braze) get you past the resume filter; a dashboard and a numbers-backed story get you the offer.`,
    terms: [
      { question: "What is cohort analysis?", answer: "Tracking groups of users acquired at the same time to analyze behavior patterns over time" },
      { question: "What is incrementality testing?", answer: "Measuring true marketing impact by comparing exposed vs. unexposed (holdout) groups" },
      { question: "What is RFM analysis?", answer: "Recency, Frequency, Monetary — segmenting customers by value and behavior" },
      { question: "What is lifecycle marketing?", answer: "Automated, triggered communication flows mapped to each stage of the customer journey" },
      { question: "What is deliverability?", answer: "Rate at which emails reach the inbox vs spam, driven by sender reputation and authentication" },
      { question: "What is SPF?", answer: "Sender Policy Framework — email authentication that prevents domain spoofing" },
      { question: "What is DMARC and why does it matter now?", answer: "Domain-based Message Authentication — enforcement is mandatory under Google/Yahoo's 2024+ bulk sender rules" },
      { question: "What is a holdout test?", answer: "Keeping a control group unexposed to marketing to measure true incremental impact" },
      { question: "What is marketing mix modeling (MMM)?", answer: "Regression-based models estimating each channel's incremental revenue contribution, used heavily in a cookieless world" },
      { question: "What is GA4's default attribution model?", answer: "Data-driven attribution (DDA) — machine-learning-based credit allocation across the conversion path" },
      { question: "What is time-decay attribution?", answer: "A model that gives more credit to touchpoints closer to the conversion" },
      { question: "What is position-based (U-shaped) attribution?", answer: "40% credit to first touch, 40% to last touch, 20% split among the middle" },
      { question: "What is LTV:CAC and what's a healthy ratio?", answer: "Lifetime Value to Customer Acquisition Cost; 3:1 or higher is considered healthy" },
      { question: "What is a North Star Metric?", answer: "The single metric that best reflects the core value delivered to customers" },
      { question: "What is Robyn?", answer: "Meta's open-source marketing mix modeling package" },
      { question: "What is GA4?", answer: "Google Analytics 4 — event-based analytics platform for web and app" },
      { question: "What is a data pipeline?", answer: "Automated flow of data from source systems into analytics/reporting tools (e.g., via dbt)" },
      { question: "What's the interview trap between attribution and incrementality?", answer: "Attribution assigns credit across touchpoints; incrementality measures the true causal lift with a control group" },
    ],
    quiz: [
      { q: "RFM stands for?", options: ["Rate, Frequency, Market", "Recency, Frequency, Monetary", "Reach, Funnel, Metric", "Revenue, Forecast, Model"], correct: 1 },
      { q: "What is the purpose of a holdout test?", options: ["Test website speed", "Measure true marketing impact", "Check email formatting", "Train new employees"], correct: 1 },
      { q: "Starbucks Rewards members drive what % of US revenue?", options: ["20%", "35%", "55%", "80%"], correct: 2 },
      { q: "Which email authentication protocol prevents spoofing?", options: ["HTTP", "SPF", "CSS", "API"], correct: 1 },
      { q: "Cohort analysis groups users by what?", options: ["Location", "Acquisition date/time period", "Device type", "Company size"], correct: 1 },
      { q: "GA4's default attribution model is:", options: ["Last-click", "First-click", "Data-driven attribution", "Linear"], correct: 2 },
      { q: "A healthy LTV:CAC ratio is generally considered to be:", options: ["Below 1:1", "Exactly 1:1", "3:1 or higher", "It doesn't matter"], correct: 2 },
      { q: "Marketing mix modeling (MMM) is especially useful because it:", options: ["Requires cookies to work", "Works without individual-level tracking, using aggregate spend/sales data", "Only works for email", "Replaces the need for any reporting"], correct: 1 },
      { q: "Position-based (U-shaped) attribution typically assigns first and last touch each:", options: ["10%", "25%", "40%", "50%"], correct: 2 },
      { q: "The core difference between attribution and incrementality is:", options: ["They are the same thing", "Attribution allocates credit; incrementality measures causal lift via a control group", "Incrementality only works for CRM", "Attribution requires a holdout group"], correct: 1 },
    ],
  },

  "business-dev": {
    notes: `Business development and executive marketing roles require strategic thinking, relationship building, and direct P&L ownership. These roles define company direction and are judged on revenue, not activity.

**Business Development Manager (BDM) — Core Mandate**
• Identifies and pursues new revenue opportunities: strategic partnerships, new markets, enterprise accounts, channel/reseller deals.
• Builds and manages relationships with potential partners, distributors, integrators, and enterprise clients.
• Owns the BD pipeline in a CRM (Salesforce, HubSpot): sourced → qualified → proposal → negotiation → signed.
• Writes proposals, structures deal economics (revenue share, MDF, co-marketing funds), and negotiates contracts, often alongside legal.
• Works at the intersection of sales, marketing, product, and strategy — frequently the "glue" role in a scale-up.
• Key skills: networking, negotiation (BATNA, anchoring, concession structuring), market/competitive analysis, proposal writing, stakeholder management.

**BD Pipeline Metrics That Matter**
• **Pipeline coverage ratio** — Total pipeline value should be roughly 3–4x the quota/target to account for attrition at each stage.
• **Win rate** — Deals won ÷ deals reaching final stage. Track by segment and deal size.
• **Sales cycle length** — Time from first contact to signed contract; shorten this by removing internal approval friction.
• **Average deal size** and **partner-sourced revenue %** — the share of company revenue attributable to BD-originated partnerships.

**Chief Marketing Officer (CMO) — Core Mandate**
• Owns the entire marketing function and reports to the CEO and/or board.
• Sets marketing vision, brand strategy, and growth targets tied to company OKRs.
• Manages multi-million-dollar budgets across brand, demand generation, product marketing, comms, and partnerships.
• Owns marketing P&L: revenue contribution, CAC, LTV:CAC, marketing-sourced/-influenced pipeline, budget efficiency (ROMI).
• Builds and leads the marketing organization: hiring, org design, agency and vendor management.
• Average CMO tenure has hovered around 3.5–4.5 years industry-wide (shorter than other C-suite roles) — a signal that boards expect fast, provable revenue impact, not brand-only storytelling.
• Increasingly a "growth CMO" or "revenue marketing" mandate — many companies have folded the CMO role into a broader Chief Growth Officer or Chief Revenue Officer structure since 2023.

**Leadership Skills for Marketing Executives**
• **Strategic Planning** — Setting 1–3 year roadmaps using frameworks like OKRs, Balanced Scorecard, or the Ansoff Matrix (market penetration, market development, product development, diversification) to prioritize growth bets.
• **P&L Ownership** — Understanding gross margin, contribution margin, CAC payback period, and being personally accountable for hitting revenue and efficiency targets in board meetings.
• **Stakeholder Management** — Communicating with the board, investors, C-suite peers, and teams using data-first narratives; mastering the "one-page brief" and the board deck.
• **Team Building** — Hiring for skill gaps (not clones of yourself), setting career ladders, and retaining senior talent through ownership and growth paths.
• **Executive Communication** — Board-level presentations, investor updates, crisis/reputation management playbooks (acknowledge → contain → communicate → resolve → review).
• **Market Expansion** — Identifying new geographies, segments, or products using TAM/SAM/SOM sizing and a phased go-to-market (GTM) plan.
• **Martech Strategy** — Building a lean, integrated stack (CDP, CRM, analytics, automation) rather than tool sprawl; auditing and consolidating annually — martech budgets are under heavy scrutiny in 2026 with average utilization of licensed tools often below 50%.
• **AI & Innovation** — Deploying AI for content production, predictive analytics, and personalization at scale, while establishing governance (brand safety, data privacy, disclosure) around generative AI use.

**Negotiation Fundamentals Every BDM Needs**
• **BATNA** (Best Alternative to a Negotiated Agreement) — Know your walk-away point before entering the room.
• **Anchoring** — The first credible number shapes the entire negotiation; anchor high but defensibly.
• **Win-win structuring** — Trade on what costs you little but the other side values highly (e.g., co-marketing exposure vs. cash discount).

**Common Mistakes That Get Candidates Rejected**
• BDM candidates who can't quantify their pipeline or win rate in an interview.
• CMO candidates who talk only about creative campaigns with no revenue, CAC, or board-metric fluency.
• Confusing "networking" with "business development" — BD requires closing structured deals with clear economics, not just relationship maintenance.
• No evidence of P&L or budget accountability at any level.

**What Hiring Managers/Boards Expect**
For BDM roles: a documented deal you sourced and closed, with the economics and how you handled a hard negotiation point. For CMO roles: a growth story with a clear "before/after" on revenue contribution, CAC efficiency, or market share — told the way a board would want to hear it, in under two minutes.`,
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
      { question: "What is BATNA?", answer: "Best Alternative to a Negotiated Agreement — your walk-away point in a negotiation" },
      { question: "What is pipeline coverage ratio?", answer: "Total pipeline value relative to quota, typically targeted at 3–4x" },
      { question: "What is the Ansoff Matrix used for?", answer: "Prioritizing growth strategy across market penetration, market development, product development, and diversification" },
      { question: "What is CAC payback period?", answer: "The time it takes to recover customer acquisition cost from that customer's revenue/margin" },
      { question: "Roughly how long is average CMO tenure industry-wide?", answer: "About 3.5–4.5 years, shorter than most other C-suite roles" },
      { question: "What is anchoring in negotiation?", answer: "Setting the first credible number to shape the rest of the negotiation" },
      { question: "What is partner-sourced revenue %?", answer: "Share of company revenue attributable to BD-originated partnerships" },
      { question: "What is a Chief Revenue Officer (CRO) structure?", answer: "A model that merges marketing, sales, and BD growth accountability under one revenue leader" },
    ],
    quiz: [
      { q: "A CMO reports to whom?", options: ["Marketing Manager", "VP of Sales", "CEO/Board", "CTO"], correct: 2 },
      { q: "Business Development primarily focuses on?", options: ["Fixing bugs", "New revenue through partnerships & markets", "Employee training", "Office management"], correct: 1 },
      { q: "What is P&L?", options: ["Product & Launch", "Profit & Loss", "Planning & Logistics", "Performance & Learning"], correct: 1 },
      { q: "Stripe's BD strategy focused on?", options: ["TV advertising", "Developer partnerships & platform integrations", "Door-to-door sales", "Print media"], correct: 1 },
      { q: "A CMO's key metrics include?", options: ["Server uptime", "Revenue contribution & brand equity", "Code quality", "Office attendance"], correct: 1 },
      { q: "A healthy pipeline coverage ratio relative to quota is typically:", options: ["1x", "3–4x", "10x", "It doesn't matter"], correct: 1 },
      { q: "BATNA refers to:", options: ["A CRM feature", "Your best alternative if the negotiation fails", "A pricing discount", "A branding framework"], correct: 1 },
      { q: "The Ansoff Matrix helps leaders prioritize:", options: ["Email subject lines", "Growth strategy across markets and products", "Social media posting times", "Office layout"], correct: 1 },
      { q: "Average CMO tenure industry-wide is generally:", options: ["Longer than the CEO's", "Around 3.5–4.5 years", "Over 10 years", "Fixed by law"], correct: 1 },
      { q: "A common reason BDM candidates get rejected in interviews is:", options: ["Too much negotiation experience", "Inability to quantify pipeline, win rate, or deal economics", "Too many closed deals", "Excessive CRM usage"], correct: 1 },
    ],
  },

  certifications: {
    notes: `A structured 8-week roadmap to earn 10–15 industry-recognized certifications that employers in Kenya and internationally actually check for. This plan prioritizes FREE, high-ROI credentials first, then layers in portfolio proof — because certificates alone rarely get anyone hired; certificates plus a demonstrated portfolio do.

**Phase 1 — Foundation (Week 1–2)**
• **Google – Fundamentals of Digital Marketing** (Google Digital Garage / Skillshop) ⭐⭐⭐⭐⭐ — Free, ~40 hours, Interactive Advertising Bureau (IAB) accredited. Covers SEO, SEM, email, content, analytics, e-commerce.
• **HubSpot Academy – Digital Marketing Certification** ⭐⭐⭐⭐⭐ — Free, ~9 hours, covers inbound marketing, lead generation, and customer journeys; widely recognized on LinkedIn.
• **Meta Blueprint – Digital Marketing Associate** ⭐⭐⭐⭐⭐ — Free via Meta Blueprint learning paths; Facebook & Instagram advertising fundamentals.

**Phase 2 — Analytics & Measurement (Week 3)**
• **Google Analytics 4 (GA4) Certification** (Skillshop) ⭐⭐⭐⭐⭐ — Free. Event tracking, conversions, exploration reports, attribution. Exam has ~70 questions, 90-minute limit, valid 12 months.
• **Google Ads Search Certification** ⭐⭐⭐⭐⭐ — Free. Bidding strategies, Quality Score, ad copy, keyword match types. Retake allowed immediately if failed.
• **Google Ads Display / Video Certification** ⭐⭐⭐⭐☆ — Free. Remarketing, YouTube Ads, programmatic basics.

**Phase 3 — Paid Ads Specialist (Week 4)**
• **Meta Media Buying Professional Certification** ⭐⭐⭐⭐⭐ — Paid exam (~$150 via Certiport/Pearson VUE, price varies by region), advanced FB/IG advertising; carries real weight with agencies.
• **Meta Media Planning Professional** ⭐⭐⭐⭐☆ — Paid; budget and campaign planning at scale.
• **TikTok Academy – TikTok Ads Manager Certification** ⭐⭐⭐⭐☆ — Free; increasingly requested for social/paid roles as TikTok ad spend keeps growing.

**Phase 4 — Email & Automation (Week 5)**
• **HubSpot Email Marketing Certification** — Free. • **HubSpot CRM/Inbound Certification** — Free. • **Klaviyo Certified Email/SMS Specialist** — Free, e-commerce-specific, well regarded by DTC brands and agencies.

**Phase 5 — SEO & Content (Week 6)**
• **HubSpot SEO Certification** — Free. • **Coursera – Content Marketing (UC Davis)** — Free to audit, ~$49 for certificate; part of the Digital Marketing Specialization. • **Google Search Console** proficiency (no formal cert but a required skill — document a real audit). • **Semrush SEO Fundamentals / SEO Toolkit Course** — Free, exam-based certification, valid 12 months.

**Phase 6 — AI for Marketing (Week 7)**
• **Google AI Essentials** (Coursera, ~$49 or free with financial aid) — Practical generative AI prompting for marketing tasks.
• **Microsoft AI Skills Challenge / Career Essentials in Generative AI** — Free via Microsoft Learn + LinkedIn Learning.
• **HubSpot – Using AI in Marketing / AI for Marketers** — Free.
• **Adobe – Generative AI / Firefly for Creatives** — Free introductory modules.
This phase matters more every year: by 2026, most job postings for content, social, and paid media roles explicitly list "comfort with AI tools (ChatGPT, Midjourney/Firefly, Copilot)" as a requirement, not a bonus.

**Phase 7 — Advanced / Capstone (Week 8)**
• **LinkedIn Learning – Become a Digital Marketing Specialist** (Learning Path) — Requires LinkedIn Premium/Learning subscription (~$29.99/month, often free via library or university access).
• **Coursera – Digital Marketing Specialization (University of Illinois)** — Optional, paid (~$49/month via subscription), deeper strategic grounding, useful for management-track CVs.
• **Google Project Management Certificate** — Optional but valuable for anyone aiming at marketing operations or campaign management leadership.
• **edX / Udemy – Complete Digital Marketing Course** — Paid (~$15–20 on sale), practical project-based finishing course.

**Essential Free Tools to Master (document proficiency, don't just "know of")**
GA4, Google Ads, Google Tag Manager, Google Search Console, Looker Studio, Meta Business Suite, Meta Ads Manager, Canva, Adobe Express, Mailchimp (free tier), HubSpot CRM (free tier), Klaviyo (free tier), Semrush (free tier), Ahrefs Webmaster Tools (free), WordPress, Shopify Basics (free trial).

**10 Portfolio Projects Employers Actually Care About**
1. A complete Meta Ads campaign (objective, targeting, creative, results screenshot, budget). 2. A Google Search Ads campaign with keyword strategy and Quality Score notes. 3. A high-converting landing page (built in Webflow/Framer/WordPress). 4. A full SEO audit for a real (even local/small) business, with prioritized fixes. 5. A 30-day social content calendar with rationale per post. 6. An email automation sequence (welcome series or abandoned cart) with copy and flow diagram. 7. A GA4-connected Looker Studio dashboard. 8. A monthly performance report template with insights, not just numbers. 9. A full digital strategy for a local business (research → objectives → channel plan → budget → KPIs). 10. A personal marketing portfolio site showcasing all of the above.

**How to Sequence and Present This on LinkedIn/CV**
Add each certification to LinkedIn immediately upon completion (Licenses & Certifications section) — this compounds visibility in recruiter search. Group certifications by theme on your CV (Analytics, Paid Media, SEO/Content, AI) rather than listing chronologically. Link directly to your portfolio site in your LinkedIn headline and CV header, not buried at the bottom.

**Common Mistakes**
• Collecting certificates without ever building a real campaign or dashboard — recruiters increasingly ask "show me, don't tell me" in interviews.
• Letting GA4 or Ads certifications lapse (most expire after 12 months) without renewing.
• Skipping the AI phase — this is now table stakes, not a differentiator.
• Spending money on paid certifications before exhausting the free, equally-respected ones (Google, HubSpot, Meta core certs are free and carry more recognition than most paid ones).

**What a Hiring Manager Actually Expects**
By the end of this roadmap: 10–15 recognized certifications, documented tool fluency, and a live portfolio with at least 3 real (or realistic simulated) campaigns and one working GA4/Looker Studio dashboard — enough to qualify for Digital Marketing Specialist, Performance Marketing, Growth Marketing, or Digital Marketing Manager roles.`,
    terms: [
      { question: "How many certs by end of 60-day plan?", answer: "10–15 industry-recognized certifications" },
      { question: "Which two certifications matter most if you only have time for two?", answer: "Google Ads Search and Google Analytics 4 (GA4) — the universal recruiter filters" },
      { question: "How long is a GA4 certification exam?", answer: "About 90 minutes, roughly 70 questions, valid for 12 months" },
      { question: "What matters MORE than certifications to employers?", answer: "Portfolio projects with real, documented results" },
      { question: "Name three core free certifications in Phase 1.", answer: "Google Fundamentals of Digital Marketing, HubSpot Digital Marketing Certification, Meta Blueprint Digital Marketing Associate" },
      { question: "Is Meta Media Buying Professional free or paid?", answer: "Paid — roughly $150 via Certiport/Pearson VUE, price varies by region" },
      { question: "What is Klaviyo certification useful for?", answer: "E-commerce/DTC email & SMS marketing — well regarded by online retail brands" },
      { question: "Why does the AI for Marketing phase matter in 2026?", answer: "Comfort with AI tools (ChatGPT, Firefly, Copilot) is now a stated requirement in most marketing job postings" },
      { question: "Name three of the 10 recommended portfolio projects.", answer: "A Meta Ads campaign, an SEO audit, and a GA4 Looker Studio dashboard (any three of the ten)" },
      { question: "Why add certifications to LinkedIn immediately?", answer: "It compounds visibility in recruiter keyword search over time" },
      { question: "How should certifications be grouped on a CV?", answer: "By theme (Analytics, Paid Media, SEO/Content, AI) rather than chronologically" },
      { question: "What is a common mistake with GA4/Ads certifications?", answer: "Letting them lapse — most expire after 12 months and need renewal" },
      { question: "Is the Google Fundamentals of Digital Marketing course accredited?", answer: "Yes — it is IAB (Interactive Advertising Bureau) accredited" },
      { question: "What free tool documents SEO technical health?", answer: "Google Search Console" },
      { question: "What is the free tier tool most used for building dashboards?", answer: "Looker Studio, connected to GA4 data" },
      { question: "What's the recommended free SEO certification in Phase 5?", answer: "Semrush SEO Fundamentals / SEO Toolkit Course" },
      { question: "What should be linked in your LinkedIn headline?", answer: "Your live portfolio site, not buried at the bottom of your profile" },
      { question: "By the end of the 60-day plan you should have how many certifications?", answer: "10–15" },
    ],
    quiz: [
      { q: "What matters MORE than certifications to employers?", options: ["Certificate count", "Portfolio projects with real results", "LinkedIn followers", "College GPA"], correct: 1 },
      { q: "By the end of the 60-day plan you should have how many certifications?", options: ["1–2", "3–5", "10–15", "50+"], correct: 2 },
      { q: "Which two certifications should you prioritize if time is limited?", options: ["Meta Media Planning and Klaviyo", "Google Ads Search and GA4", "Semrush and Adobe", "LinkedIn Learning paths only"], correct: 1 },
      { q: "How long is a GA4 certification typically valid?", options: ["3 months", "12 months", "5 years", "Forever"], correct: 1 },
      { q: "Meta Media Buying Professional certification is:", options: ["Free", "A paid exam via Certiport/Pearson VUE", "Only available to agencies", "Discontinued"], correct: 1 },
      { q: "Why is the AI for Marketing phase now important?", options: ["It's optional filler", "AI tool fluency is now commonly required in job postings", "It replaces all other certifications", "It's only for developers"], correct: 1 },
      { q: "Which is a recommended portfolio project?", options: ["A resume with no examples", "A GA4-connected Looker Studio dashboard", "A list of certifications only", "A cold email template"], correct: 1 },
      { q: "Which tool is best for building a marketing performance dashboard?", options: ["Canva", "Looker Studio", "Mailchimp", "WordPress"], correct: 1 },
      { q: "Why should you add certifications to LinkedIn immediately?", options: ["It has no effect", "It compounds visibility in recruiter search over time", "It removes them from your CV", "It's required by Google"], correct: 1 },
      { q: "A common mistake in the certification roadmap is:", options: ["Collecting certificates without building real campaigns", "Getting the free Google certifications first", "Adding certifications to LinkedIn", "Building a portfolio site"], correct: 0 },
    ],
  },
};
