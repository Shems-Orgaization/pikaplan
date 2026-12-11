// components/views/meals.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import Link from "next/link";
import { Plus, RefreshCw, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { Recipe } from "@/lib/recipes";
import { apiClient } from "@/lib/api-client";
import { useAssistant } from "@/components/assistant-provider";
import { UserRecipeForm } from "@/components/user-recipe-form";
import type { MealsTab } from "@/lib/meals-tabs";
import type { CookingLogEntry, MealsData, UserRecipeRow } from "@/lib/meals-data";
import { Collections } from "./collections";
import { MealsHeader, heroGhostBtn, heroPrimaryBtn } from "./meals-header";
import { MealsFavorites } from "./meals-favorites";
import { LogCookModal, MealsCooked } from "./meals-cooked";
import { MealsMyRecipes } from "./meals-my-recipes";

interface MealsProps {
  tab: MealsTab;
  catalog: Recipe[];
  favorites: string[]; // favourite recipe ids, newest first (from the app, the single source of truth)
  pantry: string[];
  userBudget: number;
  onToggleFavorite: (id: string) => void;
  open: (recipe: Recipe) => void;
  images?: Record<string, string>;
}

const NO_LOG: CookingLogEntry[] = [];
const NO_RECIPES: UserRecipeRow[] = [];
const NO_STATS: MealsData["cookStats"] = {};

const mealsFetcher = async (url: string) => {
  const res = await apiClient<MealsData>(url);
  if (!res.ok) throw new Error(res.error);
  return res.data;
};

export function Meals({ tab, catalog, favorites, pantry, userBudget, onToggleFavorite, open, images = {} }: MealsProps) {
  const { openAssistant } = useAssistant();

  const { data, error, mutate } = useSWR<MealsData>("/api/meals", mealsFetcher, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });
  const dataReady = data !== undefined;
  const cookingLog = data?.cookingLog ?? NO_LOG;
  const cookStats = data?.cookStats ?? NO_STATS;
  const userRecipes = data?.userRecipes ?? NO_RECIPES;

  const [showRecipeForm, setShowRecipeForm] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<UserRecipeRow | null>(null);
  const [showLogCook, setShowLogCook] = useState(false);

  useEffect(() => {
    if (error) toast.error(error instanceof Error ? error.message : "Failed to load your meals.");
  }, [error]);

  useEffect(() => {
    const refresh = () => void mutate();
    window.addEventListener("PikaPlan:data-changed", refresh);
    return () => window.removeEventListener("PikaPlan:data-changed", refresh);
  }, [mutate]);

  const catalogMap = useMemo(() => {
    const map = new Map<string, Recipe>();
    for (const r of catalog) {
      map.set(r.id, r);
      if (r.slug) map.set(r.slug, r);
    }
    return map;
  }, [catalog]);

  const favoriteRecipes = useMemo(
    () => favorites.map((id) => catalogMap.get(id)).filter((r): r is Recipe => Boolean(r)),
    [favorites, catalogMap],
  );

  const thisMonth = useMemo(() => {
    const now = new Date();
    return cookingLog.filter((l) => {
      const d = new Date(l.cooked_at);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
  }, [cookingLog]);

  // ---------- cooked ----------
  const updateLog = async (id: string, patch: { rating?: number | null; notes?: string | null }) => {
    const res = await apiClient("/api/meals", { method: "PATCH", body: JSON.stringify({ id, ...patch }) });
    if (!res.ok) {
      toast.error(res.error);
      return false;
    }
    await mutate(
      (cur) => (cur ? { ...cur, cookingLog: cur.cookingLog.map((l) => (l.id === id ? { ...l, ...patch } : l)) } : cur),
      { revalidate: true },
    );
    return true;
  };

  const deleteLog = async (id: string) => {
    const res = await apiClient(`/api/meals?id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error(res.error);
      return false;
    }
    await mutate(
      (cur) => (cur ? { ...cur, cookingLog: cur.cookingLog.filter((l) => l.id !== id) } : cur),
      { revalidate: true },
    );
    return true;
  };

  // ---------- my recipes ----------
  const upsertRecipe = (row: UserRecipeRow) =>
    mutate(
      (cur) => {
        if (!cur) return cur;
        const exists = cur.userRecipes.some((r) => r.id === row.id);
        return {
          ...cur,
          userRecipes: exists ? cur.userRecipes.map((r) => (r.id === row.id ? row : r)) : [row, ...cur.userRecipes],
        };
      },
      { revalidate: true },
    );

  const deleteUserRecipe = async (id: string) => {
    const res = await apiClient(`/api/user-recipes?id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error(res.error);
      return false;
    }
    await mutate(
      (cur) => (cur ? { ...cur, userRecipes: cur.userRecipes.filter((r) => r.id !== id) } : cur),
      { revalidate: true },
    );
    return true;
  };

  const duplicateRecipe = async (r: UserRecipeRow) => {
    const res = await apiClient<{ recipe: UserRecipeRow }>("/api/user-recipes", {
      method: "POST",
      body: JSON.stringify({
        name: `${r.name} (copy)`.slice(0, 120),
        description: r.description ?? "",
        category: r.category ?? "Other",
        meal_type: r.meal_type ?? "Dinner",
        difficulty: r.difficulty ?? "easy",
        total_time_minutes: r.total_time_minutes ?? 30,
        servings: r.servings ?? 2,
        cost_min_kes: r.cost_min_kes ?? 0,
        cost_max_kes: r.cost_max_kes ?? 0,
        ingredients: r.ingredients ?? [],
        instructions: r.instructions ?? [],
        image_url: r.image_url,
        tags: r.tags ?? [],
        dietary_tags: r.dietary_tags ?? [],
      }),
    });
    if (!res.ok) {
      toast.error(res.error);
      return false;
    }
    await upsertRecipe(res.data.recipe);
    return true;
  };

  const askAiForRecipe = () =>
    openAssistant({ page: "meals", prompt: "Create a recipe draft (create_recipe) for a cheap Kenyan meal I do not have yet, based on my favourites." });

  const openNewRecipe = () => {
    setEditingRecipe(null);
    setShowRecipeForm(true);
  };

  const counts: Partial<Record<MealsTab, number>> = {
    favorites: favoriteRecipes.length,
    ...(data
      ? { cooked: data.cookingLog.length, "my-recipes": data.userRecipes.length, collections: data.stats.collectionsCount }
      : {}),
  };

  const subtitle =
    tab === "favorites"
      ? "The meals you love, ready to cook, plan or shop for."
      : tab === "cooked"
        ? thisMonth > 0
          ? `You've cooked ${thisMonth} time${thisMonth === 1 ? "" : "s"} this month.`
          : "Everything you've cooked, in one place."
        : tab === "my-recipes"
          ? "Recipes you wrote yourself, or saved from PikaPlan."
          : "Group meals for the week, a party or a mood.";

  const headerActions =
    tab === "favorites" ? (
      <Link href="/explore" className={heroPrimaryBtn}>
        <Search className="size-4" /> Browse meals
      </Link>
    ) : tab === "cooked" ? (
      <button type="button" onClick={() => setShowLogCook(true)} className={heroPrimaryBtn}>
        <Plus className="size-4" /> Log a cook
      </button>
    ) : tab === "my-recipes" ? (
      <>
        <button type="button" onClick={askAiForRecipe} className={heroGhostBtn}>
          <Sparkles className="size-4" /> Draft with PikaPlan
        </button>
        <button type="button" onClick={openNewRecipe} className={heroPrimaryBtn}>
          <Plus className="size-4" /> Add recipe
        </button>
      </>
    ) : null;

  const needsData = tab === "cooked" || tab === "my-recipes";

  return (
    <div className="flex flex-col gap-6">
      <MealsHeader tab={tab} counts={counts} subtitle={subtitle} actions={headerActions} />

      {tab === "favorites" && (
        <MealsFavorites
          recipes={favoriteRecipes}
          cookStats={cookStats}
          pantry={pantry}
          userBudget={userBudget}
          images={images}
          open={open}
          onToggleFavorite={onToggleFavorite}
        />
      )}

      {needsData && !dataReady && (error ? <RetryCard onRetry={() => void mutate()} /> : <TabSkeleton />)}

      {tab === "cooked" && dataReady && (
        <MealsCooked
          log={cookingLog}
          catalogMap={catalogMap}
          userRecipes={userRecipes}
          images={images}
          open={open}
          onUpdate={updateLog}
          onDelete={deleteLog}
          onLogCook={() => setShowLogCook(true)}
        />
      )}

      {tab === "my-recipes" && dataReady && (
        <MealsMyRecipes
          recipes={userRecipes}
          images={images}
          open={open}
          onCreate={openNewRecipe}
          onEdit={(row) => {
            setEditingRecipe(row);
            setShowRecipeForm(true);
          }}
          onDelete={deleteUserRecipe}
          onDuplicate={duplicateRecipe}
          onAskAi={askAiForRecipe}
        />
      )}

      {tab === "collections" && <Collections open={open} images={images} />}

      {showRecipeForm && (
        <UserRecipeForm
          recipe={editingRecipe}
          onClose={() => {
            setShowRecipeForm(false);
            setEditingRecipe(null);
          }}
          onSaved={(saved) => {
            const wasEdit = Boolean(editingRecipe);
            setShowRecipeForm(false);
            setEditingRecipe(null);
            void upsertRecipe(saved);
            toast.success(wasEdit ? "Recipe updated" : "Recipe created");
          }}
          onDraftWithAi={(idea) => {
            setShowRecipeForm(false);
            setEditingRecipe(null);
            openAssistant({ page: "meals", prompt: `Create a recipe draft (create_recipe) for: ${idea}. Keep it simple, Kenyan and cheap.` });
          }}
        />
      )}

      {showLogCook && (
        <LogCookModal
          catalog={catalog}
          userRecipes={userRecipes}
          images={images}
          onClose={() => setShowLogCook(false)}
          onLogged={async () => {
            setShowLogCook(false);
            await mutate();
          }}
        />
      )}
    </div>
  );
}

function TabSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-24 animate-pulse rounded-2xl bg-secondary" />
      ))}
      <span className="sr-only">Loading your meals…</span>
    </div>
  );
}

function RetryCard({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card p-12 text-center">
      <p className="font-serif text-xl">We couldn&apos;t load your meals.</p>
      <button type="button" onClick={onRetry} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90">
        <RefreshCw className="size-4" /> Try again
      </button>
    </div>
  );
}