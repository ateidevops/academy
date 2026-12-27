// Programmatic advertising. Industry figures and platform changes were checked in December 2026.
import type { CourseSection } from "./specializationCourses";

export const PROGRAMMATIC_ADS_COURSE: CourseSection = {
  id: "programmatic-advertising",
  title: "Programmatic Advertising",
  description: "DSPs, real-time bidding, private deals, ad quality and fraud",
  notes: `Programmatic advertising is the use of software to buy and sell ad space. It covers banners, video, audio, connected TV and digital billboards. The technology is powerful and the waste is real, so a good programmatic buyer spends as much time on quality as on targeting.

**Who does what**
• **Advertiser** — The brand that pays. An agency often buys for it.
• **DSP (demand-side platform)** — Where buyers set budgets, audiences and bids. Examples are Display & Video 360, The Trade Desk and Amazon DSP.
• **Ad exchange** — The marketplace where the auctions run.
• **SSP (supply-side platform)** — Where publishers offer their ad space and set minimum prices.
• **Publisher** — The site, app, channel or screen that shows the ad.
• **Ad server** — Stores and delivers the creative, and counts impressions and clicks independently.
• **Verification company** — Measures viewability, fraud and brand safety. Examples are DoubleVerify and Integral Ad Science.

**What happens while the page loads**
1. Someone opens a page or app with an ad space.
2. The publisher's SSP sends out a bid request. It describes the page, device, rough location and ad size, plus an ID where that is allowed.
3. DSPs check it against their campaigns and decide whether to bid, and how much.
4. The exchange runs the auction and picks a winner.
5. The winning ad loads.
All of this takes a fraction of a second. It is called real-time bidding, or RTB. RTB is one kind of programmatic buying, not all of it.

**First-price auctions**
Most open auctions are now first-price, which means the winner pays what it bid. If you bid $3.00 and the next bid is $2.40, you pay $3.00. In the older second-price model you would have paid about $2.41. Many DSPs therefore use bid shading, which estimates the lowest bid likely to win. A bid is a real cost, so never enter a high number "just to be safe".

**The four ways to buy**
• **Open auction** — Any eligible buyer can bid. Largest reach, usually the lowest price, most quality risk.
• **Private auction** — Selected buyers are invited to bid, above a minimum price. Also called a private marketplace, or PMP.
• **Preferred deal** — One buyer gets a first look at a fixed price. The buyer may decline, and the volume is not guaranteed.
• **Programmatic guaranteed** — A fixed price and a committed volume, delivered by software. Best for launches and must-have placements.
Private deals run on a deal ID, which the publisher shares and the buyer enters in the DSP. If a deal does not spend, check the deal ID, the minimum price, the creative size and whether your targeting is too narrow.

**Pricing and the maths**
• **CPM** — Cost for 1,000 impressions: spend ÷ impressions × 1,000.
• **vCPM** — Cost for 1,000 viewable impressions.
• **eCPM** — The effective CPM, used to compare buys priced in different ways.
Example: site A costs KES 250 CPM and 60% of its ads are viewable. Its vCPM is 250 ÷ 0.60 = KES 417. Site B costs KES 350 CPM and 90% are viewable. Its vCPM is 350 ÷ 0.90 = KES 389. The site that looks expensive is the better buy.

**Targeting without wasting money**
• **Contextual** — Match the content of the page. No personal data is needed, and it has improved a lot.
• **First-party data** — Your own customers and visitors, used with their permission. This is your strongest data.
• **Third-party data** — Audiences bought from data companies. Test it against a campaign without it, because it adds cost and is often inaccurate.
• **Lookalikes** — People who resemble your customers.
• **Geography, time and device** — Simple and reliable. Start here.
Every extra filter raises the price and shrinks the reach. Set a frequency cap too, so the same person does not see one ad thirty times. Three to five a week is a common starting point to test, not a rule.

**Cookies: what really happened**
For years the industry prepared for Chrome to remove third-party cookies. It did not. Chrome still leaves the choice to users, and in October 2025 Google retired most of its Privacy Sandbox replacements, including Topics and Protected Audience. Safari and Firefox block third-party cookies by default, and iPhone apps must ask before tracking. Plan for a mix: some people can be recognised and many cannot.
In Kenya, the Data Protection Act restricts commercial use of personal data without express consent. Ask permission before you upload a customer list, and get legal advice for large or sensitive data.

**Quality: where the money goes**
The Association of National Advertisers in the US tracks real campaigns. In the second quarter of 2026, 45.1% of programmatic spend reached impressions that were measurable, viewable, free of fraud and not on made-for-advertising sites. That was a record high, which shows how much is still lost. Transaction costs took 27.2%.
• **Viewability** — The industry standard for display is at least 50% of the pixels in view for one second. For video it is 50% for two seconds. It means the ad could be seen, not that someone looked at it.
• **Invalid traffic** — Bots, hidden ads and faked clicks. Unusually high click rates are a warning, not a success.
• **MFA (made-for-advertising) sites** — Pages built to show as many ads as possible. They often score well on viewability, so viewability alone will not protect you.
• **Brand safety** — Avoiding harmful content for every brand. Brand suitability is what fits your brand in particular.

**Your protection checklist**
1. Use an inclusion list of approved sites and apps instead of trying to block bad ones one at a time.
2. Check ads.txt, where a publisher lists who may sell its space, and sellers.json, where an exchange lists who it represents.
3. Prefer short supply paths. The supply chain object in a bid request shows each company that handled it. A version released in November 2026 can also show companies that handle the request without handling the money.
4. Read the site and app report every week, and remove whatever you would be embarrassed to show the client.
5. Get log-level data and fee details written into the contract.

**The market keeps moving**
• **Microsoft** — Set 28 February 2026 as the end date for its Invest DSP, formerly Xandr, and named Amazon DSP as the preferred partner for its customers.
• **Google Ads** — Is moving Display campaigns into Demand Gen in stages. Voluntary migration began in June 2026 and automatic migration is to follow. It cannot be reversed, and manual CPC bidding is not supported there, so plan the move.
• **Curation** — Sellers now package sites and data into ready-made deals. Useful, but ask what the package contains and what it costs.

**When should a small business use it?**
Often, not yet. Many DSPs expect a large minimum spend, while Google Ads reaches display and video space with no such minimum. Fix search, social and the website first. Programmatic earns its place when you need reach beyond those channels, formats such as connected TV or digital billboards, or direct deals with chosen publishers.

**Measuring the result**
Match the measure to the goal. For awareness, use reach, frequency, completed views and brand lift. For sales, use a holdout test: keep one group or region without ads and compare. Be careful with view-through conversions, which credit an ad that was only shown. A banner on enough pages will take credit for sales that were coming anyway.

**Practise this week**
Write a one-page media plan for a Nairobi bank or property developer with KES 500,000. Choose the buying types, name 20 sites for the inclusion list, set the frequency cap, and calculate the impressions you can afford at two different CPMs. Then check ads.txt on five of those sites by adding /ads.txt to the web address.

**Check the current rules**
Confirm details with IAB Tech Lab, the Media Rating Council and your DSP's own help pages. Platforms in this field open, merge and close every year.`,
  terms: [
    { question: "What is a DSP?", answer: "Demand-side platform: where buyers set budgets, audiences and bids" },
    { question: "What is an SSP?", answer: "Supply-side platform: where publishers offer ad space and set minimum prices" },
    { question: "What is real-time bidding?", answer: "An auction for one ad impression, held while the page loads" },
    { question: "First-price vs second-price auction?", answer: "In first-price the winner pays its own bid. In second-price it pays just above the next highest bid" },
    { question: "What is bid shading?", answer: "Lowering a first-price bid to the lowest amount likely to win" },
    { question: "What is a private marketplace (PMP)?", answer: "An auction or deal that only invited buyers can use, through a deal ID" },
    { question: "Preferred deal vs programmatic guaranteed?", answer: "Both have a fixed price. Only programmatic guaranteed commits to a volume" },
    { question: "How do you calculate CPM?", answer: "Spend ÷ impressions × 1,000" },
    { question: "What counts as a viewable display ad?", answer: "At least 50% of its pixels in view for one second" },
    { question: "What counts as a viewable video ad?", answer: "At least 50% of its pixels in view while two seconds play" },
    { question: "What is an MFA site?", answer: "Made for advertising: a page built mainly to show as many ads as possible" },
    { question: "ads.txt vs sellers.json?", answer: "ads.txt is a publisher's list of who may sell its space. sellers.json is an exchange's list of who it represents" },
    { question: "What is an inclusion list?", answer: "A list of approved sites and apps, and the only places your ads may run" },
    { question: "What is contextual targeting?", answer: "Choosing ad space by the content of the page, with no personal data" },
    { question: "What is a holdout test?", answer: "Keeping one group or region without ads, to see what the ads really added" },
  ],
  caseStudies: [
    {
      title: "From 400,000 sites to 5,000",
      brand: "JPMorgan Chase",
      challenge: "In 2017 the bank's display ads were appearing on about 400,000 web addresses a month, far too many for anyone to check.",
      strategy: "The team looked at which sites led to any activity beyond an impression. Only 12,000 did, about 3%. A person then reviewed those, removed about 7,000 that were unsuitable, and left an approved list of about 5,000.",
      results: "The bank said it saw little change in the cost of impressions or the visibility of its ads, and no decline in its performance metrics.",
      takeaway: "Reach on paper is not reach that works. A short list that a person has checked can match a huge one that nobody has.",
    },
    {
      title: "Switching off two-thirds of the spend",
      brand: "Uber",
      challenge: "Uber was spending roughly $150 million a year on ads for app installs, much of it through networks that reported excellent results.",
      strategy: "Its performance marketing team, then led by Kevin Frisch, turned off about two-thirds of that spend and watched the installs. Uber also took several ad companies to court.",
      results: "Frisch has said that installs barely changed, because many people credited to ads were coming anyway. One network, Phunware, agreed in 2020 to pay $6 million to settle Uber's claim that it had billed for clicks it did not deliver.",
      takeaway: "Reported conversions are not proof. The strongest test of an ad channel is to pause part of it and see what happens to the business.",
    },
    {
      title: "Cutting $200 million that few people saw",
      brand: "Procter & Gamble",
      challenge: "P&G, one of the world's largest advertisers, pressed platforms for viewing data. It learned that the average ad in a mobile news feed was viewed for 1.7 seconds.",
      strategy: "It cut $200 million from digital advertising in 2017, including 20% to 50% at several large media companies. It moved the money to TV, audio and e-commerce media to reach more people.",
      results: "Reuters reported more than $100 million cut between April and June 2017, with the same rate held for the rest of the year. Total advertising stayed close to the year before, at $7.1 billion compared with $7.2 billion.",
      takeaway: "Ask for the data before you renew the budget. Cutting waste does not have to mean advertising less.",
    },
  ],
  quiz: [
    { q: "Which platform does an advertiser use to set bids and audiences?", options: ["SSP", "Ad exchange", "DSP", "Publisher"], correct: 2 },
    { q: "In a first-price auction you bid $4.00 and the next bid is $2.50. What do you pay?", options: ["$4.00", "$2.51", "$3.25", "$2.50"], correct: 0 },
    { q: "A brand needs a fixed price and a committed volume on a news site for a launch. What fits best?", options: ["Open auction", "Preferred deal", "Private auction", "Programmatic guaranteed"], correct: 3 },
    { q: "You have KES 60,000 and the CPM is KES 300. How many impressions can you buy?", options: ["20,000", "200,000", "18,000", "2,000,000"], correct: 1 },
    { q: "Site A: CPM KES 200, 40% viewable. Site B: CPM KES 300, 75% viewable. Which is cheaper for each viewable impression?", options: ["Site A", "They are equal", "Site B", "It cannot be calculated"], correct: 2 },
    { q: "What is true about third-party cookies in Chrome in 2026?", options: ["Chrome still supports them, with user choice", "Chrome removed them in 2024", "Topics replaced them", "They work only for Google ads"], correct: 0 },
    { q: "A site has very high viewability, dozens of ads on each page and thin content. What is it probably?", options: ["A premium publisher", "An ad server", "A private marketplace", "A made-for-advertising site"], correct: 3 },
    { q: "Where does a publisher list the companies allowed to sell its ad space?", options: ["robots.txt", "ads.txt", "sellers.json", "The DSP"], correct: 1 },
    { q: "What is the best evidence that programmatic ads caused extra sales?", options: ["A high click rate", "View-through conversions", "A holdout test", "A low CPM"], correct: 2 },
    { q: "What was the lesson from Chase cutting its site list?", options: ["More sites always bring better results", "A small, checked list can perform as well as a huge one", "Display ads never work", "Viewability does not matter"], correct: 1 },
  ],
};
