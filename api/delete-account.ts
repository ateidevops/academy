// A Vercel function for My profile > Delete my account. Without a code it emails one. With the right code it deletes the
// account of whoever is signed in, and never anyone else's.
import { createHmac, randomInt } from "node:crypto";
import { buildAccountDeleted, buildDeletionCode } from "../src/lib/learnerEmails.js";
import { sendEmails, serviceClient } from "./_send.js";

const answer = (status: number, body: { sent: true } | { deleted: true } | { error: string }) => Response.json(body, { status });
const STATUS: Record<string, number> = { SUPER_ADMIN: 403, UNKNOWN_PERSON: 404, WAIT: 429, TOO_MANY: 429, WRONG_CODE: 400, CODE_EXPIRED: 400 };
const scramble = (userId: string, code: string) => createHmac("sha256", process.env.SUPABASE_SECRET_KEY!).update(`${userId} ${code}`).digest("hex");

export async function POST(request: Request): Promise<Response> {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return answer(401, { error: "SIGN_IN_REQUIRED" });
  const supabase = serviceClient();
  if (!supabase || !process.env.RESEND_API_KEY) return answer(503, { error: "EMAIL_NOT_SET_UP" });

  const { data: auth, error: authError } = await supabase.auth.getUser(token);
  if (authError || !auth.user) return answer(401, { error: "SIGN_IN_REQUIRED" });
  const { id, email } = auth.user;
  const body = await request.json().catch(() => null);

  if (body?.code === undefined) {
    const code = String(randomInt(1_000_000)).padStart(6, "0");
    const { data, error } = await supabase.rpc("claim_deletion_code", { _user_id: id, _code_hash: scramble(id, code) });
    if (error) {
      console.error("Couldn't save a deletion code:", error.message);
      return answer(500, { error: "DATABASE_FAILED" });
    }
    const person = data as { to: string; name: string } | { error: string };
    if ("error" in person) return answer(STATUS[person.error] ?? 500, person);
    const result = await sendEmails([{ to: person.to, ...buildDeletionCode(person.name, code) }], `delete-code-${crypto.randomUUID()}`);
    if (result !== "refused") return answer(200, { sent: true });
    // No code went out, so they don't have to wait before the next try.
    const released = await supabase.from("account_deletion_codes").delete().eq("user_id", id);
    if (released.error) console.error("They have to wait a minute for a new code:", released.error.message);
    return answer(502, { error: "EMAIL_FAILED" });
  }

  if (typeof body.code !== "string" || !/^\d{6}$/.test(body.code)) return answer(400, { error: "WRONG_CODE" });
  const { data: problem, error } = await supabase.rpc("check_deletion_code", { _user_id: id, _code_hash: scramble(id, body.code) });
  if (error) {
    console.error("Couldn't check a deletion code:", error.message);
    return answer(500, { error: "DATABASE_FAILED" });
  }
  if (problem) return answer(STATUS[problem] ?? 500, { error: problem });

  const { error: deleteError } = await supabase.auth.admin.deleteUser(id);
  if (deleteError) {
    console.error("Couldn't delete an account:", deleteError.message);
    return answer(500, { error: "DELETE_FAILED" });
  }
  // The account is gone either way, so a failed email changes nothing for them.
  if (email) await sendEmails([{ to: email, ...buildAccountDeleted() }], `deleted-${id}`);
  return answer(200, { deleted: true });
}
