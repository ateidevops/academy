import { describe, expect, it } from "vitest";
import { reminderStatus } from "@/lib/confirmReminder";
import { likelyEmail } from "@/lib/emailTypos";

describe("reminder status in Admin", () => {
  const at = (iso: string) => Date.parse(iso);
  const person = { confirmed: false, suspended: false, joined: "2026-12-28T12:00:00Z", reminded: null };

  it("says when someone was reminded, or when they will be", () => {
    // The run is at 10:00 in Nairobi, 07:00 UTC, and they have to have joined 24 hours before.
    expect(reminderStatus(person, at("2026-12-28T13:00:00Z"))).toBe("Reminder due 30 Dec");
    expect(reminderStatus(person, at("2026-12-29T13:00:00Z"))).toBe("Reminder due tomorrow");
    expect(reminderStatus(person, at("2026-12-30T07:30:00Z"))).toBe("Reminder due today");
    expect(reminderStatus(person, at("2026-12-30T08:30:00Z"))).toBe("Reminder due tomorrow");
    expect(reminderStatus({ ...person, reminded: "2026-12-30T07:49:00Z" }, at("2026-12-31T00:00:00Z"))).toBe("Reminded 30 Dec");
  });

  it("promises nothing to people who won't get one", () => {
    expect(reminderStatus({ ...person, confirmed: true, reminded: "2026-12-30T07:49:00Z" })).toBeNull();
    expect(reminderStatus({ ...person, suspended: true }, at("2026-12-29T13:00:00Z"))).toBeNull();
    expect(reminderStatus(person, at("2027-02-10T00:00:00Z"))).toBeNull();
  });
});

describe("mistyped addresses", () => {
  it.each([
    ["ann@gmial.com", "ann@gmail.com"],
    ["ann@gmail.con", "ann@gmail.com"],
    ["ann@gmail.co.ke", "ann@gmail.com"],
    ["ann@gmai.com", "ann@gmail.com"],
    ["ann@gmaill.com", "ann@gmail.com"],
    ["ann@gmailcom", "ann@gmail.com"],
    ["ann@gmal.con", "ann@gmail.com"],
    ["ann@yaho.com", "ann@yahoo.com"],
    ["ann@hotmial.com", "ann@hotmail.com"],
    ["ann@outlok.com", "ann@outlook.com"],
    ["ann@icloud.co", "ann@icloud.com"],
  ])("%s", (typed, meant) => expect(likelyEmail(typed)).toBe(meant));

  it.each(["ann@gmail.com", "ann@ymail.com", "ann@mail.com", "ann@yahoo.co.uk", "ann@outlook.de", "ann@ateidevops.co.ke", "ann@students.uonbi.ac.ke", "ann@safaricom.co.ke", "ann@company.co", "ann"])("leaves %s alone", (email) => expect(likelyEmail(email)).toBeNull());
});
