"use client";

import { useEffect, useState } from "react";

export type MyTimeValue = { minutes: number; method: string };
const METHODS = ["Gas", "Jiko", "Electric", "Oven", "Pressure cooker"];

export function useMyTime(recipeId: string) {
  const key = `food-my-time:${recipeId}`;
  const [myTime, setMyTime] = useState<MyTimeValue | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      setMyTime(raw ? (JSON.parse(raw) as MyTimeValue) : null);
    } catch {
      // Storage is unavailable; keep the recipe time.
    }
  }, [key]);

  const save = (value: MyTimeValue | null) => {
    setMyTime(value);
    try {
      if (value) localStorage.setItem(key, JSON.stringify(value));
      else localStorage.removeItem(key);
    } catch {
      // The value still shows until the page is left.
    }
  };

  return [myTime, save] as const;
}

export function MyTime({ value, onSave }: { value: MyTimeValue | null; onSave: (v: MyTimeValue | null) => void }) {
  const field = "mt-1 block h-10 rounded-xl border border-border bg-background px-3";
  return (
    <form
      key={value ? `${value.minutes}-${value.method}` : "none"}
      className="mt-4 flex flex-wrap items-end gap-2 text-sm font-semibold"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        onSave({ minutes: Number(form.get("minutes")), method: String(form.get("method")) });
      }}
    >
      <label>
        My time (min)
        <input name="minutes" type="number" min={1} max={1440} step={1} required defaultValue={value?.minutes} className={`${field} w-28`} />
      </label>
      <label>
        Cooking on
        <select name="method" defaultValue={value?.method ?? METHODS[0]} className={field}>
          {METHODS.map((m) => <option key={m}>{m}</option>)}
        </select>
      </label>
      <button type="submit" className="h-10 rounded-full border border-border px-4 hover:bg-secondary">Save</button>
      {value && (
        <button type="button" onClick={() => onSave(null)} className="h-10 px-2 text-accent hover:underline">Reset</button>
      )}
    </form>
  );
}