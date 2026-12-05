"use client";

import { useState } from "react";
import { Lock, ThumbsDown, ThumbsUp } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/features/auth/AuthProvider";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";
import { decisionApi } from "./api";
import type { VoteSummary } from "./types";

// Voting belongs to the Pro and Enterprise plans. On Free this renders a small locked note instead.
export function VotePanel({ decisionId }: { decisionId: string }) {
  const { hasFeature, readOnly, planName } = useAuth();
  const enabled = hasFeature("voting");

  if (!enabled) {
    return (
      <section className="rounded-xl border border-dashed border-line p-4 text-sm text-muted">
        <p className="flex items-center gap-2 font-medium text-ink">
          <Lock className="size-4" aria-hidden /> Voting
        </p>
        <p className="mt-1">Not included in the {planName ?? "current"} plan.</p>
      </section>
    );
  }
  return <VotePanelLive decisionId={decisionId} readOnly={readOnly} />;
}

function VotePanelLive({ decisionId, readOnly }: { decisionId: string; readOnly: boolean }) {
  const toast = useToast();
  const { data, error, setData } = useAsync(() => decisionApi.votes(decisionId), [decisionId]);
  const [busy, setBusy] = useState(false);

  const cast = async (value: "UP" | "DOWN") => {
    setBusy(true);
    try {
      // Choosing the same side again takes the vote back
      const next: VoteSummary = data?.myVote === value ? await decisionApi.removeVote(decisionId) : await decisionApi.vote(decisionId, value);
      setData(next);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const choice = (value: "UP" | "DOWN", label: string, Icon: typeof ThumbsUp, count: number) => (
    <button
      type="button"
      disabled={busy || readOnly}
      aria-pressed={data?.myVote === value}
      onClick={() => cast(value)}
      className={cn(
        "flex flex-1 flex-col items-center gap-1 rounded-xl border px-3 py-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        data?.myVote === value ? "border-accent bg-accent-soft text-accent" : "border-line hover:bg-sunken"
      )}
    >
      <Icon className="size-5" aria-hidden />
      <span className="font-medium">{count}</span>
      <span className="sr-only">{label}</span>
    </button>
  );

  return (
    <section aria-labelledby="votes-heading" className="rounded-xl border border-line bg-surface p-4">
      <h2 id="votes-heading" className="text-sm font-medium">
        Team vote
      </h2>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
      <div className="mt-3 flex gap-2">
        {choice("UP", "Vote in favour", ThumbsUp, data?.up ?? 0)}
        {choice("DOWN", "Vote against", ThumbsDown, data?.down ?? 0)}
      </div>
      <p className="mt-3 text-xs text-muted">
        {readOnly ? "Read-only view." : data?.myVote ? "Select your vote again to take it back." : "One vote per person."}
      </p>
    </section>
  );
}
