"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Lock, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/features/auth/AuthProvider";
import { cn } from "@/lib/cn";
import { getNavItems } from "./nav";

const ROLE_LABEL = { SUPER_ADMIN: "Super Admin", TENANT_ADMIN: "Workspace admin", MEMBER: "Member" } as const;

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { me, role, view, workspaceName, planName, hasFeature, canManageTeam, logout } = useAuth();

  const items = getNavItems({ role, inWorkspace: view !== null, canSeeTeam: canManageTeam || view !== null });

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-2 pt-2">
        <Link href="/" className="font-serif text-2xl">
          DecisionDesk
        </Link>
        {workspaceName && (
          <div className="mt-3 rounded-xl border border-line bg-surface p-3">
            <p className="truncate text-sm font-medium">{workspaceName}</p>
            {planName && (
              <Badge tone="accent" className="mt-1.5">
                {planName} plan
              </Badge>
            )}
          </div>
        )}
        {role === "SUPER_ADMIN" && !view && <p className="mt-2 text-xs uppercase tracking-wider text-muted">Platform</p>}
      </div>

      <nav aria-label="Main" className="flex-1 space-y-1">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const locked = item.feature ? !hasFeature(item.feature) : false;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-accent-soft text-accent" : "text-muted hover:bg-sunken hover:text-ink"
              )}
            >
              <item.icon className="size-4" aria-hidden />
              <span className="flex-1">{item.label}</span>
              {locked && (
                <>
                  <Lock className="size-3.5" aria-hidden />
                  <span className="sr-only">Not in your plan</span>
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {me && (
        <div className="border-t border-line px-2 pt-4">
          <p className="truncate text-sm font-medium">{me.user.name}</p>
          <p className="truncate text-xs text-muted">{me.user.email}</p>
          <p className="mt-0.5 text-xs text-muted">{role ? ROLE_LABEL[role] : ""}</p>
          <button
            type="button"
            onClick={() => {
              logout();
              router.replace("/login");
            }}
            className="mt-3 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"
          >
            <LogOut className="size-4" aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
