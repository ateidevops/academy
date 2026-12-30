import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openAccountData } from "@/lib/accountData";

type Listener = (event: string, session: unknown) => void;
const server = vi.hoisted(() => ({ saved: {} as Record<string, unknown>, signIn: (() => {}) as (session: unknown) => void }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      onAuthStateChange: (listener: Listener) => {
        server.signIn = (session) => listener("SIGNED_IN", session);
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      getSession: () => new Promise(() => {}),
    },
    from: () => {
      const asked: string[] = [];
      const query = {
        select: () => query,
        eq: (_: string, value: string) => (asked.push(value), query),
        maybeSingle: async () => ({ data: asked.join() in server.saved ? { value: server.saved[asked.join()] } : null, error: null }),
        upsert: async (row: { user_id: string; key: string; value: unknown }) => {
          server.saved[`${row.user_id},${row.key}`] = row.value;
          return { error: null };
        },
      };
      return query;
    },
  },
}));

import { AuthProvider } from "@/hooks/useAuth";
import { useCloudState } from "@/hooks/useCloudState";
import { useLocalState } from "@/lib/store";

const old = "2026-12-01T00:00:00Z";
const recent = "2027-01-02T00:00:00Z";
const data = () => Object.fromEntries(Object.entries({ ...localStorage }).filter(([k]) => k.startsWith("cmo-") || k === "atei-program"));

beforeEach(() => {
  localStorage.clear();
  server.saved = {};
});
afterEach(cleanup);

describe("study data in a shared browser", () => {
  it("is put aside for the next person and given back unchanged", () => {
    openAccountData({ id: "ann", created_at: old });
    localStorage.setItem("cmo-portfolio", '["poster"]');
    localStorage.setItem("atei-program", '{"1":{}}');
    openAccountData({ id: "ben", created_at: recent });
    expect(data()).toEqual({});
    localStorage.setItem("cmo-portfolio", '["advert"]');
    openAccountData({ id: "ann", created_at: old });
    expect(data()).toEqual({ "cmo-portfolio": '["poster"]', "atei-program": '{"1":{}}' });
    openAccountData({ id: "ben", created_at: recent });
    expect(data()).toEqual({ "cmo-portfolio": '["advert"]' });
  });

  it("stays with a learner who studied before data was marked", () => {
    localStorage.setItem("cmo-portfolio", '["poster"]');
    openAccountData({ id: "ann", created_at: old });
    expect(data()).toEqual({ "cmo-portfolio": '["poster"]' });
    openAccountData({ id: "ann" });
    expect(data()).toEqual({ "cmo-portfolio": '["poster"]' });
  });

  it("doesn't go to a new account when it was there before, and still returns to the older one", () => {
    localStorage.setItem("cmo-portfolio", '["poster"]');
    openAccountData({ id: "ben", created_at: recent });
    expect(data()).toEqual({});
    openAccountData({ id: "ann", created_at: old });
    expect(data()).toEqual({ "cmo-portfolio": '["poster"]' });
  });

  it("stays visible to every older account that may own it, and never to a new one", () => {
    localStorage.setItem("cmo-portfolio", '["poster"]');
    openAccountData({ id: "ann", created_at: old });
    localStorage.setItem("cmo-portfolio", '["poster","ann only"]');
    openAccountData({ id: "cat", created_at: old });
    expect(data()).toEqual({ "cmo-portfolio": '["poster"]' });
    openAccountData({ id: "ben", created_at: recent });
    expect(data()).toEqual({});
    openAccountData({ id: "ann", created_at: old });
    expect(data()).toEqual({ "cmo-portfolio": '["poster","ann only"]' });
  });

  it("leaves the visitor's free lesson and other settings alone", () => {
    openAccountData({ id: "ann", created_at: old });
    localStorage.setItem("academy-first-lesson", "x");
    localStorage.setItem("sb-login", "y");
    openAccountData({ id: "ben", created_at: recent });
    expect(localStorage.getItem("academy-first-lesson")).toBe("x");
    expect(localStorage.getItem("sb-login")).toBe("y");
  });
});

function Page() {
  const [courses, setCourses, synced] = useCloudState<string[]>("cmo-kc-progress", []);
  const [work, setWork] = useLocalState<string[]>("cmo-portfolio", []);
  return (
    <div>
      <p>{`${synced ? "ready" : "loading"} courses:${courses.join()} work:${work.join()}`}</p>
      <button onClick={() => (setCourses((c) => [...c, "seo"]), setWork((w) => [...w, "poster"]))}>Study</button>
    </div>
  );
}
const enter = (id: string, created_at: string) => act(async () => server.signIn({ user: { id, created_at, email_confirmed_at: created_at } }));

it("shows each person their own progress, also on a page that is already open", async () => {
  render(<AuthProvider><Page /></AuthProvider>);
  await enter("ann", old);
  await screen.findByText("ready courses: work:");
  act(() => screen.getByRole("button").click());
  await waitFor(() => expect(server.saved["ann,cmo-kc-progress"]).toEqual(["seo"]), { timeout: 2000 });

  await enter("ben", recent);
  await screen.findByText("ready courses: work:");
  act(() => screen.getByRole("button").click());
  await screen.findByText("ready courses:seo work:poster");
  await waitFor(() => expect(server.saved["ben,cmo-kc-progress"]).toEqual(["seo"]), { timeout: 2000 });

  await enter("ann", old);
  await screen.findByText("ready courses:seo work:poster");
  expect(server.saved["ann,cmo-kc-progress"]).toEqual(["seo"]);
});
