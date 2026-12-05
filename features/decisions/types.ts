import type { DecisionStatus } from "@/lib/types";

export interface Decision {
  id: string;
  title: string;
  context: string;
  outcome: string;
  status: DecisionStatus;
  createdAt: string;
  updatedAt: string;
  author: { id: string; name: string };
}

export type DecisionInput = { title: string; context: string; outcome: string };

export interface VoteSummary {
  up: number;
  down: number;
  score: number;
  myVote: "UP" | "DOWN" | null;
}
