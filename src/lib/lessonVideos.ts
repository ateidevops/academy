/**
 * The short hand-drawn video at the top of each lesson, by course id. The title is the one idea it explains.
 * The files are public/videos/<course id>.mp4, .jpg (the picture before it plays) and .vtt (captions).
 */
const TITLES = new Map<string, string>(Object.entries({
  fundamentals: "Pick your customer first",
  "digital-marketing": "How the Google Ads auction works",
  "social-media": "Why some posts spread",
  "strategy-growth": "Fix the leaky bucket",
  advanced: "The decoy effect",
  "brand-product": "Features tell. Benefits sell.",
  "sales-leadership": "Why your pipeline must be bigger",
  "growth-performance": "What can you pay for a customer?",
  "analytics-crm": "Who gets the credit?",
  "business-dev": "Your plan B is your power",
  certifications: "Certificate + proof",
  "market-research": "Ask what they did, not what they'd do",
  "social-media-specialist": "Win the first second",
  "creative-strategy": "Find the insight",
  "influencer-marketing": "Trust beats followers",
  "experiential-marketing": "Build one moment",
  "marketing-pm": "Plan backwards",
  "brand-marketing": "Be the first one they remember",
  "client-acquisition": "Start with people who trust you",
  "technical-seo": "How a page gets into Google",
  "ecommerce-retail-ads": "What is a good ROAS?",
  "programmatic-advertising": "An auction in a blink",
  "google-analytics-4": "Everything is an event",
}));

export interface LessonVideo {
  title: string;
  src: string;
  poster: string;
  captions: string;
}

/** Undefined for a course that has no video, such as one a super admin has added. */
export function lessonVideo(courseId: string): LessonVideo | undefined {
  const title = TITLES.get(courseId);
  if (!title) return undefined;
  const base = `/videos/${courseId}`;
  return { title, src: `${base}.mp4`, poster: `${base}.jpg`, captions: `${base}.vtt` };
}
