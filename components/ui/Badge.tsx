import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "accent" | "proposed" | "accepted" | "rejected" | "superseded";

const tones: Record<Tone, string> = {
  neutral: "bg-sunken text-muted",
  accent: "bg-accent-soft text-accent",
  proposed: "bg-proposed-soft text-proposed",
  accepted: "bg-accepted-soft text-accepted",
  rejected: "bg-rejected-soft text-rejected",
  superseded: "bg-superseded-soft text-superseded",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}
