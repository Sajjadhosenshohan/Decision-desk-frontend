"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Eye, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Feedback";
import { useAuth } from "@/features/auth/AuthProvider";
import { Sidebar } from "./Sidebar";

// Shown while a Super Admin looks into a tenant. Reads work, writes are refused by the server.
function WorkspaceBanner() {
  const router = useRouter();
  const { view, exitWorkspace } = useAuth();
  if (!view) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-proposed/30 bg-proposed-soft px-4 py-2 text-sm text-proposed sm:px-8">
      <Eye className="size-4 shrink-0" aria-hidden />
      <p className="flex-1">
        Viewing <strong>{view.name}</strong> ({view.plan} plan) as Super Admin. Read-only.
      </p>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          exitWorkspace();
          router.push("/admin/tenants");
        }}
      >
        Back to platform
      </Button>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (status === "anon") router.replace("/login");
  }, [status, router]);

  // Close the mobile menu after navigating
  useEffect(() => setMenuOpen(false), [pathname]);

  if (status !== "ready") return <Spinner />;

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto border-r border-line bg-paper transition-transform md:sticky md:top-0 md:h-dvh md:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar onNavigate={() => setMenuOpen(false)} />
      </aside>
      {menuOpen && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setMenuOpen(false)} />}

      <div className="flex min-w-0 flex-col">
        <header className="flex items-center justify-between border-b border-line px-4 py-3 md:hidden">
          <Link href="/" className="font-serif text-xl">
            DecisionDesk
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-lg p-2 text-muted hover:bg-sunken"
          >
            {menuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </header>
        <WorkspaceBanner />
        <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
