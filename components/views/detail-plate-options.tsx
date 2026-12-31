"use client";

import type { PlateChoices, PlateRecipe } from "@/lib/plate";
import type { PlatePart } from "@/lib/recipes";

const LABELS: Record<string, string> = {
  base: "Base", protein: "Protein or stew", greens: "Greens or salad", drink: "Drink", fruit: "Fruit",
};

export function PlateOptions({
  slots, parts, choices, onChange,
}: {
  slots: PlatePart[];
  parts: PlateRecipe[];
  choices: PlateChoices;
  onChange: (choices: PlateChoices) => void;
}) {
  const find = (id: string) => parts.find((p) => p.id === id);
  if (!slots.some((s) => s.optional || s.swaps.length > 0)) return null;

  return (
    <section className="rounded-3xl border border-border bg-card p-5">
      <h2 className="font-serif text-2xl">Make it your plate</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map((slot, i) => {
          if (!slot.optional && slot.swaps.length === 0) return null;
          const value = i in choices ? choices[i] : slot.optional ? null : slot.dishId;
          return (
            <label key={`${slot.dishId}-${i}`} className="block text-sm font-semibold">
              {LABELS[find(slot.dishId)?.dishRole ?? ""] ?? "Part"}
              <select
                value={value ?? ""}
                onChange={(e) => onChange({ ...choices, [i]: e.target.value || null })}
                className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"
              >
                {slot.optional && <option value="">None</option>}
                {[slot.dishId, ...slot.swaps].map((id) => {
                  const dish = find(id);
                  return dish ? <option key={id} value={id}>{dish.name}</option> : null;
                })}
              </select>
            </label>
          );
        })}
      </div>
    </section>
  );
}