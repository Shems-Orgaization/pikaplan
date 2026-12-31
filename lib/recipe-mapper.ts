// lib/recipe-mapper.ts
import type { DishRole, PlatePart, Recipe } from "@/lib/recipes";

export interface DbRecipeRow {
  id: string;
  slug: string | null;
  name: string;
  description: string;
  category: string;
  meal_type: Recipe["mealType"];
  ingredients: Recipe["ingredients"];
  instructions: string[];
  prep_time_minutes?: number | null;
  cook_time_minutes?: number | null;
  total_time_minutes: number;
  servings: number;
  difficulty: string;
  cost_min_kes: number;
  cost_max_kes: number;
  image_url: string | null;
  tags: string[] | null;
  dietary_tags: string[] | null;
  allergens?: string[] | null;
  comrade_score: number | null;
  budget_tier?: number | null;
  is_comrade_friendly: boolean | null;
  dish_role?: DishRole | null;
  plate_parts?: PlatePart[] | null;
}

/** The one place a database row becomes a recipe. All recipe APIs use it. */
export function mapDbRecipe(data: DbRecipeRow): Recipe & { allergens: string[]; budgetTier: number } {
  return {
    id: data.id,
    slug: data.slug ?? undefined,
    name: data.name,
    description: data.description,
    category: data.category,
    mealType: data.meal_type,
    ingredients: data.ingredients,
    instructions: data.instructions,
    prepTime: data.prep_time_minutes ?? 0,
    cookTime: data.cook_time_minutes ?? data.total_time_minutes,
    totalTime: data.total_time_minutes,
    servings: data.servings,
    difficulty: data.difficulty === "medium" ? "Medium" : "Easy",
    estimatedCost: { min: data.cost_min_kes, max: data.cost_max_kes },
    equipment: ["Sufuria", "Wooden spoon"],
    image: data.image_url ?? null,
    tags: data.tags ?? [],
    dietaryInfo: data.dietary_tags ?? [],
    allergens: data.allergens ?? [],
    popularity: data.comrade_score ?? 0,
    budgetTier: data.budget_tier ?? 500,
    isPocketFriendly: data.is_comrade_friendly ?? false,
    dishRole: data.dish_role ?? "meal",
    plateParts: data.plate_parts ?? [],
  };
}