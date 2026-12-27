// components/landing-phone.tsx
// Decorative phone matching the real PikaPlan dashboard (dark forest theme, quick actions, week strip, meal slots).
import {
  Bell,
  Calendar,
  Home,
  Search,
  ShoppingBag,
  Sparkles,
  Sunrise,
  Utensils,
} from "lucide-react";

const NAV = [
  { label: "Home", icon: Home, active: true },
  { label: "Explore", icon: Search, active: false },
  { label: "Planner", icon: Calendar, active: false },
  { label: "Shopping", icon: ShoppingBag, active: false },
  { label: "Meals", icon: Utensils, active: false },
];

const WEEK = [
  { label: "TODAY", day: "27", active: true },
  { label: "MON", day: "28", active: false },
  { label: "TUE", day: "29", active: false },
  { label: "WED", day: "30", active: false },
  { label: "THU", day: "31", active: false },
];

export function PhoneMockup() {
  return (
    <div
      aria-hidden
      className="relative mx-auto aspect-[9/19] w-full max-w-[270px] rounded-[2.6rem] border-[7px] border-[#050D09] bg-[#0B1711] shadow-2xl ring-1 ring-white/15"
    >
      {/* Dynamic island / notch */}
      <div className="absolute left-1/2 top-2 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-[#050D09]" />

      <div className="absolute inset-0 overflow-hidden rounded-[2.1rem] text-white">
        {/* status bar */}
        <div className="flex items-center justify-between px-5 pt-2.5 text-[9px] font-semibold text-white/80">
          <span>9:41</span>
          <span className="size-1.5 rounded-full bg-white/60" />
        </div>

        {/* top header */}
        <div className="mt-3 flex items-center justify-between px-4">
          <span className="font-serif text-[17px] font-semibold tracking-tight text-[#4CC38A]">
            PikaPlan
          </span>
          <div className="flex items-center gap-1.5">
            <span className="flex size-6 items-center justify-center rounded-full bg-[#4CC38A] text-[#0B1711]">
              <Sparkles className="size-3" />
            </span>
            <span className="flex size-6 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80">
              <Bell className="size-3" />
            </span>
            <span className="size-6 overflow-hidden rounded-full bg-[#2A7352] ring-1 ring-white/20">
              {/* tiny landscape/avatar placeholder */}
              <span className="flex size-full items-center justify-center bg-gradient-to-br from-[#E9B456] via-[#3FA06F] to-[#17402E] text-[8px] font-bold text-white">
                P
              </span>
            </span>
          </div>
        </div>

        {/* greeting */}
        <div className="mt-4 px-4">
          <p className="flex items-center gap-1 text-[8px] font-medium text-white/65">
            <Sunrise className="size-2.5 text-[#4CC38A]" />
            Good morning
          </p>
          <p className="mt-0.5 font-serif text-[19px] font-medium leading-tight tracking-tight text-white">
            Your week, planned.
          </p>
          <p className="mt-0.5 text-[8px] text-white/55">Plan your meals, then shop once.</p>
        </div>

        {/* quick action pills (2x2) */}
        <div className="mt-3 grid grid-cols-2 gap-1.5 px-4">
          <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[7.5px] font-semibold text-white/90">
            <Sparkles className="size-2.5 text-[#4CC38A]" />
            Plan my day
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[7.5px] font-semibold text-white/90">
            <Sparkles className="size-2.5 text-[#4CC38A]" />
            Plan my week
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-highlight px-2.5 py-1.5 text-[7.5px] font-bold text-highlight-foreground">
            <Sparkles className="size-2.5" />
            Surprise me
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-[#2F8F63] px-2.5 py-1.5 text-[7.5px] font-bold text-white">
            <Calendar className="size-2.5" />
            Open planner
          </span>
        </div>

        {/* week strip */}
        <div className="mt-3.5 flex gap-1.5 overflow-hidden px-4">
          {WEEK.map((d) => (
            <div
              key={d.label}
              className={`flex min-w-[42px] flex-1 flex-col items-center rounded-xl border py-1.5 ${
                d.active
                  ? "border-[#2F8F63] bg-[#2F8F63] text-white"
                  : "border-white/10 bg-white/[0.03] text-white/80"
              }`}
            >
              <span className="text-[5.5px] font-bold uppercase tracking-wider opacity-75">
                {d.label}
              </span>
              <span className="mt-0.5 font-serif text-[14px] leading-none">{d.day}</span>
            </div>
          ))}
        </div>

        {/* scroll hint bar */}
        <div className="mx-4 mt-1.5 h-[2px] w-1/2 rounded-full bg-white/25" />

        {/* day header */}
        <div className="mt-3 flex items-end justify-between px-4">
          <div>
            <p className="font-serif text-[12px] font-medium leading-tight text-white">
              Sunday, 27 December
            </p>
            <p className="mt-0.5 text-[7.5px] text-white/55">0 of 5 meals planned</p>
          </div>
          <span className="text-[8px] font-semibold text-[#4CC38A]">Edit plan &rsaquo;</span>
        </div>

        {/* breakfast slot */}
        <div className="mx-4 mt-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3 py-3 text-center">
          <span className="mx-auto flex size-6 items-center justify-center rounded-full bg-white/[0.05] text-[#4CC38A]">
            <Sunrise className="size-3" />
          </span>
          <p className="mt-1.5 text-[9px] font-bold text-white">Breakfast</p>
          <p className="mt-0.5 text-[7.5px] text-white/50">Nothing planned yet</p>
          <p className="mt-1.5 text-[8px] font-semibold text-[#4CC38A]">+ Add a meal</p>
        </div>

        {/* lunch slot (partially visible above bottom nav, like real screen) */}
        <div className="mx-4 mt-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3 pb-3 pt-3 text-center">
          <span className="mx-auto flex size-6 items-center justify-center rounded-full bg-white/[0.05] text-[#4CC38A]">
            <Utensils className="size-3" />
          </span>
          <p className="mt-1.5 text-[9px] font-bold text-white">Lunch</p>
        </div>

        {/* bottom nav */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-around border-t border-white/10 bg-[#07110C]/95 px-2 pb-3 pt-1.5 backdrop-blur">
          {NAV.map(({ label, icon: Icon, active }) => (
            <div
              key={label}
              className={`flex flex-col items-center gap-0.5 text-[6.5px] font-semibold ${
                active ? "text-white" : "text-white/45"
              }`}
            >
              <span
                className={`flex size-6 items-center justify-center rounded-full ${
                  active ? "bg-[#2F8F63] text-white" : ""
                }`}
              >
                <Icon className="size-3" />
              </span>
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}