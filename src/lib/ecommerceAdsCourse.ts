// E-commerce and retail ads. Platform rules and Kenyan availability were checked in December 2026.
import type { CourseSection } from "./specializationCourses";

export const ECOMMERCE_ADS_COURSE: CourseSection = {
  id: "ecommerce-retail-ads",
  title: "E-commerce & Retail Ads",
  description: "Product feeds, Shopping campaigns, marketplaces and retail media",
  notes: `E-commerce ads show a real product, with its picture and price, to someone who may be ready to buy it. The skill is different from ordinary search ads. You rarely write the ad. You supply good product data, know your margins, and decide which products deserve the money.

**Start with the profit on one order**
Do this before you open any ad platform. Example: a pair of shoes sells for KES 4,000. The stock costs KES 2,400. Delivery and payment fees cost KES 400.
• **Margin before ads** — 4,000 − 2,400 − 400 = KES 1,200, which is 30% of the price.
• **Break-even CPA** — KES 1,200. If an order costs more than this in ads, you lose money on it.
• **Break-even ROAS** — 1 ÷ 0.30 = 3.33. Every shilling of ads must bring in KES 3.33 of sales just to break even.
• **Target ROAS** — To keep KES 400 profit an order you can spend KES 800, so 4,000 ÷ 800 = 5.0, which Google Ads shows as 500%.
A ROAS of 4 is excellent for one shop and a loss for another. It depends on the margin.

**The numbers you will report**
• **ROAS** — Sales from ads ÷ ad spend.
• **ACOS** — Ad spend ÷ sales from ads × 100. This is the usual measure on Amazon. An ACOS of 20% is the same as a ROAS of 5.
• **TACOS** — Ad spend ÷ all sales × 100. It shows how much the whole business depends on ads.
• **New-to-brand** — The share of orders from customers who have not bought from the brand recently. It separates growth from paying for your own regulars.
Example: you spend KES 30,000, ads bring KES 150,000 in sales, and the shop sells KES 500,000 in total. ACOS is 20%, ROAS is 5 and TACOS is 6%.

**The product feed is your targeting**
Shopping ads do not use keywords you choose. The platform reads your product data and decides which searches match, so weak data means weak matches.
• **Always required by Google** — ID, title, description, link, image, availability and price. Most new products also need a brand, and a GTIN if the maker assigned one.
• **Title** — Up to 150 characters, but often cut short on screen, so put the important words first. A useful order is brand, product, key attribute, size or colour. "Bata Men's Leather Office Shoes, Black, Size 42" beats "Quality shoes best price".
• **Image** — A clear product on a plain background, with no watermark, border or promotional text. From 31 January 2027 Google requires at least 500 × 500 pixels.
• **GTIN** — The barcode number. Never invent one. If the maker assigned none, use the brand and MPN.
• **Price and availability** — Must match the product page exactly. A mismatch is a common reason for disapproval.
• **Custom labels** — Five free fields, custom_label_0 to custom_label_4, that shoppers never see. Use them to group products by margin, season, price band or bestseller.

**Google Shopping campaigns**
Products go from your shop into Merchant Center, and from there into Google Ads.
• **Standard Shopping** — You control bids, product groups and negative keywords, and you see the search terms. Good for learning and for tight control.
• **Performance Max** — One campaign across Search, Shopping, YouTube, Display, Discover, Gmail and Maps. Google's AI chooses placements and bids. You control the feed, creative, budget, target, search themes and exclusions.
• **When both hold the same product** — The one with the higher Ad Rank serves. Performance Max lost its automatic priority in October 2024, so older advice on this is wrong.
• **AI Max for Shopping** — A beta that can rewrite titles from your feed and send shoppers to other pages on your site. Check the exclusions before you turn it on.
• **Free listings** — Products in Merchant Center can also appear without payment where Google supports it, so a good feed pays twice.

**Structure campaigns by profit, not by category**
Group products by what you want from them, using custom labels.
1. Winners: proven sellers with healthy margins. Give them the most budget.
2. Hopefuls: new or little-seen products. Give them a small, separate budget so they get a fair test.
3. Low margin: set a higher ROAS target, or leave them out.
4. Out of stock or nearly gone: pause them.
Give automated bidding time. Change a target in small steps, then wait for one or two full buying cycles before you judge it.

**Social catalogue ads**
Meta, TikTok and Pinterest can also build ads from a product catalogue. The pixel, or a server connection, reports which products people viewed.
• **Prospecting** — Show bestsellers to new people. The creative does the hard work here, so test real use, reviews and short video.
• **Retargeting** — Show people what they viewed or left in the cart. Exclude recent buyers and limit how often the ad appears.
A very high retargeting ROAS is often misleading, because many of those people were going to buy anyway.

**Retail media and marketplaces**
Retail media means buying ads from a retailer, on its own site or app, using its shopping data. The buyer is already in the shop.
• **On-site** — Sponsored products in search results, category pages and product pages.
• **Off-site** — The retailer's audience data used to reach shoppers on other sites.
• **In-store** — Screens and displays in physical shops.
Amazon is the largest example. Sponsored Products promote one item and charge per click. Sponsored Brands promote a range. Amazon DSP buys display and video on and off Amazon. Start with an automatic campaign to discover search terms, move the winners into a manual campaign, and block the terms that waste money.
Fix the product page first. More clicks to a page with poor photos, no reviews or no stock will only lose money faster.

**What is available in Kenya**
Checked in December 2026. Confirm before you promise anything to a client.
• **Google** — Merchant Center lists Kenya, with prices in Kenyan shillings. Features vary by country, so check what the client's own account is offered.
• **Jumia** — Sells sponsored placements to brands and sellers in nine African countries, including Kenya.
• **Amazon** — Has no Kenyan store. It matters to exporters who sell to shoppers in the US, UK or elsewhere.
• **TikTok Shop** — Not launched in Kenya, although some users can see a seller link in the app. Do not pay anyone who offers to open an account. TikTok ads that lead to a website or WhatsApp are a separate product.
• **WhatsApp and M-Pesa orders** — Many Kenyan sales finish away from the website. Record the order source, or your ROAS will look worse than it is.

**Weekly routine**
1. Fix disapproved products and price mismatches.
2. Check stock on the top 20 products.
3. Read the search terms and add negatives.
4. Move budget from products below break-even to those above it.
5. Compare platform sales with the shop's real orders. Each platform claims credit, so the totals will not match.

**Practise this week**
Pick ten products from a real shop. Build a feed in a spreadsheet with all the required fields, rewrite the titles, and add custom labels for margin. Then calculate the break-even ROAS of each. It costs nothing, and it is what a client would pay you to do first.

**Check the current rules**
Confirm details in Google Merchant Center Help, Google Ads Help and Amazon Ads before you launch. Feed rules change every year.`,
  terms: [
    { question: "How do you calculate break-even ROAS?", answer: "1 ÷ profit margin before ads. A 30% margin needs a ROAS of 3.33" },
    { question: "What is ACOS?", answer: "Advertising cost of sales: ad spend ÷ sales from ads × 100. It is ROAS turned upside down" },
    { question: "What is TACOS?", answer: "Total advertising cost of sales: ad spend ÷ all sales × 100. It shows how much the business depends on ads" },
    { question: "What does new-to-brand measure?", answer: "Orders from customers who have not bought from the brand recently" },
    { question: "What is a product feed?", answer: "A structured list of your products and their details, which ad platforms use to build and match ads" },
    { question: "How do Shopping ads choose searches without keywords?", answer: "They match searches to your product data, so titles and attributes act as the targeting" },
    { question: "What is a GTIN?", answer: "The global barcode number of a product. Never invent one" },
    { question: "What are custom labels for?", answer: "Grouping products by margin, season or bestseller. There are five, and shoppers never see them" },
    { question: "Standard Shopping vs Performance Max?", answer: "Standard gives more manual control on Shopping. Performance Max runs across all Google channels and automates placement and bids" },
    { question: "Which campaign serves when both hold the same product?", answer: "The one with the higher Ad Rank. Performance Max lost its automatic priority in October 2024" },
    { question: "What is retail media?", answer: "Ads bought from a retailer, on its own site or app or with its shopping data" },
    { question: "How are Sponsored Products charged?", answer: "Per click" },
    { question: "Why can a high retargeting ROAS mislead?", answer: "Many of those shoppers would have bought without the ad" },
    { question: "What often causes a product to be disapproved?", answer: "The price or availability in the feed does not match the product page" },
    { question: "Why structure campaigns by profit?", answer: "So budget goes to products that make money, and new products get a fair, separate test" },
  ],
  caseStudies: [
    {
      title: "Turning a marketplace into an ad business",
      brand: "Jumia",
      challenge: "Jumia had more than 70,000 sellers in nine African countries, but its old ad platform could not grow with them or suit small sellers.",
      strategy: "In 2025 it moved to Mirakl Ads and went live in all nine countries in about two months. Sellers could run sponsored products on search, home, category and product pages, with automated tools for beginners. Shoppable ads came later.",
      results: "Mirakl, the supplier, reports that monthly ad revenue reached nearly five times the old platform's average after 16 months. More than 14,000 sellers used the tools, and sponsored products returned 9 to 1 on average.",
      takeaway: "Retail media is already here for Kenyan sellers. Remember that a supplier published these figures, and compare any average with your own break-even ROAS.",
    },
    {
      title: "Testing the feed like an ad",
      brand: "JYSK",
      challenge: "The home retailer sells in 29 markets. Its product data was built to be stable, so the search team could not change it quickly to match how people search.",
      strategy: "With its agency s360, JYSK added a layer between the main product data and the ad channels. The team could enrich products and test changes without touching the core system. One test put customer review ratings into the ads. Products were split into test and control groups, and the groups swapped halfway.",
      results: "About 60% of the tests won. Google's case study estimates roughly 20 million extra clicks on Shopping ads. That figure is projected from the tests, not counted directly.",
      takeaway: "Treat product data as something you test, not something you upload once. Use a control group, and say clearly when a result is an estimate.",
    },
    {
      title: "Bundles that raised the basket",
      brand: "Made for Locs",
      challenge: "This hair care brand needed to reach Amazon shoppers who did not know that products made for locs existed, and to grow without losing its profit.",
      strategy: "It began with Sponsored Products, then added Sponsored Brands to send shoppers to its brand store. It reviewed keywords and ACOS every week. When it saw customers buying the same three products together, it sold them as bundles and promoted a subscription discount.",
      results: "Amazon's case study, using the brand's own figures, reports a ROAS of 10 on Sponsored Products within six weeks, a 40% higher average order value and 60% more subscription customers.",
      takeaway: "Read ad reports for buying patterns as well as costs. A larger basket makes every click affordable.",
    },
  ],
  quiz: [
    { q: "A product sells for KES 2,000 and leaves KES 500 before ads. What is its break-even ROAS?", options: ["2.5", "4", "5", "25"], correct: 1 },
    { q: "You spend KES 10,000 on ads and they bring KES 40,000 in sales. What is the ACOS?", options: ["4%", "40%", "400%", "25%"], correct: 3 },
    { q: "What mainly decides which searches a Shopping ad appears for?", options: ["Your product data", "A keyword list", "Your logo", "Your follower count"], correct: 0 },
    { q: "Which product title is strongest?", options: ["Best quality phone, buy now!!!", "Phone", "Samsung Galaxy A16, 128GB, Black", "Our number one offer this week"], correct: 2 },
    { q: "The feed says KES 3,000 but the product page says KES 3,500. What is likely to happen?", options: ["Google shows the average", "The product is disapproved", "The ad costs less", "Nothing changes"], correct: 1 },
    { q: "Standard Shopping and Performance Max hold the same product. Which one serves?", options: ["Always Performance Max", "Always Standard Shopping", "The older campaign", "The one with the higher Ad Rank"], correct: 3 },
    { q: "What is the best use of a custom label?", options: ["Grouping products by margin", "Showing a discount to shoppers", "Replacing a missing GTIN", "Adding keywords to the ad"], correct: 0 },
    { q: "ACOS stays the same while TACOS falls. What does this suggest?", options: ["Ads have stopped working", "Ad spend has doubled", "Sales outside ads are growing", "Prices went down"], correct: 2 },
    { q: "In December 2026, a Kenyan client wants to open a TikTok Shop. What do you tell them?", options: ["Pay an agent to open it", "It has not launched in Kenya, so plan another route", "It works only with M-Pesa", "It is only for food sellers"], correct: 1 },
    { q: "A marketplace product has poor photos and no reviews. What comes first?", options: ["Double the bid", "Add Sponsored Brands", "Start retargeting", "Improve the product page"], correct: 3 },
  ],
};
