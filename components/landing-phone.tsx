// components/landing-phone.tsx
// Decorative phone that mirrors the real dashboard (week strip, planned meal, day balance, assistant button).
import { Calendar, Home, Search, ShoppingBag, Sparkles, Utensils } from "lucide-react";

import { Photo } from "@/components/landing-photo";
import { LANDING_IMAGES } from "@/lib/landing-images";

const NAV = [
  { label: "Home", icon: Home, active: true },
  { label: "Explore", icon: Search, active: false },
  { label: "Planner", icon: Calendar, active: false },
  { label: "Shopping", icon: ShoppingBag, active: false },
  { label: "Meals", icon: Utensils, active: false },
];

const WEEK = [
  { label: "Today", day: "12" },
  { label: "Fri", day: "13" },
  { label: "Sat", day: "14" },
  { label: "Sun", day: "15" },
  { label: "Mon", day: "16" },
];

export function PhoneMockup() {
  return (
    <div
      aria-hidden
      className="relative mx-auto aspect-[9/19] w-full max-w-[270px] rounded-[2.6rem] border-[7px] border-[#07120D] bg-[#0C1913] shadow-2xl ring-1 ring-white/20"
    >
      <div className="absolute left-1/2 top-2 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-[#07120D]" />

      <div className="absolute inset-0 overflow-hidden rounded-[2.1rem] text-white">
        {/* status bar */}
        <div className="flex items-center justify-between px-5 pt-2.5 text-[9px] font-semibold text-white/80">
          <span>9:41</span>
          <span className="size-1.5 rounded-full bg-white/60" />
        </div>

        {/* header */}
        <div className="mt-3 flex items-center justify-between px-4">
          <span className="font-serif text-lg font-semibold text-[#3FA06F]">Chakula</span>
          <div className="flex items-center gap-1.5">
            <span className="flex size-6 items-center justify-center rounded-full border border-white/15 bg-white/5">
              <Search className="size-3" />
            </span>
            <span className="flex size-6 items-center justify-center rounded-full bg-highlight text-highlight-foreground">
              <Sparkles className="size-3" />
            </span>
            <span className="flex size-6 items-center justify-center rounded-full bg-[#2A7352] text-[10px] font-bold">
              S
            </span>
          </div>
        </div>

        {/* title */}
        <p className="mt-4 px-4 font-serif text-[18px] leading-tight">Your week, planned.</p>
        <p className="mt-0.5 px-4 text-[8px] text-white/60">Plan your meals, then shop once.</p>

        {/* week strip */}
        <div className="mx-3 mt-3 flex gap-1.5">
          {WEEK.map((d, i) => (
            <div
              key={d.label}
              className={`flex flex-1 flex-col items-center rounded-xl border py-1.5 ${
                i === 0 ? "border-[#2A7352] bg-[#2A7352]" : "border-white/10 bg-white/5"
              }`}
            >
              <span className="text-[6px] font-semibold uppercase tracking-wider text-white/70">{d.label}</span>
              <span className="font-serif text-[13px] leading-none">{d.day}</span>
              <span className="mt-1 size-1 rounded-full bg-highlight" />
            </div>
          ))}
        </div>

        {/* planned meal */}
        <div className="mx-3 mt-3 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="relative aspect-16/9 bg-[#12302A]">
            <Photo srcs={LANDING_IMAGES.pilau} alt="" className="absolute inset-0 size-full object-cover" />
            <span className="absolute left-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[8px] font-semibold">
              Lunch
            </span>
            <span className="absolute right-2 top-2 rounded-full bg-highlight px-2 py-0.5 text-[8px] font-bold text-highlight-foreground">
              KES 250–340
            </span>
          </div>
          <div className="px-3 py-2">
            <p className="text-[10px] font-bold">Beef Pilau</p>
            <p className="text-[8px] text-white/60">75 min</p>
          </div>
        </div>

        {/* day balance */}
        <div className="mx-3 mt-2.5 rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="text-[7px] font-bold uppercase tracking-wider text-white/60">Day balance</p>
          <p className="mt-1 font-serif text-[18px] leading-none">KES 295</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[59%] rounded-full bg-highlight" />
          </div>
          <p className="mt-1.5 text-[7px] font-semibold text-white/70">KES 205 left of KES 500</p>
        </div>

        {/* bottom nav */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-around border-t border-white/10 bg-[#0A1510]/95 px-1 pb-3 pt-2 backdrop-blur">
          {NAV.map(({ label, icon: Icon, active }) => (
            <div
              key={label}
              className={`flex flex-col items-center gap-0.5 text-[7px] font-semibold ${
                active ? "text-white" : "text-white/50"
              }`}
            >
              <Icon className={`size-3.5 ${active ? "text-[#3FA06F]" : ""}`} />
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}