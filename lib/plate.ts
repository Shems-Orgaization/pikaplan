// lib/plate.ts
import type { Ingredient, Recipe } from "@/lib/recipes";

export type PlateRecipe = Recipe & { allergens?: string[] };
export type PlateDetail = PlateRecipe & { parts: PlateRecipe[] };
/** Slot number to chosen dish id, or null for none. */
export type PlateChoices = Record<number, string | null>;

function formatAmount(qty: number, unit?: string): string {
  if (unit === "piece") return String(qty);
  if (unit === "cup") return `${qty} ${qty === 1 ? "cup" : "cups"}`;
  return `${qty} ${unit ?? ""}`.trim();
}

function mergeIngredients(items: Ingredient[]): Ingredient[] {
  const merged = new Map<string, Ingredient>();
  for (const item of items) {
    const key = `${item.name.toLowerCase()}|${item.unit ?? ""}`;
    const found = merged.get(key);
    if (!found) {
      merged.set(key, { ...item });
    } else if (typeof found.qty === "number" && typeof item.qty === "number") {
      found.qty += item.qty;
      found.amount = formatAmount(found.qty, found.unit);
    }
  }
  return Array.from(merged.values());
}

export function composePlate(plate: PlateRecipe, parts: PlateRecipe[], choices: PlateChoices): PlateRecipe {
  if (Object.keys(choices).length === 0) return plate;

  const byId = new Map(parts.map((p) => [p.id, p]));
  const chosen: PlateRecipe[] = [];
  let extraTime = 0;

  for (const [i, slot] of (plate.plateParts ?? []).entries()) {
    const defaultId = slot.optional ? null : slot.dishId;
    const id = i in choices ? choices[i] : defaultId;
    if (!id) continue;
    const dish = byId.get(id);
    if (!dish) return plate;
    chosen.push(dish);
    const original = defaultId ? byId.get(defaultId) : undefined;
    if (original) extraTime += dish.totalTime - original.totalTime;
  }

  return {
    ...plate,
    ingredients: mergeIngredients(chosen.flatMap((d) => d.ingredients)),
    instructions: chosen.flatMap((d) => d.instructions.map((step) => `${d.name}: ${step}`)),
    estimatedCost: {
      min: chosen.reduce((sum, d) => sum + d.estimatedCost.min, 0),
      max: chosen.reduce((sum, d) => sum + d.estimatedCost.max, 0),
    },
    allergens: Array.from(new Set(chosen.flatMap((d) => d.allergens ?? []))),
    totalTime: Math.max(plate.totalTime + extraTime, ...chosen.map((d) => d.totalTime)),
  };
}

// --- URL query serialisation for plate choices ---
// Encodes { 0: "ugali-nguvu", 2: null } as "0:ugali-nguvu,2:".
// Null = explicit "none" (optional slot left empty). Absent = not chosen (default).

export function encodeChoices(choices: PlateChoices): string {
  const parts: string[] = [];
  for (const [slot, value] of Object.entries(choices)) {
    if (!/^\d{1,2}$/.test(slot)) continue;
    if (value === undefined) continue;
    parts.push(`${slot}:${value ?? ""}`);
  }
  return parts.sort().join(",");
}

export function decodeChoices(raw: string | null | undefined): PlateChoices {
  const out: PlateChoices = {};
  if (!raw) return out;
  for (const chunk of raw.split(",")) {
    const idx = chunk.indexOf(":");
    if (idx === -1) continue;
    const slot = chunk.slice(0, idx);
    const value = chunk.slice(idx + 1);
    if (!/^\d{1,2}$/.test(slot)) continue;
    const num = Number(slot);
    if (value === "") out[num] = null;
    else if (/^[A-Za-z0-9_-]{1,80}$/.test(value)) out[num] = value;
  }
  return out;
}

/** Build the /recipe/[id] href with choices encoded, if any. */
export function recipeHref(recipeId: string, choices?: PlateChoices): string {
  const enc = choices ? encodeChoices(choices) : "";
  return enc ? `/recipe/${recipeId}?choices=${encodeURIComponent(enc)}` : `/recipe/${recipeId}`;
}