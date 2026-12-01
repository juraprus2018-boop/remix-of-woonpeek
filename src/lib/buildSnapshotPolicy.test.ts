import { describe, expect, it } from "vitest";
import { shouldGeneratePublicSnapshots } from "./buildSnapshotPolicy";

describe("public build snapshots", () => {
  it("does not request live sitemap or market data for the development preview", () => {
    expect(shouldGeneratePublicSnapshots("development")).toBe(false);
  });

  it("keeps live sitemap validation mandatory for production", () => {
    expect(shouldGeneratePublicSnapshots("production")).toBe(true);
  });

  it("does not silently disable snapshots for other publishing modes", () => {
    expect(shouldGeneratePublicSnapshots("staging")).toBe(true);
  });
});