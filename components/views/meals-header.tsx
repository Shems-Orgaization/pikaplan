// components/views/meals-header.tsx
"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChefHat, Heart, Library, PenSquare, type LucideIcon } from "lucide-react";
import { MEALS_TABS, mealsPath, type MealsTab } from "@/lib/meals-tabs";

export const heroPrimaryBtn =
  "inline-flex h-11 items-center gap-2 rounded-xl bg-highlight px-4 text-sm font-bold text-highlight-foreground transition hover:opacity-90 disabled:opacity-60";
export const heroGhostBtn =
  "inline-flex h-11 items-center gap-2 rounded-xl bg-primary-foreground/10 px-4 text-sm font-semibold text-primary-foreground backdrop-blur transition hover:bg-primary-foreground/20 disabled:opacity-60";

const TABS: Record<MealsTab, { label: string; icon: LucideIcon; chip: string; unit: (n: number) => string }> = {
  favorites: { label: "Favourites", icon: Heart, chip: "bg-warm text-white", unit: () => "saved" },
  cooked: { label: "Cooked", icon: ChefHat, chip: "bg-highlight text-highlight-foreground", unit: (n) => (n === 1 ? "cook" : "cooks") },
  "my-recipes": { label: "My recipes", icon: PenSquare, chip: "bg-accent text-accent-foreground", unit: (n) => (n === 1 ? "recipe" : "recipes") },
  collections: { label: "Collections", icon: Library, chip: "bg-primary text-primary-foreground ring-2 ring-primary-foreground/30", unit: (n) => (n === 1 ? "collection" : "collections") },
};

export function MealsHeader({
  tab,
  counts,
  subtitle,
  actions,
}: {
  tab: MealsTab;
  counts: Partial<Record<MealsTab, number>>;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground sm:p-8">
      <div aria-hidden className="pattern-dots absolute inset-0 -z-10 opacity-30" />
      <div aria-hidden className="absolute -right-16 -top-16 -z-10 size-64 rounded-full bg-highlight/30 blur-3xl" />
      <div aria-hidden className="absolute -bottom-24 left-1/3 -z-10 size-56 rounded-full bg-warm/25 blur-3xl" />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/70">Your kitchen</p>
          <h2 className="mt-2 font-serif text-4xl leading-none tracking-tight sm:text-5xl">My meals.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-primary-foreground/80">{subtitle}</p>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>

      <nav aria-label="My meals sections" className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {MEALS_TABS.map((key) => {
          const { label, icon: Icon, chip, unit } = TABS[key];
          const active = key === tab;
          const count = counts[key];
          return (
            <Link
              key={key}
              href={mealsPath(key)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-2xl px-3 py-3 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-highlight sm:px-4 ${
                active
                  ? "bg-background text-foreground shadow-lg"
                  : "bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
              }`}
            >
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${chip}`}>
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{label}</span>
                <span className={`block text-xs ${active ? "text-muted-foreground" : "text-primary-foreground/70"}`}>
                  {count === undefined ? "…" : `${count} ${unit(count)}`}
                </span>
              </span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}