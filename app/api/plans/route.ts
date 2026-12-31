// app/api/plans/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapDbRecipe } from "@/lib/recipe-mapper";

const ID_RE = /^[A-Za-z0-9_-]{1,80}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MEAL_TYPES = ["breakfast", "lunch", "dinner"] as const;
const MAX_PLANS = 500;
const MAX_CHOICE_SLOTS = 12;

async function userClient() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

function errJson(message: string, code: string, status: number) {
  return NextResponse.json({ error: message, code }, { status });
}

function isIsoDate(s: string): boolean {
  if (!ISO_DATE_RE.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !Number.isNaN(d.getTime());
}

function sanitizeChoices(value: unknown): { ok: true; value: Record<string, string | null> } | { ok: false; code: string } {
  if (value === undefined || value === null) return { ok: true, value: {} };
  if (typeof value !== "object" || Array.isArray(value)) return { ok: false, code: "plate_choices_invalid" };
  const out: Record<string, string | null> = {};
  let count = 0;
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (count >= MAX_CHOICE_SLOTS) return { ok: false, code: "plate_choices_too_many" };
    if (!/^\d{1,2}$/.test(k)) return { ok: false, code: "plate_choices_key_invalid" };
    if (v === null) { out[k] = null; count++; continue; }
    if (typeof v !== "string" || !ID_RE.test(v)) return { ok: false, code: "plate_choices_value_invalid" };
    out[k] = v;
    count++;
  }
  return { ok: true, value: out };
}

// ----- GET: Fetch plans for date range (plus every part dish the plans reference) -----
export async function GET(request: NextRequest) {
  const { supabase, user } = await userClient();
  if (!user) return errJson("Unauthorized", "unauthorized", 401);

  const params = request.nextUrl.searchParams;
  const startDate = params.get("start");
  const endDate = params.get("end");

  if (startDate && !isIsoDate(startDate)) return errJson("start invalid", "start_invalid", 400);
  if (endDate && !isIsoDate(endDate)) return errJson("end invalid", "end_invalid", 400);

  let query = supabase
    .from("user_meal_plans")
    .select(`
      id,
      plan_date,
      meal_type,
      recipe_id,
      servings,
      plate_choices,
      created_at,
      updated_at,
      recipes:recipe_id (
        id, slug, name, description, category, meal_type,
        total_time_minutes, cost_min_kes, cost_max_kes, servings,
        difficulty, image_url, ingredients, instructions, tags, dietary_tags,
        allergens, plate_parts
      )
    `)
    .eq("user_id", user.id);

  if (startDate) query = query.gte("plan_date", startDate);
  if (endDate) query = query.lte("plan_date", endDate);

  const { data, error } = await query
    .order("plan_date", { ascending: true })
    .limit(MAX_PLANS);

  if (error) return errJson("Unable to load meal plans.", "db_error", 500);

  // Collect every part id across all planned plates, then fetch those rows once.
  const partIdSet = new Set<string>();
  for (const plan of data ?? []) {
    const plate = (plan as { recipes?: { plate_parts?: unknown } }).recipes;
    const parts = plate?.plate_parts;
    if (Array.isArray(parts)) {
      for (const p of parts) {
        const slot = p as { dishId?: unknown; swaps?: unknown };
        if (typeof slot.dishId === "string") partIdSet.add(slot.dishId);
        if (Array.isArray(slot.swaps)) {
          for (const s of slot.swaps) if (typeof s === "string") partIdSet.add(s);
        }
      }
    }
  }

  let parts: ReturnType<typeof mapDbRecipe>[] = [];
  if (partIdSet.size > 0) {
    const ids = Array.from(partIdSet).slice(0, 400); // keep the IN list bounded
    const { data: partRows, error: partErr } = await supabase
      .from("recipes")
      .select("*")
      .eq("is_published", true)
      .in("id", ids);
    if (partErr) return errJson("Unable to load meal plans.", "db_error", 500);
    parts = (partRows ?? []).map(mapDbRecipe);
  }

  return NextResponse.json({ plans: data ?? [], parts });
}

// ----- POST: Create/update a meal plan -----
export async function POST(request: NextRequest) {
  const { supabase, user } = await userClient();
  if (!user) return errJson("Unauthorized", "unauthorized", 401);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return errJson(
      "plan_date, meal_type, and recipe_id are required.",
      "invalid_body",
      400
    );
  }

  const { plan_date, meal_type, recipe_id, servings, plate_choices } = body as Record<string, unknown>;

  if (typeof plan_date !== "string" || !isIsoDate(plan_date)) {
    return errJson("plan_date invalid.", "plan_date_invalid", 400);
  }
  if (typeof meal_type !== "string" || !(MEAL_TYPES as readonly string[]).includes(meal_type)) {
    return errJson("meal_type must be breakfast, lunch, or dinner.", "meal_type_invalid", 400);
  }
  if (typeof recipe_id !== "string" || !ID_RE.test(recipe_id)) {
    return errJson("recipe_id invalid.", "recipe_id_invalid", 400);
  }

  let servingsVal = 2;
  if (servings !== undefined && servings !== null) {
    if (typeof servings !== "number" || !Number.isFinite(servings) || servings < 1 || servings > 20) {
      return errJson("servings invalid.", "servings_invalid", 400);
    }
    servingsVal = Math.round(servings);
  }

  const choices = sanitizeChoices(plate_choices);
  if (!choices.ok) return errJson("plate_choices invalid.", choices.code, 400);

  const { data: recipe, error: rErr } = await supabase
    .from("recipes")
    .select("id")
    .eq("id", recipe_id)
    .maybeSingle();
  if (rErr) return errJson("Unable to save meal plan.", "db_error", 500);
  if (!recipe) return errJson("recipe_id not found.", "recipe_not_found", 404);

  const { data, error } = await supabase
    .from("user_meal_plans")
    .upsert(
      {
        user_id: user.id,
        plan_date,
        meal_type,
        recipe_id,
        servings: servingsVal,
        plate_choices: choices.value,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,plan_date,meal_type" }
    )
    .select()
    .single();

  if (error) return errJson("Unable to save meal plan.", "db_error", 500);
  return NextResponse.json({ plan: data });
}

// ----- DELETE: Remove a meal plan -----
export async function DELETE(request: NextRequest) {
  const { supabase, user } = await userClient();
  if (!user) return errJson("Unauthorized", "unauthorized", 401);

  const params = request.nextUrl.searchParams;
  const id = params.get("id");
  const date = params.get("date");
  const mealType = params.get("meal_type");
  const clearWeek = params.get("clear") === "true";

  if (id) {
    if (!ID_RE.test(id)) return errJson("id invalid", "id_invalid", 400);
    const { error } = await supabase
      .from("user_meal_plans")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);
    if (error) return errJson("Unable to delete meal plan.", "db_error", 500);
    return new NextResponse(null, { status: 204 });
  }

  if (date && mealType) {
    if (!isIsoDate(date) || !(MEAL_TYPES as readonly string[]).includes(mealType)) {
      return errJson("Invalid date or meal_type.", "invalid_params", 400);
    }
    const { error } = await supabase
      .from("user_meal_plans")
      .delete()
      .eq("user_id", user.id)
      .eq("plan_date", date)
      .eq("meal_type", mealType);
    if (error) return errJson("Unable to delete.", "db_error", 500);
    return new NextResponse(null, { status: 204 });
  }

  if (date && clearWeek) {
    if (!isIsoDate(date)) return errJson("date invalid", "date_invalid", 400);
    const endDate = params.get("end");
    if (endDate && !isIsoDate(endDate)) return errJson("end invalid", "end_invalid", 400);

    let query = supabase
      .from("user_meal_plans")
      .delete()
      .eq("user_id", user.id);
    if (endDate) {
      const startMs = new Date(date + "T00:00:00Z").getTime();
      const endMs = new Date(endDate + "T00:00:00Z").getTime();
      if (endMs - startMs > 60 * 24 * 60 * 60 * 1000) {
        return errJson("Date range too large.", "range_too_large", 400);
      }
      query = query.gte("plan_date", date).lte("plan_date", endDate);
    } else {
      query = query.eq("plan_date", date);
    }

    const { error } = await query;
    if (error) return errJson("Unable to clear week.", "db_error", 500);
    return new NextResponse(null, { status: 204 });
  }

  return errJson("Missing parameters.", "missing_params", 400);
}