import type { WeekContent } from "./types";

export const PHASE_4: WeekContent[] = [
  {
    week: 11,
    outcomes: [
      "Separate measures that drive decisions from vanity numbers",
      "Calculate CAC, ROAS and conversion rate correctly",
      "Write a report that leads to a decision",
    ],
    lessons: [
      {
        title: "Which numbers matter",
        minutes: 25,
        body: `A useful number would change what you do next. If a figure could double or halve and you would carry on as before, it does not need to lead your report.

**Follow the funnel**

- **Reach:** how many different people saw it
- **Impressions:** how many times it was seen, including repeats
- **Engagement:** saves, shares, comments and watch time
- **Clicks and visits:** interest
- **Conversions:** enquiries, orders, bookings
- **Retention:** how many customers come back

**Retention rate** = customers from the start of the period who are still active at the end ÷ customers at the start × 100.

**Tools.** Each platform has its own analytics. Google Analytics 4 shows what people do on your website, and Looker Studio can bring sources together in one dashboard.

**Why do the numbers disagree?** Platforms count conversions differently and may both claim the same sale. Decide on one source of truth, usually your actual orders, and use the others to see trends.

**Always compare.** "2,400 visits" says nothing alone. "2,400 visits, up from 1,800 last month, after the article went live" is information.`,
      },
      {
        title: "CTR, conversion, CAC and ROAS",
        minutes: 35,
        body: `**Two you have met:** CTR shows whether the message earns a click. Conversion rate shows whether the page and offer do their job.

**CAC (customer acquisition cost)** = all sales and marketing cost ÷ new customers

Include salaries, tools and fees, not only adverts. CPA usually looks at one campaign, while CAC looks at the whole effort.

**LTV (lifetime value)** is what a customer is worth over the relationship. A simple version is: average profit per order × orders per year × years they stay.

**Worked example (invented numbers).** Last month the brand spent KES 30,000 on ads and KES 20,000 on a freelancer, and gained 50 new customers.

- CAC = 50,000 ÷ 50 = KES 1,000
- Each customer brings KES 600 profit per order, orders 4 times a year and stays 2 years
- LTV = 600 × 4 × 2 = KES 4,800
- LTV to CAC = 4.8 to 1

A ratio of about 3 to 1 is a common rule of thumb. Also ask **how long it takes to earn the CAC back.** Here it takes two orders, or about six months. A business short of cash may not be able to wait that long.

**Averages hide things.** Break results down by channel, new versus returning customers, and device before you decide.`,
      },
      {
        title: "Reports and recommendations",
        minutes: 30,
        body: `A busy manager should understand your report from the first page alone.

**Structure**

1. **Summary:** three sentences on what happened, why, and what you recommend
2. **Goal against result:** a small table with target, actual and difference
3. **What worked and what did not:** two or three findings with evidence
4. **Recommendations:** each with an owner, date, cost and expected effect
5. **Appendix:** the detail

**Turn data into a recommendation**

> **Fact:** Reels brought 70% of enquiries from 30% of our posts.
> **Meaning:** Short video is our most efficient format.
> **Action:** Move from 2 to 4 Reels a week in March and reduce static posts. Owner: Amina. Review on 31 March.

**Be honest**

- Report bad news early, with a plan.
- Say when you are guessing. "Enquiries rose after the campaign" is not proof that the campaign caused it. Were there holidays, price changes or a competitor closing?
- Do not cut a chart's axis to exaggerate a change.

**Keep charts simple:** lines for change over time, bars for comparisons, and a title that states the point, such as "Enquiries doubled after we added prices".`,
      },
    ],
    project: {
      title: "Executive monthly report",
      steps: [
        "Collect a month of results. Use your own accounts, or make a clearly labelled sample data set.",
        "Calculate CTR, conversion rate, CAC and ROAS, and show your working.",
        "Write a one-page summary with a goal against result table.",
        "Give three recommendations, each with an owner, date and expected effect.",
      ],
      checklist: [
        "The first three sentences would be enough for a busy manager",
        "Every number is compared with a target or an earlier period",
        "CAC includes more than ad spend",
        "Sample data is clearly labelled as sample data",
      ],
    },
    quiz: [
      { q: "A brand spends KES 40,000 on ads and KES 20,000 on staff, and gains 30 customers. What is its CAC?", options: ["KES 1,333", "KES 2,000", "KES 667", "KES 60,000"], correct: 1, why: "60,000 ÷ 30 = KES 2,000. CAC includes staff costs as well as ads.", lesson: 1 },
      { q: "What is the difference between reach and impressions?", options: ["They are the same", "Reach counts clicks", "Reach counts people and impressions count views", "Impressions count only paid views"], correct: 2, why: "One person who sees a post three times is one reach and three impressions.", lesson: 0 },
      { q: "Enquiries rose the week after a campaign began. What can you say for certain?", options: ["Enquiries rose after the campaign began", "The campaign caused the rise", "The campaign failed", "The rise will continue"], correct: 0, why: "Timing alone does not prove cause. Check for other explanations.", lesson: 2 },
      { q: "Which is the strongest recommendation?", options: ["Improve social media", "Do more Reels", "Think about video", "Publish 4 Reels a week in March, owned by Amina, reviewed on 31 March"], correct: 3, why: "It has an action, an owner and a date, so someone can approve it and act.", lesson: 2 },
      { q: "Two ad platforms each claim the same sale. What should you use as the main source of truth?", options: ["The higher number", "Your actual orders", "The two added together", "The platform you prefer"], correct: 1, why: "Your orders are what really happened. Platform figures are best for trends.", lesson: 0 },
    ],
    goDeeper: ["google-analytics-4", "analytics-crm", "strategy-growth"],
  },
  {
    week: 12,
    outcomes: [
      "Turn your 12 weeks of work into a case study and portfolio",
      "Price, propose and start client work professionally",
      "Present yourself well in a CV, on LinkedIn and in interviews",
    ],
    lessons: [
      {
        title: "Case studies and portfolios",
        minutes: 30,
        body: `A case study shows how you think. Employers and clients want to see your decisions as well as your designs.

**Structure**

1. **Context:** who the client is, and the problem
2. **Your role:** what you did, and what others did
3. **Insight:** what the research showed
4. **Approach:** the choices you made and why
5. **Work:** three to five of the best pieces
6. **Result:** what changed, with numbers and dates
7. **Lesson:** what you would do differently

**No real client yet?** Your practice brand counts, as long as you label it "practice project" or "concept". Show expected results as targets, never as results you achieved.

**Portfolio rules**

- Show your best three to five projects. One weak piece lowers the rest.
- Lead with the kind of work you want to be hired for.
- Make it work on a phone and load quickly.
- Put your name, role, location and contact details at the top.
- Ask clients before you publish their figures or unpublished work.

A simple website, a PDF or a public LinkedIn page will do. The thinking matters more than the tool.`,
      },
      {
        title: "Proposals, pricing and onboarding",
        minutes: 35,
        body: `**Three ways to price**

- **Hourly or daily:** simple, but it penalises you for being fast
- **Per project:** a fixed price for a defined scope
- **Monthly retainer:** steady income for ongoing work

**Find your minimum rate**

(Monthly living costs + business costs + tax + savings) ÷ billable hours

If you need KES 90,000 a month and can bill 60 hours, your minimum is KES 1,500 an hour. You will not bill every working hour, because finding clients and administration take time too.

**A two-page proposal**

1. The client's problem, in their own words
2. The result they want
3. What you will do, and what is **not** included
4. Timeline and what you need from them
5. Price, payment terms and how long the quote is valid
6. Next step

**Protect both sides.** Use a written agreement. Ask for a deposit. State how many rounds of changes are included, who owns the finished work, and how either side can end the agreement. For larger contracts, get legal advice.

**Onboard well.** In the first week, hold a kick-off call, collect the brand files, get access through roles, agree on how and when you will report, and choose one early win.

**When scope grows,** say: "Happy to help with that. It's outside our agreement, so I'll send you a price today."`,
      },
      {
        title: "CV, LinkedIn and interviews",
        minutes: 30,
        body: `**CV.** Keep it to one or two pages, adjusted for each job. Start each point with an action and finish with a result:

> Weak: "Responsible for social media."
>
> Stronger: "Planned and produced a 30-day Instagram calendar for a practice brand, including 16 posts and 4 videos."

Only claim results you can explain. An interviewer may ask how you measured them.

**LinkedIn**

- **Headline:** what you do and for whom, not just "Looking for opportunities"
- **About:** a few short paragraphs in the first person
- **Featured:** your best case study
- **Licences and certifications:** add this certificate with its verification link
- Comment helpfully on posts in your field each week. It is often easier than posting.

**Interviews: use STAR**

**S**ituation, **T**ask, **A**ction, **R**esult. Prepare five stories: a success, a failure, a disagreement, a tight deadline and something you taught yourself.

**Expect a practical task.** Ask about the goal, audience and budget before answering. Explain your reasoning and what you would measure.

**Ask them questions too:** "What would a good first three months look like?" and "How do you decide whether marketing is working?"

**Keep a simple tracker** of applications, contacts and follow-up dates, and follow up politely after about a week.`,
      },
    ],
    project: {
      title: "Final submission: campaign, report and case study",
      steps: [
        "Gather your best work from weeks 1 to 11 into one portfolio link.",
        "Write a case study for your practice brand using the seven-part structure.",
        "Write a two-page proposal for a real or imagined client.",
        "Update your CV and LinkedIn profile, then ask someone for feedback.",
      ],
      checklist: [
        "Practice work is clearly labelled as practice",
        "The case study explains why I made my decisions",
        "The proposal states what is not included, the price and payment terms",
        "The portfolio link opens for someone who is not signed in",
      ],
    },
    quiz: [
      { q: "How should you present work for an invented brand?", options: ["As a real client", "Leave it out", "Labelled clearly as a practice project", "With estimated sales shown as results"], correct: 2, why: "Practice work shows skill. Presenting it as client work would be dishonest.", lesson: 0 },
      { q: "You need KES 120,000 a month and can bill 80 hours. What is your minimum hourly rate?", options: ["KES 1,500", "KES 960", "KES 2,400", "KES 150"], correct: 0, why: "120,000 ÷ 80 = KES 1,500.", lesson: 1 },
      { q: "A client asks for extra work outside the agreement. What is the best reply?", options: ["Do it free to be kind", "Refuse and end the project", "Do it and add it to the invoice without telling them", "Agree to help, and send a price for it first"], correct: 3, why: "You stay helpful, and both sides know what it costs.", lesson: 1 },
      { q: "Which CV line is strongest?", options: ["Hard-working team player", "Planned a 30-day calendar with 16 posts and 4 videos for a practice brand", "Responsible for social media", "Good at Canva"], correct: 1, why: "It says what you did, how much of it, and for whom.", lesson: 2 },
      { q: "What does the R in STAR stand for?", options: ["Reason", "Research", "Result", "Review"], correct: 2, why: "Situation, Task, Action, Result. Finish with what changed.", lesson: 2 },
    ],
    goDeeper: ["client-acquisition", "certifications", "sales-leadership"],
  },
];
