// components/star-rating.tsx
"use client";

import { Star } from "lucide-react";

export function StarRating({
  value,
  onChange,
  disabled,
  size = "size-4",
  label,
}: {
  value: number | null;
  onChange?: (v: number | null) => void;
  disabled?: boolean;
  size?: string;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => {
        const on = value !== null && n <= value;
        return (
          <button
            key={n}
            type="button"
            disabled={disabled || !onChange}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            aria-pressed={on}
            onClick={() => onChange?.(value === n ? null : n)}
            className="rounded p-0.5 transition hover:scale-110 disabled:cursor-default disabled:hover:scale-100"
          >
            <Star className={`${size} ${on ? "fill-highlight text-highlight" : "text-muted-foreground/40"}`} />
          </button>
        );
      })}
    </div>
  );
}