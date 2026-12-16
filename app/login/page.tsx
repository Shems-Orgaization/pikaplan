"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MESSAGES, authErrorMessage } from "@/lib/messages";
import {
  AuthHeading,
  AuthShell,
  FormMessage,
  GoogleButton,
  PasswordField,
  SubmitButton,
  TextField,
  authFormClass,
} from "@/components/auth-shell";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const reason = searchParams.get("reason");
    if (reason === "idle") setNotice(MESSAGES.auth.signOutIdle);
    else if (reason === "expired") setNotice(MESSAGES.auth.sessionExpired);
    else if (searchParams.get("error") === "auth") setNotice(MESSAGES.auth.linkProblem);

    // Strip stale query params so switching back to this tab later doesn't
    // keep showing "We couldn't finish that link".
    if (searchParams.toString()) {
      router.replace("/login");
    }
  }, [searchParams, router]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    setUnconfirmed(false);
    setLoading(true);
    const { error: authError } = await createClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (authError) {
      setUnconfirmed(authError.code === "email_not_confirmed");
      return setError(authErrorMessage(authError));
    }

    const next = searchParams.get("next");
    const dest =
      next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
        ? next
        : "/dashboard";
    router.replace(dest === "/" ? "/dashboard" : dest);
    router.refresh();
  }

  async function resend() {
    const { error: e } = await createClient().auth.resend({ type: "signup", email: email.trim() });
    if (e) setError(authErrorMessage(e));
    else {
      setError("");
      setNotice("Confirmation email sent. Check your inbox.");
    }
  }

  return (
    <>
      <AuthHeading title="Welcome back" subtitle="Sign in to your PikaPlan account." />

      <form onSubmit={submit} className={authFormClass}>
        {notice && <FormMessage kind="info">{notice}</FormMessage>}
        <GoogleButton label="Continue with Google" onError={setError} />
        <TextField id="email" label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          labelAction={
            <Link href="/forgot-password" className="text-sm font-semibold text-accent hover:underline">
              Forgot password?
            </Link>
          }
        />
        {error && <FormMessage kind="error">{error}</FormMessage>}
        {unconfirmed && (
          <button
            type="button"
            onClick={() => void resend()}
            className="text-sm font-semibold text-accent hover:underline"
          >
            Resend confirmation email
          </button>
        )}
        <SubmitButton loading={loading} loadingText="Signing in…">Sign in</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-accent hover:underline">Create account</Link>
      </p>
    </>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      variant="login"
      splash
      headline="Welcome back to your kitchen."
      text="Sign in to pick up your meals, pantry and plans right where you left off."
    >
      <Suspense fallback={<div className="flex h-64 items-center justify-center"><Loader2 className="size-8 animate-spin text-accent" /></div>}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}