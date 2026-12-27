import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../../api/stage-email";
import { buildStageEmail, type StageEmail } from "@/lib/stageEmail";
import { nextStage } from "@/lib/stages";

const row: StageEmail = { to: "amina@example.com", name: "Amina <b>", stage: "offer", offer_type: "intern", note: "Monday\n<script>", version: 3, reply_to: "super@example.com" };

const send = (headers: Record<string, string> = { authorization: "Bearer token" }) =>
  POST(new Request("https://academy.example/api/stage-email", { method: "POST", headers, body: JSON.stringify({ userId: "u1" }) }));

describe("stage emails", () => {
  const fetchMock = vi.fn();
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

  it("names the offer and escapes what people typed", () => {
    const { html, text } = buildStageEmail(row);
    expect(text).toContain("offering you an internship");
    expect(html).toContain("Amina &lt;b&gt;");
    expect(html).toContain("Monday<br>&lt;script&gt;");
  });

  it("sends once for each version and marks it as sent", async () => {
    fetchMock.mockResolvedValueOnce(Response.json(row)).mockResolvedValueOnce(Response.json({ id: "1" })).mockResolvedValueOnce(new Response(null, { status: 204 }));
    expect((await send()).status).toBe(200);
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers["Idempotency-Key"]).toBe("entry-stage-u1-3");
    expect(JSON.parse(init.body)).toMatchObject({ to: ["amina@example.com"], reply_to: "super@example.com" });
    expect(String(fetchMock.mock.calls[2][0])).toContain("admin_entry_stage_emailed");
  });

  it("sends nothing without a sign-in, without a key, or when the database refuses", async () => {
    expect((await send({})).status).toBe(401);
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await send()).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.stubEnv("RESEND_API_KEY", "re_test");
    fetchMock.mockResolvedValueOnce(Response.json({ message: "SUPER_ADMINS_ONLY" }, { status: 400 }));
    expect((await send()).status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("doesn't mark an email that Resend refused", async () => {
    fetchMock.mockResolvedValueOnce(Response.json(row)).mockResolvedValueOnce(new Response("no", { status: 403 }));
    expect((await send()).status).toBe(502);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("suggests the next stage", () => {
    expect((["approved", "test", "offer", "joined", "closed"] as const).map(nextStage)).toEqual(["interview", "offer", "joined", "joined", "approved"]);
  });
});
