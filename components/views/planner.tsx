// components/views/planner.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft, ChevronRight, Plus, X, Calendar, ShoppingBag,
  Coffee, Sun, Moon, Trash2, Loader2, Search, Sparkles
} from "lucide-react";
import { toast } from "sonner";
import { Recipe } from "@/lib/recipes";
import { formatCost } from "@/lib/recommendations";
import { scaledCost } from "@/lib/budget";
import { RecipeImage } from "@/components/recipe-image";
import { apiClient } from "@/lib/api-client";
import { addToShoppingList } from "@/lib/shopping-actions";
import { useAssistant } from "@/components/assistant-provider";
import { inPantry } from "@/lib/pantry";
import { composePlate, type PlateChoices, type PlateRecipe } from "@/lib/plate";

interface Plan {
  id: string;
  plan_date: string;
  meal_type: "breakfast" | "lunch" | "dinner";
  recipe_id: string;
  servings: number;
  plate_choices?: Record<string, string | null>;
  recipes?: PlateRecipe | null;
}

interface PlannerProps {
  recipes: Recipe[];
  open: (recipe: Recipe, choices?: PlateChoices) => void;
  shopping: string[];
  setShopping: (items: string[]) => void;
  pantry: string[];
  images?: Record<string, string>;
}

// ----- Date helpers -----
const getMonday = (d: Date) => {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(date.setDate(diff));
};

const formatDate = (d: Date) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const addDays = (d: Date, days: number) => {
  const result = new Date(d);
  result.setDate(result.getDate() + days);
  return result;
};

const isSameDay = (a: Date, b: Date) => formatDate(a) === formatDate(b);

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const MEAL_SLOTS: { key: "breakfast" | "lunch" | "dinner"; label: string; icon: any }[] = [
  { key: "breakfast", label: "Breakfast", icon: Coffee },
  { key: "lunch", label: "Lunch", icon: Sun },
  { key: "dinner", label: "Dinner", icon: Moon },
];

// Parse DB jsonb ({ "0": "id", "2": null }) into the number-keyed PlateChoices.
function toChoices(raw: Record<string, string | null> | undefined): PlateChoices {
  const out: PlateChoices = {};
  if (!raw) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (!/^\d{1,2}$/.test(k)) continue;
    out[Number(k)] = v;
  }
  return out;
}

const hasChoices = (raw: Record<string, string | null> | undefined): boolean =>
  !!raw && Object.keys(raw).length > 0;

export function Planner({
  recipes: catalog,
  open,
  shopping,
  setShopping,
  pantry,
  images = {},
}: PlannerProps) {
  const { openAssistant } = useAssistant();
  const [weekStart, setWeekStart] = useState<Date>(getMonday(new Date()));
  const [plans, setPlans] = useState<Plan[]>([]);
  const [partsById, setPartsById] = useState<Record<string, PlateRecipe>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState<{ date: string; slot: string } | null>(null);
  const [pickerSearch, setPickerSearch] = useState("");

  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const startDateStr = formatDate(weekDates[0]);
  const endDateStr = formatDate(weekDates[6]);
  const today = new Date();

  const emptySlots = useMemo(() => {
    const todayStr = formatDate(new Date());
    return weekDates.flatMap((d) => {
      const ds = formatDate(d);
      if (ds < todayStr) return [];
      return MEAL_SLOTS
        .filter((s) => !plans.some((p) => p.plan_date === ds && p.meal_type === s.key))
        .map((s) => `${ds} ${s.key}`);
    });
  }, [weekDates, plans]);

  const fillWithAi = () =>
    openAssistant({
      page: "planner",
      prompt: `Fill these empty meal slots, one recipe each, varied and within my daily budget. Use exactly these date and slot pairs: ${emptySlots.slice(0, 21).join(", ")}.`,
    });

  // ----- LOAD PLANS -----
  const loadPlans = async () => {
    setLoading(true);
    const res = await apiClient(`/api/plans?start=${startDateStr}&end=${endDateStr}`);
    if (res.ok) {
      setPlans(res.data.plans ?? []);
      // Index the part dishes the API returned alongside the plans.
      const parts = (res.data.parts ?? []) as PlateRecipe[];
      const index: Record<string, PlateRecipe> = {};
      for (const p of parts) index[p.id] = p;
      setPartsById(index);
    } else {
      toast.error(res.error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPlans();
  }, [startDateStr, endDateStr]);

  // ----- NAVIGATION -----
  const prevWeek = () => setWeekStart((w) => addDays(w, -7));
  const nextWeek = () => setWeekStart((w) => addDays(w, 7));
  const goToday = () => setWeekStart(getMonday(new Date()));

  // ----- ADD MEAL -----
  const addMeal = async (recipeId: string) => {
    if (!pickerOpen || saving) return;
    setSaving(true);
    setSavingId(recipeId);

    const res = await apiClient("/api/plans", {
      method: "POST",
      body: JSON.stringify({
        plan_date: pickerOpen.date,
        meal_type: pickerOpen.slot,
        recipe_id: recipeId,
        servings: 2,
      }),
    });

    if (res.ok) {
      await loadPlans();
      setPickerOpen(null);
      setPickerSearch("");
      toast.success("Meal added to plan");
    } else {
      toast.error(res.error);
    }
    setSaving(false);
    setSavingId(null);
  };

  // ----- REMOVE MEAL (Optimistic) -----
  const removeMeal = async (planId: string) => {
    const previousPlans = [...plans];
    setPlans((prev) => prev.filter((p) => p.id !== planId));

    const res = await apiClient(`/api/plans?id=${planId}`, { method: "DELETE" });

    if (!res.ok) {
      setPlans(previousPlans);
      toast.error(res.error);
    } else {
      toast.success("Meal removed from plan");
    }
  };

  // ----- GENERATE SHOPPING LIST -----
  // Compose each plan's plate with its saved choices so swapped ingredients
  // appear in the list. Falls back to the plate's default ingredients when a
  // plan has no parts or a part is missing from the response.
  const generateShoppingList = async () => {
    const allIngredients = new Set<string>();
    for (const plan of plans) {
      const plate = plan.recipes ?? catalog.find((r) => r.id === plan.recipe_id);
      if (!plate) continue;

      let ingredients = plate.ingredients;

      const partsArr = (plate as PlateRecipe).plateParts ?? [];
      if (partsArr.length > 0) {
        const partRecipes: PlateRecipe[] = [];
        let ok = true;
        for (const slot of partsArr) {
          for (const id of [slot.dishId, ...slot.swaps]) {
            const p = partsById[id];
            if (p) partRecipes.push(p);
          }
        }
        // Need the defaults at minimum; if the response was thin, skip compose.
        for (const slot of partsArr) {
          if (!partsById[slot.dishId]) { ok = false; break; }
        }
        if (ok) {
          const choices = toChoices(plan.plate_choices);
          const composed = composePlate(
            plate as PlateRecipe,
            partRecipes,
            choices,
          );
          ingredients = composed.ingredients;
        }
      }

      for (const ing of ingredients) {
        if (!inPantry(ing.name, pantry)) allIngredients.add(ing.name);
      }
    }

    if (allIngredients.size === 0) {
      toast.info(plans.length === 0 ? "No meals planned this week" : "Your pantry already covers this week");
      return;
    }

    setSaving(true);
    const res = await addToShoppingList(Array.from(allIngredients));
    if (res.ok) {
      setShopping([...new Set([...shopping, ...allIngredients])]);
      toast.success(
        res.added > 0
          ? `Added ${res.added} item${res.added === 1 ? "" : "s"} to your shopping list`
          : "Everything is already on your shopping list",
      );
    } else {
      toast.error(res.error);
    }
    setSaving(false);
  };

  // ----- CLEAR WEEK -----
  const clearWeek = async () => {
    if (!confirm("Clear all meals for this week?")) return;

    const previousPlans = [...plans];
    setPlans([]);

    const res = await apiClient(`/api/plans?date=${startDateStr}&end=${endDateStr}&clear=true`, {
      method: "DELETE",
    });

    if (!res.ok) {
      setPlans(previousPlans);
      toast.error(res.error);
    } else {
      toast.success("Week cleared");
    }
  };

  // ----- HELPERS -----
  const getPlanForSlot = (date: Date, slot: string) => {
    const dateStr = formatDate(date);
    return plans.find((p) => p.plan_date === dateStr && p.meal_type === slot);
  };

  const getRecipeForPlan = (plan: Plan) => {
    return catalog.find((r) => r.id === plan.recipe_id);
  };

  const totalMeals = plans.length;
  const totalCost = plans.reduce(
    (sum, p) => {
      const recipe = catalog.find((r) => r.id === p.recipe_id);
      if (!recipe) return sum;
      const c = scaledCost(recipe.estimatedCost, recipe.servings, p.servings);
      return { min: sum.min + c.min, max: sum.max + c.max };
    },
    { min: 0, max: 0 },
  );

  const pickerRecipes = useMemo(() => {
    if (!pickerSearch) return catalog.slice(0, 30);
    const q = pickerSearch.toLowerCase();
    return catalog
      .filter((r) => r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))
      .slice(0, 30);
  }, [pickerSearch, catalog]);

  return (
    <div className="flex flex-col gap-8">
      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Plan ahead</p>
          <h1 className="section-title mt-3">Weekly meal planner.</h1>
          <p className="mt-3 text-muted-foreground">
            Plan your week, save money, and cook smarter.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={fillWithAi}
            disabled={emptySlots.length === 0 || loading}
            className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            <Sparkles className="size-4" /> Fill with PikaPlan
          </button>
          <button
            onClick={goToday}
            className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold transition hover:bg-secondary"
          >
            Today
          </button>
          <button
            onClick={clearWeek}
            disabled={totalMeals === 0}
            className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm font-semibold text-destructive transition hover:bg-destructive/20 disabled:opacity-50"
          >
            <Trash2 className="size-4" />
            Clear Week
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Meals Planned</p>
          <p className="mt-2 font-serif text-4xl">
            {totalMeals}<span className="text-lg text-muted-foreground">/21</span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Estimated Cost</p>
          <p className="mt-2 font-serif text-4xl">{formatCost(totalCost)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Shopping Items</p>
          <p className="mt-2 font-serif text-4xl">{shopping.length}</p>
        </div>
      </div>

      {/* WEEK NAVIGATION */}
      <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3">
        <button
          onClick={prevWeek}
          className="rounded-lg p-2 transition hover:bg-secondary"
          aria-label="Previous week"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="text-center">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            {isSameDay(weekStart, getMonday(new Date())) ? "This Week" : "Week of"}
          </p>
          <p className="font-serif text-lg">
            {weekDates[0].toLocaleDateString("en-KE", { month: "short", day: "numeric" })}
            {" — "}
            {weekDates[6].toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <button
          onClick={nextWeek}
          className="rounded-lg p-2 transition hover:bg-secondary"
          aria-label="Next week"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      {/* WEEK GRID */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-accent" />
        </div>
      ) : (
        <div className="grid gap-4">
          {weekDates.map((date, i) => {
            const isToday = isSameDay(date, today);
            return (
              <div
                key={i}
                className={`overflow-hidden rounded-2xl border bg-card transition ${
                  isToday ? "border-accent shadow-md" : "border-border"
                }`}
              >
                <div className={`flex items-center justify-between px-5 py-3 ${isToday ? "bg-accent/10" : "bg-secondary/40"}`}>
                  <div className="flex items-center gap-3">
                    <Calendar className={`size-4 ${isToday ? "text-accent" : "text-muted-foreground"}`} />
                    <div>
                      <p className="font-serif text-lg">
                        {DAYS[i]}
                        {isToday && (
                          <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                            Today
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {date.toLocaleDateString("en-KE", { month: "long", day: "numeric" })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 p-4 md:grid-cols-3">
                  {MEAL_SLOTS.map((slot) => {
                    const plan = getPlanForSlot(date, slot.key);
                    const recipe = plan ? getRecipeForPlan(plan) : null;
                    const SlotIcon = slot.icon;
                    const swapped = plan && hasChoices(plan.plate_choices);

                    return (
                      <div key={slot.key} className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          <SlotIcon className="size-3" />
                          {slot.label}
                        </div>

                        {plan && recipe ? (
                          <div className="group relative rounded-xl border border-border bg-background p-3 transition hover:border-accent/50">
                            <button
                              onClick={() => open(recipe, toChoices(plan.plate_choices))}
                              className="flex w-full items-start gap-3 text-left"
                            >
                              <div className="size-14 shrink-0 overflow-hidden rounded-lg">
                                <RecipeImage
                                  recipe={recipe}
                                  images={images}
                                  className="size-full object-cover"
                                  placeholderClassName="!aspect-auto h-full"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">{recipe.name}</p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                  {recipe.totalTime} min · {formatCost(recipe.estimatedCost)}
                                </p>
                                {swapped && (
                                  <span className="mt-1 inline-block rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent">
                                    Swapped
                                  </span>
                                )}
                              </div>
                            </button>
                            <button
                              onClick={() => removeMeal(plan.id)}
                              className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-white opacity-100 shadow-md transition sm:opacity-0 sm:group-hover:opacity-100"
                              aria-label="Remove meal"
                            >
                              <X className="size-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setPickerOpen({ date: formatDate(date), slot: slot.key })}
                            className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-background/50 p-4 text-xs text-muted-foreground transition hover:border-accent hover:text-accent"
                          >
                            <Plus className="size-4" />
                            Add meal
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SHOPPING LIST ACTION */}
      {totalMeals > 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-accent/30 bg-accent/5 p-6 text-center">
          <Sparkles className="size-6 text-accent" />
          <div>
            <p className="font-serif text-2xl">Ready to shop?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Generate a shopping list from your {totalMeals} planned meals. Items already in your pantry are skipped.
            </p>
          </div>
          <button
            onClick={generateShoppingList}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-accent-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <ShoppingBag className="size-4" />}
            Generate Shopping List
          </button>
        </div>
      )}

      {/* RECIPE PICKER MODAL */}
      {pickerOpen && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
          <div className="flex h-[90vh] w-full max-w-2xl flex-col rounded-t-3xl border border-border bg-card sm:h-auto sm:max-h-[85vh] sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div>
                <p className="eyebrow text-xs uppercase tracking-wider text-muted-foreground">
                  Add to {pickerOpen.slot}
                </p>
                <h2 className="mt-1 font-serif text-2xl">
                  {new Date(`${pickerOpen.date}T00:00:00`).toLocaleDateString("en-KE", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })}
                </h2>
              </div>
              <button
                onClick={() => {
                  setPickerOpen(null);
                  setPickerSearch("");
                }}
                className="rounded-lg p-2 transition hover:bg-secondary"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="border-b border-border p-4">
              <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
                <Search className="size-4 text-muted-foreground" />
                <input
                  autoFocus
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Search recipes..."
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {pickerRecipes.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                  No recipes found
                </p>
              ) : (
                <div className="grid gap-2">
                  {pickerRecipes.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => addMeal(r.id)}
                      disabled={saving}
                      className="flex items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition hover:border-accent hover:bg-accent/5 disabled:opacity-50"
                    >
                      <div className="size-14 shrink-0 overflow-hidden rounded-lg">
                        <RecipeImage
                          recipe={r}
                          images={images}
                          className="size-full object-cover"
                          placeholderClassName="!aspect-auto h-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{r.name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {r.totalTime} min · {formatCost(r.estimatedCost)} · {r.difficulty}
                        </p>
                      </div>
                      {savingId === r.id && <Loader2 className="size-4 animate-spin text-accent" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}