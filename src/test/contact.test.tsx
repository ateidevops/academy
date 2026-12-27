import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import Contact from "@/pages/Contact";
import { buildWelcomeEmail } from "@/lib/learnerEmails";

it("shows the academy's email and phone as links", () => {
  render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><Contact /></MemoryRouter></QueryClientProvider>);
  expect(screen.getByRole("link", { name: "academy@ateidevops.co.ke" })).toHaveAttribute("href", "mailto:academy@ateidevops.co.ke");
  expect(screen.getByRole("link", { name: "+254 795 203 468" })).toHaveAttribute("href", "https://wa.me/254795203468");
});

it("puts the contact details in learner emails", () => {
  const { text, html } = buildWelcomeEmail("Amina");
  for (const part of [text, html]) {
    expect(part).toContain("academy@ateidevops.co.ke");
    expect(part).toContain("+254 795 203 468");
  }
});
