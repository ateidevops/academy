import { existsSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { lessonVideo } from "@/lib/lessonVideos";
import { BUILTIN_MODULES } from "@/lib/moduleRegistry";

describe("lesson videos", () => {
  it.each(BUILTIN_MODULES.map((m) => m.id))("%s has a video, a picture and captions", (id) => {
    const video = lessonVideo(id);
    expect(video).toBeDefined();
    for (const file of [video!.src, video!.poster, video!.captions]) expect(existsSync(`public${file}`), file).toBe(true);
  });

  it("gives nothing for a course without one", () => {
    expect(lessonVideo("a-new-course")).toBeUndefined();
    expect(lessonVideo("toString")).toBeUndefined();
  });
});
