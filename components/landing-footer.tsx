// components/landing-footer.tsx
// Clean navigation footer. The Final CTA lives in landing-page.tsx above this.
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

import { NAV_LINKS, WRAP } from "@/lib/landing-shared";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

const heading =
  "text-xs font-bold uppercase tracking-[0.18em] text-primary-foreground/50";

const linkClass = `group inline-flex items-center gap-1 rounded text-sm font-medium text-primary-foreground/75 transition hover:text-highlight ${focus}`;

const underline =
  "relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-highlight after:transition-transform after:duration-300 group-hover:after:scale-x-100";

export function LandingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative isolate overflow-hidden bg-primary text-primary-foreground">
      {/* soft glow + faint dotted texture */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(50%_70%_at_85%_0%,color-mix(in_oklab,var(--highlight)_22%,transparent),transparent)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.05] bg-[radial-gradient(#fff_1px,transparent_1px)] bg-size-[22px_22px]"
      />

      <div
        className={`${WRAP} grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12 lg:py-16`}
      >
        {/* BRAND */}
        <div>
          <Link href="/" aria-label="PikaPlan home" className={`inline-block rounded-lg ${focus}`}>
            <img
              src="/logos/pikaplan-lockup-horizontal-dark-transparent.png"
              alt="PikaPlan"
              className="h-12 w-auto"
            />
          </Link>

          <p className="mt-4 font-serif text-xl italic text-highlight">
            Plan it. Shop it. Cook it.
          </p>

          <p className="mt-3 max-w-sm text-sm leading-6 text-primary-foreground/70">
            Real Kenyan meals, planned around the money you have today. Pick a budget,
            check your pantry, build your shopping list and cook step by step.
          </p>

          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-primary-foreground/80">
            <MapPin className="size-3.5 text-highlight" />
            Made in Nairobi, Kenya
          </p>
        </div>

        {/* PRODUCT */}
        <nav aria-label="Product">
          <p className={heading}>Product</p>
          <ul className="mt-4 grid gap-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={linkClass}>
                  <span className={underline}>{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* LEGAL */}
        <nav aria-label="Legal">
          <p className={heading}>Legal</p>
          <ul className="mt-4 grid gap-3">
            <li>
              <Link href="/privacy" className={linkClass}>
                <span className={underline}>Privacy Policy</span>
              </Link>
            </li>
            <li>
              <Link href="/terms" className={linkClass}>
                <span className={underline}>Terms of Use</span>
              </Link>
            </li>
          </ul>
        </nav>

        {/* COMPANY */}
        <div>
          <p className={heading}>Company</p>
          <ul className="mt-4 grid gap-3">
            <li>
              <a
                href="https://pixelontechnologies.com"
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                <span className={underline}>Pixelon Technologies</span>
                <ArrowUpRight aria-hidden className="size-3.5" />
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="border-t border-primary-foreground/10">
        <div
          className={`${WRAP} flex flex-col gap-2 py-5 text-xs text-primary-foreground/55 sm:flex-row sm:items-center sm:justify-between`}
        >
          <p>© {year} PikaPlan. All rights reserved.</p>
          <p>Meal costs are estimates at Nairobi prices and may vary by market and season.</p>
        </div>
      </div>
    </footer>
  );
}