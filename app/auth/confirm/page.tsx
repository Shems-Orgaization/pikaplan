"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, MailCheck, XCircle } from "lucide-react";
import type { AuthError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { MESSAGES, authErrorMessage } from "@/lib/messages";

function safeNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return "/dashboard";
  }
  return next;
}

function ConfirmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const ran = useRef(false);

  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as "signup" | "recovery" | "email_change" | null;
  const dest = safeNext(searchParams.get("next"));

  // Default Supabase link (?code=...) — verify automatically once.
  useEffect(() => {
    if (ran.current) return;
    if (code) {
      ran.current = true;
      setStatus("verifying");
      createClient()
        .auth.exchangeCodeForSession(code)
        .then(({ error: e }: { error: AuthError | null }) => {
          if (e) {
            setStatus("error");
            setError(authErrorMessage(e));
          } else {
            setStatus("success");
          }
        });
      return;
    }
    if (!tokenHash) {
      setStatus("error");
      setError(MESSAGES.auth.linkProblem);
    }
  }, [code, tokenHash]);

  // Manual confirm button (used later with custom SMTP + token_hash).
  async function confirm() {
    if (!tokenHash || !type) {
      setStatus("error");
      return setError(MESSAGES.auth.linkProblem);
    }
    setStatus("verifying");
    setError("");
    const { error: verifyError } = await createClient().auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (verifyError) {
      setStatus("error");
      return setError(authErrorMessage(verifyError));
    }
    setStatus("success");
  }

  // If this is a password recovery, go straight to reset-password.
  useEffect(() => {
    if (status === "success" && dest === "/reset-password") {
      router.replace("/reset-password");
    }
  }, [status, dest, router]);

  return (
    <main className="flex h-dvh items-center justify-center bg-background px-5 text-foreground">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent/15 text-accent">
          {status === "success" ? (
            <CheckCircle2 className="size-7" />
          ) : status === "error" ? (
            <XCircle className="size-7 text-destructive" />
          ) : (
            <MailCheck className="size-7" />
          )}
        </span>

        <h1 className="mt-4 font-serif text-2xl tracking-tight">
          {status === "success"
            ? "Email confirmed"
            : status === "error"
              ? "Link problem"
              : "Confirm your email"}
        </h1>

        {status === "error" ? (
          <>
            <p className="mt-2 text-sm text-destructive">{error}</p>
            <div className="mt-5 grid gap-2">
              <Link
                href="/login"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground hover:opacity-95"
              >
                Back to sign in
              </Link>
              <Link href="/signup" className="text-sm font-semibold text-accent hover:underline">
                Create a new account
              </Link>
            </div>
          </>
        ) : status === "success" ? (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              Your email is verified. You can sign in now, or go straight to your dashboard.
            </p>
            <div className="mt-5 grid gap-2">
              <button
                type="button"
                onClick={() => {
                  router.replace("/dashboard");
                  router.refresh();
                }}
                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground transition hover:opacity-95"
              >
                Go to dashboard
              </button>
              <Link
                href="/login"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border text-sm font-semibold hover:bg-secondary"
              >
                Sign in instead
              </Link>
            </div>
          </>
        ) : code ? (
          <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Confirming your email…
          </p>
        ) : (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              Click the button below to finish verifying your email address.
            </p>
            <button
              type="button"
              onClick={() => void confirm()}
              disabled={status === "verifying"}
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground transition hover:opacity-95 disabled:opacity-60"
            >
              {status === "verifying" && <Loader2 className="size-4 animate-spin" />}
              {status === "verifying" ? "Confirming…" : "Confirm email"}
            </button>
          </>
        )}
      </div>
    </main>
  );
}

export default function ConfirmPage() {
  return (
    <Suspense
      fallback={
        <main className="flex h-dvh items-center justify-center bg-background text-foreground">
          <Loader2 className="size-8 animate-spin text-accent" />
        </main>
      }
    >
      <ConfirmContent />
    </Suspense>
  );
}