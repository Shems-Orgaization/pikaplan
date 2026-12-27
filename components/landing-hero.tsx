// components/landing-hero.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import { Photo } from "@/components/landing-photo";
import { LANDING_IMAGES } from "@/lib/landing-images";
import { WRAP } from "@/lib/landing-shared";

const MEALS = [
  { name: "Beef Pilau", time: "75 mins", cost: "KES 250–340", img: LANDING_IMAGES.pilau },
  { name: "Chapati & Beef Stew", time: "65 mins", cost: "KES 230–330", img: LANDING_IMAGES.chapatiMeat },
  { name: "Nyama Choma", time: "60 mins", cost: "KES 270–380", img: LANDING_IMAGES.nyamaChoma },
  { name: "Coconut Tilapia Stew", time: "40 mins", cost: "KES 250–360", img: LANDING_IMAGES.fishStew },
];

const FACTS = [
  { value: "110+", label: "Kenyan recipes" },
  { value: "KES 100–500", label: "Budget tiers" },
  { value: "7 days", label: "Meal planner" },
];

export function LandingHero() {
  const [index, setIndex] = useState(0);
  const meal = MEALS[index];

  return (
    <div className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-[#0F2E21] text-white">
      {/* Fixed hero background image */}
      <div className="absolute inset-0 -z-20">
        <Photo
          srcs={LANDING_IMAGES.hero}
          alt="PikaPlan hero"
          priority
          className="absolute inset-0 size-full object-cover"
        />
      </div>

      {/* Green shading keeps the text readable on any photo */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-[#0F2E21] via-[#0F2E21]/70 to-[#0F2E21]/20"
      />

      <div className={WRAP}>
        <div className="pb-8 pt-32 lg:pb-10">
          {/* Two lines on phones, one line on large screens */}
          <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl xl:text-6xl">
            <span className="block whitespace-nowrap lg:inline">Good food for </span>
            <span className="block whitespace-nowrap text-[#5CC08F] lg:inline">every shilling.</span>
          </h1>

          <div className="mt-6 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="max-w-md text-pretty text-base leading-7 text-white/85">
                Tell PikaPlan what you can spend. Get familiar Kenyan meals that fit, plan your week, shop smarter and
                cook step by step.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link
                  href="/signup"
                  className="group inline-flex h-13 items-center gap-4 rounded-full bg-white pl-7 pr-1.5 text-sm font-bold text-[#14432E] transition hover:bg-[#D8F3E4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Get started
                  <span className="flex size-10 items-center justify-center rounded-full bg-[#245C43] text-white">
                    <ArrowUpRight className="size-4 transition group-hover:rotate-45" />
                  </span>
                </Link>
                <a href="#how-it-works" className="text-sm font-semibold underline-offset-4 hover:underline">
                  See how it works
                </a>
              </div>
            </div>

            {/* Meal picker */}
            <div>
              <a href="#meals" className="group inline-flex items-center gap-2 text-sm font-semibold">
                <span>
                  {meal.name} · {meal.time} · <span className="text-[#F2C14E]">{meal.cost}</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 transition group-hover:rotate-45" />
              </a>
              <div className="mt-3 flex gap-3">
                {MEALS.map((m, i) => (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Show ${m.name}`}
                    aria-pressed={i === index}
                    className="relative size-16 overflow-hidden rounded-xl opacity-60 transition hover:opacity-100 focus-visible:outline-2 focus-visible:outline-white aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-white sm:size-20"
                  >
                    <Photo srcs={m.img} alt="" className="absolute inset-0 size-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/20 pt-6 sm:flex sm:gap-16">
            {FACTS.map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse">
                <dt className="text-xs text-white/70">{fact.label}</dt>
                <dd className="text-base font-extrabold sm:text-2xl">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}