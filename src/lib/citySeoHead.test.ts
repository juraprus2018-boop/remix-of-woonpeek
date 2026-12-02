import { afterEach, describe, expect, it, vi } from "vitest";
import { loadCitySeoHead } from "./citySeoHead";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("city metadata source failures", () => {
  it("surfaces an API failure instead of interpreting it as zero rentals", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://test.invalid");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "public-test-key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unavailable", { status: 503 })));
    await expect(loadCitySeoHead("amersfoort")).rejects.toThrow("City data could not be loaded (503)");
  });
  it("does not accept an invalid response as a valid empty snapshot", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://test.invalid");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "public-test-key");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "wrong shape" }))));
    await expect(loadCitySeoHead("amersfoort")).rejects.toThrow("invalid response");
  });
});