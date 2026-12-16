"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { MESSAGES, authErrorMessage } from "@/lib/messages";
import { AuthShell, TextField, FormMessage, SubmitButton } from "@/components/auth-shell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    setLoading(false);

    if (error) {
      setError(authErrorMessage(error));
    } else {
      setMessage(MESSAGES.auth.forgotPasswordSuccess);
    }
  }

  return (
    <AuthShell
      variant="login"
      headline="Reset your password"
      text="Enter the email you used to sign up. We’ll send a secure link so you can choose a new password."
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">Account recovery</p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl">Forgot your password?</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            We’ll email you a one-time link. It expires quickly for security.
          </p>
        </div>

        <TextField
          id="email"
          label="Email address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="you@example.com"
        />

        {error && <FormMessage kind="error">{error}</FormMessage>}
        {message && <FormMessage kind="success">{message}</FormMessage>}

        <SubmitButton loading={loading} loadingText="Sending…">
          Send reset link
        </SubmitButton>

        <p className="text-center text-sm">
          <Link href="/login" className="font-semibold text-accent hover:underline">
            Back to sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}