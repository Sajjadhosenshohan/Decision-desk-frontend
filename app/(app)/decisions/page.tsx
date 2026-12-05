import type { Metadata } from "next";
import { DecisionList } from "@/features/decisions/DecisionList";

export const metadata: Metadata = { title: "Decisions" };

export default function DecisionsPage() {
  return <DecisionList />;
}
