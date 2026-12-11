// lib/meals-data.ts
import type { Recipe } from "@/lib/recipes";

export interface UserRecipeRow {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  meal_type: string | null;
  difficulty: string | null;
  total_time_minutes: number | null;
  servings: number | null;
  cost_min_kes: number | null;
  cost_max_kes: number | null;
  ingredients: Recipe["ingredients"] | null;
  instructions: string[] | null;
  image_url: string | null;
  tags: string[] | null;
  dietary_tags: string[] | null;
  created_at?: string;
}

export interface CookingLogEntry {
  id: string;
  recipe_id: string | null;
  user_recipe_id: string | null;
  recipe_name: string;
  cooked_at: string;
  rating: number | null;
  notes: string | null;
  photo_url: string | null;
}

export type CookStat = { count: number; lastCooked: string; avgRating: number | null };

export interface MealsData {
  cookingLog: CookingLogEntry[];
  cookStats: Record<string, CookStat>;
  userRecipes: UserRecipeRow[];
  stats: { collectionsCount: number };
}

const MEALS: Recipe["mealType"][] = ["Breakfast", "Lunch", "Dinner", "Snack"];

export function userRowToRecipe(r: UserRecipeRow): Recipe {
  const time = r.total_time_minutes ?? 30;
  return {
    id: r.id,
    name: r.name,
    description: r.description ?? "",
    category: r.category ?? "Other",
    mealType: MEALS.find((m) => m === r.meal_type) ?? "Dinner",
    ingredients: r.ingredients ?? [],
    instructions: r.instructions ?? [],
    prepTime: Math.max(5, time - 10),
    cookTime: time,
    totalTime: time,
    servings: r.servings ?? 2,
    difficulty: r.difficulty === "medium" ? "Medium" : "Easy",
    estimatedCost: { min: r.cost_min_kes ?? 0, max: r.cost_max_kes ?? 0 },
    equipment: ["Sufuria", "Wooden spoon"],
    image: r.image_url ?? null,
    tags: r.tags ?? [],
    dietaryInfo: r.dietary_tags ?? [],
    popularity: 0,
    userRecipe: true,
  };
}