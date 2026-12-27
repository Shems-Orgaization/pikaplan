// components/landing-assistant.tsx
// "Meet PikaPlan" section: a clickable demo of the in-app assistant.
// The conversations are scripted examples (labelled as such). Nothing here calls an AI.
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  Calendar,
  Check,
  ChefHat,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Undo2,
  Wallet,
} from "lucide-react";

import { Reveal } from "@/components/landing-motion";

interface ActionLine {
  tag: string;
  text: string;
  price?: string;
}

interface Scenario {
  id: string;
  chip: string;
  where: string;
  prompt: string;
  reply: string;
  action?: {
    title: string;
    lines: ActionLine[];
    summary?: string;
    applyLabel: string;
  };
}

/** Meals and costs are real recipes from the catalogue. */
const SCENARIOS: Scenario[] = [
  {
    id: "plan",
    chip: "Plan my day",
    where: "Dashboard",
    prompt: "Plan my day. I have KES 250.",
    reply: "Here is a day that fits your budget, about KES 241 in total.",
    action: {
      title: "Plan meals for today",
      lines: [
        { tag: "Breakfast", text: "Uji", price: "KES 25–50" },
        { tag: "Lunch", text: "Rice & Beans", price: "KES 90–140" },
        { tag: "Dinner", text: "Ugali & Sukuma Wiki", price: "KES 65–110" },
      ],
      summary: "About KES 241 of KES 250",
      applyLabel: "Add to planner",
    },
  },
  {
    id: "pantry",
    chip: "Update my pantry",
    where: "Pantry",
    prompt: "2kg rice, eggs, finished the milk",
    reply: "Got it. I will add two items and remove one.",
    action: {
      title: "Update pantry",
      lines: [
        { tag: "Add", text: "Rice (2 kg)" },
        { tag: "Add", text: "Eggs" },
        { tag: "Remove", text: "Milk" },
      ],
      applyLabel: "Update pantry",
    },
  },
  {
    id: "step",
    chip: "Explain this step",
    where: "Cook mode",
    prompt: "Why do I rinse the omena first?",
    reply:
      "Omena can carry sand from drying. Rinsing it 2 to 3 times in warm water washes the sand out, so your sauce does not turn gritty. Drain it well afterwards so it fries crisp instead of steaming.",
  },
  {
    id: "collection",
    chip: "Make a collection",
    where: "My Meals",
    prompt: "Make a collection of cheap breakfasts",
    reply: "Here are 3 breakfasts, each under KES 100.",
    action: {
      title: "Create collection: Cheap breakfasts",
      lines: [
        { tag: "Recipe", text: "Uji", price: "KES 25–50" },
        { tag: "Recipe", text: "Rolex", price: "KES 60–95" },
        { tag: "Recipe", text: "Boiled Arrowroots", price: "KES 45–80" },
      ],
      applyLabel: "Create collection",
    },
  },
];

const BENEFITS = [
  { icon: Calendar, text: "Plans a day or a week that fits your budget" },
  { icon: Search, text: "Updates your pantry from a single message" },
  { icon: ChefHat, text: "Explains any step while you cook" },
  { icon: BookOpen, text: "Drafts recipes and builds collections" },
];

const TRUST = [
  { icon: ShieldCheck, title: "You stay in control", text: "It proposes, you tap Apply. Most changes have Undo." },
  { icon: Lock, title: "Private by design", text: "It never gets your name, email or allergies." },
  { icon: Wallet, title: "No invented prices", text: "Costs are labelled as estimates, never made up." },
];

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1.5 py-1" role="status" aria-label="PikaPlan is thinking">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-2 rounded-full bg-primary/60"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

export function AssistantShowcase() {
  const [activeId, setActiveId] = useState(SCENARIOS[0].id);
  const [thinking, setThinking] = useState(false);
  const [applied, setApplied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  const scenario = SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0];

  const choose = (id: string) => {
    if (id === activeId && !thinking) return;
    if (timer.current) window.clearTimeout(timer.current);
    setActiveId(id);
    setApplied(false);
    setThinking(true);
    timer.current = window.setTimeout(() => setThinking(false), 900);
  };

  return (
    <div>
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        {/* Copy */}
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full bg-highlight px-3.5 py-1.5 text-xs font-bold text-highlight-foreground">
            <Sparkles className="size-3.5" />
            New: your cooking assistant
          </span>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Just ask{" "}
            <span className="font-serif font-normal italic text-primary">PikaPlan.</span>
          </h2>
          <p className="mt-5 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg">
            Plan your week, update your pantry or get unstuck mid-recipe. Type it the way you would say it. PikaPlan
            proposes, you decide.
          </p>

          <ul className="mt-8 grid gap-3">
            {BENEFITS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm font-semibold sm:text-base">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Demo window */}
        <Reveal delay={0.1}>
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Sparkles className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-extrabold leading-tight">PikaPlan assistant</p>
                  <p className="text-xs text-muted-foreground">Opened from: {scenario.where}</p>
                </div>
              </div>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-secondary-foreground">
                Example
              </span>
            </div>

            <div className="min-h-[430px] px-4 py-5 sm:px-5" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={scenario.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col gap-4"
                >
                  {/* User message */}
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">
                    {scenario.prompt}
                  </div>

                  {/* Assistant message */}
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                      <Sparkles className="size-3.5" />
                    </span>

                    {thinking ? (
                      <div className="rounded-2xl rounded-tl-md bg-secondary px-4 py-2.5">
                        <ThinkingDots />
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="min-w-0 flex-1"
                      >
                        <div className="rounded-2xl rounded-tl-md bg-secondary px-4 py-3 text-sm leading-6">
                          {scenario.reply}
                        </div>

                        {scenario.action && (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15, duration: 0.3 }}
                            className="mt-3 rounded-2xl border border-border bg-background p-4"
                          >
                            <p className="text-sm font-extrabold">{scenario.action.title}</p>

                            <ul className="mt-3 grid gap-2">
                              {scenario.action.lines.map((line) => (
                                <li
                                  key={`${line.tag}-${line.text}`}
                                  className="flex items-center gap-3 rounded-xl bg-secondary/60 px-3 py-2.5 text-sm"
                                >
                                  <span className="w-[4.5rem] shrink-0 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                    {line.tag}
                                  </span>
                                  <span
                                    className={`min-w-0 flex-1 truncate font-semibold ${
                                      line.tag === "Remove" ? "line-through opacity-70" : ""
                                    }`}
                                  >
                                    {line.text}
                                  </span>
                                  {line.price && (
                                    <span className="shrink-0 rounded-full bg-highlight px-2 py-0.5 text-[11px] font-bold text-highlight-foreground">
                                      {line.price}
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>

                            {scenario.action.summary && (
                              <p className="mt-3 text-xs font-semibold text-muted-foreground">
                                {scenario.action.summary}
                              </p>
                            )}

                            <div className="mt-4 flex items-center gap-2">
                              {applied ? (
                                <>
                                  <span className="inline-flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-semibold text-secondary-foreground">
                                    <Check className="size-4 text-primary" />
                                    Done
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setApplied(false)}
                                    className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold transition hover:bg-secondary ${focus}`}
                                  >
                                    <Undo2 className="size-4" />
                                    Undo
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setApplied(true)}
                                  className={`inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 ${focus}`}
                                >
                                  {scenario.action.applyLabel}
                                </button>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Try-it chips + fake input */}
            <div className="border-t border-border bg-secondary/40 px-4 py-4 sm:px-5">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Try an example
              </p>
              <div role="group" aria-label="Try an example question" className="flex gap-2 overflow-x-auto pb-1">
                {SCENARIOS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={s.id === activeId}
                    onClick={() => choose(s.id)}
                    className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${focus} ${
                      s.id === activeId
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    {s.chip}
                  </button>
                ))}
              </div>
              <div
                aria-hidden
                className="mt-3 flex items-center justify-between gap-3 rounded-full border border-border bg-card px-4 py-3 text-sm text-muted-foreground"
              >
                Ask about meals, budgets or your pantry…
                <Sparkles className="size-4 text-primary" />
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Example conversation. In the app, PikaPlan answers your real questions and Apply changes your real plan. AI
            can make mistakes, so check ingredients and cooking times.
          </p>
        </Reveal>
      </div>

      {/* Trust row */}
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {TRUST.map(({ icon: Icon, title, text }, i) => (
          <li key={title}>
            <Reveal delay={i * 0.06} y={16}>
              <div className="flex h-full items-start gap-4 rounded-2xl border border-border bg-card p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-extrabold tracking-tight">{title}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}