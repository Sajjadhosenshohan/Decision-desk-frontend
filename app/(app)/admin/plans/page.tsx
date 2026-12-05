import type { Metadata } from "next";
import { PlanMatrix } from "@/features/admin/PlanMatrix";

export const metadata: Metadata = { title: "Plans and features" };

export default function PlansPage() {
  return <PlanMatrix />;
}
