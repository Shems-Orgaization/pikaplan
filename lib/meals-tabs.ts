// lib/meals-tabs.ts
export const MEALS_TABS = ["favorites", "cooked", "my-recipes", "collections"] as const;
export type MealsTab = (typeof MEALS_TABS)[number];
export const DEFAULT_MEALS_TAB: MealsTab = "favorites";

export const isMealsTab = (v: unknown): v is MealsTab =>
  typeof v === "string" && (MEALS_TABS as readonly string[]).includes(v);

export const mealsPath = (tab: MealsTab) => `/meals/${tab}`;