import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POINT_RULES, type Leaderboard as Board } from "@/lib/leaderboard";
import Leaderboard from "@/pages/learn/Leaderboard";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "me" }, loading: false }) }));

const board: Board = {
  joined: false, team: false, name: "Brian K.", total: 2,
  mine: { lessons: 3, quizzes: 1, courses: 0, projects: 0, points: 50 },
  rows: [
    { place: 1, name: "Amina O.", points: 1250, courses: 4, projects: 1, me: false },
    { place: 2, name: "Cher", points: 30, courses: 0, projects: 0, me: false },
  ],
};
const open = (data: Board) => {
  rpc.mockImplementation(async (name: string) => ({ data: name === "leaderboard" ? data : null, error: null }));
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter><Leaderboard /></MemoryRouter>
    </QueryClientProvider>,
  );
};

beforeEach(() => rpc.mockReset());
afterEach(cleanup);

describe("leaderboard", () => {
  it("shows the same points as the database counts", () => {
    const sql = readFileSync("supabase/migrations/20270102210000_leaderboard.sql", "utf8");
    expect(sql).toContain(POINT_RULES.map((r) => `${r.each} * d.${r.key}`).join(" + "));
  });

  it("keeps a learner off the board until they join", async () => {
    open(board);
    expect(await screen.findByText("Amina O.")).toBeInTheDocument();
    expect(screen.getByText("1,250")).toBeInTheDocument();
    expect(screen.getByText(/Other students can't see this/)).toBeInTheDocument();
    expect(rpc).not.toHaveBeenCalledWith("set_leaderboard", expect.anything());
    fireEvent.click(screen.getByRole("button", { name: "Join the leaderboard" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("set_leaderboard", { _on: true }));
  });

  it("shows a member's place and lets them leave", async () => {
    open({ ...board, joined: true, total: 3, rows: [board.rows[0], { place: 2, name: "Brian K.", points: 50, courses: 0, projects: 0, me: true }] });
    expect(await screen.findByText("Place 2 of 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Leave the leaderboard" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("set_leaderboard", { _on: false }));
  });

  it("asks for a name first, and doesn't offer joining to the team", async () => {
    open({ ...board, name: "" });
    expect(await screen.findByText(/first add your name/)).toBeInTheDocument();
    cleanup();
    open({ ...board, team: true });
    expect(await screen.findByText(/you aren't ranked/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See every student's points" })).toHaveAttribute("href", "/app/admin/points");
    expect(screen.queryByRole("button", { name: "Join the leaderboard" })).not.toBeInTheDocument();
  });
});
