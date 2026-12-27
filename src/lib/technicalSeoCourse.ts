// Technical SEO. Facts about Google Search, Core Web Vitals and AI crawlers were checked in December 2026.
import type { CourseSection } from "./specializationCourses";

export const TECHNICAL_SEO_COURSE: CourseSection = {
  id: "technical-seo",
  title: "Technical SEO",
  description: "Crawling, indexing, site speed, structured data and audits",
  notes: `Technical SEO makes sure search engines can reach, understand and store your pages. It does not replace good content. It removes the faults that stop good content from being found. By the end of this course you should be able to audit a small business site, rank the problems by impact, and hand a developer a list they can act on.

**How a page gets into Google**
Every technical problem breaks one of these steps, so always ask which step is failing.
1. Discovery: Google finds the URL through a link or a sitemap.
2. Crawling: Googlebot requests the URL and downloads the HTML.
3. Rendering: Google runs the page's JavaScript to see what a visitor would see.
4. Indexing: Google analyses the content, chooses one main version among duplicates, and may store it.
5. Serving: the page can appear for a search. Being indexed does not guarantee a ranking.

**Status codes you must know**
• **200** — The page works. If it says "not found" but returns 200, Google treats it as a soft 404.
• **301 and 308** — Moved permanently. Use these when a URL changes for good.
• **302 and 307** — Moved temporarily. Use these when the old URL will come back.
• **404 and 410** — Not found, or gone. This is the correct answer for a deleted page with no replacement.
• **500 and 503** — The server failed or is unavailable. If this continues, Google slows its crawling and can drop the pages.
Send each old URL straight to its final address. A chain of redirects wastes time for visitors and crawlers.

**Controlling crawling and indexing**
These tools do different jobs, and mixing them up is the most common expensive mistake.
• **robots.txt** — Controls crawling. It does not reliably keep a page out of Google, because a blocked URL can still be indexed from links pointing to it.
• **noindex** — Keeps a page out of search results. Google must be able to crawl the page to see it, so never combine noindex with a robots.txt block.
• **Canonical tag** — Tells Google which version of similar pages you prefer. It is a strong hint, not a command.
• **XML sitemap** — Lists the URLs you want found, up to 50,000 URLs or 50 MB uncompressed in one file. Include only pages that return 200 and that you want indexed, and keep the lastmod date honest.
• **Password** — The right protection for private content. robots.txt is a public file, so it advertises what you list in it.

**Crawl budget: who should care**
Google's own guide is aimed at sites with more than about 1 million pages that change weekly, more than about 10,000 pages that change daily, or many URLs stuck on "Discovered - currently not indexed". A 60-page company site does not have a crawl budget problem. A large shop with filters for size, colour and price can have one, because the filters create endless URL combinations.

**Site structure and internal links**
• **Keep key pages close** — Aim for every important page to be about three clicks from the home page. This is a rule of thumb, not a Google limit.
• **Fix orphan pages** — A page with no internal links is hard to discover and looks unimportant.
• **Use real links** — Google follows an anchor element with an href. A button that only runs JavaScript may never be followed.
• **Write descriptive anchor text** — "Fibre internet packages in Nakuru" helps more than "click here".
• **Choose one address** — Pick https, and pick www or non-www. Redirect every other version to it.

**JavaScript and mobile**
Google indexes the mobile version of your site. Content, links and structured data that exist only on desktop can be missed.
• **Check what Google sees** — Use URL Inspection in Search Console and view the crawled page. If your text is missing, Google does not have it.
• **Prefer server-rendered HTML** — Google can run JavaScript, but rendering adds a step that can fail. Several AI crawlers may not run it at all.
• **Watch the file size** — Googlebot for Search reads the first 2 MB of an HTML file and ignores the rest. Few sites reach this, but large inline images or data can push real content past the cut.

**Core Web Vitals**
Google judges real visits, not a lab test. A page passes when at least 75% of visits meet the "good" level for each metric.
• **LCP (Largest Contentful Paint)** — How fast the main content appears. Good is 2.5 seconds or less.
• **INP (Interaction to Next Paint)** — How fast the page responds to taps, clicks and typing. Good is 200 milliseconds or less. It replaced FID in March 2024.
• **CLS (Cumulative Layout Shift)** — How much the page jumps around. Good is 0.1 or less.
Common fixes: compress the hero image, never lazy-load it, and give it high fetch priority. Set width and height on images so the page does not jump. Remove scripts you do not use, and break long JavaScript tasks into smaller ones.
Field data in PageSpeed Insights covers the last 28 days, so a fix takes weeks to show fully. Speed is one signal among many. A fast page with a poor answer will not outrank a useful one.

**Structured data**
Structured data is code, usually JSON-LD, that states facts about a page in a format machines read easily. It can make a page eligible for rich results such as prices and star ratings. It does not guarantee them.
• **Useful types** — Product, LocalBusiness, Article, BreadcrumbList, Event, JobPosting and Organization.
• **The main rule** — Mark up only what a visitor can see on the page. Invented reviews can lead to a manual action.
• **Check it** — Use the Rich Results Test before launch and the Search Console reports after.
• **Know what has gone** — Google stopped showing FAQ rich results on 7 May 2026. Old guides still recommend FAQ markup for extra space in results. It no longer gives you that.

**AI search**
Google says AI Overviews and AI Mode need no special markup, no llms.txt file and no separate "AI version" of a page. A page must be indexed and allowed to show a snippet. Your control options differ, so choose on purpose.
• **Search generative AI setting in Search Console** — Decides whether Google may use the site in AI Overviews and AI Mode. Turning it off does not affect ordinary rankings.
• **nosnippet and max-snippet** — Limit what can be quoted, in normal results as well.
• **Google-Extended** — Covers training and grounding for products such as the Gemini app. It does not remove you from Search.
• **OAI-SearchBot and GPTBot** — Both belong to OpenAI. The first lets you appear in ChatGPT search. The second collects content for training. You can allow one and block the other.

**Moving a site without losing traffic**
1. Crawl the old site and export every URL, plus the top pages from Search Console.
2. Map each old URL to its closest new page. Do not send everything to the home page.
3. Test the redirects, canonicals and noindex tags on the staging site.
4. Launch, remove any staging block, submit the new sitemap, and use Change of Address if the domain changed.
5. Watch the Page Indexing report daily for two weeks. Keep the redirects for at least a year.

**The audit workflow**
1. Open Search Console. Read Page Indexing, Core Web Vitals and Manual Actions.
2. Crawl the site with a tool such as Screaming Frog, which is free for up to 500 URLs.
3. Compare three lists: URLs in the sitemap, URLs in the crawl, URLs in the index. The gaps are your findings.
4. On large sites, read the server logs to see what Googlebot really requests.
5. Score each issue by impact and effort. "Noindex on the pricing page" comes before "missing alt text on an old blog post".
6. Write each finding as: problem, affected URLs, why it matters, fix, and how to confirm it is fixed.

**Practise this week**
Audit one real site with fewer than 100 pages. Deliver a one-page summary with the top five fixes in order, and one screenshot as evidence for each. That document is a portfolio piece.

**Check the current rules**
This course was checked in December 2026. Search changes often, so confirm details in Google Search Central, web.dev and OpenAI's crawler documentation before you advise a client.`,
  terms: [
    { question: "What are the five steps from URL to search result?", answer: "Discovery, crawling, rendering, indexing and serving" },
    { question: "robots.txt vs noindex?", answer: "robots.txt controls crawling. noindex keeps a page out of results, and Google must be able to crawl the page to see it" },
    { question: "What does a canonical tag do?", answer: "Tells Google which version of similar pages you prefer. It is a strong hint, not a command" },
    { question: "What is a soft 404?", answer: "A page that says nothing was found but returns a 200 status code" },
    { question: "When do you use a 301 instead of a 302?", answer: "301 when the move is permanent, 302 when the old URL will come back" },
    { question: "What are the limits of one XML sitemap?", answer: "50,000 URLs or 50 MB uncompressed" },
    { question: "What is a good LCP?", answer: "2.5 seconds or less, for at least 75% of visits" },
    { question: "What is a good INP?", answer: "200 milliseconds or less, for at least 75% of visits" },
    { question: "What is a good CLS?", answer: "0.1 or less, for at least 75% of visits" },
    { question: "What is an orphan page?", answer: "A page with no internal links pointing to it, so it is hard to discover" },
    { question: "Who needs to manage crawl budget?", answer: "Very large or fast-changing sites, roughly 1 million pages changing weekly or 10,000 changing daily" },
    { question: "What does structured data do?", answer: "States facts about a page in a machine-readable format, which can make it eligible for rich results" },
    { question: "Does FAQ markup still win rich results in Google?", answer: "No. Google stopped showing FAQ rich results on 7 May 2026" },
    { question: "OAI-SearchBot vs GPTBot?", answer: "OAI-SearchBot lets a site appear in ChatGPT search. GPTBot collects content for training" },
    { question: "What five parts belong in an audit finding?", answer: "Problem, affected URLs, why it matters, the fix, and how to confirm it is fixed" },
  ],
  caseStudies: [
    {
      title: "Proving that speed sells",
      brand: "Vodafone",
      challenge: "Vodafone believed faster pages help the business, but wanted proof of the return before investing in Web Vitals.",
      strategy: "It ran an A/B test on a landing page and split paid traffic 50/50. The two versions looked and worked the same, but one was optimised. Critical HTML and a widget were rendered on the server, the hero image was resized, and images further down the page were lazy-loaded.",
      results: "LCP was 31% better on the optimised version. Sales were 8% higher, the lead-to-visit rate 15% higher and the cart-to-visit rate 11% higher, according to the case study on web.dev.",
      takeaway: "Test one thing with everything else equal. That turns \"the site feels slow\" into a figure a finance manager will accept.",
    },
    {
      title: "Fixing the basics first",
      brand: "Saramin, South Korea",
      challenge: "Saramin is one of South Korea's largest job platforms. Its many listing pages had crawling errors, duplicate content and meta tags stuffed with keywords.",
      strategy: "The team started with the crawling errors shown in Search Console. When traffic rose 15% in the first year, they went further. They added canonical URLs, removed duplicates and keyword stuffing, and added job posting, breadcrumb and salary structured data.",
      results: "In the September 2019 hiring season, organic traffic was 102% higher than a year earlier. Sign-ups from organic search rose 93% and the conversion rate rose 9%, according to Google Search Central.",
      takeaway: "Fix errors first, then duplicates, then enhancements. An early win from basic fixes earns the budget for the bigger work.",
    },
    {
      title: "Making a slow search page respond",
      brand: "redBus",
      challenge: "Data from real visitors showed that redBus, a bus ticket platform, reacted slowly to taps and scrolling on its search page, although the team had expected good scores.",
      strategy: "Developers loaded 10 results at a time instead of 30, limited how often the scroll code ran, and stopped updating the whole page on every key press in a form.",
      results: "Loading fewer results cut INP from about 870-900 milliseconds to about 350-370. The form changes improved INP on their page by 72%. redBus reported a 7% overall increase in sales on web.dev.",
      takeaway: "Trust data from real visitors over your own fast laptop. Responsiveness problems usually come from doing too much work at once.",
    },
  ],
  quiz: [
    { q: "A client wants an old offer page removed from Google. Which approach works?", options: ["Block it in robots.txt and add noindex", "Add noindex and leave it crawlable", "Remove it from the sitemap only", "Add a canonical tag to itself"], correct: 1 },
    { q: "A product is discontinued and has no replacement. What should its URL return?", options: ["A 302 to the home page", "A 200 with the words \"not found\"", "A 503", "A 404 or 410"], correct: 3 },
    { q: "Which set of values passes Core Web Vitals?", options: ["LCP 2.1 s, INP 180 ms, CLS 0.05", "LCP 3.0 s, INP 150 ms, CLS 0.05", "LCP 2.0 s, INP 350 ms, CLS 0.10", "LCP 2.4 s, INP 190 ms, CLS 0.30"], correct: 0 },
    { q: "Which site most needs to manage its crawl budget?", options: ["A 40-page law firm site", "A new blog with 12 posts", "A shop whose filters create millions of URLs", "A one-page restaurant site"], correct: 2 },
    { q: "The hero image is the largest element on a page. What should you avoid?", options: ["Compressing it", "Lazy-loading it", "Setting its width and height", "Giving it high fetch priority"], correct: 1 },
    { q: "A client asks for FAQ markup to win more space in Google results. What do you say?", options: ["It works only on mobile", "It works if there are ten questions", "It works only for shops", "Google no longer shows FAQ rich results"], correct: 3 },
    { q: "What does Google say a page needs to be eligible for AI Overviews?", options: ["To be indexed and allowed to show a snippet", "An llms.txt file", "Special AI markup", "Paragraphs under 50 words"], correct: 0 },
    { q: "How do you stay in ChatGPT search but opt out of OpenAI training?", options: ["Block both OpenAI bots", "Block Google-Extended", "Allow OAI-SearchBot and block GPTBot", "Add noindex to every page"], correct: 2 },
    { q: "During a site move, where should old URLs redirect?", options: ["To the closest matching new page", "To the home page", "To the sitemap", "Nowhere, because Google will work it out"], correct: 0 },
    { q: "Which audit finding should be fixed first?", options: ["Missing alt text on an old post", "Two pages with similar titles", "noindex on the pricing page", "A sitemap without images"], correct: 2 },
  ],
};
