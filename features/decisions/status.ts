import type { DecisionStatus } from "@/lib/types";

type StatusMeta = { label: string; tone: "proposed" | "accepted" | "rejected" | "superseded"; rule: string };

export const STATUS_META: Record<DecisionStatus, StatusMeta> = {
  PROPOSED: { label: "Proposed", tone: "proposed", rule: "border-l-proposed" },
  ACCEPTED: { label: "Accepted", tone: "accepted", rule: "border-l-accepted" },
  REJECTED: { label: "Rejected", tone: "rejected", rule: "border-l-rejected" },
  SUPERSEDED: { label: "Superseded", tone: "superseded", rule: "border-l-superseded" },
};

export const STATUS_ORDER: DecisionStatus[] = ["PROPOSED", "ACCEPTED", "REJECTED", "SUPERSEDED"];

// Mirror of the backend rules (Backend/src/app/modules/decision/decision.constants.ts).
// The server is the authority: this only decides which buttons to show.
export const NEXT_STATUS: Record<DecisionStatus, { to: DecisionStatus; action: string }[]> = {
  PROPOSED: [
    { to: "ACCEPTED", action: "Accept" },
    { to: "REJECTED", action: "Reject" },
  ],
  ACCEPTED: [{ to: "SUPERSEDED", action: "Mark superseded" }],
  REJECTED: [{ to: "PROPOSED", action: "Reopen" }],
  SUPERSEDED: [],
};
