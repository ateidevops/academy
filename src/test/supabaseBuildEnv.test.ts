import { describe, expect, it } from "vitest";
import { supabaseBuildEnv } from "@/lib/supabaseBuildEnv";

const integration = {
  NEXT_PUBLIC_SUPABASE_URL: "https://new.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_new",
  SUPABASE_SERVICE_ROLE_KEY: "service-secret",
  SUPABASE_SECRET_KEY: "sb_secret_x",
  POSTGRES_PASSWORD: "db-secret",
};

describe("supabaseBuildEnv", () => {
  it("changes nothing until the switch is on", () => {
    expect(supabaseBuildEnv(integration)).toEqual({});
  });

  it("passes on only the public URL and publishable key", () => {
    expect(supabaseBuildEnv({ ...integration, ACADEMY_DATABASE: "vercel" })).toEqual({
      "import.meta.env.VITE_SUPABASE_URL": '"https://new.supabase.co"',
      "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": '"sb_publishable_new"',
    });
  });

  it("stops the build when a value is missing, secret or misspelled", () => {
    expect(() => supabaseBuildEnv({ ACADEMY_DATABASE: "vercel" })).toThrow("NEXT_PUBLIC_SUPABASE_URL");
    expect(() =>
      supabaseBuildEnv({ ...integration, ACADEMY_DATABASE: "vercel", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_x" }),
    ).toThrow("not a publishable key");
    expect(() => supabaseBuildEnv({ ...integration, ACADEMY_DATABASE: "Vercell" })).toThrow("must be");
  });
});
