// components/views/meals-favorites.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChefHat, Clock3, Heart, Loader2, PiggyBank, Search, ShoppingBag, Sparkles, Star, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import type { Recipe } from "@/lib/recipes";
import { formatCost, matchRecipe } from "@/lib/recommendations";
import { addToShoppingList } from "@/lib/shopping-actions";
import { RecipeImage } from "@/components/recipe-image";
import { useAssistant } from "@/components/assistant-provider";

type CookStat = { count: number; lastCooked: string; avgRating: number | null };
type Sort = "saved" | "cheapest" | "quickest" | "most-cooked" | "top-rated" | "name";
type MealFilter = "All" | Recipe["mealType"];
type Item = { recipe: Recipe; index: number; match: ReturnType<typeof matchRecipe> };

interface Props {
  recipes: Recipe[]; // favourites, in saved order (newest first)
  cookStats: Record<string, CookStat>;
  pantry: string[];
  userBudget: number;
  images: Record<string, string>;
  open: (recipe: Recipe) => void;
  onToggleFavorite: (id: string) => void;
}

const SORTS: { value: Sort; label: string }[] = [
  { value: "saved", label: "Recently saved" },
  { value: "cheapest", label: "Cheapest" },
  { value: "quickest", label: "Quickest" },
  { value: "most-cooked", label: "Most cooked" },
  { value: "top-rated", label: "Top rated" },
  { value: "name", label: "A to Z" },
];
const MEAL_ORDER: Recipe["mealType"][] = ["Breakfast", "Lunch", "Dinner", "Snack"];
const pill = (on: boolean) => `filter-pill whitespace-nowrap ${on ? "filter-pill-active" : ""}`;

export function MealsFavorites({ recipes, cookStats, pantry, userBudget, images, open, onToggleFavorite }: Props) {
  const { openAssistant } = useAssistant();
  const [search, setSearch] = useState("");
  const [meal, setMeal] = useState<MealFilter>("All");
  const [sort, setSort] = useState<Sort>("saved");
  const [fitsBudget, setFitsBudget] = useState(false);
  const [quick, setQuick] = useState(false);
  const [cookNow, setCookNow] = useState(false);
  const [shoppingId, setShoppingId] = useState<string | null>(null);

  const pantryOn = pantry.length > 0;
  const budgetOn = userBudget > 0;

  const items = useMemo<Item[]>(
    () => recipes.map((recipe, index) => ({ recipe, index, match: matchRecipe(recipe, pantry) })),
    [recipes, pantry],
  );

  const mealCounts = useMemo(() => {
    const c: Partial<Record<Recipe["mealType"], number>> = {};
    for (const r of recipes) c[r.mealType] = (c[r.mealType] ?? 0) + 1;
    return c;
  }, [recipes]);
  const mealTypes = MEAL_ORDER.filter((m) => mealCounts[m]);
  const activeMeal: MealFilter = meal === "All" || mealCounts[meal] ? meal : "All";

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter(({ recipe, match }) => {
      if (activeMeal !== "All" && recipe.mealType !== activeMeal) return false;
      if (q && !`${recipe.name} ${recipe.category} ${recipe.description}`.toLowerCase().includes(q)) return false;
      if (fitsBudget && budgetOn && recipe.estimatedCost.max > userBudget) return false;
      if (quick && recipe.totalTime > 30) return false;
      if (cookNow && !(pantryOn && match.missing.length === 0)) return false;
      return true;
    });
    const cooked = (id: string) => cookStats[id]?.count ?? 0;
    const rated = (id: string) => cookStats[id]?.avgRating ?? 0;
    const compare: Record<Sort, (a: Item, b: Item) => number> = {
      saved: (a, b) => a.index - b.index,
      cheapest: (a, b) => a.recipe.estimatedCost.max - b.recipe.estimatedCost.max,
      quickest: (a, b) => a.recipe.totalTime - b.recipe.totalTime,
      "most-cooked": (a, b) => cooked(b.recipe.id) - cooked(a.recipe.id),
      "top-rated": (a, b) => rated(b.recipe.id) - rated(a.recipe.id),
      name: (a, b) => a.recipe.name.localeCompare(b.recipe.name),
    };
    return list.sort((a, b) => compare[sort](a, b) || a.index - b.index);
  }, [items, search, activeMeal, fitsBudget, quick, cookNow, sort, cookStats, budgetOn, userBudget, pantryOn]);

  const avgCost = recipes.length
    ? Math.round(recipes.reduce((s, r) => s + (r.estimatedCost.min + r.estimatedCost.max) / 2, 0) / recipes.length)
    : 0;
  const readyCount = pantryOn ? items.filter((i) => i.match.missing.length === 0).length : 0;
  const fitCount = budgetOn ? recipes.filter((r) => r.estimatedCost.max <= userBudget).length : 0;
  const hasFilters = activeMeal !== "All" || search.trim() !== "" || fitsBudget || quick || cookNow;

  const clearFilters = () => {
    setSearch("");
    setMeal("All");
    setFitsBudget(false);
    setQuick(false);
    setCookNow(false);
  };

  const remove = (r: Recipe) => {
    onToggleFavorite(r.id);
    toast(`Removed ${r.name}`, { action: { label: "Undo", onClick: () => onToggleFavorite(r.id) } });
  };

  const shopMissing = async (r: Recipe, names: string[]) => {
    if (shoppingId || names.length === 0) return;
    setShoppingId(r.id);
    const res = await addToShoppingList(names);
    setShoppingId(null);
    if (!res.ok) return void toast.error(res.error);
    toast.success(
      res.added > 0 ? `Added ${res.added} item${res.added === 1 ? "" : "s"} to your shopping list` : "Already on your shopping list",
    );
  };

  if (recipes.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-warm/15 text-warm">
          <Heart className="size-8" />
        </span>
        <p className="mt-4 font-serif text-2xl">No favourites yet</p>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Tap the heart on any meal and it lands here, with its cost, cook time and what you still need to buy.
        </p>
        <Link href="/explore" className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground hover:opacity-90">
          <Search className="size-4" /> Find meals to love
        </Link>
      </div>
    );
  }

  const tiles = [
    { Icon: Wallet, tone: "bg-highlight text-highlight-foreground", label: "Average cost", value: `≈ KES ${avgCost.toLocaleString("en-KE")}` },
    { Icon: ChefHat, tone: "bg-accent text-accent-foreground", label: "Ready from your pantry", value: pantryOn ? String(readyCount) : "Add pantry items" },
    { Icon: PiggyBank, tone: "bg-warm text-white", label: "Fit your daily budget", value: budgetOn ? String(fitCount) : "Set a budget" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid gap-3 sm:grid-cols-3">
        {tiles.map(({ Icon, tone, label, value }) => (
          <div key={label} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <dt className="truncate text-xs font-semibold text-muted-foreground">{label}</dt>
              <dd className="truncate text-lg font-bold">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-4 sm:max-w-sm">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            type="search"
            aria-label="Search favourites"
            placeholder="Search your favourites"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </label>
        <select
          aria-label="Sort favourites"
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="h-11 rounded-full border border-border bg-card px-4 text-sm font-semibold"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <button type="button" onClick={() => openAssistant({ page: "meals", prompt: "Make a collection from my favourite meals, with 4 to 8 recipes." })} className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold transition hover:bg-secondary">
          <Sparkles className="size-4" /> Make a collection
        </button>
        <button type="button" onClick={() => openAssistant({ page: "meals", prompt: "Which of my favourite meals is the cheapest? Show me the top 3." })} className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold transition hover:bg-secondary">
          <Wallet className="size-4" /> Cheapest
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {mealTypes.length > 1 &&
          (["All", ...mealTypes] as MealFilter[]).map((m) => (
            <button key={m} type="button" aria-pressed={activeMeal === m} onClick={() => setMeal(m)} className={pill(activeMeal === m)}>
              {m}{m !== "All" && <span className="ml-1.5 text-xs opacity-70">{mealCounts[m]}</span>}
            </button>
          ))}
        <button type="button" aria-pressed={fitsBudget} disabled={!budgetOn} onClick={() => setFitsBudget((v) => !v)} className={`${pill(fitsBudget)} disabled:opacity-50`}>
          Fits my budget
        </button>
        <button type="button" aria-pressed={quick} onClick={() => setQuick((v) => !v)} className={pill(quick)}>
          Under 30 min
        </button>
        <button type="button" aria-pressed={cookNow} disabled={!pantryOn} title={pantryOn ? undefined : "Add items in Pantry first"} onClick={() => setCookNow((v) => !v)} className={`${pill(cookNow)} disabled:opacity-50`}>
          Can cook now
        </button>
        {hasFilters && (
          <button type="button" onClick={clearFilters} className="inline-flex shrink-0 items-center gap-1 px-2 text-sm font-semibold text-accent hover:underline">
            <X className="size-3.5" /> Clear
          </button>
        )}
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {visible.length} of {recipes.length}
      </p>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card p-12 text-center">
          <Search className="size-8 text-muted-foreground" />
          <p className="font-serif text-xl">None of your favourites match.</p>
          <button type="button" onClick={clearFilters} className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map(({ recipe: r, match }) => {
            const stat = cookStats[r.id];
            const missing = match.missing.length;
            const busy = shoppingId === r.id;
            return (
              <article key={r.id} className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:border-warm/40 hover:shadow-xl animate-in fade-in zoom-in-95">
                <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                  <button type="button" onClick={() => open(r)} aria-label={`Open ${r.name}`} className="block size-full">
                    <RecipeImage recipe={r} images={images} className="size-full object-cover transition duration-500 group-hover:scale-105" placeholderClassName="aspect-auto! h-full" />
                  </button>
                  <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/60 to-transparent" />
                  <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-bold backdrop-blur">{r.mealType}</span>
                  <button type="button" onClick={() => remove(r)} aria-label={`Remove ${r.name} from favourites`} className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-background/90 text-warm backdrop-blur transition hover:scale-110 hover:bg-warm hover:text-white">
                    <Heart className="size-4 fill-current" />
                  </button>
                  <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
                    <span className="rounded-full bg-highlight px-2.5 py-1 text-[11px] font-bold text-highlight-foreground">{formatCost(r.estimatedCost)}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold"><Clock3 className="size-3.5" /> {r.totalTime} min</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <button type="button" onClick={() => open(r)} className="text-left">
                    <p className="eyebrow text-accent">{r.category}</p>
                    <h3 className="mt-1 font-serif text-xl leading-snug transition-colors group-hover:text-accent">{r.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{r.description}</p>
                  </button>

                  {stat && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-accent/10 px-2 py-1 text-xs font-bold text-accent">
                        <ChefHat className="size-3" /> Made {stat.count}×
                      </span>
                      {stat.avgRating !== null && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-highlight/20 px-2 py-1 text-xs font-bold">
                          <Star className="size-3 fill-highlight text-highlight" /> {stat.avgRating}
                        </span>
                      )}
                    </div>
                  )}

                  {pantryOn && (
                    <div className="mt-3">
                      <p className={`text-xs font-semibold ${missing === 0 ? "text-accent" : "text-muted-foreground"}`}>
                        {missing === 0 ? "You have everything" : `You have ${match.have.length} of ${r.ingredients.length} ingredients`}
                      </p>
                      <div role="img" aria-label={`${match.score}% of ingredients in your pantry`} className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                        <div className={`h-full rounded-full ${missing === 0 ? "bg-accent" : "bg-highlight"}`} style={{ width: `${match.score}%` }} />
                      </div>
                    </div>
                  )}

                  <div className="mt-auto flex gap-2 pt-4">
                    <button type="button" onClick={() => open(r)} className="h-11 flex-1 rounded-full bg-accent text-sm font-semibold text-accent-foreground transition hover:opacity-90">
                      View recipe
                    </button>
                    {missing > 0 && (
                      <button
                        type="button"
                        onClick={() => void shopMissing(r, match.missing)}
                        disabled={shoppingId !== null}
                        aria-label={`Add ${missing} ingredient${missing === 1 ? "" : "s"} for ${r.name} to my shopping list`}
                        title={`Add ${missing} ingredient${missing === 1 ? "" : "s"} to your shopping list`}
                        className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold transition hover:bg-secondary disabled:opacity-60"
                      >
                        {busy ? <Loader2 className="size-4 animate-spin" /> : <ShoppingBag className="size-4" />}
                        {missing}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}