import { v1ToV2 } from "@/upgrades/v1-to-v2";
import { v2ToV3 } from "@/upgrades/v2-to-v3";

export type BrandJson = { schemaVersion: number } & Record<string, unknown>;
export type Upgrade = (brand: BrandJson) => BrandJson;

/** `upgrades[n - 1]` upgrades a brand from schemaVersion n to n + 1. Append new upgrades; never reorder or edit old ones. */
export const upgrades: Upgrade[] = [v1ToV2, v2ToV3];

export type UpgradeResult = { brand: BrandJson; from: number; to: number; changed: boolean };

/** Runs every upgrade from the stored brand's schemaVersion up to the latest, in order. */
export function upgradeBrand(stored: unknown, steps: Upgrade[] = upgrades): UpgradeResult {
  const latest = steps.length + 1;
  const version = (stored as { schemaVersion?: unknown } | null)?.schemaVersion;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1 || version > latest) {
    throw new Error(`Unsupported brand schemaVersion: ${String(version)} (latest is ${latest})`);
  }
  let brand = stored as BrandJson;
  for (let n = version; n < latest; n++) brand = { ...steps[n - 1]!(brand), schemaVersion: n + 1 };
  return { brand, from: version, to: latest, changed: version !== latest };
}
