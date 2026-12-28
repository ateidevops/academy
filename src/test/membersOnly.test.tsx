import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MembersOnly from "@/components/learn/MembersOnly";
import { joinLink, returnPage } from "@/lib/joinLink";

const auth = vi.hoisted(() => ({ value: { user: null as unknown, loading: false } }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => auth.value }));

const Address = () => {
  const { pathname, search } = useLocation();
  return <p>{pathname + search}</p>;
};
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<MembersOnly />}>
          <Route path="/course/:id" element={<p>The lesson</p>} />
        </Route>
        <Route path="/auth" element={<Address />} />
      </Routes>
    </MemoryRouter>,
  );

describe("members only pages", () => {
  beforeEach(() => {
    auth.value = { user: null, loading: false };
  });

  it("send visitors to join, and keep the page they wanted", () => {
    open("/course/digital-marketing?step=lesson");
    expect(screen.queryByText("The lesson")).not.toBeInTheDocument();
    const address = screen.getByText(/^\/auth/).textContent!;
    expect(returnPage(new URLSearchParams(address.split("?")[1]).get("next"))).toBe("/course/digital-marketing?step=lesson");
  });

  it("stay closed until the email address is confirmed", () => {
    auth.value = { user: { id: "1" }, loading: false };
    open("/course/digital-marketing");
    expect(screen.queryByText("The lesson")).not.toBeInTheDocument();
  });

  it("open for members", () => {
    auth.value = { user: { id: "1", email_confirmed_at: "2026-12-28" }, loading: false };
    open("/course/digital-marketing");
    expect(screen.getByText("The lesson")).toBeInTheDocument();
  });

  it("only ever return to a course or program week on this site", () => {
    expect(joinLink()).toBe("/auth?join=1");
    expect(returnPage("/program/week/3#project")).toBe("/program/week/3#project");
    for (const next of [null, "", "//evil.com", "https://evil.com/course/a", "/auth", "/course//evil.com"]) expect(returnPage(next)).toBeNull();
  });
});
