"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { errorMessage } from "@/lib/format";
import { homePathFor, useAuth } from "./AuthProvider";
import { DEMO_ACCOUNTS, SHOW_DEMO_ACCOUNTS } from "./demoAccounts";

export function LoginForm() {
  const router = useRouter();
  const { status, role, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // Already signed in: go straight to the right home page
  useEffect(() => {
    if (status === "ready") router.replace(homePathFor(role));
  }, [status, role, router]);

  const signIn = async (nextEmail: string, nextPassword: string, busyKey: string) => {
    setError(null);
    setBusy(busyKey);
    try {
      const profile = await login(nextEmail, nextPassword);
      router.replace(homePathFor(profile.user.role));
    } catch (err) {
      setError(errorMessage(err));
      setBusy(null);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void signIn(email.trim(), password, "form");
  };

  return (
    <div className="w-full max-w-md">
      <h1 className="font-serif text-4xl">Sign in</h1>
      <p className="mt-2 text-muted">Use the email and password for your workspace.</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        <Field label="Email" id="email">
          <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Password" id="password">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>
        {error && (
          <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" loading={busy === "form"} disabled={!email || !password}>
          Sign in
        </Button>
      </form>

      {SHOW_DEMO_ACCOUNTS && (
        <section aria-labelledby="demo-heading" className="mt-10">
          <h2 id="demo-heading" className="text-sm font-medium text-muted">
            Try a demo account
          </h2>
          <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.email}>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => signIn(account.email, account.password, account.email)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-sunken disabled:opacity-60"
                >
                  <span>
                    <span className="block text-sm font-medium">{account.title}</span>
                    <span className="block text-xs text-muted">{account.detail}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
