"use client";

import { PageHeader } from "@/components/common/PageHeader";
import { WorkspaceGate } from "@/components/common/Gates";
import { LockedFeature } from "@/components/common/LockedFeature";
import { ErrorNotice, Spinner } from "@/components/ui/Feedback";
import { useAuth } from "@/features/auth/AuthProvider";
import { STATUS_META, STATUS_ORDER } from "@/features/decisions/status";
import { apiData } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatMonthKey } from "@/lib/format";
import type { DecisionStatus } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

interface InsightSummary {
  total: number;
  byStatus: Record<DecisionStatus, number>;
  perMonth: { month: string; count: number }[];
}

const BAR_COLOR: Record<DecisionStatus, string> = {
  PROPOSED: "bg-proposed",
  ACCEPTED: "bg-accepted",
  REJECTED: "bg-rejected",
  SUPERSEDED: "bg-superseded",
};

function InsightsContent() {
  const { workspaceName } = useAuth();
  const { data, error, loading, reload } = useAsync(() => apiData<InsightSummary>("/insights/summary"), [workspaceName]);

  if (loading && !data) return <Spinner label="Loading insights" />;
  if (error || !data) return <ErrorNotice message={error ?? "No data"} onRetry={reload} />;

  const peak = Math.max(1, ...data.perMonth.map((month) => month.count));

  return (
    <div className="space-y-10">
      <section aria-labelledby="status-heading">
        <h2 id="status-heading" className="sr-only">
          Decisions by status
        </h2>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <div className="rounded-xl border border-line bg-surface p-4">
            <dt className="text-sm text-muted">Total</dt>
            <dd className="mt-1 font-serif text-4xl">{data.total}</dd>
          </div>
          {STATUS_ORDER.map((status) => (
            <div key={status} className={cn("rounded-xl border border-line border-l-4 bg-surface p-4", STATUS_META[status].rule)}>
              <dt className="text-sm text-muted">{STATUS_META[status].label}</dt>
              <dd className="mt-1 font-serif text-4xl">{data.byStatus[status]}</dd>
            </div>
          ))}
        </dl>

        {data.total > 0 && (
          <div className="mt-4">
            <div className="flex h-3 overflow-hidden rounded-full bg-sunken" role="img" aria-label="Share of decisions by status">
              {STATUS_ORDER.map((status) => (
                <div key={status} className={BAR_COLOR[status]} style={{ width: `${(data.byStatus[status] / data.total) * 100}%` }} />
              ))}
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="month-heading">
        <h2 id="month-heading" className="font-serif text-2xl">
          Decisions recorded per month
        </h2>
        <div className="mt-4 rounded-xl border border-line bg-surface p-5">
          <ul className="flex h-48 items-end gap-3 sm:gap-6">
            {data.perMonth.map((month) => (
              <li key={month.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-sm font-medium">{month.count}</span>
                <div
                  className="w-full max-w-14 rounded-t-md bg-accent"
                  style={{ height: `${Math.max(month.count > 0 ? 6 : 2, (month.count / peak) * 100)}%`, opacity: month.count > 0 ? 1 : 0.25 }}
                />
                <span className="text-xs text-muted">{formatMonthKey(month.month)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export function InsightsView() {
  const { hasFeature } = useAuth();

  return (
    <WorkspaceGate>
      <PageHeader title="Insights" description="How the team's decisions are spread across status and time." />
      {hasFeature("insights") ? (
        <InsightsContent />
      ) : (
        <LockedFeature feature="insights">See how many decisions are proposed, accepted or rejected, and how many the team records each month.</LockedFeature>
      )}
    </WorkspaceGate>
  );
}
