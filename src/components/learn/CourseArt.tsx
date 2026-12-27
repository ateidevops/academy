import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const INK = "hsl(var(--ink))";
const BLUE = "hsl(var(--pop-blue))";
const PINK = "hsl(var(--pop-pink))";
const YELLOW = "hsl(var(--pop-yellow))";
const MINT = "hsl(var(--pop-mint))";

const lines = (x: number, y: number, widths: number[], gap = 9) =>
  widths.map((w, i) => <path key={i} d={`M${x} ${y + i * gap}h${w}`} strokeWidth={4} opacity={0.35} />);

/** Flat illustrations, each drawn on a 160 by 110 board. */
const MOTIFS = {
  target: (
    <>
      <circle cx="74" cy="58" r="42" fill="#fff" />
      <circle cx="74" cy="58" r="28" fill={PINK} />
      <circle cx="74" cy="58" r="13" fill="#fff" />
      <path d="M74 58l46-38" />
      <path d="M120 20l2-14 14 12-14 4z" fill={YELLOW} />
    </>
  ),
  browser: (
    <>
      <rect x="18" y="14" width="124" height="84" rx="9" fill="#fff" />
      <path d="M18 23a9 9 0 0 1 9-9h106a9 9 0 0 1 9 9v9H18z" fill={PINK} />
      <path d="M28 23h.1M37 23h.1M46 23h.1" strokeWidth={5} />
      <rect x="30" y="68" width="14" height="20" fill={YELLOW} />
      <rect x="50" y="56" width="14" height="32" fill={MINT} />
      <rect x="70" y="44" width="14" height="44" fill={BLUE} />
      {lines(98, 48, [32, 24, 30, 18])}
    </>
  ),
  phone: (
    <>
      <rect x="56" y="6" width="54" height="98" rx="10" fill="#fff" />
      <rect x="64" y="18" width="38" height="38" rx="4" fill={YELLOW} />
      <path d="M76 28l16 9-16 9z" fill={INK} />
      {lines(66, 68, [32, 22])}
      <path d="M36 62c-14-9-20-16-15-24 4-6 12-5 15 1 3-6 11-7 15-1 5 8-1 15-15 24z" fill={PINK} />
      <path d="M118 26h28a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5h-15l-8 9v-9h-5a5 5 0 0 1-5-5V31a5 5 0 0 1 5-5z" fill={MINT} />
    </>
  ),
  funnel: (
    <>
      <path d="M28 14h104l-14 24H42z" fill={PINK} />
      <path d="M42 38h76L104 62H56z" fill={YELLOW} />
      <path d="M56 62h48L92 84H68z" fill={MINT} />
      <circle cx="80" cy="98" r="8" fill="#fff" />
    </>
  ),
  rocket: (
    <>
      <path d="M80 6c20 14 26 38 20 64H60C54 44 60 20 80 6z" fill="#fff" />
      <circle cx="80" cy="38" r="10" fill={BLUE} />
      <path d="M59 50L42 70l4 16 16-14zM101 50l17 20-4 16-16-14z" fill={PINK} />
      <path d="M68 74h24l-5 14-7 14-7-14z" fill={YELLOW} />
    </>
  ),
  tag: (
    <>
      <path d="M22 34L62 12h70a8 8 0 0 1 8 8v58a8 8 0 0 1-8 8H62L22 62a16 16 0 0 1 0-28z" fill="#fff" />
      <circle cx="40" cy="48" r="7" fill={INK} />
      <path d="M96 24l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill={YELLOW} />
    </>
  ),
  chat: (
    <>
      <path d="M22 12h72a8 8 0 0 1 8 8v32a8 8 0 0 1-8 8H48L32 74V60H22a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z" fill="#fff" />
      {lines(28, 28, [58, 40])}
      <path d="M78 46h60a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8h-8v13l-16-13H78a8 8 0 0 1-8-8V54a8 8 0 0 1 8-8z" fill={MINT} />
      <path d="M94 70l9 9 18-19" strokeWidth={4} />
    </>
  ),
  chart: (
    <>
      <rect x="16" y="12" width="128" height="86" rx="9" fill="#fff" />
      <path d="M28 82l24-26 20 14 28-36 30 12" strokeWidth={5} stroke={BLUE} />
      <circle cx="52" cy="56" r="6" fill={YELLOW} />
      <circle cx="72" cy="70" r="6" fill={PINK} />
      <circle cx="100" cy="34" r="6" fill={MINT} />
    </>
  ),
  stairs: (
    <>
      <path d="M16 100V78h32V60h32V42h32V100z" fill="#fff" />
      <path d="M48 78v22M80 60v40" />
      <path d="M112 42h32v58h-32z" fill={BLUE} />
      <path d="M126 42V8" />
      <path d="M126 8l26 8-26 9z" fill={PINK} />
      <circle cx="32" cy="66" r="8" fill={YELLOW} />
    </>
  ),
  award: (
    <>
      <rect x="16" y="12" width="110" height="78" rx="6" fill="#fff" />
      {lines(32, 32, [60, 44, 52], 12)}
      <path d="M104 74l-8 32 16-8 16 8-8-32z" fill={PINK} />
      <circle cx="112" cy="66" r="19" fill={YELLOW} />
      <path d="M104 66l6 6 11-12" strokeWidth={3.5} />
    </>
  ),
  research: (
    <>
      <rect x="28" y="8" width="74" height="94" rx="6" fill="#fff" />
      {lines(42, 28, [46, 34, 44, 26], 12)}
      <circle cx="104" cy="60" r="24" fill={MINT} />
      <path d="M122 78l22 22" strokeWidth={9} />
      <path d="M94 60a10 10 0 0 1 10-10" stroke="#fff" strokeWidth={4} />
    </>
  ),
  bulb: (
    <>
      <path d="M64 76c0-10-16-18-16-38a32 32 0 0 1 64 0c0 20-16 28-16 38z" fill={YELLOW} />
      <path d="M70 76c-1-14-4-22-8-28 8 4 28 4 36 0-4 6-7 14-8 28" />
      <path d="M64 76h32v14a8 8 0 0 1-8 8H72a8 8 0 0 1-8-8z" fill="#fff" />
      <path d="M30 14l-8-6M24 40H12M130 14l8-6M136 40h12" />
    </>
  ),
  megaphone: (
    <>
      <path d="M52 40L112 10v80L52 64z" fill="#fff" />
      <path d="M52 40H36a12 12 0 0 0 0 24h16z" fill={PINK} />
      <path d="M46 64l8 32h14l-7-28" fill={YELLOW} />
      <path d="M126 32l16-8M128 50h20M126 68l16 8" />
    </>
  ),
  ticket: (
    <>
      <path d="M14 30h132v16a10 10 0 0 0 0 20v16H14V66a10 10 0 0 0 0-20z" fill="#fff" />
      <path d="M104 32v48" strokeDasharray="5 6" />
      <path d="M56 38l5 11 12 1-9 8 3 12-11-6-10 6 2-12-9-8 12-1z" fill={PINK} />
      <path d="M118 48h12M118 60h12" strokeWidth={4} />
    </>
  ),
  board: (
    <>
      <rect x="14" y="10" width="132" height="90" rx="8" fill="#fff" />
      <path d="M58 10v90M102 10v90" />
      <rect x="22" y="22" width="28" height="22" rx="3" fill={PINK} />
      <rect x="22" y="52" width="28" height="22" rx="3" fill={YELLOW} />
      <rect x="66" y="22" width="28" height="22" rx="3" fill={BLUE} />
      <rect x="110" y="22" width="28" height="22" rx="3" fill={MINT} />
      <rect x="110" y="52" width="28" height="22" rx="3" fill={MINT} />
    </>
  ),
  cart: (
    <>
      <path d="M62 34V22a18 18 0 0 1 36 0v12" />
      <path d="M36 32h88l8 68H28z" fill="#fff" />
      <circle cx="62" cy="46" r="3" fill={INK} />
      <circle cx="98" cy="46" r="3" fill={INK} />
      <path d="M62 46a18 18 0 0 0 36 0" />
      <path d="M96 74h30l14 13-14 13H96z" fill={PINK} />
      <circle cx="126" cy="87" r="3" fill={INK} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type Motif = keyof typeof MOTIFS;

const COURSE_ART: Record<string, [Motif, string]> = {
  fundamentals: ["target", "bg-pop-blue"],
  "digital-marketing": ["browser", "bg-pop-yellow"],
  "social-media": ["phone", "bg-pop-blue"],
  "strategy-growth": ["funnel", "bg-ink"],
  advanced: ["rocket", "bg-pop-mint"],
  "brand-product": ["tag", "bg-pop-pink"],
  "sales-leadership": ["chat", "bg-pop-yellow"],
  "growth-performance": ["chart", "bg-pop-pink"],
  "analytics-crm": ["browser", "bg-pop-blue"],
  "business-dev": ["stairs", "bg-pop-mint"],
  certifications: ["award", "bg-pop-blue"],
  "market-research": ["research", "bg-pop-yellow"],
  "social-media-specialist": ["phone", "bg-ink"],
  "creative-strategy": ["bulb", "bg-pop-pink"],
  "influencer-marketing": ["megaphone", "bg-pop-mint"],
  "experiential-marketing": ["ticket", "bg-pop-blue"],
  "marketing-pm": ["board", "bg-ink"],
  "brand-marketing": ["tag", "bg-pop-mint"],
  "client-acquisition": ["chat", "bg-pop-blue"],
  "technical-seo": ["research", "bg-pop-mint"],
  "ecommerce-retail-ads": ["cart", "bg-pop-yellow"],
  "programmatic-advertising": ["target", "bg-pop-pink"],
  "google-analytics-4": ["chart", "bg-pop-blue"],
  "program-12-week": ["award", "bg-pop-pink"],
};

/** What each week of the program is about, in week order. */
const WEEK_ART: Motif[] = ["funnel", "research", "target", "phone", "board", "chat", "bulb", "browser", "megaphone", "ticket", "chart", "award"];

const WEEK_TONES = ["bg-pop-mint", "bg-pop-yellow", "bg-pop-blue", "bg-pop-pink"];

export function MotifArt({ motif, className }: { motif: Motif; className?: string }) {
  return (
    <svg viewBox="0 0 160 110" aria-hidden="true" focusable="false" className={className} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      {MOTIFS[motif]}
    </svg>
  );
}

/** The picture at the top of a card. Exercises also carry their title, like a poster. */
export default function CourseArt({ id, week, title, className }: { id: string; week?: number; title: string; className?: string }) {
  if (week) {
    return (
      <div className={cn("flex items-center gap-3 bg-ink p-4", className)}>
        <div className="min-w-0 flex-1">
          <span className="rounded-full bg-pop-yellow px-2 py-0.5 text-[11px] font-bold text-ink">Week {week}</span>
          <p aria-hidden="true" className="mt-2 line-clamp-4 font-display text-lg font-bold leading-tight text-white xl:text-[15px] xl:leading-tight">{title}</p>
        </div>
        <span className={cn("w-[44%] shrink-0 rounded-xl p-2.5", WEEK_TONES[(week - 1) % WEEK_TONES.length])}>
          <MotifArt motif={WEEK_ART[(week - 1) % WEEK_ART.length]} className="w-full" />
        </span>
      </div>
    );
  }
  const [motif, tone] = COURSE_ART[id] ?? (["bulb", "bg-pop-blue"] as const);
  return (
    <div className={cn("flex items-center justify-center p-4", tone, className)}>
      <MotifArt motif={motif} className="h-full max-w-full" />
    </div>
  );
}
