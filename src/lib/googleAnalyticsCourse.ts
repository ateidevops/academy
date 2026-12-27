// Google Analytics 4. Limits, attribution models and reports were checked against Google's help pages in December 2026.
import type { CourseSection } from "./specializationCourses";

export const GOOGLE_ANALYTICS_COURSE: CourseSection = {
  id: "google-analytics-4",
  title: "Google Analytics 4 (GA4)",
  description: "Setup, events, key events, reports, attribution and privacy",
  notes: `Google Analytics 4 shows where your visitors come from, what they do and what leads to a sale or an enquiry. Most accounts collect plenty of data and answer few questions, because nobody planned what to measure. This course takes you from an empty property to a report that supports a decision.

**How GA4 thinks**
Everything in GA4 is an event. A page view is an event, and so are a scroll, a click and a purchase.
• **Event** — Something that happened, such as page_view or purchase.
• **Parameter** — A detail about the event, such as the page address, value or currency.
• **User property** — A detail about the person, such as their membership level.
• **Session** — A group of events in one visit. By default it ends after 30 minutes without activity.
• **Account, property, data stream** — The account is the company. The property holds the data for one business. A data stream is one source: a website, an iOS app or an Android app. Put the website and app of one business in the same property.

**Write a measurement plan first**
Use one line for each business question. Example for a Nairobi clinic:
1. Question: which channels bring appointment requests?
2. Action to measure: someone sends the booking form.
3. Event: generate_lead, with a parameter for the service requested.
4. Decision: move next month's budget to the channel with the lowest cost for each request.
If a line does not lead to a decision, do not track it.

**Set up a property properly**
1. Create the property with the Kenya time zone and Kenyan shillings.
2. Install the tag through Google Tag Manager, or directly with the Google tag. Never use both for the same property, or each page counts twice.
3. Turn on enhanced measurement. It records scrolls, outbound clicks, site search, video, file downloads and form activity without extra code.
4. Set data retention to 14 months. Standard properties offer 2 or 14, and this affects explorations, not the standard reports.
5. Filter out your own team's visits. A new filter starts in testing mode, so test it, then make it active.
6. Limit collection to your own domain with a hostname filter. Google added these in 2026, and they keep out spam and test sites.
7. Add your payment provider to the list of unwanted referrals. Otherwise the payment page takes the credit for your sales.
8. Link Google Ads and Search Console.
Then check your work in DebugView and Realtime. Standard reports can take a day or two to fill.

**The four kinds of event**
• **Automatically collected** — Recorded once the tag is installed, such as first_visit and session_start.
• **Enhanced measurement** — Switched on in the data stream settings.
• **Recommended** — Names set by Google, such as generate_lead, sign_up, add_to_cart and purchase. Use them exactly as written, because some reports depend on them.
• **Custom** — Your own names, for when nothing above fits.
Name custom events in lower case with underscores, such as whatsapp_click. GA4 treats WhatsApp_Click and whatsapp_click as two different events. A name can have up to 40 characters, and an event can carry up to 25 parameters.
To see a custom parameter in reports, register it as a custom dimension. A standard property has room for 50 event dimensions and 25 user dimensions. Never put a page address, an order number or anything else with thousands of values in one.

**Measuring a shop**
The main shopping events are view_item, add_to_cart, begin_checkout and purchase. Every purchase needs a currency such as KES, a value, a unique transaction_id and the list of items. The transaction ID stops one order from counting twice when a customer reloads the thank-you page.
For businesses that sell on WhatsApp or by phone, track the click on the WhatsApp or call link. Remember that a click is not a sale. Record the real sales in a sheet or CRM, and compare the two every month.

**Key events and conversions are not the same**
• **Key event** — Any event you mark as important to the business. A standard property can have 30.
• **Conversion** — A key event shared with Google Ads to measure and optimise campaigns.
Mark only the actions that matter. If scrolling is a key event, almost every visit looks like a success.

**The numbers people misread**
• **Engaged session** — A session that lasts longer than 10 seconds, has a key event, or has at least two page views.
• **Engagement rate** — Engaged sessions ÷ all sessions. If 1,100 of 2,000 sessions are engaged, the rate is 55%.
• **Bounce rate** — The opposite. In this example it is 45%.
• **Users** — GA4 reports mainly on active users, not everyone who ever visited.
GA4 will never match Google Ads or your order system exactly. They count at different times, with different rules and different consent. Agree on one source of truth for revenue, usually the order system, and use GA4 for patterns.

**Which report answers which question**
• **User acquisition** — How did people find us the first time?
• **Traffic acquisition** — What brought each visit?
• **Landing page** — Which pages start good visits?
• **Funnel exploration** — Where do people drop out?
• **Path exploration** — What do people do next?
• **Advertising, Attribution paths** — Which channels work together before a sale?
Two additions are new. Since May 2026 visits from tools such as ChatGPT can appear in their own AI Assistant channel. Since December 2026 a report shows impressions and clicks from Google's AI Overviews and AI Mode, if Search Console is linked.

**Reading a funnel**
In one week 1,000 people view a product, 200 add it to the cart, 120 start checkout and 48 buy.
• **View to cart** — 200 ÷ 1,000 = 20%.
• **Cart to checkout** — 120 ÷ 200 = 60%.
• **Checkout to purchase** — 48 ÷ 120 = 40%.
Do not jump to the lowest percentage. Compare each step with last month and with what is normal for the shop. Then ask why. Here, 72 people were ready to pay and left, so test the payment step on a cheap phone before you buy more traffic. Split the funnel by device too, because an average can hide a broken mobile page.

**Campaign links**
Tag every link you share with utm_source, utm_medium and utm_campaign. Keep one naming sheet, always in lower case. Facebook and facebook become two rows. Never tag links between pages of your own site, because the tag replaces the real source of the visit.

**Attribution**
Attribution decides who gets the credit for a sale. GA4 has three models: data-driven, which is the default, paid and organic last click, and Google paid channels last click. First click, linear, time decay and position-based were removed in 2023, so ignore guides that still teach them in GA4.
The lookback window is how far back GA4 looks for earlier touches. For most key events it is 90 days, and you can choose 30 or 60. No model proves that an ad caused a sale. Only a test with a control group can do that.

**Audiences**
An audience is a group of people defined by behaviour, such as those who added to the cart but did not buy. With Google Ads linked, you can advertise to it or exclude it. GA4 can also predict who is likely to buy in the next 7 days. It needs enough data first: at least 1,000 returning users who bought and 1,000 who did not, in a 7-day period within the last 28 days.

**Privacy**
• **Never send personal details** — Names, emails and phone numbers are forbidden in ordinary events and page addresses. Check that forms do not put them in the URL.
• **Ask before you track** — Kenya's Data Protection Act restricts commercial use of personal data without express consent. Show a clear choice and respect it.
• **Consent mode** — Tells Google tags what the visitor chose. In basic mode the tags wait for consent. In advanced mode they load first and send limited signals without cookies until consent is given. Take legal advice before you choose advanced mode.

**A report people will read**
Use one page with three parts: what happened, why, and what we should do. Give each number a comparison. "Bookings from search rose 18% on last month after the new service pages. Publish two more by 15 March" is worth more than twenty charts.

**Practise this week**
Open the Google Merchandise Store demo account, which is free and holds real data. Find the top three channels by revenue, build a purchase funnel split by device, and write one recommendation of three sentences. Add it to your portfolio.

**Check the current rules**
GA4 changes almost every month. Read "What's new in Google Analytics" in Google's help centre before you train a client or sit the certification.`,
  terms: [
    { question: "What is the basic unit of data in GA4?", answer: "The event. Page views, clicks and purchases are all events" },
    { question: "What is an event parameter?", answer: "A detail sent with an event, such as value, currency or page address" },
    { question: "What is a data stream?", answer: "One source of data in a property: a website, an iOS app or an Android app" },
    { question: "What is an engaged session?", answer: "A session longer than 10 seconds, or with a key event, or with at least two page views" },
    { question: "What is bounce rate in GA4?", answer: "The share of sessions that were not engaged" },
    { question: "Key event vs conversion?", answer: "A key event matters to the business. It becomes a conversion when you share it with Google Ads" },
    { question: "What does enhanced measurement record?", answer: "Scrolls, outbound clicks, site search, video, file downloads and form activity" },
    { question: "Why use recommended event names?", answer: "Some reports and features work only with the exact names, such as purchase and generate_lead" },
    { question: "What must a purchase event include?", answer: "Currency, value, a unique transaction_id and the items" },
    { question: "How do you see a custom parameter in reports?", answer: "Register it as a custom dimension" },
    { question: "Which attribution models does GA4 offer?", answer: "Data-driven, paid and organic last click, and Google paid channels last click" },
    { question: "What does data retention affect?", answer: "How long detailed data stays available in explorations. Standard properties offer 2 or 14 months" },
    { question: "Why exclude your payment provider as a referral?", answer: "So its page does not take credit for sales that another channel brought" },
    { question: "Basic vs advanced consent mode?", answer: "In basic, tags wait for consent. In advanced, they load first and send limited signals without cookies" },
    { question: "Why should UTM tags be in lower case?", answer: "GA4 treats Facebook and facebook as two different sources" },
  ],
  caseStudies: [
    {
      title: "Advertising to likely buyers",
      brand: "McDonald's Hong Kong",
      challenge: "As more customers ordered by phone, McDonald's Hong Kong wanted to grow orders in its app without advertising to everyone who had it.",
      strategy: "It set up GA4 to collect app order data, then used a predictive audience: people likely to buy in the next 7 days. It shared that audience with Google Ads and ran app campaigns that brought those people back to order.",
      results: "Google's case study reports that, for this audience, orders rose 550%, revenue rose 560% and the cost of each action fell 63%.",
      takeaway: "Good event data is worth more than a report, because it can decide who sees the next ad. These figures are for one audience, not the whole business.",
    },
    {
      title: "One report instead of several",
      brand: "412 Food Rescue",
      challenge: "This Pittsburgh charity moves surplus food to people who need it and depends on volunteers. Its small team spent too long gathering figures from several places to learn how volunteers found it.",
      strategy: "With its partner Bounteous, it put website and app data together in GA4. The team could follow a person from a social campaign to the site and into the volunteer app. Automated insights also showed that weekends were slower for volunteers.",
      results: "Time spent on reporting fell by 50%, according to Google's case study. It gives no figure for volunteer growth.",
      takeaway: "Saved time is a real result, above all for a small team. Put the website and app in one property so you see one journey.",
    },
    {
      title: "Repairing data nobody trusted",
      brand: "Epallet",
      challenge: "Sales on this wholesale marketplace were not being credited in GA4. The tags and the data layer were set up wrongly, so the marketing team could not tell which campaigns paid off.",
      strategy: "Its partner Saras Analytics audited every tag, repaired the data layer and Tag Manager, reinstalled the Google Ads and social tags, and added monitoring to catch new faults.",
      results: "Saras reports that revenue and conversion tracking became accurate again and that campaign returns could be measured. It published no before-and-after sales figures.",
      takeaway: "Check the tracking before you judge the campaign. An audit is a service you can sell, and monitoring keeps it from breaking quietly.",
    },
  ],
  quiz: [
    { q: "A visitor reads one page for 25 seconds and leaves. How does GA4 count the session?", options: ["As a bounce", "As engaged", "As a key event", "It is not counted"], correct: 1 },
    { q: "Of 800 sessions, 200 were not engaged. What is the engagement rate?", options: ["25%", "40%", "60%", "75%"], correct: 3 },
    { q: "What turns a key event into a conversion?", options: ["Sharing it with Google Ads", "Renaming it", "Waiting 14 months", "Marking it twice"], correct: 0 },
    { q: "A customer reloads the thank-you page. What stops the order from counting twice?", options: ["The page title", "The currency", "A unique transaction_id", "Enhanced measurement"], correct: 2 },
    { q: "Most sales appear to come from your payment provider's website. What should you do?", options: ["Advertise on that website", "Add it to the unwanted referrals list", "Delete the purchase event", "Change the time zone"], correct: 1 },
    { q: "Which model is the default for reporting in GA4?", options: ["First click", "Linear", "Time decay", "Data-driven"], correct: 3 },
    { q: "Why should you not put UTM tags on links inside your own site?", options: ["They replace the real source of the visit", "They slow the page down", "They are illegal", "They delete cookies"], correct: 0 },
    { q: "In a funnel, 150 people start checkout and 60 buy. What is the completion rate for that step?", options: ["25%", "60%", "40%", "90%"], correct: 2 },
    { q: "Which of these may you send to GA4 in an ordinary event?", options: ["A customer's email address", "The service category requested", "A phone number", "A full name"], correct: 1 },
    { q: "Traffic and engagement look normal, but reported sales suddenly fall to zero. What comes first?", options: ["Stop all ads", "Lower the prices", "Redesign the site", "Compare with real orders and check the tracking"], correct: 3 },
  ],
};
