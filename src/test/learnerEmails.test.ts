import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as confirm } from "../../api/confirm-reminder";
import { APPROVED, POST as newYear, sendNewYearEmails } from "../../api/new-year-email";
import { POST as stop } from "../../api/stop-reminders";
import { GET as weekly } from "../../api/weekly-reminder";
import { POST as welcome } from "../../api/welcome-email";
import { buildConfirmReminder, buildNewYearEmail, buildWeeklyReminder, buildWelcomeEmail, type WeeklyReminder } from "@/lib/learnerEmails";

const token = "0b0f7a52-0f6f-4a7e-9d7e-0d5f5f7f1a11";
const learner: WeeklyReminder = { id: "u1", to: "amina@example.com", name: "Amina Otieno", stop_token: token, weeks_done: 0, course: null };
const open = () => welcome(new Request("https://academy.example/api/welcome-email", { method: "POST", headers: { authorization: "Bearer t" } }));

describe("learner emails", () => {
  const fetchMock = vi.fn();
  /** Answers by address, like the database and Resend would. */
  const answers = (table: Record<string, () => Response>) =>
    fetchMock.mockImplementation(async (url: string | URL) => {
      const match = Object.keys(table).find((part) => String(url).includes(part));
      if (!match) throw new Error(`Unexpected call: ${url}`);
      return table[match]();
    });
  const calls = (part: string) => fetchMock.mock.calls.filter(([url]) => String(url).includes(part));

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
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

  it("greets by first name and escapes it", () => {
    expect(buildWelcomeEmail("<b>Amina Otieno").html).toContain("Hey &lt;b&gt;Amina,");
    expect(buildWelcomeEmail("  ").text).toContain("Hey there,");
  });

  it("points the reminder at what the learner was doing", () => {
    expect(buildWeeklyReminder(learner).text).toContain("Start learning: https://academy.ateidevops.co.ke/program");
    expect(buildWeeklyReminder({ ...learner, weeks_done: 3 }).text).toContain("3 of 12 weeks");
    expect(buildWeeklyReminder({ ...learner, weeks_done: 12 }).text).toContain("/app/courses");
    expect(buildWeeklyReminder({ ...learner, course: { id: "advanced", title: "Ads & more" } }).html).toContain("Ads &amp; more");
  });

  it("sends the welcome email that the database hands out, and nothing when there is none", async () => {
    answers({ "/auth/v1/user": () => Response.json({ id: "u1" }), claim_welcome: () => Response.json({ to: "amina@example.com", name: "Amina" }), "resend.com": () => Response.json({ data: [] }) });
    expect(await (await open()).json()).toEqual({ done: true });
    const [, init] = calls("resend.com")[0];
    expect(init.headers["Idempotency-Key"]).toBe("welcome-u1");
    expect(JSON.parse(init.body)[0]).toMatchObject({ to: ["amina@example.com"], subject: "Welcome to Atei Devops Academy!" });

    fetchMock.mockReset();
    answers({ "/auth/v1/user": () => Response.json({ id: "u1" }), claim_welcome: () => Response.json(null) });
    expect((await open()).status).toBe(200);
  });

  it("lets a refused welcome email be tried again, and claims nothing without a key", async () => {
    answers({ "/auth/v1/user": () => Response.json({ id: "u1" }), claim_welcome: () => Response.json({ to: "a@example.com", name: "" }), "resend.com": () => new Response("no", { status: 429 }), release_welcome: () => new Response(null, { status: 204 }) });
    expect((await open()).status).toBe(502);
    expect(calls("release_welcome")).toHaveLength(1);

    fetchMock.mockReset();
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await open()).status).toBe(503);
    expect((await weekly()).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the weekly reminders in one go, with a way to stop them", async () => {
    answers({ claim_weekly: () => Response.json([learner, { ...learner, id: "u2", to: "ben@example.com" }]), "resend.com": () => Response.json({ data: [] }) });
    expect((await weekly()).status).toBe(200);
    const emails = JSON.parse(calls("resend.com")[0][1].body);
    expect(emails.map((e: { to: string[] }) => e.to[0])).toEqual(["amina@example.com", "ben@example.com"]);
    expect(emails[0].headers["List-Unsubscribe"]).toContain(`/api/stop-reminders?t=${token}`);
  });

  it("puts learners back when Resend refuses, but not when the emails may have gone out", async () => {
    answers({ claim_weekly: () => Response.json([learner]), "resend.com": () => new Response("quota", { status: 429 }), release_weekly: () => new Response(null, { status: 204 }) });
    expect((await weekly()).status).toBe(502);
    expect(JSON.parse(calls("release_weekly")[0][1].body)).toEqual({ _user_ids: ["u1"] });

    fetchMock.mockReset();
    answers({ claim_weekly: () => Response.json([learner]), "resend.com": () => new Response("oops", { status: 500 }) });
    await weekly();
    expect(calls("release_weekly")).toHaveLength(0);
  });

  it("reminds people who never confirmed, and puts them back only when Resend refuses", async () => {
    const mail = buildConfirmReminder("<i>Sam Njunge", "sam+a@example.com");
    expect(mail.html).toContain("Hi &lt;i&gt;Sam,");
    expect(mail.text).toContain("Finish joining: https://academy.ateidevops.co.ke/auth#confirm=sam%2Ba%40example.com");

    const person = { id: "u1", to: "sam@example.com", name: "Sam" };
    answers({ claim_confirm: () => Response.json([person]), "resend.com": () => Response.json({ data: [] }) });
    expect((await confirm()).status).toBe(200);
    expect(JSON.parse(calls("resend.com")[0][1].body)[0]).toMatchObject({ to: ["sam@example.com"], subject: "Your academy account is almost ready" });

    fetchMock.mockReset();
    answers({ claim_confirm: () => Response.json([person]), "resend.com": () => new Response("quota", { status: 429 }), release_confirm: () => new Response(null, { status: 204 }) });
    expect((await confirm()).status).toBe(502);
    expect(JSON.parse(calls("release_confirm")[0][1].body)).toEqual({ _user_ids: ["u1"] });

    fetchMock.mockReset();
    answers({ claim_confirm: () => Response.json([person]), "resend.com": () => new Response("oops", { status: 500 }) });
    await confirm();
    expect(calls("release_confirm")).toHaveLength(0);

    fetchMock.mockReset();
    answers({ claim_confirm: () => Response.json([]) });
    expect(await (await confirm()).json()).toEqual({ done: true });
  });

  it("holds the new year email until it's approved", async () => {
    if (!APPROVED) expect((await newYear()).status).toBe(403);
    expect((await sendNewYearEmails(false)).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the new year email to the people the database hands out, and puts them back only when Resend refuses", async () => {
    const person = { id: "u1", to: "amina@example.com", stop_token: token };
    expect(buildNewYearEmail(token).text).toContain("1. Open the course you started");
    answers({ claim_new_year: () => Response.json([person]), "resend.com": () => Response.json({ data: [] }) });
    expect(await (await sendNewYearEmails(true)).json()).toEqual({ sent: 1 });
    expect(JSON.parse(calls("resend.com")[0][1].body)[0]).toMatchObject({ to: ["amina@example.com"], subject: "Happy New Year from Atei Devops Academy" });

    fetchMock.mockReset();
    answers({ claim_new_year: () => Response.json([]) });
    expect(await (await sendNewYearEmails(true)).json()).toEqual({ sent: 0 });

    fetchMock.mockReset();
    answers({ claim_new_year: () => Response.json([person]), "resend.com": () => new Response("quota", { status: 429 }), release_new_year: () => new Response(null, { status: 204 }) });
    expect((await sendNewYearEmails(true)).status).toBe(502);
    expect(JSON.parse(calls("release_new_year")[0][1].body)).toEqual({ _user_ids: ["u1"] });

    fetchMock.mockReset();
    answers({ claim_new_year: () => Response.json([person]), "resend.com": () => new Response("oops", { status: 500 }) });
    expect((await sendNewYearEmails(true)).status).toBe(502);
    expect(calls("release_new_year")).toHaveLength(0);
  });

  it("stops reminders only for a link the database knows", async () => {
    const press = (t: string) => stop(new Request(`https://academy.example/api/stop-reminders?t=${t}`, { method: "POST" }));
    expect((await press("nonsense")).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
    answers({ stop_weekly: () => Response.json(true) });
    expect(await (await press(token)).json()).toEqual({ stopped: true });
  });
});
