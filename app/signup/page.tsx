"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";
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
  authFormCompactClass,
} from "@/components/auth-shell";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) return setError("Please enter your full name.");
    if (password.length < 8) return setError(MESSAGES.auth.passwordTooShort);
    if (password !== confirm) return setError(MESSAGES.auth.passwordMismatch);

    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (cleanPhone && !/^\+?[0-9]{9,15}$/.test(cleanPhone)) {
      return setError("Enter a valid phone number like 0712345678, or leave it empty.");
    }

    setLoading(true);
    const { data, error: authError } = await createClient().auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=/dashboard`,
        data: {
          display_name: name.trim(),
          ...(cleanPhone ? { phone_number: cleanPhone } : {}),
        },
      },
    });
    setLoading(false);

    if (authError) return setError(authErrorMessage(authError));

    // Supabase hides existing accounts: no error, but identities comes back empty.
    if (data.user && (data.user.identities?.length ?? 0) === 0) {
      return setError(MESSAGES.auth.accountExists);
    }

    // Confirm email OFF: a session comes back immediately.
    if (data.session) {
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    setSentTo(email.trim());
  }

  async function resend() {
    if (!sentTo || resending) return;
    setResending(true);
    setError("");
    setNote("");
    const { error: e } = await createClient().auth.resend({ type: "signup", email: sentTo });
    setResending(false);
    if (e) setError(authErrorMessage(e));
    else setNote("Sent again. Check your inbox.");
  }

  return (
    <AuthShell
      variant="signup"
      compact
      headline="Make meals yours."
      text="Create an account to keep your pantry, plans and favourites synced across every device."
    >
      {sentTo ? (
        <div className="text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <MailCheck className="size-7" />
          </span>
          <h1 className="mt-5 font-serif text-3xl tracking-tight">Check your email</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            We sent a confirmation link to <strong className="text-foreground">{sentTo}</strong>. Click it to activate your account. It can take a minute, so check spam too.
          </p>
          <div className="mt-5 grid gap-3">
            {error && <FormMessage kind="error">{error}</FormMessage>}
            {note && <FormMessage kind="success">{note}</FormMessage>}
            <button
              type="button"
              onClick={() => void resend()}
              disabled={resending}
              className="h-11 rounded-xl border border-border text-sm font-semibold transition hover:bg-secondary disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {resending ? "Sending…" : "Resend email"}
            </button>
            <Link href="/login" className="text-sm font-semibold text-accent hover:underline">Back to sign in</Link>
          </div>
        </div>
      ) : (
        <>
          <AuthHeading title="Create your account" subtitle="It takes a minute." />

          <form onSubmit={submit} className={authFormCompactClass}>
            <GoogleButton label="Sign up with Google" onError={setError} />
            <TextField id="name" label="Full name" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" />
            <TextField id="email" label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
            <TextField id="phone" label="Phone (optional)" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="0712 345 678" />
            <PasswordField id="password" label="Password" value={password} onChange={setPassword} autoComplete="new-password" hint="At least 8 characters" />
            <PasswordField id="confirm" label="Confirm password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
            {error && <FormMessage kind="error">{error}</FormMessage>}
            <SubmitButton loading={loading} loadingText="Creating account…">Create account</SubmitButton>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground [@media(max-height:900px)]:mt-3">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-accent hover:underline">Sign in</Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}