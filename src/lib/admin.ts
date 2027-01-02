import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";
import type { BackupData } from "@/lib/backup";
import type { QuizAttempt } from "@/lib/careerData";
import type { CertificateRow } from "@/lib/certificates";
import type { EntryApplication, EntryStage } from "@/lib/entry";
import type { CourseProgress } from "@/lib/courseProgress";
import type { Done } from "@/lib/leaderboard";
import type { ProjectReview } from "@/lib/projectReviews";
import type { CourseCase, CourseSection } from "@/lib/specializationCourses";
import { stageLabel, type OfferType, type Stage } from "@/lib/stages";

export type Role = Database["public"]["Enums"]["app_role"];
export type ActivityRow = Database["public"]["Tables"]["admin_activity"]["Row"];

export interface Person {
  id: string;
  name: string;
  email: string;
  joined: string;
  /** Whether the email address was confirmed. */
  confirmed: boolean;
  /** When they got the one reminder to confirm it. */
  reminded: string | null;
  suspended: boolean;
  role: Role;
  lastActive: string | null;
  progress: Record<string, CourseProgress> | null;
  quizzes: QuizAttempt[] | null;
  /** Finished weeks of the 12-week program. */
  programWeeks: number;
}

export const ROLE_LABELS: Record<Role, string> = { super_admin: "Super admin", admin: "Admin", student: "Learner" };

export const personLabel = (p: Pick<Person, "name" | "email">) => p.name || p.email || "Unnamed learner";

const ERRORS: Record<string, string> = {
  ADMINS_ONLY: "Your account no longer has admin access. Reload the page.",
  SUPER_ADMINS_ONLY: "Only a super admin can do this.",
  UNKNOWN_PERSON: "That account no longer exists. Refresh the list.",
  EMAIL_NOT_CONFIRMED: "This person has to confirm their email address before they can join the team.",
  SUSPENDED: "This account is suspended. Restore it first.",
  TEAM_MEMBER: "This person is on the team. Remove them from the team before you suspend the account.",
  LAST_SUPER_ADMIN: "The academy needs at least one super admin. Make someone else a super admin first.",
  INVALID_COURSE: "The course couldn't be saved. Check that it has a title and a lesson.",
  UNKNOWN_COURSE: "That course has changed since you opened this page. Refresh and try again.",
  INVALID_NAME: "Enter a name between 2 and 80 characters long.",
  UNKNOWN_CERTIFICATE: "That certificate no longer exists. Refresh the list.",
  UNKNOWN_APPLICATION: "That list no longer exists. Refresh the page.",
  APPLICATION_CHANGED: "This learner sent an updated list after you opened this page. Refresh it and check the new one.",
  OWN_APPLICATION: "You can't review your own list. Ask another super admin.",
  NOT_APPROVED: "Their certifications are no longer approved. Refresh the page.",
  STAGE_CHANGED: "Someone else changed this stage after you opened the page. Refresh it and check.",
  OWN_PROJECT: "You can't review your own project. Ask another super admin.",
  UNKNOWN_PROJECT: "That project no longer exists. Refresh the page.",
  PROJECT_CHANGED: "This project changed after you opened the page. Refresh it and look at the new version.",
  INVALID_FEEDBACK: "Write feedback of up to 2,000 characters.",
  INVALID_OFFER: "Choose whether they join as staff, intern or freelance.",
  INVALID_NOTE: "Write a note of up to 1,000 characters.",
};

function check(error: { message: string } | null) {
  if (error) throw new Error(ERRORS[error.message] ?? `Something went wrong. Please try again. (${error.message})`);
}

export async function fetchPeople(): Promise<Person[]> {
  const { data, error } = await supabase.rpc("admin_list_people");
  check(error);
  return data as unknown as Person[];
}

export interface PersonPoints extends Done {
  id: string;
  name: string;
  email: string;
  points: number;
  /** Equal points share a place. */
  place: number;
  /** Whether they joined the leaderboard that students see. */
  joined: boolean;
}

export async function fetchPoints(): Promise<PersonPoints[]> {
  const { data, error } = await supabase.rpc("admin_points");
  check(error);
  return data as unknown as PersonPoints[];
}

const PAGE = 1000;

export async function fetchApplications(): Promise<EntryApplication[]> {
  const all: EntryApplication[] = [];
  for (;;) {
    const { data, error } = await supabase.from("entry_applications").select("*").order("submitted_at").order("user_id").range(all.length, all.length + PAGE - 1);
    check(error);
    all.push(...(data as unknown as EntryApplication[]));
    if (data.length < PAGE) return all;
  }
}

/** The API returns at most 1,000 rows at a time. */
export async function fetchCertificates(): Promise<CertificateRow[]> {
  const all: CertificateRow[] = [];
  for (;;) {
    const { data, error } = await supabase.from("certificates").select("*").order("issued_at", { ascending: false }).order("id").range(all.length, all.length + PAGE - 1);
    check(error);
    all.push(...data);
    if (data.length < PAGE) return all;
  }
}

export async function fetchActivity(limit: number): Promise<ActivityRow[]> {
  const { data, error } = await supabase.from("admin_activity").select("*").order("id", { ascending: false }).limit(limit);
  check(error);
  return data;
}

export async function fetchBackup(): Promise<BackupData> {
  const { data, error } = await supabase.rpc("admin_backup");
  check(error);
  return data as unknown as BackupData;
}

/** When a super admin last downloaded a backup. Null when that never happened. */
export async function fetchLastBackup(): Promise<string | null> {
  const { data, error } = await supabase.from("admin_activity").select("created_at").eq("action", "backup").order("id", { ascending: false }).limit(1);
  check(error);
  return data[0]?.created_at ?? null;
}

export const setRole = async (userId: string, role: Role) => check((await supabase.rpc("admin_set_role", { _user_id: userId, _role: role })).error);
export const setSuspended = async (userId: string, suspended: boolean) => check((await supabase.rpc("admin_set_suspended", { _user_id: userId, _suspended: suspended })).error);
export const saveCourse = async (course: CourseSection) => check((await supabase.rpc("admin_save_course", { _id: course.id, _content: course as unknown as Json })).error);
export const setCourseHidden = async (id: string, hidden: boolean) => check((await supabase.rpc("admin_set_course_hidden", { _id: id, _hidden: hidden })).error);
export const resetCourse = async (id: string) => check((await supabase.rpc("admin_reset_course", { _id: id })).error);
export const setCertificateWithdrawn = async (code: string, withdrawn: boolean) => check((await supabase.rpc("admin_set_certificate_withdrawn", { _code: code, _withdrawn: withdrawn })).error);
export const renameCertificate = async (code: string, name: string) => check((await supabase.rpc("admin_rename_certificate", { _code: code, _name: name })).error);

export type Invitation = Database["public"]["Tables"]["entry_invitations"]["Row"];

export async function fetchInvitations(): Promise<Invitation[]> {
  const all: Invitation[] = [];
  for (;;) {
    const { data, error } = await supabase.from("entry_invitations").select("*").order("invited_at", { ascending: false }).order("user_id").range(all.length, all.length + PAGE - 1);
    check(error);
    all.push(...data);
    if (data.length < PAGE) return all;
  }
}
export const setInvited = async (userId: string, invited: boolean) => check((await supabase.rpc("admin_set_entry_invitation", { _user_id: userId, _invited: invited })).error);

/** Fails if the learner sent a newer version than the one that was looked at. */
export const reviewEntry = async (userId: string, version: number, approve: boolean, note?: string) =>
  check((await supabase.rpc("admin_review_entry", { _user_id: userId, _version: version, _approve: approve, _note: note })).error);

export async function fetchStages(): Promise<EntryStage[]> {
  const all: EntryStage[] = [];
  for (;;) {
    const { data, error } = await supabase.from("entry_stages").select("*").order("user_id").range(all.length, all.length + PAGE - 1);
    check(error);
    all.push(...(data as EntryStage[]));
    if (data.length < PAGE) return all;
  }
}

/** Fails if someone else changed the stage in the meantime. */
export const setStage = async (userId: string, version: number, stage: Stage, offerType: OfferType | null, note: string) =>
  check((await supabase.rpc("admin_set_entry_stage", { _user_id: userId, _version: version, _stage: stage, _offer_type: offerType ?? undefined, _note: note })).error);

export async function fetchProjects(): Promise<ProjectReview[]> {
  const all: ProjectReview[] = [];
  for (;;) {
    const { data, error } = await supabase.from("project_reviews").select("*").order("user_id").order("week").range(all.length, all.length + PAGE - 1);
    check(error);
    all.push(...(data as ProjectReview[]));
    if (data.length < PAGE) return all;
  }
}

/** Fails if the learner sent a newer version than the one that was looked at. */
export const reviewProject = async (userId: string, week: number, version: number, approve: boolean, feedback: string) =>
  check((await supabase.rpc("admin_review_project", { _user_id: userId, _week: week, _version: version, _approve: approve, _feedback: feedback })).error);

/** Emails the learner about the stage they are in now. */
export const sendStageEmail = (userId: string) => sendEmail("/api/stage-email", { userId });
/** Emails the learner the decision and feedback on one project. */
export const sendReviewEmail = (userId: string, week: number) => sendEmail("/api/review-email", { userId, week });

async function sendEmail(path: string, body: object): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token}` },
    body: JSON.stringify(body),
  }).catch(() => null);
  const result = await response?.json().catch(() => null);
  if (result?.sent) return;
  throw new Error(result?.error === "EMAIL_NOT_SET_UP" ? "The email wasn't sent, because email isn't set up for the site yet." : "The email wasn't sent. Try again with Send email.");
}

/** One sentence for each line of the activity log, without the person who did it. */
export function describeActivity(a: Pick<ActivityRow, "action" | "subject" | "detail">): string {
  switch (a.action) {
    case "role":
      return a.detail === "student" ? `removed ${a.subject} from the team` : `made ${a.subject} ${a.detail === "super_admin" ? "a super admin" : "an admin"}`;
    case "backup": return `downloaded a backup of the ${a.subject}`;
    case "suspend": return `suspended ${a.subject}`;
    case "unsuspend": return `restored the account of ${a.subject}`;
    case "course_create": return `added the course ${a.subject}`;
    case "course_edit": return `edited the course ${a.subject}`;
    case "course_hide": return `hid the course ${a.subject}`;
    case "course_show": return `made the course ${a.subject} visible again`;
    case "course_reset": return `put back the original ${a.subject} course`;
    case "certificate_withdraw": return `withdrew certificate ${a.subject} (${a.detail})`;
    case "certificate_restore": return `restored certificate ${a.subject} (${a.detail})`;
    case "certificate_rename": return `changed the name on certificate ${a.subject}: ${a.detail}`;
    case "entry_invite": return `assigned the certifications to ${a.subject}`;
    case "entry_uninvite": return `took the certifications back from ${a.subject}`;
    case "entry_approve": return `approved the certifications of ${a.subject}`;
    case "entry_pending": return `marked the certifications of ${a.subject} as pending`;
    case "entry_stage": return a.detail === "closed" ? `closed the application of ${a.subject}` : `moved ${a.subject} to the stage ${stageLabel(a.detail as Stage)}`;
    case "project_approve": return `approved the week ${a.detail} project of ${a.subject}`;
    case "project_changes": return `asked ${a.subject} for changes to the week ${a.detail} project`;
    default: return `${a.action} ${a.subject}`;
  }
}

export function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48).replace(/^-+|-+$/g, "");
}

export const emptyCourse = (): CourseSection => ({ id: "", title: "", description: "", notes: "", terms: [], caseStudies: [], quiz: [] });

const CASE_FIELDS: (keyof CourseCase)[] = ["brand", "title", "challenge", "strategy", "results", "takeaway"];
const filled = (value: string) => value.trim() !== "";

/** Drops cards, questions and case studies that were added but left blank. */
export function tidyCourse(course: CourseSection): CourseSection {
  return {
    ...course,
    title: course.title.trim(),
    description: course.description.trim(),
    terms: course.terms.filter((t) => filled(t.question) || filled(t.answer)),
    quiz: course.quiz.filter((q) => filled(q.q) || q.options.some(filled)),
    caseStudies: course.caseStudies.filter((c) => CASE_FIELDS.some((f) => filled(c[f]))),
  };
}

/** The first thing to fix before a tidied course can go live, or undefined when it is ready. */
export function courseProblem(course: CourseSection): string | undefined {
  if (!course.title) return "Give the course a title.";
  if (course.title.length > 120) return "Keep the title under 120 characters.";
  if (!course.description) return "Add a short description for the course card.";
  if (!filled(course.notes)) return "Write the lesson.";
  const card = course.terms.findIndex((t) => !filled(t.question) || !filled(t.answer));
  if (card >= 0) return `Fill in both sides of flashcard ${card + 1}.`;
  for (const [i, q] of course.quiz.entries()) {
    if (!filled(q.q)) return `Write question ${i + 1} of the quiz.`;
    if (q.options.length < 2 || !q.options.every(filled)) return `Fill in every answer for quiz question ${i + 1}.`;
    if (new Set(q.options.map((o) => o.trim().toLowerCase())).size < q.options.length) return `Quiz question ${i + 1} has the same answer twice.`;
    if (!q.options[q.correct]) return `Mark the correct answer for quiz question ${i + 1}.`;
  }
  const study = course.caseStudies.findIndex((c) => !CASE_FIELDS.every((f) => filled(c[f])));
  if (study >= 0) return `Fill in every part of case study ${study + 1}.`;
  return undefined;
}

/** Quotes every cell, and stops spreadsheets from running a name that starts like a formula. */
export function toCsv(rows: (string | number)[][]): string {
  const cell = (value: string | number) => {
    const text = String(value);
    const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return rows.map((r) => r.map(cell).join(",")).join("\r\n");
}
