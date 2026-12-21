import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NaturalSearchInput from "./NaturalSearchInput";

const { interpretMock } = vi.hoisted(() => ({ interpretMock: vi.fn() }));
vi.mock("@tanstack/react-start", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/react-start")>(),
  useServerFn: () => interpretMock,
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ i18n: { language: "nl" } }),
}));

describe("natural search without AI", () => {
  beforeEach(() => interpretMock.mockReset());

  it("keeps locally recognized filters when AI is unavailable", async () => {
    interpretMock.mockResolvedValue({ unsupported: [], unavailable: true });
    const onSearch = vi.fn();
    render(<NaturalSearchInput cities={["Eindhoven"]} onSearch={onSearch} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Huurwoningen zoeken" }), {
      target: { value: "Ik zoek een woning in de buurt van Eindhoven met 2 slaapkamers onder 1000 euro" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Zoeken" }));

    await waitFor(() => expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ city: "Eindhoven", minBedrooms: 2, maxPrice: 1000 }),
      ["de buurt"],
    ));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
