import { readdirSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as backup } from "../../api/backup";
import { BACKUP_TABLES, backupFileName, buildBackupFile, type BackupData } from "@/lib/backup";

const LEFT_OUT = ["page_views", "trial_steps", "entry_catalog", "academy_backups"];
const folder = "supabase/migrations";
const sql = readdirSync(folder).map((f) => readFileSync(`${folder}/${f}`, "utf8")).join("\n");
const data: BackupData = { accounts: [{ id: "a", email: "ann@example.com" }], profiles: [{ id: "a", full_name: "Ann O'Hara" }] };

describe("backup file", () => {
  it("covers every table, or leaves it out on purpose", () => {
    const tables = [...sql.matchAll(/CREATE TABLE public\.(\w+)/g)].map((m) => m[1]);
    expect(tables.sort()).toEqual([...Object.keys(BACKUP_TABLES), ...LEFT_OUT].sort());
    const list = sql.slice(sql.lastIndexOf("FOREACH name IN ARRAY")).split("LOOP")[0];
    expect([...list.matchAll(/'(\w+)'/g)].map((m) => m[1]).sort()).toEqual(Object.keys(BACKUP_TABLES).sort());
  });

  it("escapes what learners typed", () => {
    expect(buildBackupFile(data, new Date())).toContain("Ann O''Hara");
  });

  it("is named after the day in Nairobi", () => {
    expect(backupFileName(new Date("2026-12-30T22:30:00Z"))).toBe("academy-backup-2026-12-31.sql");
  });
});

describe("weekly backup email", () => {
  const fetchMock = vi.fn();
  const calls = (part: string) => fetchMock.mock.calls.filter(([url]) => String(url).includes(part));
  const answers = (claim: unknown, resend = 200) =>
    fetchMock.mockImplementation(async (url: string | URL) =>
      String(url).includes("claim_weekly_backup") ? Response.json(claim) : String(url).includes("resend.com") ? new Response("{}", { status: resend }) : new Response(null, { status: 204 }));

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.example");
    vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_test");
  });
  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("goes to the super admins with the file, and never answers with data", async () => {
    answers({ week: "2026-12-28", to: ["boss@example.com"], data });
    expect(await (await backup()).json()).toEqual({ done: true });
    const mail = JSON.parse(calls("resend.com")[0][1].body);
    expect(mail.to).toEqual(["boss@example.com"]);
    expect(Buffer.from(mail.attachments[0].content, "base64").toString()).toContain("ann@example.com");
    expect(calls("weekly_backup_sent")).toHaveLength(1);
  });

  it("isn't marked as sent when Resend fails, and sends nothing twice", async () => {
    answers({ week: "2026-12-28", to: ["boss@example.com"], data }, 500);
    expect((await backup()).status).toBe(502);
    expect(calls("weekly_backup_sent")).toHaveLength(0);

    fetchMock.mockReset();
    answers(null);
    expect((await backup()).status).toBe(200);
    expect(calls("resend.com")).toHaveLength(0);
  });
});
