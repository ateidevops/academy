import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";
import type { Certification } from "@/lib/careerData";

export type CertificateRow = Database["public"]["Tables"]["certificates"]["Row"];
export type VerifiedCertificate = Database["public"]["Functions"]["verify_certificate"]["Returns"][number];

/** What gets printed on a certificate. Satisfied by both of the types above. */
export type CertificateDetails = Pick<CertificateRow, "code" | "kind" | "title" | "summary" | "recipient_name" | "issued_at">;

const ISSUER = "Atei Devops Academy";

/** Set VITE_SITE_URL to the live domain so certificates issued from a preview still point to the real site. */
export const certificateUrl = (code: string) =>
  `${(import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, "")}/certificate/${code}`;

export const formatIssued = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export async function fetchMyCertificates(userId: string): Promise<CertificateRow[]> {
  // Admins may read everyone's certificates, so always filter by owner here.
  const { data, error } = await supabase.from("certificates").select("*").eq("user_id", userId).order("issued_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function verifyCertificate(code: string): Promise<VerifiedCertificate | null> {
  const { data, error } = await supabase.rpc("verify_certificate", { _code: code });
  if (error) throw error;
  return data[0] ?? null;
}

const CLAIM_ERRORS: Record<string, string> = {
  SIGN_IN_REQUIRED: "Sign in again, then collect your certificate.",
  UNKNOWN_COURSE: "This course doesn't have a certificate yet.",
  INVALID_NAME: "Enter a name between 2 and 80 characters long.",
  NOT_FINISHED: "Some steps in this course aren't saved as finished yet. Reload the page, check what's left and try again.",
  NOT_REVIEWED: "Some of your projects aren't approved yet. Reload the page to see which ones.",
};

/** Saves the latest progress first, because the database checks the saved copy before it issues anything. */
export async function claimCertificate(args: { userId: string; catalogId: string; name: string; stateKey: string; state: unknown }): Promise<CertificateRow> {
  const saved = await supabase
    .from("user_state")
    .upsert(
      { user_id: args.userId, key: args.stateKey, value: args.state as NonNullable<Json>, updated_at: new Date().toISOString() },
      { onConflict: "user_id,key" },
    );
  if (saved.error) throw new Error("Your progress couldn't be saved. Check your connection and try again.");

  const { data, error } = await supabase.rpc("claim_certificate", { _catalog_id: args.catalogId, _name: args.name });
  if (error) throw new Error(CLAIM_ERRORS[error.message] ?? "The certificate couldn't be issued. Please try again in a few minutes.");
  return data;
}

/** Opens LinkedIn's "add certification" form with the details filled in. */
export function linkedInUrl(cert: CertificateDetails): string {
  const issued = new Date(cert.issued_at);
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: cert.title,
    organizationName: ISSUER,
    issueYear: String(issued.getFullYear()),
    issueMonth: String(issued.getMonth() + 1),
    certUrl: certificateUrl(cert.code),
    certId: cert.code,
  });
  return `https://www.linkedin.com/profile/add?${params}`;
}

/** The learner's certification tracker feeds their public profile and CV, so academy certificates are listed there too. */
export function addToTracker(certs: CertificateRow[]) {
  try {
    const current = JSON.parse(localStorage.getItem("cmo-certs") ?? "[]") as Certification[];
    const missing = certs.filter((c) => !c.revoked_at && !current.some((x) => x.id === c.id));
    if (missing.length === 0) return;
    const added = missing.map<Certification>((c) => ({
      id: c.id,
      name: c.title,
      issuer: ISSUER,
      status: "passed",
      passedDate: c.issued_at.slice(0, 10),
      credentialUrl: certificateUrl(c.code),
    }));
    localStorage.setItem("cmo-certs", JSON.stringify([...current, ...added]));
  } catch {
    /* the tracker is a convenience copy; the certificate itself is safe in the account */
  }
}
