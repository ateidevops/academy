import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { POST } from "../../api/review-email";
import { buildReviewEmail, type ReviewEmail } from "@/lib/learnerEmails";
import { buildItems } from "@/lib/learningItems";
import { PROGRAM_WEEKS } from "@/lib/program";
import type { ProgramProgress } from "@/lib/programProgress";
import { allApproved } from "@/lib/projectReviews";

const row: ReviewEmail = { to: "amina@example.com", name: "Amina <b>", week: 3, approved: false, feedback: "Add prices\n<script>", version: 2, approved_count: 2 };

describe("project reviews", () => {
  it("are in the setup script", () => {
    expect(readFileSync("supabase/setup.sql", "utf8")).toContain(readFileSync("supabase/migrations/20261228090000_project_reviews.sql", "utf8"));
  });

  it("need every project approved", () => {
    const reviews = PROGRAM_WEEKS.map(() => ({ status: "approved" as const }));
    expect(allApproved(reviews)).toBe(true);
    expect(allApproved([...reviews.slice(1), { status: "waiting" }])).toBe(false);
  });

  it("hold back the certificate of a finished program", () => {
    const week = { lessons: [0, 1, 2], quizBest: 5, project: { link: "https://example.com", notes: "", checked: [], submittedAt: "2026-12-28" } };
    const programProgress: ProgramProgress = Object.fromEntries(PROGRAM_WEEKS.map((w) => [w.week, week]));
    const program = (projectsApproved: boolean) => buildItems({ modules: [], weeks: PROGRAM_WEEKS, courseProgress: {}, programProgress, certificates: [], projectsApproved }).program;
    expect(program(false).awaitingReview).toBe(true);
    expect(program(true).awaitingReview).toBe(false);
  });
});

describe("review emails", () => {
  const fetchMock = vi.fn();
  const send = (headers: Record<string, string> = { authorization: "Bearer token" }, body: object = { userId: "u1", week: 3 }) =>
    POST(new Request("https://academy.example/api/review-email", { method: "POST", headers, body: JSON.stringify(body) }));
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.example");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
  });
  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("say what happens next and escape what people typed", () => {
    const changes = buildReviewEmail(row);
    expect(changes.html).toContain("Add prices<br>&lt;script&gt;");
    expect(changes.html).toContain("Hey Amina,");
    expect(changes.text).toContain("/program/week/3#project");
    expect(buildReviewEmail({ ...row, approved: true, feedback: null }).text).toContain("2 of 12 projects are approved");
    expect(buildReviewEmail({ ...row, approved: true, approved_count: 12 }).text).toContain("/program#certificate");
  });

  it("go out once for each version and are marked as sent", async () => {
    fetchMock.mockResolvedValueOnce(Response.json(row)).mockResolvedValueOnce(Response.json({ data: [] })).mockResolvedValueOnce(new Response(null, { status: 204 }));
    expect((await send()).status).toBe(200);
    expect(fetchMock.mock.calls[1][1].headers["Idempotency-Key"]).toBe("project-review-u1-3-2");
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)[0].to).toEqual(["amina@example.com"]);
    expect(String(fetchMock.mock.calls[2][0])).toContain("admin_project_review_emailed");
  });

  it("aren't sent without a sign-in, or when the database or Resend refuses", async () => {
    expect((await send({})).status).toBe(401);
    expect((await send(undefined, { userId: "u1" })).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockResolvedValueOnce(Response.json({ message: "SUPER_ADMINS_ONLY" }, { status: 400 }));
    expect((await send()).status).toBe(403);
    fetchMock.mockResolvedValueOnce(Response.json(row)).mockResolvedValueOnce(new Response("no", { status: 403 }));
    expect((await send()).status).toBe(502);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
