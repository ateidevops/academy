import { act, cleanup, render, screen } from "@testing-library/react";
import { createHash } from "node:crypto";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { googleAddress, inAppBrowser } from "@/lib/googleSignIn";
import { LEGAL_VERSION } from "@/lib/legal";
import AuthPage from "@/pages/Auth";
import GoogleReturn from "@/pages/GoogleReturn";

const auth = vi.hoisted(() => ({ value: { user: null as unknown, loading: false } }));
const server = vi.hoisted(() => ({ signInWithIdToken: vi.fn(), updateUser: vi.fn() }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => auth.value }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: server } }));

const settings = (google: boolean) => vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ external: { google } }) })));
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/auth/google" element={<GoogleReturn />} />
        <Route path="/course/:id" element={<p>The lesson</p>} />
      </Routes>
    </MemoryRouter>,
  );
const comeBack = (hash: string) => {
  window.history.replaceState(null, "", `/auth/google#${hash}`);
  open("/auth/google");
};

describe("continue with Google", () => {
  beforeEach(() => {
    settings(true);
    auth.value = { user: null, loading: false };
    server.signInWithIdToken.mockReset().mockResolvedValue({ data: { user: { id: "1", user_metadata: {} } }, error: null });
    server.updateUser.mockReset().mockResolvedValue({ error: null });
    sessionStorage.clear();
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("is hidden while Google is off in Supabase", async () => {
    settings(false);
    open("/auth");
    await act(async () => undefined);
    expect(fetch).toHaveBeenCalled();
    expect(screen.queryByText("Continue with Google")).not.toBeInTheDocument();
  });

  it("returns to the academy, signs in, saves the terms and opens the course they wanted", async () => {
    const sent = new URL(await googleAddress("/course/seo")).searchParams;
    expect(sent.get("redirect_uri")).toBe(`${location.origin}/auth/google`);
    comeBack(`state=${sent.get("state")}&id_token=from-google`);
    expect(await screen.findByText("The lesson")).toBeInTheDocument();
    const used = server.signInWithIdToken.mock.calls[0][0];
    expect(used).toMatchObject({ provider: "google", token: "from-google" });
    expect(createHash("sha256").update(used.nonce).digest("hex")).toBe(sent.get("nonce"));
    expect(server.updateUser).toHaveBeenCalledWith({ data: { agreed_terms: LEGAL_VERSION } });
    expect(window.location.hash).toBe("");
  });

  it("refuses an answer that this tab didn't ask for", async () => {
    await googleAddress("/course/seo");
    comeBack("state=someone-else&id_token=from-google");
    expect(await screen.findByRole("alert")).toHaveTextContent("Google sign-in didn't finish");
    expect(server.signInWithIdToken).not.toHaveBeenCalled();
  });

  it("explains when they cancel, press Back, or Supabase refuses", async () => {
    const state = async () => new URL(await googleAddress("/app")).searchParams.get("state");
    comeBack(`state=${await state()}&error=access_denied`);
    expect(await screen.findByRole("alert")).toHaveTextContent("Google sign-in didn't finish");
    cleanup();
    await state();
    open("/auth");
    expect(await screen.findByRole("alert")).toHaveTextContent("Google sign-in didn't finish");
    cleanup();
    server.signInWithIdToken.mockResolvedValue({ data: { user: null }, error: { message: "no" } });
    comeBack(`state=${await state()}&id_token=from-google`);
    expect(await screen.findByRole("alert")).toHaveTextContent("Google sign-in didn't finish");
  });

  it("knows the browsers where Google refuses to work", () => {
    expect(inAppBrowser("Mozilla/5.0 (Linux; Android 14; SM-A145F; wv) AppleWebKit/537.36 Chrome/130 Mobile")).toBe(true);
    expect(inAppBrowser("Mozilla/5.0 (iPhone) AppleWebKit/605 Mobile/15E148 Instagram 350.0")).toBe(true);
    expect(inAppBrowser("Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36")).toBe(false);
  });
});
