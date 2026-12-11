// components/views/detail-cook-log.tsx
"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";
import type { Recipe } from "@/lib/recipes";
import { apiClient } from "@/lib/api-client";
import { useEscape } from "@/lib/use-escape";
import { StarRating } from "@/components/star-rating";

export function DetailCookLog({ recipe, onClose }: { recipe: Recipe; onClose: () => void }) {
  useEscape(onClose);
  const [rating, setRating] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (saving) return;
    const body: Record<string, unknown> = {
      recipe_name: recipe.name,
      ...(recipe.userRecipe ? { user_recipe_id: recipe.id } : { recipe_id: recipe.id }),
    };
    if (rating) body.rating = rating;
    if (notes.trim()) body.notes = notes.trim();
    setSaving(true);
    const res = await apiClient("/api/meals", { method: "POST", body: JSON.stringify(body) });
    setSaving(false);
    if (!res.ok) return void toast.error(res.error);
    toast.success("Cook logged. Find it under Meals → Cooked.");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-foreground/50" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="cook-log-title" className="relative w-full max-w-md rounded-t-3xl border border-border bg-card p-5 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="cook-log-title" className="font-serif text-2xl">How did it turn out?</h2>
            <p className="mt-1 text-sm text-muted-foreground">{recipe.name}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 hover:bg-secondary"><X className="size-5" /></button>
        </div>
        <div className="mt-4"><StarRating value={rating} onChange={setRating} size="size-8" label="Rating" /></div>
        <label className="mt-4 block text-sm font-semibold">
          Note (optional)
          <textarea rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Less salt next time…" className="mt-2 w-full resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-normal outline-none focus:border-accent" />
        </label>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onClose} className="h-12 flex-1 rounded-full border border-border font-semibold hover:bg-secondary">Not now</button>
          <button type="button" onClick={() => void save()} disabled={saving} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-accent font-semibold text-accent-foreground hover:opacity-90 disabled:opacity-60">
            {saving && <Loader2 className="size-4 animate-spin" />} Log cook
          </button>
        </div>
      </div>
    </div>
  );
}