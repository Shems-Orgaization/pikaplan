// app/api/surprise/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapDbRecipe } from "@/lib/recipe-mapper";

const ID_RE = /^[A-Za-z0-9_-]{1,80}$/;
const ACTIONS = ["shown", "cooked", "saved", "skipped"] as const;

async function context() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

function errJson(message: string, code: string, status: number) {
  return NextResponse.json({ error: message, code }, { status });
}

export async function GET(request: NextRequest) {
  const { supabase, user } = await context();
  if (!user) return errJson("Unauthorized", "unauthorized", 401);

  const params = request.nextUrl.searchParams;

  let budget = 300;
  const rawBudget = params.get("budget");
  if (rawBudget !== null) {
    const n = Number(rawBudget);
    if (!Number.isFinite(n) || n < 0 || n > 1_000_000) return errJson("budget invalid", "budget_invalid", 400);
    budget = n;
  }

  let maxTime = 60;
  const rawMaxTime = params.get("maxTime");
  if (rawMaxTime !== null) {
    const n = Number(rawMaxTime);
    if (!Number.isFinite(n) || n < 1 || n > 1440) return errJson("maxTime invalid", "max_time_invalid", 400);
    maxTime = n;
  }

  let count = 6;
  const rawCount = params.get("count");
  if (rawCount !== null) {
    const n = Number(rawCount);
    if (!Number.isFinite(n) || n < 1 || n > 12) return errJson("count invalid", "count_invalid", 400);
    count = Math.floor(n);
  }

  const mealType = params.get("mealType");
  if (mealType !== null && mealType.length > 40) return errJson("mealType invalid", "meal_type_invalid", 400);
  const difficulty = params.get("difficulty");
  if (difficulty !== null && difficulty.length > 20) return errJson("difficulty invalid", "difficulty_invalid", 400);
  const category = params.get("category");
  if (category !== null && category.length > 60) return errJson("category invalid", "category_invalid", 400);

  const { data: recentSurprises, error: rhErr } = await supabase
    .from("user_surprise_history")
    .select("recipe_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);
  if (rhErr) return errJson("Unable to load.", "db_error", 500);

  const excludeIds = new Set(
    (recentSurprises ?? [])
      .map((r) => r.recipe_id)
      .filter((x): x is string => typeof x === "string")
  );

  const [prefRes, logRes] = await Promise.all([
    supabase.from("user_preferences").select("favorites, pantry").eq("user_id", user.id).maybeSingle(),
    supabase.from("user_cooking_log").select("recipe_id").eq("user_id", user.id).order("cooked_at", { ascending: false }).limit(100),
  ]);
  if (prefRes.error || logRes.error) return errJson("Unable to load.", "db_error", 500);

  const toStrings = (value: unknown): string[] =>
    Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : [];
  const pantry = toStrings(prefRes.data?.pantry);
  const favourites = new Set(toStrings(prefRes.data?.favorites));

  const cookCounts = new Map<string, number>();
  for (const log of logRes.data ?? []) {
    if (typeof log.recipe_id === "string") {
      cookCounts.set(log.recipe_id, (cookCounts.get(log.recipe_id) ?? 0) + 1);
    }
  }

  let builder = supabase
    .from("recipes")
    .select("*")
    .eq("is_published", true)
    .eq("dish_role", "meal")
    .lte("total_time_minutes", maxTime)
    .lte("cost_min_kes", budget)
    .limit(500);
  if (mealType) builder = builder.eq("meal_type", mealType);
  if (difficulty) builder = builder.eq("difficulty", difficulty.toLowerCase());
  if (category) builder = builder.eq("category", category);

  const { data: recipes, error } = await builder;
  if (error) return errJson("Unable to load.", "db_error", 500);

  const scored = (recipes ?? [])
    .map((r) => {
      const ingredients: { name: string }[] = Array.isArray(r.ingredients) ? r.ingredients : [];
      const pantryMatches = ingredients.filter((ing) =>
        typeof ing?.name === "string" &&
        pantry.some((p) => ing.name.toLowerCase().includes(p.toLowerCase()) || p.toLowerCase().includes(ing.name.toLowerCase()))
      );
      const timesCooked = cookCounts.get(r.id) ?? 0;

      const cookedScore = Math.min(timesCooked, 5) * 20;
      const favouriteScore = favourites.has(r.id) ? 100 : 0;
      const easyScore = r.difficulty !== "medium" && r.total_time_minutes <= 30 ? 100 : 0;
      const pantryScore = ingredients.length > 0 ? (pantryMatches.length / ingredients.length) * 100 : 0;
      const freshnessScore = excludeIds.has(r.id) ? 20 : 100;

      const score = Math.round(cookedScore * 0.3 + favouriteScore * 0.25 + easyScore * 0.2 + pantryScore * 0.15 + freshnessScore * 0.1);

      const reasons: string[] = [];
      if (timesCooked >= 2) reasons.push("You cook this often");
      if (favourites.has(r.id)) reasons.push("One of your favourites");
      if (easyScore > 0) reasons.push("Quick and easy");
      if (pantryMatches.length >= 3) reasons.push(`${pantryMatches.length} ingredients in pantry`);

      return {
        recipe: mapDbRecipe(r),
        score, pantryMatches: pantryMatches.map((p) => p.name), reasons, isNew: !excludeIds.has(r.id),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, count);

  if (scored.length > 0) {
    const { error: insErr } = await supabase.from("user_surprise_history").insert(
      scored.map((s) => ({
        user_id: user.id,
        recipe_id: s.recipe.id,
        action: "shown",
        filters: { budget, maxTime, mealType, difficulty, category },
      }))
    );
    if (insErr) return errJson("Unable to record.", "db_error", 500);
  }

  return NextResponse.json({ suggestions: scored });
}

export async function POST(request: NextRequest) {
  const { supabase, user } = await context();
  if (!user) return errJson("Unauthorized", "unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return errJson("recipe_id and action required", "invalid_body", 400);
  }
  if (typeof body.recipe_id !== "string" || !ID_RE.test(body.recipe_id)) {
    return errJson("recipe_id and action required", "recipe_id_invalid", 400);
  }
  if (typeof body.action !== "string" || !(ACTIONS as readonly string[]).includes(body.action)) {
    return errJson("Invalid action", "action_invalid", 400);
  }

  let filters: Record<string, unknown> = {};
  if (body.filters !== undefined && body.filters !== null) {
    if (typeof body.filters !== "object" || Array.isArray(body.filters)) {
      return errJson("filters invalid", "filters_invalid", 400);
    }
    const raw = JSON.stringify(body.filters);
    if (raw.length > 2000) return errJson("filters too large", "filters_too_large", 413);
    filters = body.filters as Record<string, unknown>;
  }

  const { error } = await supabase.from("user_surprise_history").insert({
    user_id: user.id,
    recipe_id: body.recipe_id,
    action: body.action,
    filters,
  });
  if (error) return errJson("Unable to record.", "db_error", 500);
  return NextResponse.json({ success: true });
}

export async function DELETE() {
  const { supabase, user } = await context();
  if (!user) return errJson("Unauthorized", "unauthorized", 401);
  const { error } = await supabase.from("user_surprise_history").delete().eq("user_id", user.id);
  if (error) return errJson("Unable to clear.", "db_error", 500);
  return NextResponse.json({ success: true });
}