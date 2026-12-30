import type { CourseSection } from "@/lib/specializationCourses";

/** The four answers a visitor gives before their first lesson. */
export const GOALS = [
  { id: "job", label: "Get a marketing job", note: "Start a career or move up in one", because: "to get a marketing job" },
  { id: "freelance", label: "Freelance", note: "Find clients and do the work for them", because: "to freelance" },
  { id: "business", label: "Grow a business", note: "Bring more customers to your own", because: "to grow a business" },
] as const;

export const LEVELS = [
  { id: "new", label: "I'm new to this", note: "We'll begin with the basics" },
  { id: "some", label: "I have some experience", note: "We'll skip ahead to a deeper course" },
] as const;

export const TOPICS = [
  { id: "social", label: "Social media", new: "social-media", some: "social-media-specialist" },
  { id: "ads", label: "Online ads", new: "digital-marketing", some: "growth-performance" },
  { id: "brand", label: "Branding and creative ideas", new: "brand-marketing", some: "creative-strategy" },
  { id: "clients", label: "Finding clients and closing deals", new: "client-acquisition", some: "business-dev" },
  { id: "data", label: "Data and analytics", new: "google-analytics-4", some: "analytics-crm" },
  { id: "unsure", label: "I'm not sure yet", new: null, some: null },
] as const;

/** Minutes a week. */
export const WEEKLY_GOALS = [
  { minutes: 30, label: "30 minutes a week", note: "A light start" },
  { minutes: 60, label: "1 hour a week", note: "Steady progress" },
  { minutes: 120, label: "2 hours a week", note: "Serious about it" },
  { minutes: 240, label: "4 hours a week", note: "All in" },
] as const;

export type GoalId = (typeof GOALS)[number]["id"];
export type LevelId = (typeof LEVELS)[number]["id"];
export type TopicId = (typeof TOPICS)[number]["id"];

/** For people who don't know what to pick, the goal decides. */
const UNSURE: Record<GoalId, string> = { job: "fundamentals", freelance: "client-acquisition", business: "strategy-growth" };

/** The course that fits the answers. When a super admin has hidden it, another one with a first lesson takes its place. */
export function recommendCourse(goal: GoalId, level: LevelId, topic: TopicId, modules: CourseSection[]): CourseSection | undefined {
  const wanted = TOPICS.find((t) => t.id === topic)?.[level] ?? UNSURE[goal];
  return [wanted, "fundamentals", ...Object.keys(EXERCISES)].map((id) => modules.find((m) => m.id === id)).find((m) => m !== undefined);
}

export interface ExerciseQuestion {
  q: string;
  options: string[];
  correct: number;
  why: string;
  /** The flashcard of the course that this question teaches. It is shown with the answer and then counts as turned. */
  card?: string;
}

/** Three easy questions about the video at the top of the course's lesson, by course id. */
export const EXERCISES: Record<string, ExerciseQuestion[]> = {
  "social-media": [
    { q: "Which of these tells the app most clearly that a post is good?", options: ["Someone likes it", "Someone shares it", "Someone sees it"], correct: 1, why: "Sharing takes more effort than a like, so it is a stronger signal." },
    { q: "A salon wants people to send its post to their friends. Which one should it write?", options: ["Three mistakes that ruin your braids", "We are open today", "Meet our new logo"], correct: 0, why: "It's useful, and everyone knows a friend who makes one of those mistakes." },
    { q: "Your post reached 2,000 people and 60 of them shared it. What is your share rate?", options: ["0.3%", "30%", "3%"], correct: 2, why: "60 divided by 2,000 is 3%.", card: "What is share rate?" },
  ],
  "social-media-specialist": [
    { q: "Where do most people leave a video?", options: ["In the first moments", "Halfway through", "Just before the end"], correct: 0, why: "Those who stay past the start tend to keep watching, so the start decides almost everything.", card: "How long is a hook?" },
    { q: "Which opening line is the best hook?", options: ["Hi guys, welcome back to my page", "Today I want to talk about shoes", "You're washing your white shoes the wrong way"], correct: 2, why: "It names a mistake, so people stay to find out if they make it." },
    { q: "Why put the hook on the screen in words?", options: ["It makes the video longer", "Many people watch with the sound off", "It hides mistakes in the filming"], correct: 1, why: "If the hook is only spoken, those people never get it.", card: "Why always add captions?" },
  ],
  "digital-marketing": [
    { q: "What does Google look at when it ranks these ads?", options: ["Only who pays the most", "The bid and the quality of the ad", "Which business is the oldest"], correct: 1, why: "Your bid times your quality gives the score. A better ad can beat a higher bid.", card: "What is Quality Score?" },
    { q: "Ad A bids 100 shillings with a quality of 2. Ad B bids 50 with a quality of 6. Which one goes on top?", options: ["Ad B", "Ad A", "They share the spot"], correct: 0, why: "Ad A scores 200 and Ad B scores 300, so the cheaper bid wins." },
    { q: "Someone clicks an ad for birthday cakes. Where should it take them?", options: ["To the home page", "To the page about the owner", "To the birthday cakes"], correct: 2, why: "The page should keep the promise the ad made.", card: "What is message match?" },
  ],
  "growth-performance": [
    { q: "You spend 20,000 shillings on marketing and get 40 new customers. What did each one cost?", options: ["800 shillings", "500 shillings", "200 shillings"], correct: 1, why: "20,000 divided by 40 is 500.", card: "What is CPA?" },
    { q: "A customer costs you 500 shillings and brings in 3,000 in profit over time. Is that good?", options: ["Yes, that's six to one", "No, the ad costs too much", "Only if they buy again tomorrow"], correct: 0, why: "A common goal is at least three to one, and this is double that.", card: "What is a healthy LTV:CAC ratio?" },
    { q: "You pay 600 shillings for a customer who brings 300 in profit each month. When is your money back?", options: ["The same day", "After six months", "After two months"], correct: 2, why: "Two months at 300 makes 600. Keep enough cash to wait that long." },
  ],
  "brand-marketing": [
    { q: "You're thirsty, and one drink comes to mind before you reach the fridge. What does that brand have?", options: ["The lowest price", "The newest bottle", "Mental availability"], correct: 2, why: "It won a place in your memory long before you were thirsty.", card: "What is mental availability?" },
    { q: "Which line connects tea to a moment in someone's day?", options: ["Tea for when the rain starts", "We sell quality tea", "Kenya's number one tea"], correct: 0, why: "Now every time it rains, people have a reason to think of it.", card: "Category Entry Points?" },
    { q: "You're bored with your own ads, but customers have only seen them twice. What should you do?", options: ["Change the colours and logo", "Keep them going", "Stop advertising for a while"], correct: 1, why: "When you're getting tired of them, customers are only starting to remember." },
  ],
  "creative-strategy": [
    { q: "Which of these is an insight?", options: ["People forget to book the dentist", "Dentists open at eight", "In that chair, a grown adult feels like a child again"], correct: 2, why: "It's a truth people feel but rarely say. The others are only facts.", card: "Insight vs observation?" },
    { q: "How many messages should one ad carry?", options: ["One", "Three", "As many as fit"], correct: 0, why: "If your message needs the word \"and\", it's probably two messages.", card: "What is a single-minded proposition?" },
    { q: "Where do you write down who you're talking to, what they feel and your message?", options: ["In the ad itself", "In a one-page creative brief", "In a long report"], correct: 1, why: "If it doesn't fit on one page, you haven't decided yet.", card: "What is a creative brief?" },
  ],
  "client-acquisition": [
    { q: "You need new work this month. Who should you talk to first?", options: ["Strangers, by email", "The clients you have now", "Anyone on social media"], correct: 1, why: "They already trust you, and many only know the one thing they bought.", card: "Fastest path to revenue?" },
    { q: "What should you send to a client from last year?", options: ["\"I found two quick fixes for your website. Can I show you?\"", "\"Just checking in!\"", "\"Do you have any work for me?\""], correct: 0, why: "Bring something useful, and you give them a reason to answer.", card: "Why reactivate past clients?" },
    { q: "Which question is most likely to get you an introduction?", options: ["\"Do you know anyone who needs marketing?\"", "\"Can you share my page?\"", "\"Do you know one restaurant owner who's opening a second place?\""], correct: 2, why: "It's so specific that a face comes to mind.", card: "What does a referral do for you?" },
  ],
  "business-dev": [
    { q: "Before a negotiation, what should you know first?", options: ["Your plan B if there's no deal", "The other person's salary", "How long the meeting is"], correct: 0, why: "Your plan B tells you when to walk away. Negotiators call it a BATNA.", card: "What is BATNA?" },
    { q: "A school has offered Musa 70,000 a month. A hotel now offers him 60,000. What should he tell the hotel?", options: ["\"I'll take it\"", "\"I can't go below 70,000\"", "\"I'll do it for 50,000\""], correct: 1, why: "A deal should never be worse than your plan B." },
    { q: "A client wants to pay less. What's a good answer?", options: ["Lower the price and say nothing", "Leave the room", "Ask for something back, such as half up front"], correct: 2, why: "Trade, don't just give. Every time you give something, ask for something." },
  ],
  "google-analytics-4": [
    { q: "Someone opens a page on your site. What does Google Analytics 4 call that?", options: ["A campaign", "An event", "A customer"], correct: 1, why: "Page views, scrolls and purchases are all events.", card: "What is the basic unit of data in GA4?" },
    { q: "Someone bought shoes for 4,000 shillings. What is the 4,000?", options: ["A detail of the event", "A second event", "A key event"], correct: 0, why: "The event says what happened. Its details, called parameters, say what kind.", card: "What is an event parameter?" },
    { q: "A clinic wants to know which channel brings bookings. Which event deserves a star?", options: ["Someone scrolls down", "Someone opens the home page", "Someone sends the booking form"], correct: 2, why: "A scroll is nice, but a booking pays the rent. Google calls these key events.", card: "Key event vs conversion?" },
  ],
  "analytics-crm": [
    { q: "Njeri sees your video, reads your blog, gets your email, then clicks an ad and buys. A last-touch report gives the credit to:", options: ["The video", "All four equally", "The ad"], correct: 2, why: "It only looks at the last step, so the video seems to do nothing." },
    { q: "How can you test whether your videos really bring sales?", options: ["Pause them in one town and compare", "Count the likes", "Stop them everywhere at once"], correct: 0, why: "If sales drop only where you paused them, the videos were working.", card: "What is incrementality testing?" },
    { q: "Your tools can't see everything. What's a simple way to learn how a buyer found you?", options: ["Guess from their age", "Ask them when they buy", "Check the weather that day"], correct: 1, why: "One small question catches things that your reports miss." },
  ],
  fundamentals: [
    { q: "Who should the juice seller choose to speak to?", options: ["Everyone on the street", "Nobody in particular", "People who run before work"], correct: 2, why: "Pick one group, and you know where to stand, when to open and what to say.", card: "What is a target audience?" },
    { q: "Which promise is the clearest for those runners?", options: ["Breakfast in a bottle, ready when your run ends", "The best juice in town", "Juice for all occasions"], correct: 0, why: "It says who it's for and what they get.", card: "What is a value proposition?" },
    { q: "How do you find out what your customers need?", options: ["Copy a competitor", "Ask the ones who come back most", "Guess, then print the ad"], correct: 1, why: "Real answers beat good guesses.", card: "What is a buyer persona?" },
  ],
  "strategy-growth": [
    { q: "You start the month with 200 customers and 20 of them leave. What is your churn?", options: ["10%", "20%", "2%"], correct: 0, why: "20 divided by 200 is 10%.", card: "What is churn rate?" },
    { q: "50 people join each month and 50 leave. What should you do first?", options: ["Buy more ads", "Fix the reason people leave", "Raise the price"], correct: 1, why: "Fix the biggest hole in the bucket, then turn on the tap." },
    { q: "How did Baraka find out why his customers left?", options: ["He looked at his ads", "He waited a few months", "He called them and asked"], correct: 2, why: "Many said the same thing: the food came late. Then he knew what to fix." },
  ],
};
