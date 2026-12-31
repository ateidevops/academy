import { readdirSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../../api/delete-account";
import { forgetAccountData } from "@/lib/accountData";

const press = (body: object = {}, headers: Record<string, string> = { authorization: "Bearer t" }) =>
  POST(new Request("https://academy.example/api/delete-account", { method: "POST", headers, body: JSON.stringify(body) }));

describe("deleting an account", () => {
  const fetchMock = vi.fn();
  const answers = (table: Record<string, () => Response>) =>
    fetchMock.mockImplementation(async (url: string | URL) => {
      const match = Object.keys(table).find((part) => String(url).includes(part));
      if (!match) throw new Error(`Unexpected call: ${url}`);
      return table[match]();
    });
  const calls = (part: string) => fetchMock.mock.calls.filter(([url]) => String(url).includes(part));
  const me = { "/auth/v1/user": () => Response.json({ id: "0b0f7a52-0f6f-4a7e-9d7e-0d5f5f7f1a11", email: "ann@example.com" }) };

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

  it("does nothing for someone who isn't signed in", async () => {
    expect((await press({}, {})).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("emails the code, and gives the database only a scrambled copy", async () => {
    answers({ ...me, claim_deletion: () => Response.json({ to: "ann@example.com", name: "Ann" }), "resend.com": () => Response.json({ data: [] }) });
    expect(await (await press()).json()).toEqual({ sent: true });
    const [email] = JSON.parse(calls("resend.com")[0][1].body);
    const code = /\n(\d{6})\n/.exec(email.text)![1];
    expect(email.to).toEqual(["ann@example.com"]);
    expect(email.html).toContain(code);
    expect(email.subject).not.toContain(code);
    expect(JSON.parse(calls("claim_deletion")[0][1].body)._code_hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("lets them try again at once when the email is refused", async () => {
    answers({ ...me, claim_deletion: () => Response.json({ to: "ann@example.com", name: "" }), "resend.com": () => new Response("no", { status: 429 }), account_deletion_codes: () => new Response(null, { status: 204 }) });
    expect((await press()).status).toBe(502);
    expect(calls("account_deletion_codes")[0][1].method).toBe("DELETE");
  });

  it("keeps the account when the code is wrong", async () => {
    answers({ ...me, check_deletion: () => Response.json("WRONG_CODE") });
    for (const code of ["123456", "12", 123456, null]) expect(await (await press({ code })).json()).toEqual({ error: "WRONG_CODE" });
    expect(calls("/admin/users")).toHaveLength(0);
  });

  it("deletes the person who is signed in, then says goodbye", async () => {
    answers({ ...me, check_deletion: () => Response.json(null), "/admin/users": () => Response.json({}), "resend.com": () => new Response("no", { status: 429 }) });
    expect(await (await press({ code: "123456", id: "someone-else" })).json()).toEqual({ deleted: true });
    expect(String(calls("/admin/users")[0][0])).toContain("0b0f7a52-0f6f-4a7e-9d7e-0d5f5f7f1a11");
    expect(calls("resend.com")).toHaveLength(1);
  });

  it("clears this browser without touching other people's data", () => {
    localStorage.clear();
    for (const [key, value] of [["academy-data-owner", "a"], ["cmo-notes", "x"], ["academy-kept:a:cmo-x", "x"], ["academy-kept:b:cmo-x", "x"]]) localStorage.setItem(key, value);
    forgetAccountData("a");
    expect(Object.keys(localStorage)).toEqual(["academy-kept:b:cmo-x"]);
    localStorage.setItem("cmo-notes", "someone else's");
    localStorage.setItem("academy-data-owner", "b");
    forgetAccountData("a");
    expect(localStorage.getItem("cmo-notes")).toBe("someone else's");
  });

  it("covers every table: whatever belongs to an account goes with it", () => {
    const sql = readdirSync("supabase/migrations").map((f) => readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
    const links = [...sql.matchAll(/^ +(\w+) UUID.*REFERENCES auth\.users.*$/gm)];
    expect(links.length).toBeGreaterThan(10);
    for (const [line, column] of links) if (column !== "actor_id") expect(line).toContain("ON DELETE CASCADE");
  });
});
