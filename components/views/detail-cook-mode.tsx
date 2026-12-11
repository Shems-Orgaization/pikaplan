// components/views/detail-cook-mode.tsx
"use client";

import { useEffect, useState } from "react";
import { ListChecks, X } from "lucide-react";
import { type Recipe } from "@/lib/recipes";
import { scaledAmount } from "@/lib/servings";

export function DetailCookMode({
  recipe,
  servings,
  onClose,
  onFinish,
}: {
  recipe: Recipe;
  servings: number;
  onClose: () => void;
  onFinish: () => void;
}) {
  const [step, setStep] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const last = Math.max(0, recipe.instructions.length - 1);
  const factor = servings / Math.max(1, recipe.servings);

  // Keep the screen awake (floury hands).
  useEffect(() => {
    if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const request = async () => {
      try {
        const sentinel = await navigator.wakeLock.request("screen");
        if (cancelled) void sentinel.release();
        else lock = sentinel;
      } catch {}
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void request();
    };
    void request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, []);

  // Keyboard: arrows move, Escape closes the panel first, then cook mode.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showIngredients) setShowIngredients(false);
        else onClose();
      } else if (e.key === "ArrowRight") setStep((s) => Math.min(s + 1, last));
      else if (e.key === "ArrowLeft") setStep((s) => Math.max(s - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last, onClose, showIngredients]);

  const pct = Math.round(((step + 1) / (last + 1)) * 100);

  return (
    <div role="dialog" aria-modal="true" aria-label={`Cook mode: ${recipe.name}`} className="fixed inset-0 z-[70] flex flex-col bg-background">
      <header className="flex items-center justify-between border-b border-border p-5">
        <div className="min-w-0">
          <p className="eyebrow">Cook mode</p>
          <h2 className="truncate font-serif text-2xl">{recipe.name}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close cook mode" className="rounded-lg p-2 transition hover:bg-secondary">
          <X className="size-5" />
        </button>
      </header>

      <div role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-1.5 bg-secondary">
        <div className="h-full bg-accent transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>

      <div className="flex flex-1 items-center justify-center overflow-y-auto p-8 text-center">
        <div className="max-w-2xl">
          <span className="font-serif text-8xl text-accent/30">{String(step + 1).padStart(2, "0")}</span>
          <p className="mt-4 font-serif text-3xl leading-tight sm:text-5xl">{recipe.instructions[step] ?? ""}</p>
          <p className="mt-5 text-muted-foreground">
            Step {step + 1} of {recipe.instructions.length}
          </p>
        </div>
      </div>

      {showIngredients && (
        <div className="absolute inset-x-0 bottom-[84px] z-10 max-h-[55%] overflow-y-auto rounded-t-3xl border border-border bg-card p-5 shadow-2xl">
          <h3 className="font-serif text-xl">Ingredients <span className="text-sm text-muted-foreground">for {servings} serving{servings === 1 ? "" : "s"}</span></h3>
          <ul className="mt-3 divide-y divide-border">
            {recipe.ingredients.map((i, idx) => (
              <li key={`${i.name}-${idx}`} className="flex justify-between gap-4 py-2.5 text-sm">
                <span>{i.name}</span>
                <span className="text-muted-foreground">{scaledAmount(i, factor)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <footer className="flex items-center justify-between gap-3 border-t border-border p-5">
        <button type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="rounded-full border border-border px-5 py-3 font-semibold transition hover:bg-secondary disabled:opacity-50 sm:px-6">
          Previous
        </button>
        <button type="button" aria-expanded={showIngredients} onClick={() => setShowIngredients((v) => !v)} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-3 text-sm font-semibold transition hover:bg-secondary">
          <ListChecks className="size-4" /> Ingredients
        </button>
        <button type="button" onClick={() => (step >= last ? onFinish() : setStep((s) => s + 1))} className="rounded-full bg-accent px-6 py-3 font-semibold text-accent-foreground transition hover:opacity-90 sm:px-8">
          {step >= last ? "Finish" : "Next"}
        </button>
      </footer>
    </div>
  );
}