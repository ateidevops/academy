import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PROFILE } from "@/lib/careerData";
import { isSlug, nameToSlug, saveSharing } from "@/lib/publicProfile";
import PublicProfile from "@/pages/PublicProfile";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: null, loading: false }) }));

const open = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={["/u/amina-otieno"]}>
        <Routes><Route path="/u/:slug" element={<PublicProfile />} /></Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

beforeEach(() => rpc.mockReset());

describe("profile address", () => {
  it("is made from the name", () => {
    expect(nameToSlug("  José  Atei ")).toBe("jose-atei");
    expect(nameToSlug("Ng'ang'a Wanjirũ")).toBe("nganga-wanjiru");
    for (const name of ["", "李", "Al", "a".repeat(49) + " bcd"]) expect(isSlug(nameToSlug(name))).toBe(true);
  });

  it("gets a number when the suggested one is taken, but a typed one is reported", async () => {
    const settings = { slug: "amina", shared: true, projects: [] };
    rpc.mockResolvedValueOnce({ error: { message: "SLUG_TAKEN" } }).mockResolvedValueOnce({ error: null });
    expect((await saveSharing(settings, true)).slug).toBe("amina-2");
    rpc.mockResolvedValueOnce({ error: { message: "SLUG_TAKEN" } });
    await expect(saveSharing(settings, false)).rejects.toThrow("Someone else has that address");
  });
});

describe("public profile page", () => {
  it("shows certificates and projects, without placeholder text or unsafe links", async () => {
    rpc.mockResolvedValue({
      data: {
        name: "Amina Otieno", headline: DEFAULT_PROFILE.headline, bio: DEFAULT_PROFILE.bio, linkedin: "javascript:alert(1)", is_owner: false,
        certificates: [{ code: "ATEI-1111-1111-1111", kind: "course", title: "Market Research", issued_at: "2026-12-01T00:00:00Z" }],
        projects: [{ week: 1, link: "https://example.com/work" }, { week: 2, link: "javascript:alert(1)" }],
      },
      error: null,
    });
    open();
    expect(await screen.findByRole("heading", { level: 1, name: "Amina Otieno" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Market Research/ })).toHaveAttribute("href", "/certificate/ATEI-1111-1111-1111");
    expect(screen.getAllByRole("link", { name: /See the work/ })).toHaveLength(1);
    expect(screen.queryByText(DEFAULT_PROFILE.headline)).not.toBeInTheDocument();
    expect(screen.queryByText("LinkedIn")).not.toBeInTheDocument();
  });

  it("says when nothing is shared, and when the check itself failed", async () => {
    rpc.mockResolvedValue({ data: null, error: null });
    const { unmount } = open();
    expect(await screen.findByText("There's no shared profile here")).toBeInTheDocument();
    unmount();
    rpc.mockResolvedValue({ data: null, error: new Error("down") });
    open();
    expect(await screen.findByText("This profile can't be loaded right now")).toBeInTheDocument();
  });
});
