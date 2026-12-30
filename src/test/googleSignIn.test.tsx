import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGoogleReturn } from "@/hooks/useGoogleReturn";
import { inAppBrowser } from "@/lib/googleSignIn";
import { LEGAL_VERSION } from "@/lib/legal";
import AuthPage from "@/pages/Auth";

const auth = vi.hoisted(() => ({ value: { user: null as unknown, loading: false } }));
const server = vi.hoisted(() => ({ signInWithOAuth: vi.fn(), updateUser: vi.fn() }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => auth.value }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: server } }));

const settings = (google: boolean) => vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ external: { google } }) })));
const App = () => {
  useGoogleReturn();
  return <p>Dashboard</p>;
};
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/app" element={<App />} />
        <Route path="/course/:id" element={<p>The lesson</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("continue with Google", () => {
  beforeEach(() => {
    auth.value = { user: null, loading: false };
    server.signInWithOAuth.mockReset().mockResolvedValue({ error: null });
    server.updateUser.mockReset().mockResolvedValue({ error: null });
    sessionStorage.clear();
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("is hidden while Google is off in Supabase", async () => {
    settings(false);
    open("/auth");
    await act(async () => undefined);
    expect(fetch).toHaveBeenCalled();
    expect(screen.queryByText("Continue with Google")).not.toBeInTheDocument();
  });

  it("goes to Google, then opens the course they wanted and saves the terms", async () => {
    settings(true);
    open("/auth?join=1&next=%2Fcourse%2Fseo");
    fireEvent.click(await screen.findByText("Continue with Google"));
    await waitFor(() => expect(server.signInWithOAuth).toHaveBeenCalled());
    expect(server.signInWithOAuth.mock.calls[0][0]).toMatchObject({ provider: "google", options: { redirectTo: `${location.origin}/app` } });
    cleanup();
    auth.value = { user: { id: "1", email_confirmed_at: "2026-12-30", user_metadata: {} }, loading: false };
    open("/app");
    expect(await screen.findByText("The lesson")).toBeInTheDocument();
    expect(server.updateUser).toHaveBeenCalledWith({ data: { agreed_terms: LEGAL_VERSION } });
  });

  it("explains when they come back without signing in", async () => {
    settings(true);
    sessionStorage.setItem("academy-google", "/app");
    open("/auth");
    expect(await screen.findByRole("alert")).toHaveTextContent("Google sign-in didn't finish");
  });

  it("knows the browsers where Google refuses to work", () => {
    expect(inAppBrowser("Mozilla/5.0 (Linux; Android 14; SM-A145F; wv) AppleWebKit/537.36 Chrome/130 Mobile")).toBe(true);
    expect(inAppBrowser("Mozilla/5.0 (iPhone) AppleWebKit/605 Mobile/15E148 Instagram 350.0")).toBe(true);
    expect(inAppBrowser("Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36")).toBe(false);
  });
});
