"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { FEATURE_LABELS, type FeatureKey } from "@/lib/types";

// Shown instead of a module the workspace's plan does not include
export function LockedFeature({ feature, children }: { feature: FeatureKey; children: string }) {
  const { planName, view } = useAuth();

  return (
    <section className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-sunken text-muted">
        <Lock className="size-5" aria-hidden />
      </span>
      <h2 className="mt-4 font-serif text-2xl">
        {FEATURE_LABELS[feature]} is not in the {planName ?? "current"} plan
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{children}</p>
      <p className="mt-4 text-sm text-muted">
        {view ? (
          <>
            You can turn it on for this plan under{" "}
            <Link href="/admin/plans" className="font-medium text-accent underline underline-offset-2">
              Plans and features
            </Link>
            .
          </>
        ) : (
          "Ask your platform administrator to move the workspace to a plan that includes it."
        )}
      </p>
    </section>
  );
}
