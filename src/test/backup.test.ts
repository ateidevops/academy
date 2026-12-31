import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BACKUP_TABLES, backupFileName, buildBackupFile, type BackupData } from "@/lib/backup";

const LEFT_OUT = ["page_views", "trial_steps", "entry_catalog", "account_deletion_codes"];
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
