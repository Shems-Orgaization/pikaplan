"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { Photo } from "@/components/landing-photo";
import { createClient } from "@/lib/supabase/client";
import { LANDING_IMAGES } from "@/lib/landing-images";

/*
  Layout rules
  - The page itself never scrolls: <main> is exactly one dynamic viewport tall.
  - The form area is centred when it fits. On very short screens it scrolls
    inside its own region (header stays put) so nothing is ever cut off.
  - Pages with many fields (signup) pass `compact` to AuthShell: below 900px of
    height their spacing and field heights tighten so everything still fits.
    Short forms (login) keep the roomy default sizing.
*/

const inputBase =
  "h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none transition placeholder:text-muted-foreground/70 focus:border-accent focus:ring-2 focus:ring-accent/20";
const inputCompact = "[@media(max-height:900px)]:h-10";
const labelCompact = "mb-1 [@media(max-height:900px)]:text-[13px] [@media(max-height:900px)]:leading-4";
const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const ringOnGreen =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#17402E]";

/** className for the <form> on short auth pages (login): roomy, evenly spaced. */
export const authFormClass = "mt-6 grid gap-4";

/** className for the <form> on long auth pages (signup): tightens on short screens. Use with <AuthShell compact>. */
export const authFormCompactClass =
  "mt-4 grid gap-3.5 [@media(max-height:900px)]:mt-3 [@media(max-height:900px)]:gap-2.5";

const CompactContext = createContext(false);
const useCompact = () => useContext(CompactContext);

// ---------- Brand panel (desktop only) ----------

const ART: Record<"login" | "signup", { photo: keyof typeof LANDING_IMAGES; alt: string }> = {
  login: { photo: "pilau", alt: "Beef pilau, spiced rice with tender beef" },
  signup: { photo: "nyamaChoma", alt: "Charcoal-grilled beef with kachumbari" },
};

function BrandPanel({
  variant,
  headline,
  text,
}: {
  variant: "login" | "signup";
  headline: string;
  text: string;
}) {
  const art = ART[variant];

  return (
    <aside className="hidden p-4 lg:block lg:h-dvh">
      <div className="relative isolate flex h-full flex-col justify-between overflow-hidden rounded-[2rem] bg-[#0F2E21] p-8 text-white xl:p-10">
        <Photo
          srcs={LANDING_IMAGES[art.photo]}
          alt={art.alt}
          className="absolute inset-0 -z-20 size-full object-cover object-center"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-b from-[#1F5A40]/30 via-[#12301F]/40 to-[#0B2218]/95"
        />

        <Link href="/" aria-label="PikaPlan home" className={`-ml-2 w-fit rounded-xl ${ringOnGreen}`}>
          <img
            src="/logos/pikaplan-lockup-horizontal-dark-transparent.png"
            alt="PikaPlan"
            className="h-12 w-auto"
          />
        </Link>

        <div>
          <h2 className="max-w-md font-serif text-4xl leading-[1.08] tracking-tight xl:text-5xl">{headline}</h2>
          <p className="mt-3 max-w-md leading-7 text-white/80">{text}</p>
        </div>
      </div>
    </aside>
  );
}

// ---------- Mobile splash (optional, login only) ----------

const SPLASH_KEY = "pikaplan:auth-splash-seen";
const SPLASH_MS = 2500;
const FADE_MS = 400;

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Brand splash for small screens. Shows once per browser session, can be
 * skipped with a tap, and sits on top of the real page, so the form is already
 * loaded underneath when it fades away.
 */
function MobileSplash() {
  const [phase, setPhase] = useState<"show" | "leaving" | "gone">("show");

  // Already seen in this session? Remove it before the first paint.
  useIsoLayoutEffect(() => {
    try {
      if (sessionStorage.getItem(SPLASH_KEY)) setPhase("gone");
    } catch {
      /* storage blocked: just show the splash this time */
    }
  }, []);

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      /* ignore */
    }
    setPhase((p) => (p === "show" ? "leaving" : p));
  }, []);

  useEffect(() => {
    if (phase === "show") {
      const t = window.setTimeout(dismiss, SPLASH_MS);
      return () => window.clearTimeout(t);
    }
    if (phase === "leaving") {
      const t = window.setTimeout(() => setPhase("gone"), FADE_MS);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [phase, dismiss]);

  if (phase === "gone") return null;

  return (
    <button
      type="button"
      onClick={dismiss}
      aria-label="Continue to sign in"
      className={`fixed inset-0 z-50 flex h-dvh w-full flex-col items-center bg-linear-to-b from-[#1F5A40] to-[#0F2E21] px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)] text-white transition-opacity duration-[400ms] motion-reduce:transition-none lg:hidden ${ringOnGreen} ${
        phase === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <span className="flex flex-1 items-center justify-center">
        <img
          src="/logos/icon-192.png"
          alt=""
          aria-hidden
          className="size-28 rounded-[1.75rem] shadow-2xl ring-1 ring-white/15"
        />
      </span>
      <span className="font-serif text-2xl tracking-tight">PikaPlan</span>
    </button>
  );
}

// ---------- Shell ----------

export function AuthShell({
  variant,
  headline,
  text,
  children,
  splash = false,
  compact = false,
}: {
  variant: "login" | "signup";
  headline: string;
  text: string;
  children: ReactNode;
  /** Show the brand splash on small screens (once per session). */
  splash?: boolean;
  /** Tighten spacing and field heights on short screens (for long forms like signup). */
  compact?: boolean;
}) {
  return (
    <CompactContext.Provider value={compact}>
      {splash && <MobileSplash />}

      <main className="h-dvh overflow-hidden bg-background text-foreground lg:grid lg:grid-cols-[1.05fr_1fr]">
        <BrandPanel variant={variant} headline={headline} text={text} />

        <section
          className={`flex h-dvh min-w-0 flex-col px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-10 lg:px-12 ${
            compact
              ? "[@media(max-height:900px)]:pb-[max(0.5rem,env(safe-area-inset-bottom))] [@media(max-height:900px)]:pt-[max(0.5rem,env(safe-area-inset-top))]"
              : ""
          }`}
        >
          <header className="flex shrink-0 items-center justify-between">
            <Link
              href="/"
              className={`-ml-3 inline-flex h-10 items-center ${compact ? "[@media(max-height:900px)]:h-9" : ""} gap-2 rounded-full px-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground ${ring}`}
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to home
            </Link>
            <Link href="/" aria-label="PikaPlan home" className={`flex items-center rounded-lg lg:hidden ${ring}`}>
              <img
                src="/logos/pikaplan-lockup-horizontal-light-transparent.png"
                alt="PikaPlan"
                className="h-8 w-auto"
              />
            </Link>
          </header>

          {/* m-auto centres the form when it fits and falls back to top-aligned scrolling when it doesn't */}
          <div className="-mx-1 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-1">
            <div className={`m-auto w-full max-w-sm py-4 ${compact ? "[@media(max-height:900px)]:py-1" : ""}`}>{children}</div>
          </div>
        </section>
      </main>
    </CompactContext.Provider>
  );
}

// ---------- Heading ----------

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  const compact = useCompact();
  return (
    <div>
      <h1 className={`font-serif text-3xl tracking-tight ${compact ? "[@media(max-height:900px)]:text-2xl" : ""}`}>
        {title}
      </h1>
      {subtitle && (
        <p className={`text-sm text-muted-foreground ${compact ? "mt-1.5 [@media(max-height:900px)]:hidden" : "mt-2"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

// ---------- Form fields ----------

export function TextField({
  id,
  label,
  ...props
}: { id: string; label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const compact = useCompact();
  return (
    <div>
      <label htmlFor={id} className={`block text-sm font-semibold ${compact ? labelCompact : "mb-1.5"}`}>
        {label}
      </label>
      <input id={id} {...props} className={`${inputBase} ${compact ? inputCompact : ""}`} />
    </div>
  );
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  hint,
  labelAction,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  hint?: string;
  /** Optional element shown on the right of the label row, e.g. a "Forgot password?" link. */
  labelAction?: ReactNode;
}) {
  const [show, setShow] = useState(false);
  const compact = useCompact();
  return (
    <div>
      <div className={`flex items-baseline justify-between gap-3 ${compact ? "mb-1" : "mb-1.5"}`}>
        <label
          htmlFor={id}
          className={`text-sm font-semibold ${compact ? "[@media(max-height:900px)]:text-[13px] [@media(max-height:900px)]:leading-4" : ""}`}
        >
          {label}
        </label>
        {labelAction ??
          (hint && (
            <span id={`${id}-hint`} className="text-xs text-muted-foreground">
              {hint}
            </span>
          ))}
      </div>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-describedby={hint && !labelAction ? `${id}-hint` : undefined}
          className={`${inputBase} pr-12 ${compact ? inputCompact : ""}`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          className={`absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground ${ring}`}
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </div>
  );
}

export function FormMessage({ kind, children }: { kind: "error" | "success" | "info"; children: ReactNode }) {
  const compact = useCompact();
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-xl border text-sm ${
        compact
          ? "px-3.5 py-2.5 [@media(max-height:900px)]:py-2 [@media(max-height:900px)]:text-[13px] [@media(max-height:900px)]:leading-snug"
          : "px-4 py-3"
      } ${
        kind === "error"
          ? "border-destructive/30 bg-destructive/5 text-destructive"
          : kind === "info"
            ? "border-border bg-secondary text-foreground"
            : "border-accent/30 bg-accent/5 text-foreground"
      }`}
    >
      {children}
    </p>
  );
}

export function SubmitButton({
  loading,
  loadingText,
  children,
}: {
  loading: boolean;
  loadingText: string;
  children: ReactNode;
}) {
  const compact = useCompact();
  return (
    <button
      type="submit"
      disabled={loading}
      className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground transition hover:opacity-95 disabled:opacity-60 ${compact ? "[@media(max-height:900px)]:h-11" : ""} ${ring} focus-visible:ring-offset-2 focus-visible:ring-offset-background`}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {loading ? loadingText : children}
    </button>
  );
}

// ---------- Optional Google helper (logic unchanged) ----------

export const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

export function GoogleButton({
  label,
  onError,
}: {
  label: string;
  onError: (message: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const compact = useCompact();
  if (!googleEnabled) return null;

  async function start() {
    setLoading(true);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/dashboard` },
    });
    if (error) {
      setLoading(false);
      onError("Google sign-in is not available right now. Please use your email.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={start}
        disabled={loading}
        className={`inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-border bg-background px-6 text-sm font-semibold transition hover:bg-secondary disabled:opacity-60 ${compact ? "[@media(max-height:900px)]:h-10" : ""} ${ring}`}
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <svg viewBox="0 0 48 48" aria-hidden className="size-5">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
        )}
        {loading ? "Opening Google…" : label}
      </button>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
    </>
  );
}