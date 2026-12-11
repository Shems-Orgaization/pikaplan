// components/food-app.tsx
"use client";

import useSWR, { mutate as swrMutate } from "swr";
import type { AuthChangeEvent } from "@supabase/supabase-js";
import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Bell, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { createClient as createSupabaseClient } from "@/lib/supabase/client";
import { type Recipe } from "@/lib/recipes";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { AssistantProvider } from "@/components/assistant-provider";
import { imageOverrideStorageKey } from "@/lib/image-overrides";
import { read } from "@/lib/storage";
import { View } from "@/lib/types";
import { apiClient } from "@/lib/api-client";
import { REMINDERS_ENABLED } from "@/lib/features";
import { localDateStr } from "@/lib/dates";
import { DEFAULT_MEALS_TAB, mealsPath, type MealsTab } from "@/lib/meals-tabs";

import { Dashboard } from "@/components/views/dashboard";
import { Explore } from "@/components/views/explore";
import { Pantry } from "@/components/views/pantry";
import { Surprise } from "@/components/views/surprise";
import { Detail } from "@/components/views/detail";
import { Planner } from "@/components/views/planner";
import { Meals } from "@/components/views/meals";
import { Shopping } from "@/components/views/shopping";
import { ProfileComponent } from "@/components/views/profile";
import { SettingsComponent } from "@/components/views/settings";

const store = {
  favorites: "food-favorites",
  history: "food-history",
  pantry: "food-pantry",
  shopping: "food-shopping",
  theme: "food-theme",
  reminders: "food-reminders",
  budget: "food-budget",
};

interface RecipesResponse {
  recipes: Recipe[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  nextPage: number | null;
}

const fetcher = async (url: string) => {
  const res = await apiClient<RecipesResponse>(url);
  if (!res.ok) throw new Error(res.error);
  return res.data;
};

const defaultReminders = { morning: true, lunch: true, evening: true };

/** Views that have nothing to show without recipes. Explore has its own skeleton. */
const CATALOG_VIEWS: View[] = ["home", "pantry", "planner", "meals", "surprise"];

interface Session {
  userId: string;
  userEmail: string;
  userName: string;
  isAdmin: boolean;
  favorites: string[];
  history: string[];
  pantry: string[];
  shopping: string[];
  reminders: typeof defaultReminders;
  imageOverrides: Record<string, string>;
  userBudget: number;
}

/*
 * Every route renders its own <FoodApp />, so React state starts again on each page.
 * These variables live outside the component: they survive page changes and are
 * empty again after a full browser reload. They are only written in the browser.
 */
let cachedSession: Session | null = null;
let cachedCatalog: { recipes: Recipe[]; page: number; hasMore: boolean } = { recipes: [], page: 1, hasMore: true };
let savedPreferences: string | null = null;
const openedRecipes = new Map<string, Recipe>();

function clearSessionCache() {
  cachedSession = null;
  savedPreferences = null;
  openedRecipes.clear();
}

function toPreferencesBody(s: Omit<Session, "userId" | "userEmail" | "userName" | "isAdmin">) {
  return JSON.stringify({
    favorites: s.favorites,
    history: s.history,
    pantry: s.pantry,
    shopping: s.shopping,
    reminders: s.reminders,
    image_overrides: s.imageOverrides,
    user_budget: s.userBudget,
  });
}

export function FoodApp({
  initialView = "home",
  selectedId,
  initialRecipe,
  mealsTab = DEFAULT_MEALS_TAB,
}: {
  initialView?: View;
  selectedId?: string;
  initialRecipe?: Recipe;
  mealsTab?: MealsTab;
}) {
  const router = useRouter();

  const [page, setPage] = useState(cachedCatalog.page);
  const [allRecipes, setAllRecipes] = useState<Recipe[]>(cachedCatalog.recipes);
  const [hasMore, setHasMore] = useState(cachedCatalog.hasMore);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [planVersion, setPlanVersion] = useState(0);
  const [shopVersion, setShopVersion] = useState(0);

  const {
    data: catalogResponse,
    error: catalogError,
    mutate: mutateCatalog,
  } = useSWR<RecipesResponse>(
    `/api/recipes?page=${page}&limit=200`,
    fetcher,
    // Recipes are fetched once, then reused on every page.
    { revalidateOnFocus: false, shouldRetryOnError: false, revalidateIfStale: false }
  );

  useEffect(() => {
    if (catalogError) {
      toast.error("Failed to load recipes. Please check your connection.");
    }
  }, [catalogError]);

  useEffect(() => {
    if (!catalogResponse?.recipes) return;
    if (page === 1) {
      setAllRecipes(catalogResponse.recipes);
    } else {
      setAllRecipes((prev) => {
        const existingIds = new Set(prev.map((r) => r.id));
        const newRecipes = catalogResponse.recipes.filter(
          (r) => !existingIds.has(r.id)
        );
        return [...prev, ...newRecipes];
      });
    }
    setHasMore(catalogResponse.hasMore);
    setIsLoadingMore(false);
  }, [catalogResponse, page]);

  useEffect(() => {
    cachedCatalog = { recipes: allRecipes, page, hasMore };
  }, [allRecipes, page, hasMore]);

  const catalog = allRecipes;
  // True until we know what the catalogue contains, so "empty" is never shown too early.
  const catalogPending =
    !catalogError && catalog.length === 0 && (!catalogResponse || catalogResponse.recipes.length > 0);

  // Each page starts from the cached values, so it has data on its first render.
  const [userId, setUserId] = useState<string | null>(cachedSession?.userId ?? null);
  const [userEmail, setUserEmail] = useState(cachedSession?.userEmail ?? "");
  const [userName, setUserName] = useState(cachedSession?.userName ?? "");
  const [isAdmin, setIsAdmin] = useState(cachedSession?.isAdmin ?? false);

  // The URL decides the view. Changing page means changing the URL.
  const view = initialView;
  const [selected, setSelected] = useState<Recipe | null>(
    () =>
      initialRecipe ??
      cachedCatalog.recipes.find((r) => r.id === selectedId) ??
      (selectedId ? openedRecipes.get(selectedId) : undefined) ??
      null
  );
  const [favorites, setFavorites] = useState<string[]>(cachedSession?.favorites ?? []);
  const [history, setHistory] = useState<string[]>(cachedSession?.history ?? []);
  const [pantry, setPantry] = useState<string[]>(cachedSession?.pantry ?? []);
  const [shopping, setShopping] = useState<string[]>(cachedSession?.shopping ?? []);
  // A cached session only exists in the browser, so reading `document` here is safe.
  const [dark, setDark] = useState(
    () => cachedSession !== null && document.documentElement.classList.contains("dark")
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [reminders, setReminders] = useState(cachedSession?.reminders ?? defaultReminders);
  const [notice, setNotice] = useState<string | null>(null);
  const [mounted, setMounted] = useState(cachedSession !== null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [imageOverrides, setImageOverrides] = useState<Record<string, string>>(cachedSession?.imageOverrides ?? {});
  const [userBudget, setUserBudget] = useState<number>(cachedSession?.userBudget ?? 250);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem(store.budget, String(userBudget));
    }
  }, [userBudget, mounted]);

  const viewImages =
    process.env.NEXT_PUBLIC_RECIPE_IMAGE_MODE === "global" ? {} : imageOverrides;

  const setGlobalImage = useCallback((id: string, url: string | null) => {
    setAllRecipes((prev) => prev.map((r) => (r.id === id ? { ...r, image: url } : r)));
    setSelected((s) => (s && s.id === id ? { ...s, image: url } : s));
    void mutateCatalog(
      (res) => res && { ...res, recipes: res.recipes.map((r) => (r.id === id ? { ...r, image: url } : r)) },
      { revalidate: false }
    );
  }, [mutateCatalog]);

  const firedReminders = useRef<Set<string>>(new Set());

  const loadMore = useCallback(() => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    setPage((p) => p + 1);
  }, [hasMore, isLoadingMore]);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    const supabase = createSupabaseClient();
    const { data } = supabase.auth.onAuthStateChange((event: AuthChangeEvent) => {
      if (event === "SIGNED_OUT") {
        clearSessionCache();
        void swrMutate(() => true, undefined, { revalidate: false });
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const supabase = createSupabaseClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        clearSessionCache();
        router.replace("/login");
        return;
      }
      if (!active) return;

      // Already loaded for this user on an earlier page: nothing to fetch again.
      if (cachedSession?.userId === data.user.id) return;

      clearSessionCache();
      setMounted(false);
      setUserId(data.user.id);
      setIsAdmin(data.user.app_metadata?.role === "admin");
      setUserEmail(data.user.email || "");
      setUserName(data.user.user_metadata?.display_name || "User");

      const [prefsRes, shoppingRes] = await Promise.all([
        apiClient("/api/preferences"),
        apiClient("/api/shopping"),
      ]);
      if (!active) return;

      // Stop here on failure. Continuing with empty values would save them over the user's data.
      if (!prefsRes.ok) {
        setLoadFailed(true);
        return;
      }

      const prefs = prefsRes.data.preferences;
      const shoppingData = shoppingRes.ok ? shoppingRes.data : null;
      const savedBudget = localStorage.getItem(store.budget);

      const loaded = {
        favorites: prefs?.favorites ?? read(store.favorites, []),
        history: prefs?.history ?? read(store.history, []),
        pantry: prefs?.pantry ?? read(store.pantry, []),
        reminders: prefs?.reminders ?? read(store.reminders, defaultReminders),
        imageOverrides: prefs?.image_overrides ?? read(imageOverrideStorageKey, {}),
        userBudget: prefs?.user_budget || (savedBudget ? Number(savedBudget) : 250),
        shopping:
          shoppingData?.items
            ?.filter((item: { checked: boolean }) => !item.checked)
            .map((item: { ingredient_name: string }) => item.ingredient_name) ??
          prefs?.shopping ??
          read(store.shopping, []),
      };

      // A new user has no saved row yet, so their first values must be saved.
      savedPreferences = prefs ? toPreferencesBody(loaded) : null;

      setFavorites(loaded.favorites);
      setHistory(loaded.history);
      setPantry(loaded.pantry);
      setReminders(loaded.reminders);
      setImageOverrides(loaded.imageOverrides);
      setUserBudget(loaded.userBudget);
      setShopping(loaded.shopping);
      setMounted(true);
    })();

    return () => { active = false; };
  }, [router]);

  // Keep the cache up to date for the next page.
  useEffect(() => {
    if (!mounted || !userId) return;
    cachedSession = {
      userId, userEmail, userName, isAdmin,
      favorites, history, pantry, shopping, reminders, imageOverrides, userBudget,
    };
  }, [
    mounted, userId, userEmail, userName, isAdmin,
    favorites, history, pantry, shopping, reminders, imageOverrides, userBudget,
  ]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    localStorage.setItem(store.theme, JSON.stringify(dark ? "dark" : "light"));
  }, [dark, mounted]);

  // Save only real changes. A save interrupted by a page change is picked up by the next page.
  useEffect(() => {
    if (!mounted || !userId) return;
    const body = toPreferencesBody({
      favorites, history, pantry, shopping, reminders, imageOverrides, userBudget,
    });
    if (body === savedPreferences) return;

    const timer = setTimeout(() => {
      savedPreferences = body;
      void apiClient("/api/preferences", { method: "PATCH", body }).then(res => {
        if (res.ok) return;
        savedPreferences = null;
        if (res.status !== 401) {
          toast.error("Failed to save your latest change. Please check your connection.");
        }
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [
    favorites, history, pantry, shopping, reminders, imageOverrides, userBudget, mounted, userId,
  ]);

  useEffect(() => {
    if (!REMINDERS_ENABLED || !mounted || !userId) return;
    let cancelled = false;
    const checkReminders = async () => {
      const res = await apiClient("/api/reminders");
      if (!res.ok) return;

      const settings = res.data.settings ?? [];
      const history = res.data.history ?? [];
      if (cancelled) return;

      const now = new Date();
      const today = now.getDay() === 0 ? 7 : now.getDay();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const todayStr = localDateStr(now);

      for (const setting of settings) {
        if (!setting.enabled) continue;
        if (!setting.days_of_week?.includes(today)) continue;

        const quietStart = setting.quiet_hours_start || "22:00";
        const quietEnd = setting.quiet_hours_end || "06:00";
        const [qsh, qsm] = quietStart.split(":").map(Number);
        const [qeh, qem] = quietEnd.split(":").map(Number);
        const quietStartMin = qsh * 60 + qsm;
        const quietEndMin = qeh * 60 + qem;
        const inQuietHours =
          quietStartMin > quietEndMin
            ? currentMinutes >= quietStartMin || currentMinutes < quietEndMin
            : currentMinutes >= quietStartMin && currentMinutes < quietEndMin;
        if (inQuietHours) continue;

        const fireKey = `${setting.meal_type}-${todayStr}`;
        if (firedReminders.current.has(fireKey)) continue;

        const alreadyFiredDB = history.some(
          (h: any) => h.meal_type === setting.meal_type && new Date(h.fired_at).toDateString() === now.toDateString()
        );
        if (alreadyFiredDB) { firedReminders.current.add(fireKey); continue; }

        const [rh, rm] = (setting.reminder_time || "08:00").split(":").map(Number);
        const reminderMinutes = rh * 60 + rm;
        const isTimeForReminder = currentMinutes >= reminderMinutes && currentMinutes < reminderMinutes + 2;
        if (!isTimeForReminder) continue;

        const title = setting.meal_type === "morning" ? "Good morning!" : setting.meal_type === "lunch" ? "Lunch time" : "Dinner time";
        const message = setting.meal_type === "morning" ? "What's for breakfast today?" : setting.meal_type === "lunch" ? "What's for lunch today?" : "Plan your dinner tonight";
        setNotice(`🔔 ${title} — ${message}`);

        if (typeof window !== "undefined") {
          const soundEnabled = localStorage.getItem("reminder-sound") !== "off";
          if (soundEnabled) {
            try {
              const audio = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT");
              audio.volume = 0.3; audio.play().catch(() => {});
            } catch {}
          }
        }
        firedReminders.current.add(fireKey);

        void apiClient("/api/reminder-history", {
          method: "POST",
          body: JSON.stringify({ meal_type: setting.meal_type, title, message })
        });

        setTimeout(() => setNotice(null), 8000);
      }
    };

    checkReminders();
    const interval = setInterval(checkReminders, 60000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [mounted, userId]);

  useEffect(() => {
    if (initialView !== "detail" || !selectedId || selected) return;
    const found = catalog.find((r) => r.id === selectedId);
    if (found) {
      setSelected(found);
      return;
    }

    let active = true;
    (async () => {
      const res = await apiClient(`/api/recipes/${selectedId}`);
      if (!active) return;
      if (res.ok) setSelected(res.data);
      else router.replace("/explore");
    })();
    return () => { active = false; };
  }, [initialView, selectedId, selected, catalog, router]);

  const open = (recipe: Recipe) => {
    openedRecipes.set(recipe.id, recipe);
    router.push(`/recipe/${recipe.id}`);
  };
  // Changes made before the saved data arrives would be overwritten, so they are ignored.
  const toggle = (id: string) => {
    if (!mounted) return;
    setFavorites((current) => current.includes(id) ? current.filter((v) => v !== id) : [id, ...current]);
  };
  const cook = (recipe: Recipe) => {
    if (!mounted) return;
    setHistory((current) => [recipe.id, ...current.filter((v) => v !== recipe.id)].slice(0, 20));
  };

  const browse = useMemo(() => {
    return catalog.filter((recipe) => {
      const matchesCategory = category === "All" || category === "Comrade picks" || recipe.category === category || (category === "Breakfast" && recipe.mealType === "Breakfast");
      const matchesQuery = !query || recipe.name.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [category, query, catalog]);

  const loved = favorites.map((id) => catalog.find((r) => r.id === id)).filter(Boolean) as Recipe[];

  // ----- NAVIGATION -----
  const nav = (next: View | string) => {
    const target = next as View;
    setMobileOpen(false);

    const paths: Partial<Record<View, string>> = {
      home: "/dashboard",
      browse: "/explore",
      pantry: "/pantry",
      planner: "/planner",
      meals: mealsPath(DEFAULT_MEALS_TAB),
      surprise: "/surprise",
      shopping: "/shopping",
      profile: "/profile",
      settings: "/settings",
    };
    if (paths[target]) router.push(paths[target] as string);
  };

  const contentOffset = "md:pl-[88px]";

  const TopbarComponent = Topbar as any;
  const waiting = view === "detail" ? !selected : !mounted || (CATALOG_VIEWS.includes(view) && catalogPending);

  return (
    <AssistantProvider
      view={view}
      selectedId={selected?.id}
      catalog={catalog}
      budget={userBudget}
      pantry={pantry}
      favorites={favorites}
      shopping={shopping}
      history={history}
      onOpenRecipe={open}
      onSetFavorite={(id, on) =>
        setFavorites((c) => (on ? (c.includes(id) ? c : [id, ...c]) : c.filter((v) => v !== id)))
      }
      onSetBudget={setUserBudget}
      onShoppingAdded={(names) => {
        setShopping((c) => [...c, ...names.filter((n) => !c.some((x) => x.toLowerCase() === n.toLowerCase()))]);
        setShopVersion((v) => v + 1);
      }}
      onPlansChanged={() => setPlanVersion((v) => v + 1)}
      onPantryChange={(add, remove) =>
        setPantry((c) => {
          const drop = new Set(remove.map((r) => r.toLowerCase()));
          const kept = c.filter((p) => !drop.has(p.toLowerCase()));
          const have = new Set(kept.map((p) => p.toLowerCase()));
          return [...kept, ...add.filter((n) => !have.has(n.toLowerCase()))];
        })
      }
    >
      <div className="min-h-screen bg-background text-foreground">
        <Sidebar active={view} onNavigate={nav} dark={dark} onToggleTheme={() => setDark(!dark)} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} userEmail={userEmail} userName={userName} />

        <div className={`${contentOffset} transition-[padding] duration-300`}>
          <TopbarComponent
            view={view}
            shoppingCount={shopping.length}
            onShowNotice={setNotice}
            onNavigate={nav}
            userName={userName}
            dark={dark}
            onToggleTheme={() => setDark(!dark)}
          />

          <main className="w-full px-4 pb-28 pt-6 sm:px-6 md:pb-10 lg:px-8 lg:pt-8">
            {loadFailed && view !== "detail" ? (
              <div role="alert" className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
                <p className="font-serif text-xl">We couldn&apos;t load your data.</p>
                <button type="button" onClick={() => window.location.reload()} className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90">
                  Try again
                </button>
              </div>
            ) : waiting ? (
              <div role="status" className="flex justify-center py-20">
                <Loader2 className="size-8 animate-spin text-accent" />
                <span className="sr-only">Loading…</span>
              </div>
            ) : (
              <>
              {view === "home" && (
                <Dashboard
                  key={`home-${planVersion}`}
                  recipes={catalog}
                  onNavigate={nav}
                  onRecommend={() => nav("surprise")}
                  loved={loved}
                  open={open}
                  pantry={pantry}
                  reminders={reminders}
                  setReminders={setReminders}
                  images={viewImages}
                  userBudget={userBudget}
                  setUserBudget={setUserBudget}
                />
              )}

              {view === "browse" && <Explore recipes={browse} query={query} setQuery={setQuery} category={category} setCategory={setCategory} favorite={favorites} toggle={toggle} open={open} pantry={pantry} userBudget={userBudget} images={viewImages} hasMore={hasMore} isLoadingMore={isLoadingMore} onLoadMore={loadMore} totalLoaded={allRecipes.length} loading={catalogPending} />}
              {view === "pantry" && <Pantry recipes={catalog} pantry={pantry} setPantry={setPantry} open={open} shopping={shopping} setShopping={setShopping} images={viewImages} />}
              {view === "surprise" && <Surprise catalog={catalog} onCook={cook} open={open} images={viewImages} onSave={toggle} favorites={favorites} defaultBudget={userBudget} />}
              {view === "detail" && selected && <Detail key={selected.id} recipe={selected} catalog={catalog} pantry={pantry} favorite={favorites.includes(selected.id)} toggle={() => toggle(selected.id)} cook={() => cook(selected)} open={open} images={viewImages} onImageChange={setImageOverrides} onGlobalImageChange={setGlobalImage} canEditImage={process.env.NEXT_PUBLIC_RECIPE_IMAGE_MODE !== "global" || isAdmin} />}
              {view === "planner" && <Planner key={`planner-${planVersion}`} recipes={catalog} open={open} shopping={shopping} setShopping={setShopping} pantry={pantry} images={viewImages} />}
              {view === "meals" && <Meals tab={mealsTab} catalog={catalog} favorites={favorites} pantry={pantry} userBudget={userBudget} onToggleFavorite={toggle} open={open} images={viewImages} />}
              {view === "shopping" && <Shopping key={`shopping-${shopVersion}`} items={shopping} setItems={setShopping} userBudget={userBudget} setUserBudget={setUserBudget} />}
              {view === "profile" && <ProfileComponent />}
              {view === "settings" && <SettingsComponent userBudget={userBudget} setUserBudget={setUserBudget} dark={dark} setDark={setDark} />}
              </>
            )}
          </main>
        </div>
        {notice && (
          <div className="fixed bottom-24 right-5 z-60 flex max-w-sm items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-xl md:bottom-5">
            <Bell className="size-5 shrink-0 text-accent" />
            <p className="text-sm font-medium">{notice}</p>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss" className="ml-auto rounded-lg p-1 hover:bg-secondary"><X className="size-4" /></button>
          </div>
        )}
      </div>
    </AssistantProvider>
  );
}