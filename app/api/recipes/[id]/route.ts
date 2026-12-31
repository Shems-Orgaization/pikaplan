// app/api/recipes/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapDbRecipe } from "@/lib/recipe-mapper";

const ID_RE = /^[A-Za-z0-9_-]{1,80}$/;

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (typeof id !== "string" || !ID_RE.test(id)) {
    return NextResponse.json({ error: "Recipe not found", code: "not_found" }, { status: 404 });
  }
  const supabase = await createClient();

  // Try the id first, then fall back to the slug
  const base = () => supabase.from("recipes").select("*").eq("is_published", true).limit(1);
  let { data, error } = await base().eq("id", id).maybeSingle();
  if (!error && !data) ({ data, error } = await base().eq("slug", id).maybeSingle());

  if (error) return NextResponse.json({ error: "Recipe not found", code: "not_found" }, { status: 404 });
  if (!data) return NextResponse.json({ error: "Recipe not found", code: "not_found" }, { status: 404 });

  const recipe = mapDbRecipe(data);
  const partIds = (recipe.plateParts ?? []).flatMap((p) => [p.dishId, ...p.swaps]);
  if (partIds.length === 0) return NextResponse.json({ ...recipe, parts: [] });

  const { data: rows, error: partsError } = await supabase
    .from("recipes")
    .select("*")
    .eq("is_published", true)
    .in("id", partIds);
  if (partsError) {
    return NextResponse.json({ error: "Unable to load recipe.", code: "db_error" }, { status: 500 });
  }

  return NextResponse.json({ ...recipe, parts: (rows ?? []).map(mapDbRecipe) });
}