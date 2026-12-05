"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EmptyState, Spinner } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/features/auth/AuthProvider";

// Pages of one workspace. A Super Admin has no workspace until they open one from the Tenants page.
export function WorkspaceGate({ children }: { children: ReactNode }) {
  const { role, view } = useAuth();

  if (role === "SUPER_ADMIN" && !view) {
    return (
      <EmptyState
        title="Open a workspace first"
        action={
          <Link href="/admin/tenants">
            <Button>Go to tenants</Button>
          </Link>
        }
      >
        Workspace pages show one tenant's data. Pick a tenant and choose &quot;Open workspace&quot; to look at it read-only.
      </EmptyState>
    );
  }
  return <>{children}</>;
}

// Pages for the Super Admin only. Anyone else is sent back to their workspace.
export function PlatformGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { role, view } = useAuth();
  const allowed = role === "SUPER_ADMIN" && !view;

  useEffect(() => {
    if (!allowed) router.replace(role === "SUPER_ADMIN" ? "/admin/tenants" : "/decisions");
  }, [allowed, role, router]);

  return allowed ? <>{children}</> : <Spinner />;
}

// Pages for Tenant Admins (and a Super Admin looking in). Members are sent to the decision list.
export function TeamGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { canManageTeam, view } = useAuth();
  const allowed = canManageTeam || view !== null;

  useEffect(() => {
    if (!allowed) router.replace("/decisions");
  }, [allowed, router]);

  return allowed ? <>{children}</> : <Spinner />;
}
