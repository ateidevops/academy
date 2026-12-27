import type { WeekContent } from "./types";

export const PHASE_3: WeekContent[] = [
  {
    week: 9,
    outcomes: [
      "Match an ad platform and objective to a business goal",
      "Work out a budget and the most you can pay for a customer",
      "Run a fair A/B test and decide what to do next",
    ],
    lessons: [
      {
        title: "Objectives, targeting and platforms",
        minutes: 30,
        body: `When you choose an objective, you tell the platform which people to look for. Choose "traffic" and it finds people who click. Choose "sales" and it finds people likely to buy. Pick the objective closest to what the business needs.

**Which platform?**

| Platform | Strength |
| --- | --- |
| Google Search | People already looking for what you sell |
| Meta (Facebook, Instagram) | Broad reach, visual products, messages |
| TikTok | Discovery through native-looking video |
| LinkedIn | Job titles and industries, usually at a higher cost per click |
| Spotify | Audio awareness while people's eyes are busy |

**Three temperatures of audience**

- **Cold:** they do not know you. Lead with the problem or the story.
- **Warm:** they watched, visited or followed. Lead with proof.
- **Hot:** they messaged or abandoned a cart. Lead with the offer and remove doubts.

**Structure:** a campaign holds the objective, an ad set or ad group holds the audience, schedule and often the budget, and the ad holds the creative. Keep it simple. A small budget split across many audiences teaches you nothing.

**Advertise fairly.** Follow each platform's policies, and take extra care with health, finance, housing, jobs and alcohol. Never target people in a way that exploits a hardship.`,
      },
      {
        title: "Budgets, costs and what a customer is worth",
        minutes: 35,
        body: `**Learn the formulas**

- **CPM** = cost ÷ impressions × 1,000
- **CTR** = clicks ÷ impressions × 100
- **CPC** = cost ÷ clicks
- **Conversion rate** = conversions ÷ clicks × 100
- **CPA** (cost per acquisition) = cost ÷ conversions
- **ROAS** = revenue from ads ÷ ad cost

**Worked example (invented numbers).** You spend KES 10,000. The ads get 50,000 impressions, 1,000 clicks and 20 orders worth KES 1,500 each.

- CPM = KES 200
- CTR = 2%
- CPC = KES 10
- Conversion rate = 2%
- CPA = KES 500
- ROAS = 30,000 ÷ 10,000 = 3

**Is that good?** It depends on the margin. If each order leaves KES 600 after product and delivery costs, you make KES 100 per order after ads. If it leaves KES 400, you lose KES 100 each time, even at a ROAS of 3.

**Your break-even CPA is your profit per order before ads.** Work it out before you spend anything.

**Setting a test budget.** Decide what you can afford to lose while learning. Then estimate: budget ÷ expected CPA = orders you might see. If that is only two or three, test something earlier in the journey, such as messages or clicks.`,
      },
      {
        title: "Creative testing, tracking and retargeting",
        minutes: 30,
        body: `**Run a fair A/B test**

1. Write a hypothesis: "A customer video will get cheaper enquiries than a product photo, because it builds trust."
2. Change **one** thing.
3. Show both versions at the same time, to similar people, with equal budgets.
4. Decide the measure and the end date before you start.
5. Do not call a winner on a handful of results. Small numbers swing a lot by chance.

Test big differences first: offer, angle and format. Button colours come much later.

**Set up tracking before you launch**

- Install the platform's tag or pixel and test the key event.
- Add **UTM tags** to links so that analytics can tell where visitors came from, such as \`?utm_source=instagram&utm_medium=paid&utm_campaign=lunchbox_jan\`.
- Ask "How did you hear about us?" as well. Some journeys can't be tracked, especially on WhatsApp.

**Retargeting** shows ads to people who already interacted with you. Exclude recent buyers, limit how often people see the ad, and stop after a reasonable time.

**Respect privacy.** Tell visitors about tracking, ask for consent where the law requires it, and never upload a customer list without a lawful basis.

**Reading results:** low CTR suggests the ad or audience. Good CTR with few conversions suggests the page, price or trust.`,
      },
    ],
    project: {
      title: "Paid campaign plan",
      steps: [
        "Work out your break-even CPA for one product.",
        "Plan four campaigns: awareness, leads, sales and one 30-second audio script.",
        "For each, set the platform, objective, audience, creative, budget and main KPI.",
        "Design one A/B test with a hypothesis, one change and an end date. You do not need to spend money.",
      ],
      checklist: [
        "Break-even CPA is worked out from real or realistic costs",
        "Each objective matches its goal",
        "The test changes only one thing",
        "Every link has UTM tags with consistent names",
      ],
    },
    quiz: [
      { q: "You spend KES 6,000 and get 12 orders. What is the CPA?", options: ["KES 50", "KES 500", "KES 72,000", "KES 1,200"], correct: 1, why: "6,000 ÷ 12 = KES 500 for each order.", lesson: 1 },
      { q: "Each order leaves KES 400 before ads, and your CPA is KES 500. What is happening?", options: ["You are breaking even", "You make KES 900 an order", "You make KES 100 an order", "You lose KES 100 an order"], correct: 3, why: "400 − 500 = −100. The CPA is above your break-even point.", lesson: 1 },
      { q: "What makes an A/B test fair?", options: ["Changing one thing and running both versions at the same time", "Running version A in June and B in July", "Changing the image, offer and audience together", "Stopping once your favourite is ahead"], correct: 0, why: "With one change under the same conditions, you can say what caused the difference.", lesson: 2 },
      { q: "An ad has a strong CTR but almost no one buys. Where should you look first?", options: ["The ad image", "The CPM", "The landing page, price and trust", "The logo"], correct: 2, why: "The ad is doing its job. People lose interest after the click.", lesson: 2 },
      { q: "Which platform best reaches people already searching for a plumber?", options: ["Spotify", "Google Search", "TikTok", "LinkedIn"], correct: 1, why: "Search captures existing demand at the moment it appears.", lesson: 0 },
    ],
    goDeeper: ["ecommerce-retail-ads", "programmatic-advertising", "growth-performance"],
  },
  {
    week: 10,
    outcomes: [
      "Grow an email list with permission and a useful lead magnet",
      "Write a welcome sequence and segment your list",
      "Plan promotion before, during and after an event",
    ],
    lessons: [
      {
        title: "Lists, lead magnets and permission",
        minutes: 25,
        body: `An email list is an audience you can reach without paying for each message or depending on a feed.

**A lead magnet** is something useful that you give in return for contact details. Good ones are specific, quick to use and close to what you sell. A tax consultant could offer "A one-page VAT deadline calendar for small shops".

**Get permission properly**

- Say what people will receive and how often.
- Let them choose. Do not pre-tick the box.
- Collect only what you need. Often a first name and email are enough.
- Include a working unsubscribe link in every marketing email.
- Never buy a list.

Kenya's Data Protection Act, 2019 covers how businesses collect and use personal data, and other countries have their own rules, such as the GDPR in Europe. When you work for a client, check what applies to them and get advice if you are unsure.

**Keep the list healthy.** Remove addresses that bounce, and try to win back or remove people who have not opened anything for months. A smaller list that reads you is worth more than a large one that ignores you, and it helps your emails stay out of spam folders.`,
      },
      {
        title: "Welcome sequences, segments and newsletters",
        minutes: 30,
        body: `New subscribers are at their most interested on the first day, so use it.

**A four-email welcome sequence**

1. **Immediately:** deliver the lead magnet and say what comes next.
2. **Day 2:** share your most useful tip.
3. **Day 4:** tell a customer's story, with proof.
4. **Day 7:** make a relevant offer with a clear next step.

**Segment by behaviour.** Useful groups include new subscribers, first-time buyers, repeat buyers, and people who clicked on a certain topic. Someone who bought yesterday should not receive "Come and try us".

**A newsletter that gets opened** has one main idea, one or two useful links and a familiar sender name. Send it on a rhythm you can keep.

**What to measure**

- **Click rate:** did people act?
- **Conversions:** did it lead to an enquiry or sale?
- **Unsubscribes and complaints:** are you sending the wrong thing, or too often?
- **Open rate:** use it only as a rough guide. Privacy features in some email apps count opens that never happened.

**Before sending,** test on a phone, click every link, and check the personalisation. "Hi {first_name}" is a classic mistake.`,
      },
      {
        title: "Marketing an event",
        minutes: 30,
        body: `An event has a fixed date, so your plan works backwards from it.

**Before (4 to 6 weeks)**

- Define the goal: ticket sales, leads or community?
- Build one event page with who it is for, what they will gain, the date, place, price and refund terms. Platforms such as Eventbrite can handle registration.
- Announce, then share speakers, behind-the-scenes clips and questions.
- Give partners and speakers ready-made posts.
- Send reminders one week, one day and a few hours before.

**During**

- Use one hashtag and put it where people can see it.
- Assign someone to film short clips and get consent.
- Collect feedback and contact details with a QR code.

**After (within 48 hours)**

- Thank people and share the photos or recording.
- Make one next offer while interest is high.
- Turn the talks into articles, clips and quotes.

**Expect no-shows,** particularly at free events. Track the **attendance rate** = attended ÷ registered × 100. If 200 register and 120 come, that is 60%. Use your own past rates to plan chairs and food.

**Measure the result against the goal,** for example cost per attendee, or sales within 30 days.`,
      },
    ],
    project: {
      title: "Email and event campaign",
      steps: [
        "Create a one-page lead magnet and the sign-up form text, including the permission wording.",
        "Write a four-email welcome sequence and one newsletter.",
        "Define three segments and say what each would receive.",
        "Plan content for one event: before, during and after.",
      ],
      checklist: [
        "The form says what people will receive and how often",
        "Every email has one main action and an unsubscribe link",
        "Segments are based on behaviour or need",
        "The event plan includes follow-up within 48 hours",
      ],
    },
    quiz: [
      { q: "What makes a strong lead magnet?", options: ["It is as long as possible", "It is specific, quick to use and related to what you sell", "It is unrelated, to widen the audience", "It asks for ten personal details"], correct: 1, why: "It should attract likely customers and help them quickly.", lesson: 0 },
      { q: "Why is open rate only a rough guide?", options: ["Emails cannot be measured", "It is illegal to track", "It is always zero on phones", "Some email apps register opens that did not happen"], correct: 3, why: "Privacy features can load images automatically. Clicks and conversions are firmer.", lesson: 1 },
      { q: "A friend offers you a list of 5,000 bought addresses. What should you do?", options: ["Decline, because those people did not give you permission", "Email them once only", "Split it with a competitor", "Use it only for newsletters"], correct: 0, why: "It breaks trust, may break the law, and harms your sender reputation.", lesson: 0 },
      { q: "250 people register and 150 attend. What is the attendance rate?", options: ["40%", "150%", "60%", "75%"], correct: 2, why: "150 ÷ 250 × 100 = 60%.", lesson: 2 },
      { q: "When should you follow up after an event?", options: ["After a month", "Within about 48 hours", "Only if people complain", "Before it ends"], correct: 1, why: "Interest fades quickly, so thank people and make the next offer soon.", lesson: 2 },
    ],
    goDeeper: ["analytics-crm", "experiential-marketing"],
  },
];
