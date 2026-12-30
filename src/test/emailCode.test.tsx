import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  signUp: vi.fn(),
  resend: vi.fn(),
  verifyOtp: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  getSession: async () => ({ data: { session: null } }),
  notify: (_event: string, _session: unknown) => {},
  onAuthStateChange(callback: (event: string, session: unknown) => void) {
    auth.notify = callback;
    return { data: { subscription: { unsubscribe() {} } } };
  },
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));

import { AuthProvider } from "@/hooks/useAuth";
import AuthPage from "@/pages/Auth";
import ResetPassword from "@/pages/ResetPassword";

const show = (at = "/auth") =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <AuthProvider>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/app" element={<p>Dashboard</p>} />
        <Route path="/reset-password" element={<p>New password page</p>} />
      </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
/** Like Supabase: a correct code signs the learner in before the call returns. */
const signsIn = async () => {
  auth.notify("SIGNED_IN", { user: { email: "ann@example.com", email_confirmed_at: "2026-12-27" } });
  return { error: null };
};

describe("email codes", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("confirms a new account with the code, ignoring spaces, and opens the dashboard", async () => {
    auth.signUp.mockResolvedValue({ data: { user: { identities: [{}] }, session: null }, error: null });
    auth.verifyOtp.mockResolvedValueOnce({ error: { message: "Token has expired or is invalid" } }).mockImplementation(signsIn);
    show();
    fireEvent.click(screen.getByRole("tab", { name: "Create account" }));
    type("Email", "Ann@example.com");
    type("Password", "secret1");
    type("Confirm password", "secret1");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await screen.findByLabelText("Your code");
    type("Your code", "1234 5678");
    fireEvent.click(screen.getByRole("button", { name: "Open my account" }));
    await screen.findByText(/wrong or has expired/);
    expect(auth.verifyOtp).toHaveBeenCalledWith({ email: "ann@example.com", token: "12345678", type: "email" });

    fireEvent.click(screen.getByRole("button", { name: "Open my account" }));
    await screen.findByText("Dashboard");
  });

  it("opens the code step from the reminder email, without a password", async () => {
    auth.resend.mockResolvedValue({ error: null });
    auth.verifyOtp.mockImplementation(signsIn);
    show("/auth#confirm=ann%40example.com");
    expect(auth.resend).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Email me a code" }));
    await screen.findByLabelText("Your code");
    expect(auth.resend).toHaveBeenCalledWith(expect.objectContaining({ type: "signup", email: "ann@example.com" }));
    type("Your code", "123456");
    fireEvent.click(screen.getByRole("button", { name: "Open my account" }));
    await screen.findByText("Dashboard");
  });

  it("asks about a mistyped address before creating the account", async () => {
    auth.signUp.mockResolvedValue({ data: { user: { identities: [{}] }, session: null }, error: null });
    show();
    fireEvent.click(screen.getByRole("tab", { name: "Create account" }));
    type("Email", "ann@gmial.com");
    type("Password", "secret1");
    type("Confirm password", "secret1");
    const create = () => fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    create();
    expect(screen.getByRole("alert").textContent).toContain("ann@gmail.com");
    expect(auth.signUp).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "No, mine is right" }));
    create();
    await waitFor(() => expect(auth.signUp).toHaveBeenCalledWith(expect.objectContaining({ email: "ann@gmial.com" })));
  });

  it("sends a reset code to the new password page, not the dashboard", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    auth.verifyOtp.mockImplementation(signsIn);
    show();
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    type("Email", "ann@example.com");
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByLabelText("Your code");
    type("Your code", "123456");
    fireEvent.click(screen.getByRole("button", { name: "Choose a new password" }));
    await screen.findByText("New password page");
    await waitFor(() => expect(auth.verifyOtp).toHaveBeenCalledWith({ email: "ann@example.com", token: "123456", type: "recovery" }));
  });

  describe("reset link", () => {
    const openLink = () => {
      window.history.replaceState({}, "", "/reset-password?token_hash=abc");
      render(
        <MemoryRouter initialEntries={["/reset-password"]}>
          <Routes>
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/app" element={<p>Dashboard</p>} />
          </Routes>
        </MemoryRouter>,
      );
      type("New password", "secret2");
      type("Type it again", "secret2");
      expect(auth.verifyOtp).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole("button", { name: "Save new password" }));
    };
    afterEach(() => window.history.replaceState({}, "", "/"));

    it("spends the link only when the learner saves the new password", async () => {
      auth.verifyOtp.mockResolvedValue({ error: null });
      auth.updateUser.mockResolvedValue({ error: null });
      openLink();
      await screen.findByText("Dashboard");
      expect(auth.verifyOtp).toHaveBeenCalledWith({ token_hash: "abc", type: "recovery" });
      expect(auth.updateUser).toHaveBeenCalledWith({ password: "secret2" });
    });

    it("never changes a password when the link has expired", async () => {
      auth.verifyOtp.mockResolvedValue({ error: { message: "Email link is invalid or has expired" } });
      openLink();
      await screen.findByText(/has expired or was already used/);
      expect(auth.updateUser).not.toHaveBeenCalled();
    });
  });
});
