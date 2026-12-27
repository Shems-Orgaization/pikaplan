// components/landing-page.tsx
import Link from "next/link";
import { ArrowRight, Check, Clock3, Plus, Utensils } from "lucide-react";

import { Photo } from "@/components/landing-photo";
import { LandingNavbar } from "@/components/landing-navbar";
import { LandingHero } from "@/components/landing-hero";
import { LandingFooter } from "@/components/landing-footer";
import { BudgetExplorer } from "@/components/landing-budget";
import { AssistantShowcase } from "@/components/landing-assistant";
import { LandingTestimonials } from "@/components/landing-testimonials";
import { PhoneMockup } from "@/components/landing-phone";
import { SectionHeader } from "@/components/landing-section-header";
import { Lift, MotionProvider, Reveal, ScrollProgress } from "@/components/landing-motion";
import { LANDING_IMAGES } from "@/lib/landing-images";
import { WRAP } from "@/lib/landing-shared";
import { ALSO_INSIDE, FAQ, MEALS, STEPS, TESTIMONIALS } from "@/lib/landing-content";

export function LandingPage() {
  return (
    <div className="force-light min-h-screen overflow-x-clip bg-background text-foreground">
      <MotionProvider>
        <ScrollProgress />
        <LandingNavbar />

        <main>
          {/* HERO */}
          <section>
            <LandingHero />
          </section>

          {/* 01 — BUDGET */}
          <section id="budget" className="scroll-mt-28 bg-secondary/60 py-16 sm:py-24">
            <div className={WRAP}>
              <SectionHeader
                step="01"
                label="Start with your pocket"
                title="How much do you have today?"
                text="Tap a budget to preview the meals that fit. No scrolling through dishes you cannot afford."
              />
              <Reveal delay={0.1}>
                <BudgetExplorer />
              </Reveal>
            </div>
          </section>

          {/* 02 — HOW IT WORKS */}
          <section id="how-it-works" className="scroll-mt-28 bg-primary py-16 text-primary-foreground sm:py-24">
            <div className={WRAP}>
              <SectionHeader
                tone="dark"
                step="02"
                label="How it works"
                title="From budget to dinner in four steps."
                text="One app for choosing, planning, shopping and cooking, built around Kenyan food and Kenyan budgets."
              />

              <div className="mt-14 grid items-center gap-14 lg:grid-cols-[1.1fr_.9fr]">
                <ol className="divide-y divide-white/15 border-y border-white/15">
                  {STEPS.map((step, i) => (
                    <li key={step.title} className="flex gap-6 py-6">
                      <span className="font-serif text-4xl italic leading-none text-highlight">0{i + 1}</span>
                      <div>
                        <h3 className="text-xl font-extrabold tracking-tight">{step.title}</h3>
                        <p className="mt-1.5 leading-7 text-primary-foreground/75">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="relative flex justify-center py-6">
                  <span
                    aria-hidden
                    className="absolute left-1/2 top-1/2 size-88 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5"
                  />
                  <PhoneMockup />
                </div>
              </div>

              <ul className="mt-16 grid gap-8 border-t border-white/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
                {ALSO_INSIDE.map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex gap-4">
                    <Icon className="mt-1 size-5 shrink-0 text-highlight" />
                    <div>
                      <p className="font-bold">{title}</p>
                      <p className="mt-1 text-sm leading-6 text-primary-foreground/70">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 03 — ASSISTANT */}
          <section id="assistant" className="scroll-mt-28 py-16 sm:py-24">
            <div className={WRAP}>
              <SectionHeader
                step="03"
                label="Your cooking assistant"
                title={
                  <>
                    Just ask <span className="font-serif font-normal italic text-primary">PikaPlan.</span>
                  </>
                }
                text="Plan your week, update your pantry or get unstuck mid-recipe. Type it the way you would say it. PikaPlan proposes, you decide."
              />
              <AssistantShowcase />
            </div>
          </section>

          {/* 04 — MEALS */}
          <section id="meals" className="scroll-mt-28 bg-card py-16 sm:py-24">
            <div className={WRAP}>
              <SectionHeader
                step="04"
                label="A taste of what's possible"
                title="Real meals. Everyday prices."
                text="For students, families and anyone watching their shillings."
              />

              <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {MEALS.map((meal, i) => (
                  <Reveal key={meal.title} delay={(i % 4) * 0.08} className="min-w-0">
                    <Lift lift={10} className="group">
                      <article>
                        <div className="relative aspect-4/5 overflow-hidden rounded-3xl bg-secondary">
                          <Utensils
                            aria-hidden
                            className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-primary/25"
                          />
                          <Photo
                            srcs={meal.img}
                            alt={meal.alt}
                            className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"
                          />
                          <span className="absolute left-3 top-3 rounded-full bg-highlight px-3 py-1 text-xs font-bold text-highlight-foreground">
                            {meal.cost}
                          </span>
                          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-xs font-semibold backdrop-blur">
                            <Clock3 className="size-3.5 text-primary" />
                            {meal.time}
                          </span>
                        </div>
                        <h3 className="mt-4 text-lg font-extrabold leading-tight tracking-tight">{meal.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{meal.dish}</p>
                      </article>
                    </Lift>
                  </Reveal>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs leading-6 text-muted-foreground">
                  Costs are estimates for the ingredients of the whole recipe at Nairobi prices and may vary by market
                  and season.
                </p>
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-border px-6 text-sm font-semibold transition hover:bg-secondary"
                >
                  Browse all 110 recipes
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* 05 — TESTIMONIALS (renders null while TESTIMONIALS is empty) */}
          <LandingTestimonials step="05" />

          {/* FAQ — step adjusts so there is no gap when testimonials are hidden */}
          <section id="faq" className="scroll-mt-28 py-16 sm:py-24">
            <div className={WRAP}>
              <SectionHeader
                step={TESTIMONIALS.length > 0 ? "06" : "05"}
                label="Frequently asked questions"
                title="Good to know."
                text="A few things you might want to know before getting started."
              />

              <div className="mt-12 columns-1 gap-x-16 lg:columns-2">
                {FAQ.map((item) => (
                  <details key={item.q} className="group break-inside-avoid border-b border-border py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <Plus className="size-5 shrink-0 text-primary transition-transform group-open:rotate-45" />
                    </summary>
                    <p className="mt-3 leading-7 text-muted-foreground">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          {/* FINAL CTA */}
          <section className="relative isolate overflow-hidden bg-foreground py-20 text-background sm:py-28">
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_85%_0%,color-mix(in_oklab,var(--primary)_80%,transparent),transparent)]"
            />
            <div className={`${WRAP} grid items-center gap-14 lg:grid-cols-[1.1fr_.9fr]`}>
              <Reveal>
                <h2 className="text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                  What&apos;s for dinner{" "}
                  <span className="font-serif font-normal italic text-highlight">tonight?</span>
                </h2>
                <p className="mt-6 max-w-xl text-lg leading-8 text-background/70">
                  Set your budget, let PikaPlan suggest a plan, and cook something worth looking forward to.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/signup"
                    className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-highlight pl-8 pr-2 text-sm font-semibold text-highlight-foreground transition hover:opacity-95"
                  >
                    Get started free
                    <span className="flex size-10 items-center justify-center rounded-full bg-highlight-foreground text-highlight transition group-hover:translate-x-0.5">
                      <ArrowRight className="size-4" />
                    </span>
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex h-14 items-center justify-center rounded-full border border-background/30 px-8 text-sm font-semibold transition hover:bg-background/10"
                  >
                    Log in
                  </Link>
                </div>

                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-background/80">
                  {["110 Kenyan recipes", "Costs in KES", "Assistant included"].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <span className="flex size-5 items-center justify-center rounded-full bg-highlight text-highlight-foreground">
                        <Check className="size-3" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>

              <div className="relative mx-auto hidden aspect-square w-full max-w-md lg:block">
                <div className="absolute right-0 top-0 size-[78%] overflow-hidden rounded-full bg-white/10 ring-8 ring-white/10">
                  <Photo
                    srcs={LANDING_IMAGES.nyamaChoma}
                    alt="Charcoal-grilled nyama choma"
                    className="absolute inset-0 size-full object-cover"
                  />
                </div>
                <div className="absolute bottom-0 left-0 size-[48%] overflow-hidden rounded-full bg-white/10 ring-8 ring-foreground">
                  <Photo
                    srcs={LANDING_IMAGES.pilau}
                    alt="Beef pilau, spiced rice with tender beef"
                    className="absolute inset-0 size-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>
        </main>

        <LandingFooter />
      </MotionProvider>
    </div>
  );
}