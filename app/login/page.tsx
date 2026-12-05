import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-accent p-12 text-accent-ink lg:flex">
        <p className="font-serif text-2xl">DecisionDesk</p>
        <div>
          <p className="font-serif text-6xl leading-[1.05]">Write down why.</p>
          <p className="mt-6 max-w-sm text-lg opacity-85">
            A shared record of what your team decided, who decided it, and whether it still stands.
          </p>
        </div>
        <ul className="space-y-1 text-sm opacity-80">
          <li>Every workspace is private to its team.</li>
          <li>Features follow your plan, switched on by the platform admin.</li>
        </ul>
      </aside>
      <div className="flex items-center justify-center px-6 py-12">
        <LoginForm />
      </div>
    </main>
  );
}
