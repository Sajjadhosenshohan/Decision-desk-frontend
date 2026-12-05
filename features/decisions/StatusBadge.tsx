import { Badge } from "@/components/ui/Badge";
import type { DecisionStatus } from "@/lib/types";
import { STATUS_META } from "./status";

export function StatusBadge({ status }: { status: DecisionStatus }) {
  const meta = STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
