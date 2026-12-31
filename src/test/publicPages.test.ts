import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { publicPage, PUBLIC_PAGES } from "@/lib/publicPages";
import { render } from "@/prerender/entry";

describe("public pages for search engines", () => {
  it.each(PUBLIC_PAGES.map((p) => [p.path]))("%s has its text without the browser", (path) => {
    expect(render(path).match(/<h1/g)).toHaveLength(1);
  });

  it("have their own title and description, short enough for search results", () => {
    expect(new Set(PUBLIC_PAGES.flatMap((p) => [p.title, p.description])).size).toBe(PUBLIC_PAGES.length * 2);
    for (const p of PUBLIC_PAGES) {
      expect(p.title.length).toBeLessThanOrEqual(70);
      expect(p.description.length).toBeLessThanOrEqual(165);
    }
  });

  it("are found with or without a slash at the end, and private pages are not", () => {
    expect(publicPage("/about/")?.path).toBe("/about");
    expect(publicPage("/")?.path).toBe("/");
    for (const path of ["/app", "/auth", "/course/digital-marketing", "/instructors"]) expect(publicPage(path)).toBeUndefined();
  });

  it("leave every other address to the empty page", () => {
    expect(JSON.parse(readFileSync("vercel.json", "utf8")).rewrites).toEqual([{ source: "/(.*)", destination: "/shell.html" }]);
  });
});
