// A Vercel function, run every morning by the schedule in vercel.json. The database hands this week's backup out once,
// so an extra call from anyone sends nothing more, and the answer never holds any data.
import { backupFileName, buildBackupFile, type BackupData } from "../src/lib/backup.js";
import { buildBackupEmail } from "../src/lib/learnerEmails.js";
import { sendWithFile, serviceClient } from "./_send.js";

/** Resend takes 40 MB, and a file grows by a third on the way. */
const MAX_BYTES = 28e6;

export async function GET(): Promise<Response> {
  const supabase = serviceClient();
  if (!supabase || !process.env.RESEND_API_KEY) return Response.json({ error: "EMAIL_NOT_SET_UP" }, { status: 503 });

  const { data, error } = await supabase.rpc("claim_weekly_backup");
  if (error) {
    console.error("Couldn't read the backup:", error.message);
    return Response.json({ error: "DATABASE_FAILED" }, { status: 500 });
  }
  if (!data) return Response.json({ done: true });

  const backup = data as { week: string; to: string[]; data: BackupData };
  const now = new Date();
  const file = Buffer.from(buildBackupFile(backup.data, now));
  if (file.length > MAX_BYTES) {
    console.error("The backup is too large to email:", file.length);
    return Response.json({ error: "BACKUP_TOO_LARGE" }, { status: 500 });
  }
  const sent = await sendWithFile({ to: backup.to, ...buildBackupEmail(backup.data.accounts.length) }, { filename: backupFileName(now), content: file.toString("base64") });
  // Not marked as sent, so tomorrow's run tries again.
  if (!sent) return Response.json({ error: "EMAIL_FAILED" }, { status: 502 });

  const marked = await supabase.rpc("weekly_backup_sent", { _week: backup.week });
  if (marked.error) console.error("The backup was sent but not marked as sent:", marked.error.message);
  return Response.json({ done: true });
}
