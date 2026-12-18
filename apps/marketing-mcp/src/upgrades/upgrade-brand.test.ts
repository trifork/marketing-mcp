import { describe, expect, it } from "bun:test";
import { schemaVersion } from "@/domain/brand";
import { upgradeBrand, upgrades, type Upgrade } from "@/upgrades/upgrade-brand";

const trace: Upgrade[] = [
  (brand) => ({ ...brand, steps: [...((brand.steps as string[]) ?? []), "1→2"] }),
  (brand) => ({ ...brand, steps: [...((brand.steps as string[]) ?? []), "2→3"] }),
];

describe("upgradeBrand", () => {
  it("has one upgrade per schema version below the latest", () => {
    expect(upgrades).toHaveLength(schemaVersion - 1);
  });

  it("runs every upgrade from the stored version, in order, and sets each new version", () => {
    expect(upgradeBrand({ schemaVersion: 1 }, trace)).toEqual({
      brand: { schemaVersion: 3, steps: ["1→2", "2→3"] },
      from: 1,
      to: 3,
      changed: true,
    });
    expect(upgradeBrand({ schemaVersion: 2 }, trace).brand).toEqual({ schemaVersion: 3, steps: ["2→3"] });
  });

  it("leaves a brand at the latest version unchanged", () => {
    const stored = { schemaVersion: 3, steps: [] };
    expect(upgradeBrand(stored, trace)).toEqual({ brand: stored, from: 3, to: 3, changed: false });
  });

  it.each([
    undefined,
    null,
    {},
    { schemaVersion: 0 },
    { schemaVersion: 4 },
    { schemaVersion: 1.5 },
    { schemaVersion: "1" },
  ])("rejects an unsupported schemaVersion: %p", (stored) => {
    expect(() => upgradeBrand(stored, trace)).toThrow("Unsupported brand schemaVersion");
  });
});
