// lib/recommendations.ts
import type { Recipe } from "./recipes";
import { inPantry } from "./pantry";

export type RecommendationPrefs = {
  budget: number;
  maxTime: number;
  pantry: string[];
  bachelor: boolean;
  mealType?: Recipe["mealType"];
};

export type Match = {
  recipe: Recipe;
  score: number;
  have: string[];
  missing: string[];
  explanation: string;
};

export function matchRecipe(recipe: Recipe, pantry: string[] = []): Match {
  const have = recipe.ingredients
    .filter((item) => inPantry(item.name, pantry))
    .map((item) => item.name);
  const missing = recipe.ingredients
    .filter((item) => !inPantry(item.name, pantry))
    .map((item) => item.name);
  const score = Math.round((have.length / Math.max(recipe.ingredients.length, 1)) * 100);

  return {
    recipe,
    score,
    have,
    missing,
    explanation:
      score >= 80
        ? "You already have most of what you need."
        : score >= 45
          ? "A few smart swaps or a small shop will get you there."
          : "This one needs a fuller shop, but the payoff is worth it.",
  };
}

export function rankRecipes(
  recipes: Recipe[],
  prefs: RecommendationPrefs,
  rejected: Record<string, number> = {},
): Match[] {
  return recipes
    .filter((recipe) => !prefs.mealType || recipe.mealType === prefs.mealType)
    .map((recipe) => {
      const match = matchRecipe(recipe, prefs.pantry);

      const budgetScore =
        recipe.estimatedCost.max <= prefs.budget
          ? 100
          : Math.max(0, 100 - ((recipe.estimatedCost.max - prefs.budget) / prefs.budget) * 100);
      const timeScore =
        recipe.totalTime <= prefs.maxTime
          ? 100
          : Math.max(0, 100 - (recipe.totalTime - prefs.maxTime) * 4);

      const comradeScore = recipe.popularity || 0;

      const bachelorScore = prefs.bachelor
        ? recipe.tags?.includes("One-pot")
          ? 100
          : recipe.tags?.includes("Bachelor-friendly")
            ? 80
            : 45
        : 70;
      const easeScore =
        recipe.ingredients.length <= 5 ? 100 : recipe.ingredients.length <= 8 ? 70 : 40;
      const feedbackPenalty = rejected[recipe.id] ? Math.min(rejected[recipe.id] * 18, 80) : 0;

      const score = Math.round(
        budgetScore * 0.2 +
          match.score * 0.2 +
          comradeScore * 0.25 +
          timeScore * 0.1 +
          easeScore * 0.1 +
          bachelorScore * 0.05 +
          (80 - feedbackPenalty) * 0.1,
      );

      return {
        ...match,
        score,
        explanation: `${match.explanation} ${
          comradeScore >= 80 ? "Perfect for a quick pocket meal." : ""
        } Weighted for your budget and time.`.trim(),
      };
    })
    .sort((a, b) => b.score - a.score);
}

export const formatCost = (cost: Recipe["estimatedCost"]) =>
  cost.min === cost.max ? `≈ KES ${cost.min}` : `≈ KES ${cost.min}–${cost.max}`;