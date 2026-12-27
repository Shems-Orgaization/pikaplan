// components/landing-section-header.tsx
// One header for every section (except hero and final CTA): same size, position and spacing.
import type { ReactNode } from "react";

import { Reveal } from "@/components/landing-motion";

interface SectionHeaderProps {
  step: string;
  label: string;
  title: ReactNode;
  text?: string;
  tone?: "light" | "dark";
}

export function SectionHeader({ step, label, title, text, tone = "light" }: SectionHeaderProps) {
  const dark = tone === "dark";
  return (
    <Reveal>
      <div className="max-w-2xl">
        <p className={`text-xs font-bold uppercase tracking-[0.2em] ${dark ? "text-highlight" : "text-primary"}`}>
          <span className="mr-2 font-serif text-sm font-normal normal-case italic tracking-normal opacity-70">
            {step}
          </span>
          {label}
        </p>
        <h2 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          {title}
        </h2>
        {text && (
          <p
            className={`mt-5 text-base leading-8 sm:text-lg ${
              dark ? "text-primary-foreground/75" : "text-muted-foreground"
            }`}
          >
            {text}
          </p>
        )}
      </div>
    </Reveal>
  );
}