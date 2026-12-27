import { CLIENT_ACQUISITION_COURSE } from "./clientAcquisitionCourse";
import { ECOMMERCE_ADS_COURSE } from "./ecommerceAdsCourse";
import { GOOGLE_ANALYTICS_COURSE } from "./googleAnalyticsCourse";
import { PROGRAMMATIC_ADS_COURSE } from "./programmaticAdsCourse";
import { TECHNICAL_SEO_COURSE } from "./technicalSeoCourse";
// Specialization courses: in-demand marketing career tracks
// Same shape as the Knowledge Center Section type.

export interface CourseTerm { question: string; answer: string }
export interface CourseQuiz { q: string; options: string[]; correct: number }
export interface CourseCase {
  title: string;
  brand: string;
  challenge: string;
  strategy: string;
  results: string;
  takeaway: string;
}
export interface CourseSection {
  id: string;
  title: string;
  description: string;
  notes: string;
  terms: CourseTerm[];
  caseStudies: CourseCase[];
  quiz: CourseQuiz[];
}

const BASE_COURSES: CourseSection[] = [
  {
    id: "market-research",
    title: "Market Research",
    description: "Consumer insights, surveys, trends, data analysis",
    notes: `Market research is how you replace opinions with evidence. Every strong campaign, product launch, or positioning statement starts here.

**The Research Process**
• **Define the decision** — Never research "to learn about customers". Research to answer a decision: which segment to target, which price to charge, which message to lead with.
• **Choose the method** — Qualitative (why) vs Quantitative (how many). Use qual to generate hypotheses, quant to validate them.
• **Sample properly** — A biased sample of 1,000 is worse than a representative sample of 200. Watch for selection bias and survivorship bias.
• **Collect** — Surveys, interviews, focus groups, diary studies, social listening, search-volume analysis, sales data, review mining.
• **Analyse** — Clean, segment, cross-tab, look for differences between groups, not just averages.
• **Report a recommendation** — Insight without a recommendation is trivia.

**Primary vs Secondary Research**
• **Primary** — Data you collect yourself: surveys, interviews, usability tests, mystery shopping, A/B experiments.
• **Secondary** — Data that already exists: industry reports, census data, competitor filings, Google Trends, Statista, KNBS, Semrush.
Always exhaust secondary first — it is faster and free.

**Qualitative Toolkit**
• **Depth interviews** (5–8 per segment) — Ask about past behaviour, not future intentions. "Tell me about the last time you bought X."
• **Focus groups** (6–8 people) — Great for reaction to concepts, bad for sensitive topics (groupthink).
• **Jobs To Be Done** — People "hire" products for a job. Uncover the functional, emotional and social job.
• **Review mining** — Read 1-star and 3-star reviews of competitors. That's your positioning gold.

**Quantitative Toolkit**
• **Survey design** — Keep under 10 questions. One idea per question. Avoid leading and double-barrelled questions. Randomise option order.
• **Scales** — Likert (1–5 agreement), NPS (0–10 recommend), MaxDiff (trade-off ranking), Van Westendorp (price sensitivity).
• **Sample size** — ~385 for a national read at 95% confidence / ±5% margin of error. 100+ per segment you want to compare.
• **Significance** — Differences below the margin of error are noise. Never report them as findings.

**Analysis Frameworks**
• **TAM / SAM / SOM** — Total, Serviceable, and Obtainable market sizing.
• **Segmentation** — Cluster by need and behaviour, not just age and gender.
• **Perceptual maps** — Plot brands on two attributes buyers care about; empty space = opportunity.
• **SWOT / PESTLE / Porter's Five Forces** — Structure the competitive and macro picture.
• **Trend analysis** — Google Trends, TikTok Creative Center, Semrush, Exploding Topics, category sales data.

**Deliverables that get you hired**
A research report with: objective, method, sample, 3–5 key insights (each with a chart), implication per insight, and one clear recommendation. Executives read the first page only — put the recommendation there.`,
    terms: [
      { question: "Primary vs secondary research?", answer: "Primary = you collect it; secondary = it already exists (reports, Trends, census)" },
      { question: "Qualitative research answers what?", answer: "WHY people behave the way they do — motives, language, barriers" },
      { question: "Quantitative research answers what?", answer: "HOW MANY / how much — size, frequency, statistical differences" },
      { question: "What is TAM, SAM, SOM?", answer: "Total Addressable, Serviceable Available, and Serviceable Obtainable Market" },
      { question: "Rough sample size for ±5% margin of error?", answer: "About 385 respondents at 95% confidence" },
      { question: "What is a double-barrelled question?", answer: "One question asking two things at once — unanswerable and invalid" },
      { question: "What is Van Westendorp used for?", answer: "Price sensitivity — finding an acceptable price range" },
      { question: "What is Jobs To Be Done?", answer: "The functional, emotional and social job a customer hires a product to do" },
      { question: "What is a perceptual map?", answer: "Brands plotted on two buying attributes to reveal white space" },
      { question: "Why mine competitor reviews?", answer: "Unmet needs and customer language you can own in positioning" },
      { question: "What is selection bias?", answer: "Your sample systematically differs from the population you want to describe" },
      { question: "What makes a research report useful?", answer: "It ends in a decision-ready recommendation, not just data" },
    ],
    caseStudies: [
      {
        title: "LEGO — Research That Saved the Company",
        brand: "LEGO",
        challenge: "By 2004 LEGO was near bankruptcy. Consultant research said kids had no time or patience for complex building and wanted instant gratification.",
        strategy: "LEGO ran its own deep ethnographic study — living with families across Europe and the US for months, watching how children actually played. They discovered kids craved mastery: hard, time-consuming builds were the reward, not the barrier.",
        results: "LEGO reversed course, made sets more complex, doubled down on core bricks, and grew into the world's largest toy company by revenue.",
        takeaway: "Observed behaviour beats claimed behaviour. Ethnography catches truths surveys miss.",
      },
      {
        title: "Netflix — Research Behind House of Cards",
        brand: "Netflix",
        challenge: "Commit $100M to an original series with no pilot and no track record in production.",
        strategy: "Analysed viewing data: overlap between fans of the original UK series, David Fincher films, and Kevin Spacey. Three data circles intersected on a large, engaged audience — so the show was greenlit for two full seasons with no pilot.",
        results: "House of Cards drove a record quarter of subscriber additions and launched Netflix's originals strategy.",
        takeaway: "Behavioural data you already own is the cheapest, most predictive research asset you have.",
      },
      {
        title: "Zara — Research at the Speed of Retail",
        brand: "Zara",
        challenge: "Fashion demand shifts weekly; traditional seasonal forecasting produces massive unsold stock.",
        strategy: "Store managers feed daily qualitative feedback (what shoppers asked for, tried on, rejected) into HQ alongside POS data. Designs move from insight to shelf in 2–4 weeks in small batches, then scale only what sells.",
        results: "Industry-leading full-price sell-through and inventory turns roughly double the sector average.",
        takeaway: "Continuous small-scale research beats one big annual study. Build a listening loop, not a project.",
      },
    ],
    quiz: [
      { q: "Which method best explains WHY customers churn?", options: ["A large survey", "Depth interviews", "Google Trends", "Sales dashboard"], correct: 1 },
      { q: "Google Trends data is an example of:", options: ["Primary research", "Secondary research", "Ethnography", "A focus group"], correct: 1 },
      { q: "'Do you like our fast and affordable service?' is flawed because it is:", options: ["Too short", "Double-barrelled and leading", "Quantitative", "Open-ended"], correct: 1 },
      { q: "SOM stands for:", options: ["Sum of Metrics", "Serviceable Obtainable Market", "Standard Operating Model", "Segment Opportunity Map"], correct: 1 },
      { q: "LEGO's turnaround research proved that:", options: ["Kids wanted simpler sets", "Kids wanted mastery and complexity", "Surveys are enough", "Price was the only issue"], correct: 1 },
      { q: "Best first step in any research project?", options: ["Write the survey", "Define the decision it must inform", "Pick a sample", "Choose a tool"], correct: 1 },
    ],
  },
  {
    id: "social-media-specialist",
    title: "Social Media Marketing (Pro)",
    description: "Content creation, editing, scheduling, analytics",
    notes: `The modern social media specialist is a producer, editor, publisher and analyst. Strategy is worthless without an execution system.

**Platform Roles**
• **TikTok / Reels / Shorts** — Discovery. Reach strangers. Hook in 1 second, native and unpolished.
• **Instagram Feed & Carousels** — Consideration and saves. Educational value, strong first slide.
• **YouTube** — Depth and search longevity. Long-form builds trust and sells high-ticket.
• **LinkedIn** — B2B authority. Text-first, personal POV, no external links in the body.
• **X / Threads** — Real-time commentary and community.
• **Pinterest** — Evergreen search traffic for lifestyle, home, beauty, wedding.

**Content Pillars**
Pick 3–5 pillars and rotate them: Educate, Entertain, Inspire, Prove (social proof), Sell. A healthy mix is roughly 40% educate, 30% entertain, 20% prove, 10% sell.

**Hooks and Retention**
• The first frame decides reach. Use pattern interrupts, bold text overlay, and a curiosity gap.
• Structure: Hook (0–2s) → Payoff promise (2–5s) → Value delivery → CTA.
• Retention edits: cut dead air, jump cuts every 2–3s, captions always on, b-roll to cover.
• Watch time and saves are the algorithm's strongest signals — comments and shares next.

**Production Workflow**
1. **Ideate** — Keep a swipe file. Mine comments, reviews, and top-performing competitor formats.
2. **Batch shoot** — One session, 8–12 videos. Consistent lighting and framing.
3. **Edit** — CapCut / Premiere. Templates for captions, brand fonts and end cards.
4. **Schedule** — Later, Buffer, Metricool or native schedulers. Build a 4-week calendar.
5. **Engage** — First 60 minutes after posting: reply to every comment.
6. **Report** — Weekly: reach, engagement rate, saves, shares, follower growth, link clicks, conversions.

**Metrics That Matter**
• **Engagement Rate** = (likes + comments + shares + saves) ÷ reach × 100. Benchmark: 3–6% is healthy.
• **Average watch time / retention %** — the single best predictor of distribution.
• **Saves and shares** — intent and advocacy signals worth far more than likes.
• **Follower growth rate**, **profile-visit-to-follow rate**, **link CTR**, **CPA from social**.

**Community Management**
Reply in brand voice within a few hours. Turn top comments into new content. Have a crisis playbook: acknowledge, pause scheduled posts, respond publicly once, resolve privately.

**Paid Amplification**
Never boost blindly. Let organic pick winners, then put budget behind posts already earning above-average retention and saves.`,
    terms: [
      { question: "Engagement rate formula?", answer: "(Likes + comments + shares + saves) ÷ reach × 100" },
      { question: "Strongest algorithm signal on short-form video?", answer: "Watch time / retention, then shares and saves" },
      { question: "How long is a hook?", answer: "The first 1–2 seconds — it decides whether reach happens" },
      { question: "What are content pillars?", answer: "3–5 recurring themes that structure your calendar" },
      { question: "Why batch content?", answer: "Consistency and efficiency — one setup produces weeks of posts" },
      { question: "Best platform for B2B authority?", answer: "LinkedIn — text-first personal POV posts" },
      { question: "What does a 'save' signal?", answer: "High perceived value and intent to act later" },
      { question: "What is a pattern interrupt?", answer: "An unexpected opening visual or line that stops the scroll" },
      { question: "Golden hour rule?", answer: "Reply to every comment in the first 60 minutes after posting" },
      { question: "How should you choose posts to boost?", answer: "Amplify organic winners, never boost untested posts" },
      { question: "Why always add captions?", answer: "Most feed video is watched on mute" },
      { question: "Healthy engagement-rate benchmark?", answer: "Roughly 3–6% of reach" },
    ],
    caseStudies: [
      {
        title: "Duolingo — Owning a Persona on TikTok",
        brand: "Duolingo",
        challenge: "Make language learning culturally relevant to Gen Z with almost no paid social budget.",
        strategy: "Handed the account to a small young team with permission to be unhinged. The Duo owl mascot became a chaotic character reacting to trends within hours. Native, fast, zero corporate polish, posting 2–3 times a day.",
        results: "From ~50k to over 10M TikTok followers in about two years, with measurable lifts in app downloads and brand awareness among under-25s.",
        takeaway: "Speed and a distinctive character beat production value. Approval chains kill social performance.",
      },
      {
        title: "Gymshark — Community Before Ads",
        brand: "Gymshark",
        challenge: "Compete with Nike and Adidas on a tiny budget as a bedroom startup.",
        strategy: "Partnered with micro fitness creators before influencer marketing was a category, gifting product and co-creating content. Built a content engine of workout tips, transformations, and UGC rather than product shots.",
        results: "Grew to a billion-dollar valuation with social as the primary acquisition channel.",
        takeaway: "Creator-led content compounds; ad spend does not. Build the community first.",
      },
      {
        title: "Ryanair — Self-Deprecation as Strategy",
        brand: "Ryanair",
        challenge: "One of Europe's most complained-about brands needed to defuse negativity online.",
        strategy: "Adopted a savage, self-mocking TikTok voice that joked about its own cramped seats and fees, using a simple repeatable format (talking plane face + trending audio) that a two-person team could produce daily.",
        results: "Over 2M followers and consistently viral posts, with a measurable improvement in brand sentiment among younger flyers.",
        takeaway: "A repeatable low-cost format plus an honest voice outperforms expensive one-off productions.",
      },
    ],
    quiz: [
      { q: "Which metric best predicts short-form video reach?", options: ["Likes", "Retention / watch time", "Follower count", "Posting time"], correct: 1 },
      { q: "Engagement rate is calculated against:", options: ["Followers only", "Reach", "Impressions of ads", "Website sessions"], correct: 1 },
      { q: "Best practice for boosting budget on social:", options: ["Boost every post", "Amplify proven organic winners", "Only boost product posts", "Boost the newest post"], correct: 1 },
      { q: "Content pillars exist to:", options: ["Fill the grid", "Give the calendar consistent, strategic themes", "Please the algorithm", "Reduce editing time"], correct: 1 },
      { q: "Duolingo's TikTok success came mainly from:", options: ["Big ad spend", "Speed, persona and creative freedom", "Celebrity deals", "Long-form tutorials"], correct: 1 },
      { q: "A high number of saves indicates:", options: ["Low quality", "High perceived value and future intent", "Bot activity", "Poor targeting"], correct: 1 },
    ],
  },
  {
    id: "creative-strategy",
    title: "Creative Strategy",
    description: "Campaign ideas, creative briefs, messaging, concepts",
    notes: `Creative strategy is the bridge between a business problem and an idea that moves people. The strategist does not make the ad — they make the ad inevitable.

**The Creative Brief (the core deliverable)**
1. **Business problem** — What must change commercially?
2. **Audience** — One person, described so vividly the team can picture them.
3. **Insight** — An uncomfortable human truth the audience recognises instantly. Not a fact, a tension.
4. **Single-minded proposition** — One sentence. If it has an "and", it is not single-minded.
5. **Reasons to believe** — Proof the proposition is true.
6. **Desired response** — What should they think, feel, do?
7. **Tone and mandatories** — Brand codes, legal, formats, deadlines.

**Insight vs Observation**
Observation: "People forget to book dentist appointments."
Insight: "People avoid the dentist because the chair makes grown adults feel like children again."
An insight has emotional tension. It makes the room go quiet.

**Concepting**
• Generate 20 territories before judging any. Volume first, quality later.
• Use frameworks: exaggeration, reversal, personification, analogy, absurd consequence, hidden truth reveal.
• Test the idea in one line. If you can't tweet it, it isn't an idea yet — it's an execution.
• A platform idea can run for years across channels. A campaign idea runs for one flight.

**Messaging Architecture**
• **Brand line** — the constant.
• **Campaign line** — the flight-specific expression.
• **Message hierarchy** — primary, secondary, and proof points mapped to funnel stage.
• **Awareness** = emotion and distinctiveness. **Consideration** = benefit and comparison. **Conversion** = urgency, offer, risk removal.

**Creative Effectiveness Principles**
• Emotional campaigns outperform rational ones on long-term profit; rational ones win short-term activation. Aim for roughly 60% brand / 40% activation.
• **Distinctive assets** (colours, characters, sonic logos) drive memory more than persuasion does.
• Fluency beats novelty — get recognised in 0.5 seconds.
• Test creative against the brief, not against personal taste.

**Working with Creatives**
Brief in person. Give constraints, not solutions. Feedback should reference the brief: "This doesn't land the insight" is useful; "I don't like blue" is not.`,
    terms: [
      { question: "What is a single-minded proposition?", answer: "The one idea the campaign must land, in one sentence" },
      { question: "Insight vs observation?", answer: "An observation states a fact; an insight reveals an emotional tension" },
      { question: "What is a creative brief?", answer: "Document turning a business problem into a clear creative challenge" },
      { question: "Platform idea vs campaign idea?", answer: "A platform runs for years across channels; a campaign runs one flight" },
      { question: "What are distinctive brand assets?", answer: "Colours, characters, sounds and shapes that trigger instant brand recall" },
      { question: "Recommended brand vs activation split?", answer: "Roughly 60% long-term brand, 40% short-term activation" },
      { question: "What is an RTB?", answer: "Reason To Believe — proof that makes the proposition credible" },
      { question: "Why generate 20 territories?", answer: "Volume before judgement produces braver, less obvious ideas" },
      { question: "How should you give creative feedback?", answer: "Against the brief and the objective, never personal taste" },
      { question: "Awareness-stage creative should prioritise:", answer: "Emotion and distinctiveness over feature detail" },
      { question: "What is a message hierarchy?", answer: "Primary, secondary and proof messages mapped to funnel stages" },
      { question: "Test of a real idea?", answer: "You can express it in one line without describing the execution" },
    ],
    caseStudies: [
      {
        title: "Dove — Real Beauty from a Single Insight",
        brand: "Dove (Unilever)",
        challenge: "A functional soap brand in a category built on unattainable beauty imagery, with flat growth.",
        strategy: "Global research found only 2% of women called themselves beautiful. That tension became the insight. The Real Beauty platform expressed it across sketches, films, and school programmes — a platform idea, not a campaign.",
        results: "Sales grew from about $2.5B to over $4B in the decade after launch, and the platform is still running 20 years later.",
        takeaway: "One true human tension can power a brand platform for two decades.",
      },
      {
        title: "Old Spice — Reframing the Audience",
        brand: "Old Spice",
        challenge: "Perceived as 'your grandfather's aftershave' and losing share to Axe.",
        strategy: "Insight: women buy most men's body wash. So the ad spoke to women about their men. Absurdist single-take execution with a distinctive character, then real-time video replies to social comments.",
        results: "Sales roughly doubled year on year; the response campaign generated ~40M views in a week.",
        takeaway: "Question who the audience actually is — the buyer is not always the user.",
      },
      {
        title: "Snickers — 'You're Not You When You're Hungry'",
        brand: "Snickers (Mars)",
        challenge: "Grow a mature chocolate bar globally with fragmented local advertising.",
        strategy: "A universal insight — hunger changes personality — expressed through celebrity transformations. Endlessly adaptable across markets, media and moments while keeping identical brand codes.",
        results: "Roughly 15%+ global sales growth and adoption in more than 80 markets; became a decade-long platform.",
        takeaway: "The most scalable ideas are simple, human and infinitely executable.",
      },
    ],
    quiz: [
      { q: "Which is an insight, not an observation?", options: ["Users abandon carts", "People fear looking foolish spending money badly", "Traffic peaks on Fridays", "Mobile is 70% of sessions"], correct: 1 },
      { q: "A single-minded proposition must:", options: ["List all benefits", "Express one idea in one sentence", "Include the price", "Name the channel"], correct: 1 },
      { q: "Distinctive brand assets primarily drive:", options: ["Persuasion", "Memory and recognition", "Price elasticity", "Sales team efficiency"], correct: 1 },
      { q: "Recommended long/short budget split for effectiveness:", options: ["20/80", "60/40 brand to activation", "50/50 always", "90/10"], correct: 1 },
      { q: "Old Spice's breakthrough came from:", options: ["Bigger media budget", "Realising women buy men's body wash", "Lower pricing", "Celebrity endorsement alone"], correct: 1 },
      { q: "Good creative feedback references:", options: ["Personal taste", "The brief and objective", "Competitor ads", "The CEO's preference"], correct: 1 },
    ],
  },
  {
    id: "influencer-marketing",
    title: "Influencer Marketing",
    description: "Creator partnerships, negotiations, campaigns, outreach",
    notes: `Influencer marketing is paid access to someone else's trust. Managed well it is the highest-ROI channel in social; managed badly it is the easiest place to waste budget.

**Creator Tiers**
• **Nano (1k–10k)** — Highest engagement (5–10%), cheapest, often gifting-only. Best for local and authentic proof.
• **Micro (10k–100k)** — The workhorse tier. Strong engagement (3–6%) with real reach. Best ROI for most brands.
• **Macro (100k–1M)** — Reach and credibility, professional delivery, higher cost.
• **Mega / Celebrity (1M+)** — Awareness and fame. Low engagement, high fee, needs a big supporting campaign.

**Vetting a Creator (before you talk price)**
1. **Audience fit** — Request the audience demographics screenshot: country, age, gender split.
2. **Engagement quality** — Real comments with substance, not emoji spam. Check comment-to-like ratio.
3. **Growth curve** — Sudden spikes suggest bought followers.
4. **Brand safety** — Scroll two years back. Check past controversies and competitor deals.
5. **Performance history** — Ask for previous branded-post metrics (reach, saves, link clicks, promo code redemptions).

**Pricing and Negotiation**
• Rough benchmark: $100 per 10k followers per in-feed post, adjusted heavily by niche, engagement and usage rights.
• Price drivers: exclusivity, usage rights (whitelisting/paid amplification), volume, timeline, deliverable complexity.
• Always negotiate a **bundle** (e.g. 3 Reels + 5 Stories + 90-day paid usage) — unit price drops sharply.
• Structures: flat fee, gifting, affiliate/commission, hybrid (base fee + performance bonus). Hybrid aligns incentives best.
• Get **whitelisting** rights — running ads through the creator's handle typically outperforms brand-handle ads.

**Briefing Creators**
Give the non-negotiables (message, claims, mandatories, disclosure, deadline) and hand over the creative execution. Over-scripted content underperforms — you are buying their voice.

**Contracts and Compliance**
Cover deliverables, timelines, approval rounds, exclusivity window, usage rights and duration, payment terms, disclosure requirements (#ad clearly, not buried), and a re-shoot/kill clause.

**Measurement**
• Awareness: reach, impressions, view-through.
• Engagement: ER on branded posts vs their baseline.
• Action: unique promo codes, UTM links, affiliate dashboards.
• Efficiency: CPM, CPE, CPA, and EMV vs actual spend.
• Always run a small paid test of the creator's asset — the best-performing organic creator content is your next best-performing ad.`,
    terms: [
      { question: "Which tier usually gives best ROI?", answer: "Micro creators (10k–100k) — strong engagement with real reach" },
      { question: "Typical nano-creator engagement rate?", answer: "Around 5–10%" },
      { question: "What is whitelisting?", answer: "Running paid ads through the creator's own handle" },
      { question: "Rough pricing benchmark?", answer: "About $100 per 10k followers per in-feed post, niche-adjusted" },
      { question: "Sign of bought followers?", answer: "Sudden follower spikes with flat or generic engagement" },
      { question: "Why use unique promo codes?", answer: "They attribute conversions to a specific creator" },
      { question: "What is a hybrid deal?", answer: "Base fee plus performance bonus or commission" },
      { question: "Why avoid over-scripting?", answer: "You are paying for the creator's authentic voice and trust" },
      { question: "Key contract clauses?", answer: "Deliverables, exclusivity, usage rights, payment, disclosure, kill clause" },
      { question: "What is EMV?", answer: "Earned Media Value — estimated equivalent paid value of earned exposure" },
      { question: "What does CPE measure?", answer: "Cost Per Engagement — spend divided by total engagements" },
      { question: "First vetting step?", answer: "Audience demographics — geography and age must match your target" },
    ],
    caseStudies: [
      {
        title: "Gymshark — Athletes Before Influencers",
        brand: "Gymshark",
        challenge: "No budget to compete with global sportswear giants.",
        strategy: "Signed micro fitness creators on long-term 'athlete' deals instead of one-off posts, gifting product, flying them to events, and co-designing collections so they became genuine brand stakeholders.",
        results: "Grew into a billion-dollar brand with influencer partnerships as the primary acquisition engine.",
        takeaway: "Long-term partnerships compound trust; one-off posts rent attention and disappear.",
      },
      {
        title: "Daniel Wellington — Scaling Micro at Volume",
        brand: "Daniel Wellington",
        challenge: "Launch a watch brand globally with almost no traditional media budget.",
        strategy: "Gifted watches to thousands of micro creators with a unique discount code each. No fees for most — product plus a commission. Codes made every partnership measurable and self-selecting.",
        results: "Roughly $200M revenue within about five years, selling millions of watches almost entirely through creator-driven demand.",
        takeaway: "Volume of small, trackable partnerships can outperform a few expensive celebrity deals.",
      },
      {
        title: "Fenty Beauty — Inclusion as the Casting Brief",
        brand: "Fenty Beauty",
        challenge: "Enter a saturated beauty market dominated by legacy giants.",
        strategy: "Cast creators across every skin tone and body type at launch, seeding all 40 foundation shades simultaneously so the product promise and the creator roster told the same story.",
        results: "About $100M in the first 40 days and roughly $570M in year one.",
        takeaway: "Your creator roster is a message. Casting is strategy, not logistics.",
      },
    ],
    quiz: [
      { q: "Which tier typically delivers the best ROI?", options: ["Nano", "Micro", "Macro", "Celebrity"], correct: 1 },
      { q: "Whitelisting means:", options: ["Approving a creator list", "Running paid ads from the creator's handle", "Blocking competitors", "Exclusive contracts"], correct: 1 },
      { q: "Best way to attribute creator-driven sales?", options: ["Follower count", "Unique promo codes and UTM links", "Likes", "Story views"], correct: 1 },
      { q: "Daniel Wellington scaled mainly through:", options: ["TV ads", "Thousands of gifted micro creators with codes", "One celebrity", "Retail stores"], correct: 1 },
      { q: "Over-scripting creator content usually:", options: ["Improves performance", "Reduces authenticity and performance", "Is legally required", "Lowers cost"], correct: 1 },
      { q: "Which drives creator price up most?", options: ["Shorter caption", "Paid usage rights and exclusivity", "Posting on a Monday", "Brand size"], correct: 1 },
    ],
  },
  {
    id: "experiential-marketing",
    title: "Experiential Marketing",
    description: "Events, pop-ups, activations, brand experiences",
    notes: `Experiential marketing turns a brand into something people can walk into, touch and remember. Its real product is not the event — it is the content and word of mouth the event generates.

**Formats**
• **Pop-up store** — Temporary retail. Sells and builds hype through scarcity.
• **Brand activation** — Branded moment inside a bigger event (festival, sports, conference).
• **Sampling** — Product trial at scale in high-footfall locations.
• **Immersive installation** — A designed space built for photography and sharing.
• **Launch event / press day** — Media, creators and partners in one room.
• **Roadshow** — One activation replicated across cities.
• **Hybrid / virtual** — Streamed or AR-extended for reach beyond the physical footprint.

**Planning Framework**
1. **Objective** — Awareness, trial, data capture, sales, or content? Pick one primary.
2. **Audience and location** — Footfall quality beats footfall quantity.
3. **The core moment** — One thing people will queue for and photograph.
4. **Journey design** — Approach → hook → engage → reward → capture data → share.
5. **Budget** — Typical split: build/production 40%, staffing 15%, permits/venue 15%, product 10%, content 10%, contingency 10%.
6. **Amplification plan** — Creators invited, paid social behind event content, PR angle. Budget this *before* the build.
7. **Measure and follow up** — Data capture and post-event nurture turn a moment into pipeline.

**Designing for Shareability**
• A single hero photo moment with clear brand codes in frame.
• Good lighting — most activations fail because the photos look bad.
• A reward for sharing: free product, entry, or personalisation.
• Personalisation (engraving, custom mixes, name printing) massively increases dwell time and shares.

**Operations**
Site visit, permits and licences, insurance, power and Wi-Fi, health and safety, staffing rotas and brand training, run sheet by the minute, contingency for weather, teardown and logistics.

**Measurement**
• **Footfall** and dwell time
• **Interactions** and samples distributed
• **Data captured** (emails, opt-ins) and cost per lead
• **Content generated** — UGC posts, tagged mentions, creator deliverables
• **Earned reach and PR value**
• **Post-event conversion** — redemption of event-only codes
• **Cost per meaningful interaction** — the honest efficiency metric`,
    terms: [
      { question: "Real product of an activation?", answer: "The content and word of mouth it generates, not the event itself" },
      { question: "What is a pop-up store?", answer: "Temporary retail space creating scarcity, trial and hype" },
      { question: "Key design goal for shareability?", answer: "One well-lit hero photo moment with brand codes in frame" },
      { question: "What is dwell time?", answer: "How long a visitor stays engaged in the activation" },
      { question: "Why personalise the experience?", answer: "It increases dwell time, sharing and emotional attachment" },
      { question: "When should amplification be planned?", answer: "Before the build — never as a leftover budget line" },
      { question: "Cost per meaningful interaction?", answer: "Total cost ÷ genuine brand interactions — the honest efficiency metric" },
      { question: "What is a run sheet?", answer: "Minute-by-minute operational schedule for the event day" },
      { question: "Primary risk in outdoor activations?", answer: "Weather — always have a contingency plan" },
      { question: "Why capture data on site?", answer: "It converts a one-off moment into an ongoing nurture pipeline" },
      { question: "Footfall quality vs quantity?", answer: "A smaller on-target crowd beats a large irrelevant one" },
      { question: "What is a roadshow?", answer: "One activation concept replicated across multiple cities" },
    ],
    caseStudies: [
      {
        title: "Rhode — The Pop-Up as a Content Engine",
        brand: "Rhode Skin",
        challenge: "A digitally native beauty brand needed physical presence and cultural heat without a retail network.",
        strategy: "Built minimal, highly photogenic pop-ups in a signature colourway with limited-edition products and creator-first guest lists. Every surface was designed as a camera background; queues were part of the spectacle.",
        results: "Hours-long queues, sell-outs, and hundreds of millions of organic social impressions per activation.",
        takeaway: "Design the space for the camera first and the shopper second — the reach dwarfs the footfall.",
      },
      {
        title: "Red Bull Stratos — Experience as Global Media",
        brand: "Red Bull",
        challenge: "Reinforce 'gives you wings' beyond advertising claims.",
        strategy: "Funded and staged Felix Baumgartner's supersonic jump from the stratosphere as a live-streamed event, with the brand present but never intrusive. A single experience engineered for global broadcast and endless content.",
        results: "Over 8M concurrent YouTube live viewers, billions of media impressions, estimated media value far exceeding the reported ~$30M cost.",
        takeaway: "The biggest experiential returns come from events built to be watched, not just attended.",
      },
      {
        title: "Glossier — Retail Designed for Instagram",
        brand: "Glossier",
        challenge: "Translate an online community into physical retail without conventional store economics.",
        strategy: "Pop-ups and flagships treated as showrooms and content sets: pastel rooms, mirrors, staff in signature uniforms, and no pressure to buy. Products in low quantities, experience maximised.",
        results: "Reported sales per square foot rivalling Apple stores at peak, with stores acting as major organic content sources.",
        takeaway: "A store can be a media channel. Judge it on brand reach as well as till receipts.",
      },
    ],
    quiz: [
      { q: "The main ROI driver of most activations is:", options: ["On-site sales", "Content and earned reach generated", "Staff hours", "Venue prestige"], correct: 1 },
      { q: "When should the amplification budget be set?", options: ["After the event", "Before the build, as part of the plan", "Only if the event succeeds", "Never"], correct: 1 },
      { q: "Which most increases dwell time?", options: ["Louder music", "Personalisation", "More signage", "Bigger logo"], correct: 1 },
      { q: "Red Bull Stratos proves that:", options: ["Events must be local", "Experiences engineered for broadcast scale globally", "Sampling is best", "PR is unnecessary"], correct: 1 },
      { q: "Best honest efficiency metric for activations:", options: ["Total footfall", "Cost per meaningful interaction", "Number of staff", "Square metres"], correct: 1 },
      { q: "Why capture emails on site?", options: ["Legal requirement", "To convert a moment into a nurture pipeline", "To count footfall", "For security"], correct: 1 },
    ],
  },
  {
    id: "marketing-pm",
    title: "Marketing Project Management",
    description: "Timelines, budgets, coordination, cross-functional teams",
    notes: `Marketing project management is why campaigns actually ship. The skill is turning ambition into a dated, owned, resourced plan — and protecting the team from chaos.

**The Campaign Lifecycle**
1. **Intake** — A written brief with objective, budget, deadline and approver. No brief, no project.
2. **Scope** — Deliverables list, out-of-scope list, assumptions.
3. **Plan** — Work breakdown, dependencies, critical path, owners, dates.
4. **Execute** — Daily standups or async check-ins, unblock, track.
5. **Launch** — Go/no-go checklist, QA, staged rollout.
6. **Retrospective** — What worked, what broke, what changes next time.

**Planning Tools**
• **Work Breakdown Structure** — Break the campaign into tasks no longer than 3 days each.
• **Gantt chart** — Dependencies and the critical path (the chain that sets the launch date).
• **Kanban** — Backlog → In progress → In review → Approved → Live. Enforce WIP limits.
• **RACI** — Responsible, Accountable, Consulted, Informed. One Accountable per deliverable, always.
• **Backward planning** — Start at launch date, subtract every lead time (legal 5 days, print 10 days, creative 2 rounds).

**Budget Management**
• Build a line-item budget: media, production, talent, tools, agency fees, contingency (10–15%).
• Track committed vs spent vs forecast, not just spent.
• Raise POs before work starts; reconcile invoices monthly.
• Report variance with a reason and an action, never just a number.

**Cross-Functional Coordination**
Marketing depends on design, product, sales, legal and finance. Give each a clear ask, a deadline and a definition of done. Publish one source of truth (Asana, Monday, ClickUp, Notion, Jira) and refuse to run the project in DMs.

**Risk and Change Control**
Keep a risk log: risk, likelihood, impact, mitigation, owner. For scope changes require a change request: what's added, what's the cost in time and money, what gets dropped. Scope creep is a budget event, not a favour.

**Approvals**
Two rounds maximum, consolidated feedback, one named approver. Late feedback moves the launch date — state that in the plan up front.

**Metrics for the PM**
On-time delivery rate, budget variance, number of approval rounds, cycle time from brief to live, and rework rate.`,
    terms: [
      { question: "What is the critical path?", answer: "The dependency chain that determines the earliest possible launch date" },
      { question: "What does RACI stand for?", answer: "Responsible, Accountable, Consulted, Informed" },
      { question: "How many people are Accountable per deliverable?", answer: "Exactly one" },
      { question: "What is backward planning?", answer: "Starting from the launch date and subtracting every lead time" },
      { question: "Recommended contingency budget?", answer: "10–15% of total budget" },
      { question: "Committed vs spent?", answer: "Committed is contracted but unpaid; spent is invoiced and paid" },
      { question: "What is scope creep?", answer: "Unmanaged additions to scope without added time or budget" },
      { question: "What is a change request?", answer: "A formal note of added scope with its time and cost impact" },
      { question: "Purpose of WIP limits?", answer: "Prevent too many parallel tasks and speed up completion" },
      { question: "What is a go/no-go checklist?", answer: "Final pre-launch QA gate covering assets, tracking, legal and links" },
      { question: "Why hold a retrospective?", answer: "To convert lessons into process changes for the next campaign" },
      { question: "Ideal maximum task length in a WBS?", answer: "About three days — longer tasks hide risk" },
    ],
    caseStudies: [
      {
        title: "Spotify Wrapped — An Annual Project Machine",
        brand: "Spotify",
        challenge: "Ship a personalised global campaign to hundreds of millions of users on one fixed date every year, across data, design, engineering and marketing.",
        strategy: "Planning starts roughly 9–12 months out with a fixed launch date, frozen data cut-off, staged localisation, and a single cross-functional squad with clear owners per workstream. Scope is cut ruthlessly rather than moving the date.",
        results: "Consistently the most-shared marketing moment of the year, driving huge app engagement and download spikes each December.",
        takeaway: "Fix the date and flex the scope. A protected deadline forces prioritisation.",
      },
      {
        title: "Apple Launch Events — Backward Planning Perfected",
        brand: "Apple",
        challenge: "Coordinate product, supply chain, retail, PR and marketing to a single global reveal moment with zero leaks.",
        strategy: "Every launch is planned backward from keynote day: embargoed press kits, pre-produced assets, rehearsed run-of-show, retail readiness checklists and strict need-to-know information control.",
        results: "Decades of near-flawless launches that reliably generate global coverage and day-one demand.",
        takeaway: "Backward planning plus rehearsal removes launch-day surprises.",
      },
      {
        title: "Airbnb — Rebuilding the Marketing Operating Model",
        brand: "Airbnb",
        challenge: "In 2020 demand collapsed and the marketing organisation had to be rebuilt around fewer, bigger bets.",
        strategy: "Cut performance-marketing sprawl, consolidated into a small number of brand-led campaigns with clear owners, simplified approvals, and shifted planning to quarterly integrated cycles.",
        results: "Returned to growth with marketing spend well below pre-pandemic levels while direct traffic rose to roughly 90% of bookings.",
        takeaway: "Fewer projects, clearer ownership and simpler approvals beat a crowded calendar.",
      },
    ],
    quiz: [
      { q: "The critical path determines:", options: ["The budget", "The earliest possible launch date", "The creative concept", "Team size"], correct: 1 },
      { q: "In RACI, how many people are Accountable?", options: ["One", "Two", "Everyone", "None"], correct: 0 },
      { q: "Scope creep should be handled with:", options: ["Goodwill", "A change request showing time and cost impact", "Overtime", "Ignoring it"], correct: 1 },
      { q: "Recommended contingency in a campaign budget:", options: ["0%", "10–15%", "50%", "2%"], correct: 1 },
      { q: "Spotify Wrapped succeeds largely because the team:", options: ["Moves the date when needed", "Fixes the date and flexes scope", "Skips planning", "Outsources everything"], correct: 1 },
      { q: "Backward planning starts from:", options: ["Today", "The launch date", "The budget", "The brief approval"], correct: 1 },
    ],
  },
  {
    id: "brand-marketing",
    title: "Brand Marketing",
    description: "Brand positioning, messaging, identity, strategy",
    notes: `Brand marketing builds the mental availability that makes every other marketing pound work harder. Performance marketing harvests demand; brand marketing creates it.

**Brand Strategy Stack**
• **Purpose** — Why the brand exists beyond profit.
• **Vision / Mission** — Where you're going and what you do daily to get there.
• **Values** — The behaviours you'll defend when it costs money.
• **Positioning** — For [audience], [brand] is the [frame of reference] that [benefit] because [RTB].
• **Personality and voice** — Consistent human character across every touchpoint.
• **Identity** — Logo, colour, type, imagery, motion, sound.
• **Architecture** — Branded house (Google) vs house of brands (P&G) vs endorsed and hybrid models.

**Positioning Principles**
• Position against a **frame of reference** buyers already understand, then differentiate inside it.
• Differentiation must be **meaningful, credible and defensible**.
• You cannot own an attribute a competitor already owns — find the uncontested space.
• Test positioning with the "only" test: "We are the only ___ that ___." If a competitor can say it too, keep working.

**Brand Equity and Growth**
• **Mental availability** — Being thought of in buying situations. Built by reach and distinctive assets.
• **Physical availability** — Being easy to buy. Distribution beats persuasion.
• **Category Entry Points** — The situations that trigger category purchase. Own more of them and you grow.
• **Light buyers drive growth** — Most brand growth comes from many occasional buyers, not loyalists.
• **Distinctiveness > differentiation** for memory: be instantly recognisable before you argue you're better.
• **The 95:5 rule** — At any moment ~95% of buyers are not in market. Advertising mostly builds future memory.

**Measuring Brand**
• Prompted and unprompted awareness
• Brand consideration and preference
• Share of Voice vs Share of Market (ESOV — excess share of voice predicts share growth)
• Brand search volume, direct traffic share
• Net Promoter Score and sentiment
• Price premium and elasticity

**Rebranding**
Only rebrand for a real reason: a strategy change, a merger, damaged equity, or a badly outdated identity. Protect distinctive assets that still carry equity — throwing them away destroys recognition built over years.`,
    terms: [
      { question: "Positioning statement structure?", answer: "For [audience], [brand] is the [frame] that [benefit] because [RTB]" },
      { question: "Brand vs performance marketing?", answer: "Brand creates future demand; performance harvests existing demand" },
      { question: "What is mental availability?", answer: "The likelihood a brand is recalled in a buying situation" },
      { question: "What is physical availability?", answer: "How easy the brand is to find and buy" },
      { question: "Category Entry Points?", answer: "The situations and needs that trigger category buying" },
      { question: "The 95:5 rule?", answer: "About 95% of buyers are out-of-market at any time; ads build future memory" },
      { question: "Distinctiveness vs differentiation?", answer: "Distinctiveness = recognisable; differentiation = meaningfully different" },
      { question: "What is ESOV?", answer: "Excess Share of Voice over Share of Market — predicts share growth" },
      { question: "Branded house vs house of brands?", answer: "One master brand (Google) vs independent product brands (P&G)" },
      { question: "Who drives most brand growth?", answer: "Light, occasional buyers — not heavy loyalists" },
      { question: "The 'only' test?", answer: "'We are the only X that Y' — if rivals can say it, it isn't positioning" },
      { question: "When is rebranding justified?", answer: "Strategy shift, merger, damaged equity, or a truly outdated identity" },
    ],
    caseStudies: [
      {
        title: "Mastercard — Dropping the Name",
        brand: "Mastercard",
        challenge: "Modernise a legacy financial brand for a digital, icon-driven world.",
        strategy: "Research showed the interlocking circles were recognised by roughly 80% of consumers without the wordmark. In 2019 the name was removed from the primary logo, betting entirely on the distinctive asset, and a sonic identity was added for voice and payment moments.",
        results: "A symbol-only brand that works at app-icon scale worldwide, with the sonic logo deployed across millions of transaction touchpoints.",
        takeaway: "Distinctive assets, once measured, can carry a brand alone. Measure recognition before you redesign.",
      },
      {
        title: "Patagonia — Values as Positioning",
        brand: "Patagonia",
        challenge: "Grow a premium outdoor brand while resisting the commoditisation of outdoor apparel.",
        strategy: "Made environmental activism the core of positioning — the 'Don't Buy This Jacket' ad, repair programmes, 1% for the Planet, and eventually transferring ownership to a climate trust. Every marketing decision defers to the values.",
        results: "Roughly $1B+ annual revenue with extraordinary loyalty and price premium, and minimal reliance on discounting.",
        takeaway: "Values only build equity when they cost you something. Consistency over decades is the moat.",
      },
      {
        title: "Airbnb — From Performance Back to Brand",
        brand: "Airbnb",
        challenge: "Heavy dependence on paid search and performance channels made growth expensive and fragile.",
        strategy: "Cut most performance spend and reinvested into brand campaigns, PR and product-led storytelling, treating brand as the demand engine and measuring direct/organic traffic as the outcome.",
        results: "Around 90% of traffic became direct or organic, with marketing spend as a share of revenue falling while bookings recovered strongly.",
        takeaway: "Brand investment lowers long-term customer acquisition cost — it is an efficiency play, not a vanity one.",
      },
    ],
    quiz: [
      { q: "Mental availability means:", options: ["Stock on shelf", "Being recalled in buying situations", "Ad frequency", "Website uptime"], correct: 1 },
      { q: "The 95:5 rule says:", options: ["95% of ads fail", "~95% of buyers are out-of-market at any time", "95% margin is ideal", "95% of budget should be brand"], correct: 1 },
      { q: "ESOV predicts:", options: ["Ad recall only", "Market share growth", "CAC", "Churn"], correct: 1 },
      { q: "Mastercard removed its wordmark because:", options: ["Legal reasons", "The symbol alone had ~80% recognition", "Cost savings", "A merger"], correct: 1 },
      { q: "Most brand growth comes from:", options: ["Heavy loyalists", "Many light, occasional buyers", "Employees", "Discount hunters"], correct: 1 },
      { q: "Airbnb's shift to brand marketing resulted in:", options: ["Higher CAC", "~90% direct/organic traffic and lower spend ratio", "Fewer bookings", "No change"], correct: 1 },
    ],
  },
];

export const SPECIALIZATION_SECTIONS: CourseSection[] = [
  ...BASE_COURSES,
  CLIENT_ACQUISITION_COURSE,
  TECHNICAL_SEO_COURSE,
  ECOMMERCE_ADS_COURSE,
  PROGRAMMATIC_ADS_COURSE,
  GOOGLE_ANALYTICS_COURSE,
];
