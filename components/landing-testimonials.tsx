// components/landing-testimonials.tsx
// Renders nothing while TESTIMONIALS is empty. Add only real quotes in lib/landing-content.ts.
import { Quote } from "lucide-react";

import { Reveal } from "@/components/landing-motion";
import { SectionHeader } from "@/components/landing-section-header";
import { TESTIMONIALS } from "@/lib/landing-content";
import { WRAP } from "@/lib/landing-shared";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

export function LandingTestimonials({ step }: { step: string }) {
  if (TESTIMONIALS.length === 0) return null;

  return (
    <section id="reviews" className="scroll-mt-28 bg-secondary/60 py-16 sm:py-24">
      <div className={WRAP}>
        <SectionHeader step={step} label="What people say" title="Cooking smarter, one meal at a time." />

        <div className="mt-12 columns-1 gap-10 md:columns-2 lg:columns-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={(i % 3) * 0.08} y={24} className="mb-10 break-inside-avoid">
              <figure className="border-t border-primary/30 pt-6">
                <Quote aria-hidden className="size-6 text-highlight" />
                <blockquote className="mt-4 text-lg font-semibold leading-8">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {initials(t.name)}
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{t.name}</span>
                    <span className="block text-xs text-muted-foreground">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}