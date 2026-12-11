// components/views/meals-cooked.tsx
"use client";

import { useMemo, useState } from "react";
import { Award, Calendar, Check, ChefHat, Clock3, Loader2, MessageSquare, Plus, Search, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { Recipe } from "@/lib/recipes";
import { formatCost } from "@/lib/recommendations";
import { RecipeImage } from "@/components/recipe-image";
import { StarRating } from "@/components/star-rating";
import { apiClient } from "@/lib/api-client";
import { localDateStr } from "@/lib/dates";
import { useEscape } from "@/lib/use-escape";
import { userRowToRecipe, type CookingLogEntry, type UserRecipeRow } from "@/lib/meals-data";

type Range = "all" | "week" | "month";
const DAY = 86_400_000;

const dayLabel = (day: string) => {
  const y = new Date();
  y.setDate(y.getDate() - 1);
  if (day === localDateStr()) return "Today";
  if (day === localDateStr(y)) return "Yesterday";
  return new Date(`${day}T00:00:00`).toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "short" });
};

interface Props {
  log: CookingLogEntry[];
  catalogMap: Map<string, Recipe>;
  userRecipes: UserRecipeRow[];
  images: Record<string, string>;
  open: (recipe: Recipe) => void;
  onUpdate: (id: string, patch: { rating?: number | null; notes?: string | null }) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  onLogCook: () => void;
}

export function MealsCooked({ log, catalogMap, userRecipes, images, open, onUpdate, onDelete, onLogCook }: Props) {
  const [search, setSearch] = useState("");
  const [range, setRange] = useState<Range>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteId, setNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const userMap = useMemo(() => new Map(userRecipes.map((r) => [r.id, r])), [userRecipes]);

  const entries = useMemo(() => {
    const resolve = (e: CookingLogEntry): Recipe | null => {
      if (e.recipe_id) {
        const r = catalogMap.get(e.recipe_id);
        if (r) return r;
      }
      if (e.user_recipe_id) {
        const u = userMap.get(e.user_recipe_id);
        if (u) return userRowToRecipe(u);
      }
      return null;
    };
    return [...log]
      .sort((a, b) => Date.parse(b.cooked_at) - Date.parse(a.cooked_at))
      .map((entry) => ({ entry, recipe: resolve(entry), day: localDateStr(new Date(entry.cooked_at)) }));
  }, [log, catalogMap, userMap]);

  const stats = useMemo(() => {
    const now = new Date();
    let month = 0;
    let sum = 0;
    let rated = 0;
    const groups = new Map<string, { name: string; count: number; recipe: Recipe | null }>();
    for (const { entry, recipe } of entries) {
      const d = new Date(entry.cooked_at);
      if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) month += 1;
      if (typeof entry.rating === "number") {
        sum += entry.rating;
        rated += 1;
      }
      const key = entry.recipe_id ?? entry.user_recipe_id ?? entry.recipe_name;
      const g = groups.get(key) ?? { name: entry.recipe_name, count: 0, recipe };
      g.count += 1;
      groups.set(key, g);
    }
    const ranked = [...groups.values()].sort((a, b) => b.count - a.count);
    return {
      total: entries.length,
      month,
      avg: rated ? Math.round((sum / rated) * 10) / 10 : null,
      top: ranked[0] ?? null,
      regulars: ranked.filter((g) => g.count >= 2 && g.recipe).slice(0, 4),
    };
  }, [entries]);

  const groups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    const nowD = new Date();
    const out: { day: string; items: typeof entries }[] = [];
    for (const item of entries) {
      const t = Date.parse(item.entry.cooked_at);
      if (range === "week" && t < now - 7 * DAY) continue;
      if (range === "month") {
        const d = new Date(t);
        if (d.getMonth() !== nowD.getMonth() || d.getFullYear() !== nowD.getFullYear()) continue;
      }
      if (q && !item.entry.recipe_name.toLowerCase().includes(q)) continue;
      const last = out[out.length - 1];
      if (last && last.day === item.day) last.items.push(item);
      else out.push({ day: item.day, items: [item] });
    }
    return out;
  }, [entries, search, range]);

  const rate = async (id: string, rating: number | null) => {
    if (busyId) return;
    setBusyId(id);
    await onUpdate(id, { rating });
    setBusyId(null);
  };

  const saveNote = async (id: string) => {
    if (busyId) return;
    const notes = noteDraft.trim().slice(0, 500);
    setBusyId(id);
    const ok = await onUpdate(id, { notes: notes || null });
    setBusyId(null);
    if (ok) setNoteId(null);
  };

  const remove = async (e: CookingLogEntry) => {
    if (busyId) return;
    if (!confirm(`Remove this cook of ${e.recipe_name} from your history?`)) return;
    setBusyId(e.id);
    const ok = await onDelete(e.id);
    setBusyId(null);
    if (ok) toast.success("Removed from history");
  };

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-highlight/20 text-foreground">
          <ChefHat className="size-8" />
        </span>
        <p className="mt-4 font-serif text-2xl">Nothing cooked yet</p>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Finish a recipe in cook mode, or log a meal you made, and your cooking history builds up here.
        </p>
        <button type="button" onClick={onLogCook} className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground hover:opacity-90">
          <Plus className="size-4" /> Log your first cook
        </button>
      </div>
    );
  }

  const tiles = [
    { Icon: ChefHat, tone: "bg-accent text-accent-foreground", label: "Meals cooked", value: String(stats.total) },
    { Icon: Calendar, tone: "bg-highlight text-highlight-foreground", label: "This month", value: String(stats.month) },
    { Icon: Star, tone: "bg-warm text-white", label: "Average rating", value: stats.avg === null ? "Not rated yet" : `${stats.avg} / 5` },
    { Icon: Award, tone: "bg-primary text-primary-foreground", label: "Most cooked", value: stats.top ? `${stats.top.name} ×${stats.top.count}` : "—" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(({ Icon, tone, label, value }) => (
          <div key={label} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <dt className="truncate text-xs font-semibold text-muted-foreground">{label}</dt>
              <dd className="truncate text-base font-bold sm:text-lg">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      {stats.regulars.length > 0 && (
        <section aria-label="Your regulars" className="rounded-3xl border border-border bg-card p-4">
          <h3 className="px-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">Your regulars</h3>
          <ul className="mt-3 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
            {stats.regulars.map((g) => (
              <li key={g.recipe!.id} className="shrink-0">
                <button type="button" onClick={() => open(g.recipe!)} className="flex items-center gap-3 rounded-2xl bg-secondary/60 p-2 pr-4 text-left transition hover:bg-secondary">
                  <span className="size-12 shrink-0 overflow-hidden rounded-xl">
                    <RecipeImage recipe={g.recipe!} images={images} className="size-full object-cover" placeholderClassName="aspect-auto! h-full" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{g.name}</span>
                    <span className="block text-xs text-muted-foreground">Cooked {g.count}×</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-4 sm:max-w-sm">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input type="search" aria-label="Search cooked meals" placeholder="Search your history" value={search} onChange={(e) => setSearch(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </label>
        <div role="group" aria-label="Time range" className="flex gap-1 rounded-full border border-border bg-card p-1">
          {([["all", "All time"], ["month", "This month"], ["week", "This week"]] as const).map(([k, l]) => (
            <button key={k} type="button" aria-pressed={range === k} onClick={() => setRange(k)} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${range === k ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">Nothing matches these filters.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map((g) => (
            <section key={g.day} aria-label={dayLabel(g.day)}>
              <h3 className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">{dayLabel(g.day)}</h3>
              <ul className="flex flex-col gap-3">
                {g.items.map(({ entry, recipe }) => {
                  const busy = busyId === entry.id;
                  const editing = noteId === entry.id;
                  return (
                    <li key={entry.id} className="flex gap-3 rounded-2xl border border-border bg-card p-3 sm:gap-4 sm:p-4">
                      <button type="button" onClick={() => recipe && open(recipe)} disabled={!recipe} aria-label={recipe ? `Open ${entry.recipe_name}` : undefined} className="size-20 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-24">
                        <RecipeImage recipe={recipe ?? { id: entry.id, name: entry.recipe_name }} images={images} className="size-full object-cover" placeholderClassName="aspect-auto! h-full" />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="truncate font-serif text-lg">{entry.recipe_name}</h4>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <Clock3 className="size-3" /> {new Date(entry.cooked_at).toLocaleTimeString("en-KE", { hour: "numeric", minute: "2-digit" })}
                              </span>
                              {recipe ? <span>{formatCost(recipe.estimatedCost)}</span> : <span>Recipe no longer available</span>}
                            </p>
                          </div>
                          <button type="button" onClick={() => void remove(entry)} disabled={busy} aria-label={`Remove this cook of ${entry.recipe_name}`} className="shrink-0 rounded-lg p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-50">
                            {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                          </button>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <StarRating value={entry.rating} disabled={busy} onChange={(v) => void rate(entry.id, v)} label={`Rating for ${entry.recipe_name}`} />
                          {recipe && (
                            <button type="button" onClick={() => open(recipe)} className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent transition hover:bg-accent/20">
                              <ChefHat className="size-3.5" /> Cook again
                            </button>
                          )}
                        </div>

                        {editing ? (
                          <div className="mt-3">
                            <label className="sr-only" htmlFor={`note-${entry.id}`}>Note</label>
                            <textarea id={`note-${entry.id}`} autoFocus rows={2} maxLength={500} value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="How did it turn out?" className="w-full resize-none rounded-xl border border-accent bg-background px-3 py-2 text-sm outline-none" />
                            <div className="mt-2 flex gap-2">
                              <button type="button" onClick={() => setNoteId(null)} className="rounded-full border border-border px-4 py-1.5 text-xs font-semibold hover:bg-secondary">Cancel</button>
                              <button type="button" onClick={() => void saveNote(entry.id)} disabled={busy} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-accent-foreground disabled:opacity-60">
                                {busy && <Loader2 className="size-3 animate-spin" />} Save note
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button type="button" onClick={() => { setNoteId(entry.id); setNoteDraft(entry.notes ?? ""); }} className="mt-2 flex w-full items-start gap-2 rounded-xl text-left text-sm text-muted-foreground transition hover:text-foreground">
                            <MessageSquare className="mt-0.5 size-3.5 shrink-0" />
                            <span className={entry.notes ? "" : "italic"}>{entry.notes || "Add a note"}</span>
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Log a cook (catalogue meal or one of my recipes) ---------- */
export function LogCookModal({
  catalog,
  userRecipes,
  images,
  onClose,
  onLogged,
}: {
  catalog: Recipe[];
  userRecipes: UserRecipeRow[];
  images: Record<string, string>;
  onClose: () => void;
  onLogged: () => Promise<void> | void;
}) {
  useEscape(onClose);
  const today = localDateStr();
  const [source, setSource] = useState<"catalog" | "mine">("catalog");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<{ kind: "catalog" | "mine"; id: string; name: string } | null>(null);
  const [date, setDate] = useState(today);
  const [rating, setRating] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = source === "mine" ? userRecipes.map(userRowToRecipe) : catalog;
    return base.filter((r) => !q || r.name.toLowerCase().includes(q)).slice(0, 40);
  }, [source, search, catalog, userRecipes]);

  const submit = async () => {
    if (!picked || saving) return;
    if (!date || date > today) {
      toast.error("Pick today or an earlier date.");
      return;
    }
    const body: Record<string, unknown> = {
      recipe_name: picked.name,
      ...(picked.kind === "mine" ? { user_recipe_id: picked.id } : { recipe_id: picked.id }),
    };
    if (rating) body.rating = rating;
    if (notes.trim()) body.notes = notes.trim();
    if (date !== today) body.cooked_at = new Date(`${date}T12:00:00`).toISOString();

    setSaving(true);
    const res = await apiClient("/api/meals", { method: "POST", body: JSON.stringify(body) });
    setSaving(false);
    if (!res.ok) return void toast.error(res.error);
    toast.success("Cook logged");
    await onLogged();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-foreground/50" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="log-cook-title" className="relative flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-3xl border border-border bg-card sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-border p-5">
          <div>
            <p className="eyebrow">Add to history</p>
            <h2 id="log-cook-title" className="mt-1 font-serif text-2xl">Log a cook</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 hover:bg-secondary"><X className="size-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {userRecipes.length > 0 && (
            <div role="group" aria-label="Recipe source" className="mb-3 flex gap-1 rounded-full border border-border p-1">
              {([["catalog", "PikaPlan meals"], ["mine", "My recipes"]] as const).map(([k, l]) => (
                <button key={k} type="button" aria-pressed={source === k} onClick={() => { setSource(k); setSearch(""); }} className={`flex-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${source === k ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
                  {l}
                </button>
              ))}
            </div>
          )}

          <label className="flex h-11 items-center gap-2 rounded-xl border border-border bg-background px-3">
            <Search className="size-4 text-muted-foreground" aria-hidden />
            <input autoFocus aria-label="Search recipes" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search what you cooked" className="w-full bg-transparent text-sm outline-none" />
          </label>

          <ul className="mt-3 flex max-h-56 flex-col gap-1 overflow-y-auto">
            {list.length === 0 ? (
              <li className="py-8 text-center text-sm text-muted-foreground">No recipes found</li>
            ) : (
              list.map((r) => {
                const on = picked?.id === r.id;
                return (
                  <li key={r.id}>
                    <button type="button" aria-pressed={on} onClick={() => setPicked({ kind: source, id: r.id, name: r.name })} className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${on ? "border-accent bg-accent/5" : "border-border bg-background hover:border-accent/50"}`}>
                      <span className="size-11 shrink-0 overflow-hidden rounded-lg">
                        <RecipeImage recipe={r} images={images} className="size-full object-cover" placeholderClassName="aspect-auto! h-full" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{r.name}</span>
                        <span className="block text-xs text-muted-foreground">{r.totalTime} min · {formatCost(r.estimatedCost)}</span>
                      </span>
                      {on && <Check className="size-4 shrink-0 text-accent" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>

          <div className="mt-5 grid gap-4">
            <label className="block text-sm font-semibold">
              When did you cook it?
              <input type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm font-normal outline-none focus:border-accent" />
            </label>
            <div>
              <p className="text-sm font-semibold">How was it? (optional)</p>
              <div className="mt-1"><StarRating value={rating} onChange={setRating} size="size-6" label="Rating" /></div>
            </div>
            <label className="block text-sm font-semibold">
              Note (optional)
              <textarea rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Less salt next time…" className="mt-2 w-full resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-normal outline-none focus:border-accent" />
            </label>
          </div>
        </div>

        <div className="flex gap-2 border-t border-border p-5">
          <button type="button" onClick={onClose} className="h-12 flex-1 rounded-xl border border-border font-semibold hover:bg-secondary">Cancel</button>
          <button type="button" onClick={() => void submit()} disabled={!picked || saving} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-accent-foreground hover:opacity-90 disabled:opacity-50">
            {saving && <Loader2 className="size-4 animate-spin" />} Log cook
          </button>
        </div>
      </div>
    </div>
  );
}