/** What happens after a super admin approves someone's certifications. The database has the same stages in entry_stages. */
export const STAGES = [
  { id: "approved", label: "Approved", about: "Your certifications are approved. The Atei Devops team will contact you about an interview." },
  { id: "interview", label: "Interview", about: "The next step is an interview with the Atei Devops team." },
  { id: "test", label: "Small test task", about: "The next step is a small test task that shows how you work." },
  { id: "offer", label: "Offer", about: "The Atei Devops team would like you to join." },
  { id: "joined", label: "Joined", about: "You're part of Atei Devops. Welcome to the team!" },
] as const;

/** closed: the person wasn't taken on. */
export type Stage = (typeof STAGES)[number]["id"] | "closed";
export type OfferType = "staff" | "intern" | "freelance";

export const OFFER_LABELS: Record<OfferType, string> = { staff: "Staff", intern: "Intern", freelance: "Freelance" };
export const CLOSED_LABEL = "Not taken on";

const CLOSED_ABOUT = "Thank you for the work you put in. We won't be taking your application further this time. You keep your Atei Devops Ready badge and your access to the academy.";
const OFFER_ABOUT: Record<OfferType, string> = {
  staff: "The Atei Devops team is offering you a staff position.",
  intern: "The Atei Devops team is offering you an internship.",
  freelance: "The Atei Devops team is offering you freelance work.",
};

export const stageLabel = (stage: Stage) => STAGES.find((s) => s.id === stage)?.label ?? CLOSED_LABEL;

/** The explanation the learner reads on their Home page and in the email. */
export function stageAbout(stage: Stage, offerType: OfferType | null): string {
  if (stage === "closed") return CLOSED_ABOUT;
  if (stage === "offer" && offerType) return OFFER_ABOUT[offerType];
  return STAGES.find((s) => s.id === stage)!.about;
}

/** The stage that usually comes next. Nothing follows Joined, and a closed application starts again at Approved. */
export function nextStage(stage: Stage): Stage {
  const at = STAGES.findIndex((s) => s.id === stage);
  return STAGES[Math.min(at + 1, STAGES.length - 1)].id;
}
