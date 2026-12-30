import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";

beforeAll(() => vi.stubGlobal("scrollTo", vi.fn()));
afterEach(cleanup);

describe.each([["Privacy policy", Privacy, "/terms"], ["Terms of service", Terms, "/privacy"]])("%s", (title, Page, other) => {
  it("has a contact, a link to the other page, and a section for every link in the list", () => {
    const { container } = render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><Page /></MemoryRouter></QueryClientProvider>);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "academy@ateidevops.co.ke" })[0]).toHaveAttribute("href", "mailto:academy@ateidevops.co.ke");
    expect(container.querySelector(`main a[href="${other}"]`)).not.toBeNull();
    const links = [...container.querySelectorAll('nav[aria-label="On this page"] a')].map((a) => a.getAttribute("href")!.split("#")[1]);
    expect(links.length).toBeGreaterThan(9);
    for (const id of links) expect(container.querySelector(`#${id}`)).not.toBeNull();
  });
});
