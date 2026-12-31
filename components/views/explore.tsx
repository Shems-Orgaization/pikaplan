// components/views/explore.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Clock3, Heart, Loader2, Search, Sparkles, Wallet, X } from "lucide-react";
import { useAssistant } from "@/components/assistant-provider";

import { type Recipe } from "@/lib/recipes";
import { RecipeImage } from "@/components/recipe-image";

interface ExploreProps {
  recipes: Recipe[];
  query: string;
  setQuery: (q: string) => void;
  mealType: string;
  setMealType: (m: string) => void;
  favorite: string[];
  toggle: (id: string) => void;
  open: (recipe: Recipe) => void;
  pantry: string[];
  userBudget: number;
  images?: Record<string, string>;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  totalLoaded?: number;
  loading?: boolean;
}

// "Supper" is the human label; the DB stores "Dinner". Empty value = All.
const MEAL_TABS: { label: string; value: string }[] = [
  { label: "All", value: "" },
  { label: "Breakfast", value: "Breakfast" },
  { label: "Lunch", value: "Lunch" },
  { label: "Supper", value: "Dinner" },
];

// Assistant may still send category / max_budget / max_time / sort / use_pantry.
// Explore only honours query + mealType; everything else is ignored on purpose.
type ExploreFilterPayload = {
  query?: string;
  mealType?: string;
};

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-border bg-card" aria-hidden>
      <div className="aspect-[4/3] bg-secondary" />
      <div className="space-y-2 p-4">
        <div className="h-5 w-3/4 rounded bg-secondary" />
        <div className="h-3.5 w-full rounded bg-secondary" />
        <div className="h-3.5 w-1/2 rounded bg-secondary" />
      </div>
    </div>
  );
}

export function Explore({
  recipes: list,
  query,
  setQuery,
  mealType,
  setMealType,
  favorite,
  toggle,
  open,
  pantry,
  userBudget,
  images = {},
  hasMore = false,
  isLoadingMore = false,
  onLoadMore = () => {},
  totalLoaded = 0,
  loading = false,
}: ExploreProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  const { openAssistant, registerFilters } = useAssistant();

  // Register assistant filter handler. Accepts the superset payload the
  // assistant still produces, applies only query + mealType, returns an undo
  // that restores exactly what we changed.
  useEffect(() => {
    registerFilters((f) => {
      const prevQuery = query;
      const prevMeal = mealType;
      const next = f as ExploreFilterPayload;

      if (typeof next.query === "string") setQuery(next.query);
      if (typeof next.mealType === "string") {
        const allowed = ["", "Breakfast", "Lunch", "Dinner"];
        if (allowed.includes(next.mealType)) setMealType(next.mealType);
      }

      return () => {
        setQuery(prevQuery);
        setMealType(prevMeal);
      };
    });
    return () => registerFilters(null);
  }, [registerFilters, query, mealType, setQuery, setMealType]);

  const ranked = useMemo<Recipe[]>(() => {
    const q = query.trim().toLowerCase();
    return list.filter((recipe) => {
      if (mealType && recipe.mealType !== mealType) return false;
      if (q && !recipe.name.toLowerCase().includes(q) && !recipe.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [list, mealType, query]);

  const hasFilters = query !== "" || mealType !== "";

  const clearFilters = () => {
    setQuery("");
    setMealType("");
  };

  // Bottom sheet a11y: Escape closes, page doesn't scroll, focus moves in.
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  // Entrance animation: subtle, respects reduced motion, no re-trigger on re-filter.
  const cardMotion = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
      };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="section-title">Find your next plate.</h1>
        <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
          {loading ? "Loading meals…" : `${ranked.length} meal${ranked.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {/* STICKY FILTER BAR (sits under the 72px topbar) */}
      <div className="sticky top-[72px] z-20 -mx-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-4 md:max-w-sm md:flex-none md:basis-72">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              type="search"
              aria-label="Search meals"
              placeholder="Search meals, e.g. ugali"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </label>

          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="relative inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold md:hidden"
          >
            <Search className="size-4" />
            Meals
            {mealType !== "" && (
              <span className="flex size-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground">
                1
              </span>
            )}
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="hidden items-center gap-1 px-2 text-sm font-semibold text-accent hover:underline md:inline-flex"
            >
              <X className="size-3.5" />
              Clear
            </button>
          )}
        </div>

        {/* Meal tabs: All / Breakfast / Lunch / Supper (= Dinner) */}
        <div className="-mx-1 mt-3 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {MEAL_TABS.map((t) => {
            const active = mealType === t.value;
            return (
              <button
                key={t.label}
                type="button"
                aria-pressed={active}
                onClick={() => setMealType(t.value)}
                className={`shrink-0 rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-secondary text-accent ring-1 ring-accent/40"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* RESULTS */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : ranked.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <Search className="size-8 text-muted-foreground" />
          <p className="font-serif text-xl">No meals match these filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90"
          >
            Clear filters
          </button>
          <button
            type="button"
            onClick={() =>
              openAssistant({
                page: "explore",
                prompt: `No meals match my filters${query ? ` for "${query}"` : ""}. Suggest the closest alternatives.`,
              })
            }
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-secondary"
          >
            <Sparkles className="size-4" />
            Ask PikaPlan
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {ranked.map((recipe, index) => {
              const saved = favorite.includes(recipe.id);
              const fits = recipe.estimatedCost.max <= userBudget;
              return (
                <motion.article
                  key={recipe.id}
                  {...cardMotion}
                  transition={
                    reduceMotion
                      ? undefined
                      : { duration: 0.28, delay: Math.min(index * 0.02, 0.2), ease: [0.22, 1, 0.36, 1] }
                  }
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-lg"
                >
                  <button
                    type="button"
                    onClick={() => open(recipe)}
                    aria-label={`Open ${recipe.name}`}
                    className="relative block aspect-[4/3] w-full overflow-hidden bg-secondary"
                  >
                    <RecipeImage
                      recipe={recipe}
                      images={images}
                      className="size-full object-cover transition duration-500 group-hover:scale-105"
                      placeholderClassName="aspect-auto! h-full"
                    />
                    {fits && (
                      <span className="absolute left-2 top-2 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-accent-foreground">
                        Fits your budget
                      </span>
                    )}
                    <span className="absolute bottom-2 left-2 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-highlight px-2.5 py-1 text-[11px] font-bold text-highlight-foreground">
                        KES {recipe.estimatedCost.min}–{recipe.estimatedCost.max}
                      </span>
                      <span className="flex items-center gap-1 rounded-full bg-background/90 px-2 py-1 text-[11px] font-semibold text-foreground">
                        <Clock3 className="size-3" />
                        {recipe.totalTime} min
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggle(recipe.id)}
                    aria-label={saved ? `Remove ${recipe.name} from saved` : `Save ${recipe.name}`}
                    aria-pressed={saved}
                    className={`absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full bg-background/90 backdrop-blur transition hover:scale-110 ${
                      saved ? "text-warm" : "text-muted-foreground hover:text-warm"
                    }`}
                  >
                    <Heart className={`size-4 ${saved ? "fill-current" : ""}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => open(recipe)}
                    className="flex flex-1 flex-col p-3 text-left sm:p-4"
                  >
                    <h2 className="font-serif text-lg leading-snug text-foreground transition-colors group-hover:text-accent sm:text-xl">
                      {recipe.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{recipe.description}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                      <span className="rounded-full bg-secondary px-2 py-1 text-secondary-foreground">
                        {recipe.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-secondary-foreground">
                        <Wallet className="size-3" />
                        KES {recipe.estimatedCost.min}–{recipe.estimatedCost.max}
                      </span>
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </div>

          {hasMore ? (
            <div className="flex justify-center py-4">
              <button
                type="button"
                onClick={onLoadMore}
                disabled={isLoadingMore}
                className="inline-flex items-center gap-2 rounded-full bg-accent px-8 py-3 text-sm font-semibold text-accent-foreground transition hover:opacity-90 disabled:opacity-60"
              >
                {isLoadingMore ? <Loader2 className="size-4 animate-spin" /> : null}
                {isLoadingMore ? "Loading…" : "Load more meals"}
              </button>
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">
              That&apos;s all {totalLoaded} meals for now.
            </p>
          )}
        </>
      )}

      {/* MOBILE MEAL-TAB SHEET (search + tabs only) */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[80] md:hidden">
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-foreground/50"
            onClick={() => setSheetOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="meals-title"
            className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl border border-border bg-card p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center justify-between">
              <h2 id="meals-title" className="font-serif text-2xl">
                Meals
              </h2>
              <button
                ref={closeRef}
                type="button"
                aria-label="Close"
                onClick={() => setSheetOpen(false)}
                className="rounded-lg p-2 hover:bg-secondary"
              >
                <X className="size-5" />
              </button>
            </div>

            <p className="eyebrow mt-5">Meal</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {MEAL_TABS.map((t) => {
                const active = mealType === t.value;
                return (
                  <button
                    key={t.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setMealType(t.value);
                      setSheetOpen(false);
                    }}
                    className={`filter-pill ${active ? "filter-pill-active" : ""}`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  clearFilters();
                  setSheetOpen(false);
                }}
                className="flex-1 rounded-full border border-border px-4 py-3 text-sm font-semibold hover:bg-secondary"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="flex-1 rounded-full bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90"
              >
                Show {ranked.length} meal{ranked.length === 1 ? "" : "s"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}