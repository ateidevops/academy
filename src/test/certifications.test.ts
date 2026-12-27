import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORIES, CERTIFICATIONS, CORE, entryProgress, matchPathway, PATHWAY, renewal, REQUIRED } from "@/lib/certifications";

const hold = (ids: string[]) => ids.map((certification_id) => ({ certification_id }));
const steps = PATHWAY.flatMap((p) => p.weeks.flatMap((w) => w.steps));
const named = steps.filter((s) => s.options.length > 0).map((s) => s.options[0]);

describe("certification curriculum", () => {
  it("has 54 certifications, 6 core ones and 5 in each of the 11 categories", () => {
    expect(new Set(CERTIFICATIONS.map((c) => c.id)).size).toBe(54);
    expect(CORE).toHaveLength(6);
    expect(CATEGORIES).toHaveLength(11);
    for (const { id } of CATEGORIES) expect(CERTIFICATIONS.filter((c) => c.categories.includes(id))).toHaveLength(5);
  });

  it("keeps the invitation rules in the setup script", () => {
    expect(readFileSync("supabase/setup.sql", "utf8")).toContain(readFileSync("supabase/migrations/20261227234500_entry_invitations.sql", "utf8"));
  });

  it("keeps the joining stages in the setup script", () => {
    expect(readFileSync("supabase/setup.sql", "utf8")).toContain(readFileSync("supabase/migrations/20261227235900_entry_stages.sql", "utf8"));
  });

  it("matches the rows in the database migration and the setup script", () => {
    const rows = CERTIFICATIONS.map((c) => `  ('${c.id}', '${c.name.replace(/'/g, "''")}', '{${c.categories.join(",")}}', ${Boolean(c.core)})`).join(",\n") + ";";
    const migration = readFileSync("supabase/migrations/20261227230000_entry_certifications.sql", "utf8");
    expect(migration).toContain(rows);
    expect(readFileSync("supabase/setup.sql", "utf8")).toContain(migration);
  });
});

describe("entry rules", () => {
  it("accepts the pathway with two electives, and nothing less", () => {
    const ids = [...named, "ahrefs-blogging", "hubspot-seo"];
    expect(ids).toHaveLength(REQUIRED);
    expect(entryProgress(hold(ids)).ready).toBe(true);
    for (const id of ids) expect(entryProgress(hold(ids.filter((x) => x !== id))).ready).toBe(false);
  });

  it("needs every category, however many certifications there are", () => {
    const { ready, missingCategories } = entryProgress(hold(CERTIFICATIONS.filter((c) => !c.categories.includes("B4")).map((c) => c.id)));
    expect(ready).toBe(false);
    expect(missingCategories.map((c) => c.id)).toEqual(["B4"]);
  });

  it("counts AI Visibility once, towards both of its categories", () => {
    const { count, covered } = entryProgress(hold(["semrush-ai-visibility", "semrush-ai-visibility"]));
    expect(count).toBe(1);
    expect([...covered]).toEqual(["A5", "B5"]);
  });

  it("asks for a renewal after 24 months and warns 60 days before", () => {
    const now = new Date(2026, 11, 27);
    expect(renewal("2024-12-27", now)).toBe("old");
    expect(renewal("2024-12-28", now)).toBe("soon");
    expect(renewal("2025-06-01", now)).toBeNull();
  });
});

describe("10-week pathway", () => {
  it("runs from week 1 to 10 and has 15 steps with every core certification", () => {
    expect(PATHWAY.flatMap((p) => p.weeks.map((w) => w.week))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(steps).toHaveLength(REQUIRED);
    for (const c of CORE) expect(named).toContain(c.id);
  });

  it("swaps within a category, never for a core step, and uses nothing twice", () => {
    const find = (id: string) => steps.find((s) => s.options.includes(id))!;
    const done = matchPathway(["klaviyo-sms", "google-ads-video", "google-ads-measurement", "ahrefs-blogging"]);
    expect(done.get(find("klaviyo-email"))?.id).toBe("klaviyo-sms");
    expect(done.get(find("google-ads-display"))?.id).toBe("google-ads-video");
    expect(done.get(find("hubspot-digital-advertising"))?.id).toBe("google-ads-measurement");
    expect(done.has(find("google-ads-search"))).toBe(false);
    expect(done.has(find("hubspot-content-marketing"))).toBe(false);
    expect([...done.values()].map((c) => c.id)).toContain("ahrefs-blogging");
    expect(new Set(done.values()).size).toBe(done.size);
  });
});
