import { describe, expect, it } from "vitest";
import { chooseHomeHighlight } from "./homeHighlight";

const homes = [
  { id: "a", status: "actief", images: ["a.jpg"] },
  { id: "b", status: "actief", images: ["b.jpg"] },
  { id: "c", status: "actief", images: ["c.jpg"] },
];

describe("homepage highlight", () => {
  it("chooses randomly from available homes", () => {
    expect(chooseHomeHighlight(homes, null, () => 0)?.id).toBe("a");
    expect(chooseHomeHighlight(homes, null, () => 0.99)?.id).toBe("c");
  });
  it("shows a different home than the previous visit", () => {
    expect(chooseHomeHighlight(homes, "a", () => 0)?.id).toBe("b");
  });
  it("excludes inactive homes and homes without photos", () => {
    expect(chooseHomeHighlight([
      { id: "inactive", status: "inactief", images: ["x.jpg"] },
      { id: "empty", status: "actief", images: [] },
    ], null)).toBeUndefined();
  });
  it("keeps the only eligible home available", () => {
    expect(chooseHomeHighlight(homes.slice(0, 1), "a")?.id).toBe("a");
  });
});