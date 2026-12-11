// components/views/meals-my-recipes.tsx
"use client";

import { useMemo, useState } from "react";
import { ChefHat, Clock3, Copy, Loader2, PenSquare, Pencil, Plus, Search, Sparkles, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import type { Recipe } from "@/lib/recipes";
import { formatCost } from "@/lib/recommendations";
import { RecipeImage } from "@/components/recipe-image";
import { userRowToRecipe, type UserRecipeRow } from "@/lib/meals-data";

type Filter = "all" | "ai" | "mine";
type Sort = "newest" | "name" | "cheapest" | "quickest";

const isAi = (r: UserRecipeRow) => (r.tags ?? []).includes("AI-made");
const pill = (on: boolean) => `filter-pill whitespace-nowrap ${on ? "filter-pill-active" : ""}`;

interface Props {
  recipes: UserRecipeRow[];
  images: Record<string, string>;
  open: (recipe: Recipe) => void;
  onCreate: () => void;
  onEdit: (row: UserRecipeRow) => void;
  onDelete: (id: string) => Promise<boolean>;
  onDuplicate: (row: UserRecipeRow) => Promise<boolean>;
  onAskAi: () => void;
}

export function MealsMyRecipes({ recipes, images, open, onCreate, onEdit, onDelete, onDuplicate, onAskAi }: Props) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [busy, setBusy] = useState<string | null>(null);

  const items = useMemo(
    () => recipes.map((row, index) => ({ row, index, recipe: userRowToRecipe(row) })),
    [recipes],
  );
  const aiCount = recipes.filter(isAi).length;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter(({ row, recipe }) => {
      if (filter === "ai" && !isAi(row)) return false;
      if (filter === "mine" && isAi(row)) return false;
      return !q || `${recipe.name} ${recipe.category} ${recipe.description}`.toLowerCase().includes(q);
    });
    const compare: Record<Sort, (a: (typeof items)[number], b: (typeof items)[number]) => number> = {
      newest: (a, b) => a.index - b.index,
      name: (a, b) => a.recipe.name.localeCompare(b.recipe.name),
      cheapest: (a, b) => a.recipe.estimatedCost.max - b.recipe.estimatedCost.max,
      quickest: (a, b) => a.recipe.totalTime - b.recipe.totalTime,
    };
    return list.sort((a, b) => compare[sort](a, b) || a.index - b.index);
  }, [items, search, filter, sort]);

  const del = async (r: UserRecipeRow) => {
    if (busy) return;
    if (!confirm(`Delete "${r.name}"? This cannot be undone.`)) return;
    setBusy(`delete:${r.id}`);
    const ok = await onDelete(r.id);
    setBusy(null);
    if (ok) toast.success("Recipe deleted");
  };

  const dup = async (r: UserRecipeRow) => {
    if (busy) return;
    setBusy(`copy:${r.id}`);
    const ok = await onDuplicate(r);
    setBusy(null);
    if (ok) toast.success("Recipe duplicated");
  };

  if (recipes.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-accent/15 text-accent">
          <PenSquare className="size-8" />
        </span>
        <p className="mt-4 font-serif text-2xl">Your recipe book is empty</p>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">Write down the meals you make, or let PikaPlan draft one for you. They are saved to your account.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={onCreate} className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground hover:opacity-90">
            <Plus className="size-4" /> Write a recipe
          </button>
          <button type="button" onClick={onAskAi} className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-6 text-sm font-semibold hover:bg-secondary">
            <Sparkles className="size-4" /> Draft with PikaPlan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-4 sm:max-w-sm">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input type="search" aria-label="Search my recipes" placeholder="Search my recipes" value={search} onChange={(e) => setSearch(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </label>
        <select aria-label="Sort my recipes" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 rounded-full border border-border bg-card px-4 text-sm font-semibold">
          <option value="newest">Newest</option>
          <option value="name">A to Z</option>
          <option value="cheapest">Cheapest</option>
          <option value="quickest">Quickest</option>
        </select>
        {aiCount > 0 && (
          <div className="flex gap-2">
            {([["all", "All"], ["ai", "AI-made"], ["mine", "Written by me"]] as const).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={pill(filter === k)}>{l}</button>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">Showing {visible.length} of {recipes.length}</p>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map(({ row, recipe }) => {
          const ai = isAi(row);
          return (
            <article key={row.id} className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-xl animate-in fade-in zoom-in-95">
              <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                <button type="button" onClick={() => open(recipe)} aria-label={`Open ${recipe.name}`} className="block size-full">
                  <RecipeImage recipe={recipe} images={images} className="size-full object-cover transition duration-500 group-hover:scale-105" placeholderClassName="aspect-auto! h-full" />
                </button>
                <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/60 to-transparent" />
                <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-bold backdrop-blur">{recipe.mealType}</span>
                {ai && (
                  <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-accent-foreground">
                    <Sparkles className="size-3" /> AI-made
                  </span>
                )}
                <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
                  <span className="rounded-full bg-highlight px-2.5 py-1 text-[11px] font-bold text-highlight-foreground">{formatCost(recipe.estimatedCost)}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold"><Clock3 className="size-3.5" /> {recipe.totalTime} min</span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <button type="button" onClick={() => open(recipe)} className="text-left">
                  <p className="eyebrow text-accent">{recipe.category}</p>
                  <h3 className="mt-1 font-serif text-xl leading-snug transition-colors group-hover:text-accent">{recipe.name}</h3>
                  {recipe.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{recipe.description}</p>}
                </button>
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Users className="size-3.5" /> {recipe.servings} servings</span>
                  <span className="inline-flex items-center gap-1"><ChefHat className="size-3.5" /> {recipe.ingredients.length} ingredients</span>
                </p>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <button type="button" onClick={() => open(recipe)} className="h-10 flex-1 rounded-full bg-accent text-sm font-semibold text-accent-foreground transition hover:opacity-90">Open</button>
                  <button type="button" onClick={() => onEdit(row)} aria-label={`Edit ${recipe.name}`} title="Edit" className="flex size-10 items-center justify-center rounded-full border border-border transition hover:bg-secondary">
                    <Pencil className="size-4" />
                  </button>
                  <button type="button" onClick={() => void dup(row)} disabled={busy !== null} aria-label={`Duplicate ${recipe.name}`} title="Duplicate" className="flex size-10 items-center justify-center rounded-full border border-border transition hover:bg-secondary disabled:opacity-50">
                    {busy === `copy:${row.id}` ? <Loader2 className="size-4 animate-spin" /> : <Copy className="size-4" />}
                  </button>
                  <button type="button" onClick={() => void del(row)} disabled={busy !== null} aria-label={`Delete ${recipe.name}`} title="Delete" className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-50">
                    {busy === `delete:${row.id}` ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                  </button>
                </div>
              </div>
            </article>
          );
        })}

        <button type="button" onClick={onCreate} className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-border bg-card p-6 text-center transition hover:border-accent hover:bg-accent/5">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-accent/15 text-accent"><Plus className="size-6" /></span>
          <span className="font-serif text-lg">New recipe</span>
          <span className="text-xs text-muted-foreground">Write it down or ask PikaPlan</span>
        </button>
      </div>
    </div>
  );
}