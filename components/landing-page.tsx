// components/landing-page.tsx
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Check,
  ChefHat,
  Clock3,
  Heart,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Utensils,
  Wallet,
} from "lucide-react";

import { Photo } from "@/components/landing-photo";
import { LandingNavbar } from "@/components/landing-navbar";
import { LandingHero } from "@/components/landing-hero";
import { BudgetExplorer } from "@/components/landing-budget";
import { AssistantShowcase } from "@/components/landing-assistant";
import { PhoneMockup } from "@/components/landing-phone";
import { Lift, Marquee, MotionProvider, Reveal, ScrollProgress } from "@/components/landing-motion";
import { LANDING_IMAGES } from "@/lib/landing-images";
import { NAV_LINKS, PREVIEW, WRAP } from "@/lib/landing-shared";
import { ASSISTANT_PLACES, AUDIENCES, DISHES, FAQ, MEALS, STEPS } from "@/lib/landing-content";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const eyebrow = "text-xs font-bold uppercase tracking-[0.2em] text-primary";
const h2 = "mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl";

const card = "group relative h-full overflow-hidden rounded-3xl p-6 transition-[box-shadow,border-color] duration-300 sm:p-8";
const icon =
  "flex size-11 items-center justify-center rounded-full transition duration-300 group-hover:-rotate-6 group-hover:scale-110";
const SH_PRIMARY = "hover:shadow-[0_28px_60px_-24px_color-mix(in_oklab,var(--primary)_65%,transparent)]";
const SH_GOLD = "hover:shadow-[0_28px_60px_-24px_color-mix(in_oklab,var(--highlight)_90%,transparent)]";
const SH_WARM = "hover:shadow-[0_28px_60px_-24px_color-mix(in_oklab,var(--warm)_70%,transparent)]";

/** Small "the assistant helps here" tag used inside feature cards. */
const askChip =
  "mt-5 inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-xs font-semibold text-background";

export function LandingPage() {
  return (
    <div className="force-light min-h-screen overflow-x-clip bg-background text-foreground bg-[radial-gradient(color-mix(in_oklab,var(--primary)_16%,transparent)_1.2px,transparent_1.2px)] bg-size-[26px_26px]">
      <MotionProvider>
        <ScrollProgress />
        <LandingNavbar />

        <main>
          {/* HERO (full-bleed, starts at the very top so the green sits behind the navbar) */}
          <section>
            <LandingHero />
          </section>

          {/* DISH MARQUEE */}
          <div className="border-y border-border bg-card py-5">
            <Marquee items={MEALS.map((m) => ({ name: m.dish, cost: m.cost, srcs: m.img }))} />
          </div>

          {/* BUDGET */}
          <section id="budget" className="scroll-mt-28 border-b border-border bg-secondary/70 py-14 sm:py-20">
            <div className={WRAP}>
              <Reveal>
                <div className="flex flex-wrap items-end justify-between gap-5">
                  <div className="max-w-2xl">
                    <p className={eyebrow}>Start with your pocket</p>
                    <h2 className={h2}>How much do you have today?</h2>
                  </div>
                  <p className="max-w-sm text-base leading-7 text-muted-foreground">
                    Tap a budget to preview the kind of meals that fit. No scrolling through dishes you cannot
                    afford.
                  </p>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <BudgetExplorer />
              </Reveal>
            </div>
          </section>

          {/* ASSISTANT */}
          <section id="assistant" className="scroll-mt-28 py-14 sm:py-24">
            <div className={WRAP}>
              <AssistantShowcase />
            </div>
          </section>

          {/* FEATURES */}
          <section id="features" className="scroll-mt-28 border-y border-border bg-card py-14 sm:py-20">
            <div className={WRAP}>
              <Reveal>
                <div className="max-w-3xl">
                  <p className={eyebrow}>What you get</p>
                  <h2 className={h2}>
                    Everything between &ldquo;what&rsquo;s for dinner?&rdquo; and a clean plate.
                  </h2>
                </div>
              </Reveal>

              <div className="mt-10 grid gap-4 lg:grid-cols-3">
                {/* Budget-first */}
                <Reveal className="lg:col-span-2">
                  <Lift className="h-full">
                    <article
                      className={`${card} ${SH_GOLD} grid gap-6 bg-primary text-primary-foreground md:grid-cols-2 md:items-center`}
                    >
                      <div>
                        <span className={`${icon} bg-highlight text-highlight-foreground`}>
                          <Wallet className="size-5" />
                        </span>
                        <h3 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">
                          Budget-first discovery
                        </h3>
                        <p className="mt-3 leading-7 text-primary-foreground/80">
                          Filter every meal by what you can spend and how long you have. Start from under KES 100,
                          200 or 300.
                        </p>
                      </div>

                      <div className="rounded-2xl bg-card p-4 text-card-foreground shadow-lg">
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold">Under 100</span>
                          <span className="rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                            Under 200
                          </span>
                          <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold">Under 300</span>
                        </div>
                        <ul className="mt-4 grid gap-3">
                          {PREVIEW.map((meal) => (
                            <li key={meal.name} className="flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">{meal.name}</p>
                                <p className="text-xs text-muted-foreground">{meal.time}</p>
                              </div>
                              <span className="shrink-0 rounded-full bg-highlight px-2.5 py-1 text-xs font-bold text-highlight-foreground">
                                {meal.cost}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  </Lift>
                </Reveal>

                {/* Pantry */}
                <Reveal delay={0.08}>
                  <Lift className="h-full">
                    <article className={`${card} ${SH_PRIMARY} border border-border bg-background hover:border-primary/40`}>
                      <span className={`${icon} bg-secondary text-primary`}>
                        <Search className="size-5" />
                      </span>
                      <h3 className="mt-6 text-2xl font-extrabold tracking-tight">Pantry match</h3>
                      <p className="mt-3 leading-7 text-muted-foreground">
                        Add what is already in your kitchen. Chakula lists what you have and what is missing.
                      </p>
                      <div className="mt-6 flex flex-wrap gap-2">
                        {["Rice", "Onion", "Tomato"].map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground"
                          >
                            <Check className="size-3.5 text-primary" />
                            {item}
                          </span>
                        ))}
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-warm/50 bg-warm/10 px-3 py-1.5 text-xs font-semibold">
                          <Plus className="size-3.5" />
                          Beans
                        </span>
                      </div>
                      <span className={askChip}>
                        <Sparkles className="size-3.5 text-highlight" />
                        Or just type: &ldquo;2kg rice, eggs&rdquo;
                      </span>
                    </article>
                  </Lift>
                </Reveal>

                {/* Planner */}
                <Reveal delay={0.04}>
                  <Lift className="h-full">
                    <article className={`${card} ${SH_PRIMARY} bg-secondary`}>
                      <span className={`${icon} bg-card text-primary`}>
                        <Calendar className="size-5" />
                      </span>
                      <h3 className="mt-6 text-2xl font-extrabold tracking-tight text-secondary-foreground">
                        Weekly planner
                      </h3>
                      <p className="mt-3 leading-7 text-secondary-foreground/80">
                        Plan breakfast, lunch and dinner across seven days and see the estimated cost of your week.
                      </p>
                      <div className="mt-6 grid grid-cols-7 gap-1.5">
                        {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
                          <span
                            key={`${day}-${index}`}
                            className={`flex aspect-square items-center justify-center rounded-full text-xs font-bold ${
                              index === 2 ? "bg-primary text-primary-foreground" : "bg-card text-secondary-foreground"
                            }`}
                          >
                            {day}
                          </span>
                        ))}
                      </div>
                      <span className={askChip}>
                        <Sparkles className="size-3.5 text-highlight" />
                        Fill empty slots with Chakula
                      </span>
                    </article>
                  </Lift>
                </Reveal>

                {/* Shopping */}
                <Reveal delay={0.08}>
                  <Lift className="h-full">
                    <article className={`${card} ${SH_WARM} border border-border bg-background hover:border-warm/50`}>
                      <span className={`${icon} bg-secondary text-primary`}>
                        <ShoppingBag className="size-5" />
                      </span>
                      <h3 className="mt-6 text-2xl font-extrabold tracking-tight">Shopping lists with budgets</h3>
                      <p className="mt-3 leading-7 text-muted-foreground">
                        Send missing ingredients to a list, add prices and watch the budget bar.
                      </p>
                      <div className="mt-6">
                        <ul className="grid gap-2 text-sm">
                          {[
                            ["Tomatoes", "KES 40"],
                            ["Onions", "KES 20"],
                            ["Cooking oil", "KES 60"],
                          ].map(([name, price]) => (
                            <li key={name} className="flex items-center justify-between">
                              <span className="flex items-center gap-2">
                                <span className="flex size-4 items-center justify-center rounded border border-border" />
                                {name}
                              </span>
                              <span className="text-muted-foreground">{price}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-4 h-2 rounded-full bg-secondary">
                          <div className="h-2 w-3/5 rounded-full bg-highlight" />
                        </div>
                        <p className="mt-2 text-xs font-semibold text-muted-foreground">KES 120 of KES 200</p>
                      </div>
                      <span className={askChip}>
                        <Sparkles className="size-3.5 text-highlight" />
                        Tidy up a messy list
                      </span>
                    </article>
                  </Lift>
                </Reveal>

                {/* Cook mode */}
                <Reveal delay={0.12}>
                  <Lift className="h-full">
                    <article className={`${card} ${SH_GOLD} bg-highlight text-highlight-foreground`}>
                      <span className={`${icon} bg-highlight-foreground text-highlight`}>
                        <ChefHat className="size-5" />
                      </span>
                      <h3 className="mt-6 text-2xl font-extrabold tracking-tight">Step-by-step cook mode</h3>
                      <p className="mt-3 leading-7 opacity-80">
                        One instruction at a time, full screen, so you can follow along while your hands are busy.
                      </p>
                      <div className="mt-6 rounded-2xl bg-card/70 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider opacity-70">Step 3 of 6</p>
                        <p className="mt-2 text-sm font-semibold leading-6">
                          Add the chopped tomatoes and cook for 3 to 4 minutes until they turn saucy.
                        </p>
                      </div>
                      <span className={askChip}>
                        <Sparkles className="size-3.5 text-highlight" />
                        Explain this step
                      </span>
                    </article>
                  </Lift>
                </Reveal>
              </div>

              {/* Assistant on every page */}
              <Reveal y={24}>
                <div className="mt-4 rounded-3xl border border-border bg-background p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Sparkles className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold tracking-tight">Ask Chakula is on every page</h3>
                      <p className="text-sm text-muted-foreground">One button in the top bar. It knows where you are.</p>
                    </div>
                  </div>

                  <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {ASSISTANT_PLACES.map(({ icon: Icon, page, ability }) => (
                      <li
                        key={page}
                        className="flex items-start gap-3 rounded-2xl bg-secondary/60 p-4 transition duration-300 hover:-translate-y-0.5 hover:bg-secondary"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-primary">
                          <Icon className="size-4" />
                        </span>
                        <div>
                          <p className="text-sm font-extrabold">{page}</p>
                          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{ability}</p>
                        </div>
                      </li>
                    ))}
                    <li className="flex items-center gap-3 rounded-2xl border border-dashed border-border p-4 text-sm font-semibold text-muted-foreground">
                      <Heart className="size-4 shrink-0 text-warm" />
                      Plus favourites, cook history and your own recipes
                    </li>
                  </ul>
                </div>
              </Reveal>
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section id="how-it-works" className="scroll-mt-28 py-14 sm:py-20">
            <div className={WRAP}>
              <Reveal>
                <div className="grid items-center gap-10 rounded-[2rem] bg-primary p-6 text-primary-foreground sm:rounded-[2.5rem] sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-12">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-highlight">How it works</p>
                    <h2 className={h2}>From budget to dinner in three steps.</h2>

                    <ol className="mt-10 grid gap-7">
                      {STEPS.map((step, index) => (
                        <li key={step.title} className="flex gap-5">
                          <span className="font-serif text-4xl italic leading-none text-highlight">0{index + 1}</span>
                          <div>
                            <h3 className="text-xl font-extrabold tracking-tight">{step.title}</h3>
                            <p className="mt-1.5 leading-7 text-primary-foreground/75">{step.text}</p>
                          </div>
                        </li>
                      ))}
                    </ol>

                    <Link
                      href="/signup"
                      className={`group mt-9 inline-flex h-12 items-center gap-2 rounded-full bg-highlight px-6 text-sm font-semibold text-highlight-foreground transition hover:opacity-90 ${focus}`}
                    >
                      Start planning your meals
                      <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                    </Link>
                  </div>

                  <div className="relative flex items-center justify-center overflow-hidden rounded-3xl bg-white/5 px-4 py-10 sm:py-12">
                    <PhoneMockup />

                    <div className="absolute left-3 top-[18%] rounded-2xl bg-card px-3.5 py-2.5 text-card-foreground shadow-xl sm:left-6">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Step 01</p>
                      <p className="mt-0.5 flex items-center gap-2 text-sm font-extrabold text-primary">
                        KES 200
                        <span className="rounded-full bg-highlight px-2 py-0.5 text-[10px] font-bold text-highlight-foreground">
                          3 meals fit
                        </span>
                      </p>
                    </div>

                    <div className="absolute bottom-[14%] right-3 rounded-2xl bg-card px-3.5 py-2.5 text-card-foreground shadow-xl sm:right-6">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Step 03</p>
                      <p className="mt-0.5 flex items-center gap-2 text-sm font-extrabold">
                        <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-3" />
                        </span>
                        Added to your week
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>

          {/* MEALS */}
          <section id="meals" className="scroll-mt-28 border-y border-border bg-card py-14 sm:py-20">
            <div className={WRAP}>
              <Reveal>
                <div className="flex flex-wrap items-end justify-between gap-5">
                  <div className="max-w-2xl">
                    <p className={eyebrow}>A taste of what&apos;s possible</p>
                    <h2 className={h2}>Real meals. Everyday prices.</h2>
                  </div>
                  <Link
                    href="/signup"
                    className={`inline-flex h-12 items-center gap-2 rounded-full border border-border px-6 text-sm font-semibold transition hover:bg-secondary ${focus}`}
                  >
                    Browse all 110 recipes
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </Reveal>

              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {MEALS.map((meal, i) => (
                  <Reveal key={meal.title} delay={(i % 4) * 0.08} className="min-w-0">
                    <Lift lift={10} className="group">
                      <article>
                        <div className="relative aspect-4/5 overflow-hidden rounded-3xl bg-secondary shadow-sm transition-shadow duration-300 group-hover:shadow-[0_28px_60px_-24px_color-mix(in_oklab,var(--primary)_65%,transparent)]">
                          <Utensils
                            aria-hidden
                            className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-primary/25"
                          />
                          <Photo
                            srcs={meal.img}
                            alt={meal.alt}
                            className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-linear-to-t from-primary/80 via-primary/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                          <span className="absolute left-3 top-3 rounded-full bg-highlight px-3 py-1 text-xs font-bold text-highlight-foreground transition duration-300 group-hover:scale-105">
                            {meal.cost}
                          </span>
                          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-xs font-semibold backdrop-blur transition duration-300 group-hover:scale-105">
                            <Clock3 className="size-3.5 text-primary" />
                            {meal.time}
                          </span>
                          <p className="absolute inset-x-4 bottom-4 translate-y-3 font-serif text-2xl italic text-primary-foreground opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                            {meal.dish}
                          </p>
                        </div>

                        <h3 className="mt-4 text-lg font-extrabold leading-tight tracking-tight transition-colors group-hover:text-primary">
                          {meal.title}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">{meal.dish}</p>
                      </article>
                    </Lift>
                  </Reveal>
                ))}
              </div>

              <p className="mt-8 text-xs leading-6 text-muted-foreground">
                Costs are estimates for the ingredients of the whole recipe at Nairobi prices and may vary by market
                and season.
              </p>
            </div>
          </section>

          {/* AUDIENCE + DISHES */}
          <section className="py-14 sm:py-20">
            <div className={WRAP}>
              <Reveal>
                <div className="rounded-[2rem] border border-border bg-card p-6 sm:rounded-[2.5rem] sm:p-10 lg:p-12">
                  <div className="max-w-2xl">
                    <p className={eyebrow}>Made for how Kenya eats</p>
                    <h2 className={h2}>Whether you cook for one or for ten.</h2>
                  </div>

                  <div className="mt-10 grid gap-8 md:grid-cols-3">
                    {AUDIENCES.map(({ icon: Icon, title, text }) => (
                      <article key={title} className="group">
                        <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary transition duration-300 group-hover:-rotate-6 group-hover:scale-110">
                          <Icon className="size-5" />
                        </span>
                        <h3 className="mt-5 text-xl font-extrabold tracking-tight">{title}</h3>
                        <p className="mt-2 leading-7 text-muted-foreground">{text}</p>
                      </article>
                    ))}
                  </div>

                  <ul className="mt-10 flex flex-wrap gap-2 border-t border-border pt-8">
                    {DISHES.map((dish, index) => (
                      <li
                        key={dish}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 ${
                          index % 3 === 0
                            ? "bg-secondary text-secondary-foreground"
                            : index % 3 === 1
                              ? "bg-highlight/30 text-foreground"
                              : "border border-border bg-background"
                        }`}
                      >
                        {dish}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-28 border-y border-border bg-secondary/70 py-14 sm:py-20">
            <div className={`${WRAP} grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16`}>
              <Reveal>
                <p className={eyebrow}>Frequently asked questions</p>
                <h2 className={h2}>Good to know.</h2>
                <p className="mt-4 max-w-sm leading-7 text-muted-foreground">
                  A few things you might want to know before getting started.
                </p>
              </Reveal>

              <div className="grid content-start gap-3">
                {FAQ.map((item, i) => (
                  <Reveal key={item.q} delay={Math.min(i, 4) * 0.05} y={16}>
                    <details className="group rounded-2xl border border-border bg-card p-5 transition open:border-primary/40 hover:border-primary/30">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold [&::-webkit-details-marker]:hidden">
                        {item.q}
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                          <Plus className="size-4 transition-transform group-open:rotate-45" />
                        </span>
                      </summary>
                      <p className="mt-3 leading-7 text-muted-foreground">{item.a}</p>
                    </details>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* FINAL CTA */}
          <section className="pb-14 pt-10 sm:pb-20 sm:pt-16">
            <div className={WRAP}>
              <Reveal>
                <div className="relative isolate overflow-hidden rounded-[2rem] bg-primary text-primary-foreground sm:rounded-[2.5rem]">
                  <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-96 rounded-full border-[48px] border-white/5" />
                  <div aria-hidden className="absolute -bottom-32 -left-24 -z-10 size-96 rounded-full border-[48px] border-white/5" />

                  <div className="grid items-center gap-12 p-8 sm:p-12 lg:grid-cols-[1.1fr_.9fr] lg:p-16">
                    <div>
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold">
                        <span className="size-2 rounded-full bg-highlight" />
                        Free to join
                      </span>

                      <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                        What&apos;s for dinner{" "}
                        <span className="font-serif font-normal italic text-highlight">tonight?</span>
                      </h2>
                      <p className="mt-5 max-w-xl text-base leading-8 text-primary-foreground/75 sm:text-lg">
                        Set your budget, let Chakula suggest a plan, and cook something worth looking forward to.
                      </p>

                      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <Link
                          href="/signup"
                          className={`group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-highlight pl-8 pr-2 text-sm font-semibold text-highlight-foreground transition hover:opacity-95 ${focus}`}
                        >
                          Get started free
                          <span className="flex size-10 items-center justify-center rounded-full bg-highlight-foreground text-highlight transition group-hover:translate-x-0.5">
                            <ArrowRight className="size-4" />
                          </span>
                        </Link>
                        <Link
                          href="/login"
                          className={`inline-flex h-14 items-center justify-center rounded-full border border-white/30 px-8 text-sm font-semibold transition hover:bg-white/10 ${focus}`}
                        >
                          Log in
                        </Link>
                      </div>

                      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-primary-foreground/80">
                        {["110 Kenyan recipes", "Costs in KES", "Assistant included"].map((t) => (
                          <li key={t} className="flex items-center gap-2">
                            <span className="flex size-5 items-center justify-center rounded-full bg-highlight text-highlight-foreground">
                              <Check className="size-3" />
                            </span>
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Photo collage */}
                    <div className="relative hidden h-95 sm:block lg:h-105">
                      <div className="absolute right-0 top-0 aspect-4/5 w-[56%] rotate-3 overflow-hidden rounded-3xl bg-white/10 shadow-2xl ring-4 ring-white/15 transition duration-500 hover:z-20 hover:rotate-0 hover:scale-105">
                        <Photo srcs={LANDING_IMAGES.nyamaChoma} alt="Charcoal-grilled nyama choma" className="absolute inset-0 size-full object-cover" />
                      </div>
                      <div className="absolute left-0 top-10 aspect-square w-[46%] -rotate-6 overflow-hidden rounded-3xl bg-white/10 shadow-2xl ring-4 ring-white/15 transition duration-500 hover:z-20 hover:rotate-0 hover:scale-105">
                        <Photo srcs={LANDING_IMAGES.pilau} alt="Beef pilau, spiced rice with tender beef" className="absolute inset-0 size-full object-cover" />
                      </div>
                      <div className="absolute bottom-0 left-[16%] aspect-4/3 w-[46%] rotate-2 overflow-hidden rounded-3xl bg-white/10 shadow-2xl ring-4 ring-white/15 transition duration-500 hover:z-20 hover:rotate-0 hover:scale-105">
                        <Photo srcs={LANDING_IMAGES.chapatiMeat} alt="Chapati with beef stew" className="absolute inset-0 size-full object-cover" />
                      </div>
                      <div className="absolute bottom-6 right-0 z-10 rounded-2xl bg-card p-3.5 text-card-foreground shadow-xl">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Tonight&apos;s budget</p>
                        <p className="mt-0.5 flex items-center gap-2 text-xl font-extrabold text-primary">
                          KES 200
                          <span className="rounded-full bg-highlight px-2 py-0.5 text-[11px] font-bold text-highlight-foreground">3 meals fit</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="border-t border-border bg-card">
          <div className={`${WRAP} flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between`}>
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <ChefHat className="size-5" />
              </span>
              <div>
                <span className="text-lg font-extrabold tracking-tight">Chakula</span>
                <p className="text-xs text-muted-foreground">Good food, within reach.</p>
              </div>
            </div>

            <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-muted-foreground">
              {NAV_LINKS.map((link) => (
                <a key={link.href} href={link.href} className="transition hover:text-primary">
                  {link.label}
                </a>
              ))}
              <Link href="/login" className="transition hover:text-primary">Log in</Link>
              <Link href="/signup" className="transition hover:text-primary">Sign up</Link>
            </nav>
          </div>

          <div
            className={`${WRAP} flex flex-col gap-3 border-t border-border py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between`}
          >
            <p>&copy; {new Date().getFullYear()} Chakula. All rights reserved.</p>
            <p className="flex gap-4">
              <Link href="/privacy" className="hover:text-primary">Privacy</Link>
              <Link href="/terms" className="hover:text-primary">Terms</Link>
            </p>
          </div>
        </footer>
      </MotionProvider>
    </div>
  );
}