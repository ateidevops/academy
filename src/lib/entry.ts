import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type { HeldCertification } from "@/lib/certifications";
import type { OfferType, Stage } from "@/lib/stages";

type Row = Database["public"]["Tables"]["entry_applications"]["Row"];

/** submitted: waiting for a review. pending: sent back with a note. */
export type EntryStatus = "submitted" | "approved" | "pending";
export type EntryApplication = Omit<Row, "items" | "status"> & { items: HeldCertification[]; status: EntryStatus };
export type EntryStage = Omit<Database["public"]["Tables"]["entry_stages"]["Row"], "stage" | "offer_type"> & { stage: Stage; offer_type: OfferType | null };

const ERRORS: Record<string, string> = {
  SIGN_IN_REQUIRED: "Sign in again, then try once more.",
  NOT_INVITED: "The certifications are no longer assigned to you. Contact the Atei Devops team if you want to join.",
  UNKNOWN_CERTIFICATION: "That certification is no longer on the list. Reload the page.",
  INVALID_DATE: "Enter the date you earned it. It can't be in the future.",
  INVALID_LINK: "Enter the full link to your certificate, starting with https://",
  INVALID_NAME: "Enter a name between 2 and 80 characters long.",
  INVALID_LINKEDIN: "Enter the full address of your LinkedIn profile, starting with https://",
  RULES_NOT_MET: "Your list doesn't meet all the entry rules yet. Reload the page to see what's missing.",
};

function check(error: { message: string } | null) {
  if (error) throw new Error(ERRORS[error.message] ?? "Something went wrong. Please try again in a few minutes.");
}

export async function fetchInvited(userId: string): Promise<boolean> {
  // Admins may read every invitation, so always filter by owner here.
  const { data, error } = await supabase.from("entry_invitations").select("user_id").eq("user_id", userId).maybeSingle();
  check(error);
  return data !== null;
}

export async function fetchHeld(userId: string): Promise<HeldCertification[]> {
  const { data, error } = await supabase.from("learner_certifications").select("certification_id, earned_on, proof_url").eq("user_id", userId);
  check(error);
  return data;
}

export async function fetchMyApplication(userId: string): Promise<EntryApplication | null> {
  // Admins may read everyone's application, so always filter by owner here.
  const { data, error } = await supabase.from("entry_applications").select("*").eq("user_id", userId).maybeSingle();
  check(error);
  return data as unknown as EntryApplication | null;
}

export async function fetchMyStage(userId: string): Promise<EntryStage | null> {
  // Admins may read everyone's stage, so always filter by owner here.
  const { data, error } = await supabase.from("entry_stages").select("*").eq("user_id", userId).maybeSingle();
  check(error);
  return data as EntryStage | null;
}

export const saveHeld = async (h: HeldCertification) =>
  check((await supabase.rpc("save_my_certification", { _certification_id: h.certification_id, _earned_on: h.earned_on, _proof_url: h.proof_url })).error);
export const removeHeld = async (id: string) => check((await supabase.rpc("remove_my_certification", { _certification_id: id })).error);
export const submitApplication = async (name: string, linkedin: string) => check((await supabase.rpc("submit_entry_application", { _name: name, _linkedin_url: linkedin })).error);

/** Whether the learner's list is the same as the copy they sent in. */
export function sameList(a: HeldCertification[], b: HeldCertification[]): boolean {
  const key = (list: HeldCertification[]) => list.map((h) => `${h.certification_id} ${h.earned_on} ${h.proof_url}`).sort().join("\n");
  return key(a) === key(b);
}
