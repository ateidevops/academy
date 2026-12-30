// Turns the answer of academy_backup_data() into an SQL file that puts everything back. Used by api/backup.ts, which
// runs on Vercel, and by the download button in Admin.
type Row = Record<string, unknown>;
export type BackupData = Record<string, Row[]>;

/** Tables in the backup, and the column that says whose row it is. */
export const BACKUP_TABLES: Record<string, string | null> = {
  profiles: "id",
  user_roles: "user_id",
  user_state: "user_id",
  certificate_catalog: null,
  certificates: "user_id",
  academy_courses: null,
  entry_invitations: "user_id",
  learner_certifications: "user_id",
  entry_applications: "user_id",
  entry_stages: "user_id",
  project_reviews: "user_id",
  public_profiles: "user_id",
  learner_emails: "user_id",
  admin_activity: null,
};

const quote = (text: string) => `'${text.replace(/'/g, "''")}'`;
const name = (column: string) => `"${column.replace(/"/g, '""')}"`;

function insert(table: string, owner: string | null, rows: Row[]): string {
  if (rows.length === 0) return `-- ${table}: empty`;
  // Named columns, so a column added after this backup keeps its default.
  const columns = Object.keys(rows[0]).map(name);
  const onConflict =
    table === "certificate_catalog"
      ? `(id) DO UPDATE SET ${columns.filter((c) => c !== '"id"').map((c) => `${c} = EXCLUDED.${c}`).join(", ")}`
      : "DO NOTHING";
  return `INSERT INTO public.${table} (${columns.join(", ")}) OVERRIDING SYSTEM VALUE
SELECT ${columns.map((c) => `r.${c}`).join(", ")} FROM academy_restore, jsonb_populate_recordset(NULL::public.${table}, data -> '${table}') AS r${owner ? `\nWHERE r.${owner} IN (SELECT id FROM auth.users)` : ""}
ON CONFLICT ${onConflict};`;
}

export const backupFileName = (at: Date) => `academy-backup-${new Date(at.getTime() + 3 * 36e5).toISOString().slice(0, 10)}.sql`;

export function buildBackupFile(data: BackupData, at: Date): string {
  return `-- Atei Devops Academy: backup of ${at.toISOString()} (${data.accounts.length} accounts).
-- PRIVATE: it holds learners' names, email addresses and progress. It holds no passwords.
--
-- To put it back:
--   1. In a new Supabase project, run supabase/setup.sql from the academy's code.
--   2. Run this whole file in the SQL editor. If it's too large for the editor, use psql.
--   3. Point the site at the new project, as in docs/SUPABASE_SETUP.md.
--   4. Ask learners to choose a new password with "Forgot password?".
-- On a database that still has data it only adds what is missing. It never replaces anyone's newer progress.
BEGIN;
SET LOCAL standard_conforming_strings = on;
-- Keeps triggers, such as the one that makes a profile for every new account, from running.
SET LOCAL session_replication_role = replica;
CREATE TEMP TABLE academy_restore ON COMMIT DROP AS SELECT ${quote(JSON.stringify(data))}::jsonb AS data;

INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, last_sign_in_at, banned_until, confirmation_token, recovery_token, email_change_token_new, email_change)
SELECT '00000000-0000-0000-0000-000000000000', r.id, 'authenticated', 'authenticated', r.email, '', r.email_confirmed_at, r.raw_app_meta_data, r.raw_user_meta_data, r.created_at, now(), r.last_sign_in_at, r.banned_until, '', '', '', ''
FROM academy_restore, jsonb_to_recordset(data -> 'accounts') AS r(id UUID, email TEXT, email_confirmed_at TIMESTAMPTZ, raw_app_meta_data JSONB, raw_user_meta_data JSONB, created_at TIMESTAMPTZ, last_sign_in_at TIMESTAMPTZ, banned_until TIMESTAMPTZ)
ON CONFLICT DO NOTHING;
INSERT INTO auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
SELECT u.id::TEXT, u.id, jsonb_build_object('sub', u.id, 'email', u.email, 'email_verified', u.email_confirmed_at IS NOT NULL, 'phone_verified', false), 'email', u.last_sign_in_at, u.created_at, now()
FROM academy_restore, jsonb_to_recordset(data -> 'accounts') AS r(id UUID) JOIN auth.users AS u ON u.id = r.id
WHERE u.email IS NOT NULL AND NOT EXISTS (SELECT 1 FROM auth.identities AS i WHERE i.user_id = u.id)
ON CONFLICT DO NOTHING;

${Object.entries(BACKUP_TABLES).map(([table, owner]) => insert(table, owner, data[table] ?? [])).join("\n\n")}

SELECT setval(pg_get_serial_sequence('public.admin_activity', 'id'), greatest((SELECT max(id) FROM public.admin_activity), 1));
COMMIT;
SELECT (SELECT count(*) FROM auth.users) AS accounts, (SELECT count(*) FROM public.user_state) AS saved_progress, (SELECT count(*) FROM public.certificates) AS certificates;
`;
}
