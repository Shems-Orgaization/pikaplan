// lib/seed-data/catalogue.ts
// The only file that joins the batches. Batches never import this file.

import { batch01Parts, batch01Plates } from "./batch-01";
import { batch02Parts, batch02Plates } from "./batch-02";
import { batch03Parts, batch03Plates } from "./batch-03";
import { batch04Parts, batch04Plates } from "./batch-04";
import { batch05Parts, batch05Plates } from "./batch-05";
import { buildPlate, type SeedPlate, type SeedRecipeV2 } from "./recipe-v2";

export const parts: SeedRecipeV2[] = [
  ...batch01Parts,
  ...batch02Parts,
  ...batch03Parts,
  ...batch04Parts,
  ...batch05Parts,
];

const plateDefinitions: SeedPlate[] = [
  ...batch01Plates,
  ...batch02Plates,
  ...batch03Plates,
  ...batch04Plates,
  ...batch05Plates,
];

/** Throws if a plate names a missing part or a part with other servings. */
export const plates: SeedRecipeV2[] = plateDefinitions.map((plate) => buildPlate(plate, parts));

/** Parts come first, so they are saved before the plates that use them. */
export const catalogue: SeedRecipeV2[] = [...parts, ...plates];