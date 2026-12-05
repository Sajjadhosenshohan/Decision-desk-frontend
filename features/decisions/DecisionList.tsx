"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { WorkspaceGate } from "@/components/common/Gates";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorNotice, Spinner } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/features/auth/AuthProvider";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import type { DecisionStatus } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { decisionApi } from "./api";
import { DecisionForm } from "./DecisionForm";
import { ExportButton } from "./ExportButton";
import { StatusBadge } from "./StatusBadge";
import { STATUS_META, STATUS_ORDER } from "./status";

const FILTERS: { value: DecisionStatus | ""; label: string }[] = [
  { value: "", label: "All" },
  ...STATUS_ORDER.map((status) => ({ value: status, label: STATUS_META[status].label })),
];

function DecisionListContent() {
  const router = useRouter();
  const toast = useToast();
  const { readOnly, workspaceName } = useAuth();
  const [status, setStatus] = useState<DecisionStatus | "">("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);

  // Wait for a pause in typing before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, error, loading, reload } = useAsync(
    () => decisionApi.list({ page, status, q }),
    [page, status, q, workspaceName]
  );

  return (
    <>
      <PageHeader
        title="Decisions"
        description="What the team decided, why, and where it stands."
        actions={
          <>
            <ExportButton status={status} />
            {!readOnly && (
              <Button onClick={() => setCreating(true)}>
                <Plus className="size-4" aria-hidden /> New decision
              </Button>
            )}
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
          {FILTERS.map((filter) => (
            <button
              key={filter.value || "all"}
              type="button"
              aria-pressed={status === filter.value}
              onClick={() => {
                setStatus(filter.value);
                setPage(1);
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-sm transition-colors",
                status === filter.value ? "border-accent bg-accent-soft font-medium text-accent" : "border-line text-muted hover:text-ink"
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input
            type="search"
            aria-label="Search decisions by title"
            placeholder="Search titles"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {error && <ErrorNotice message={error} onRetry={reload} />}
      {loading && !data && <Spinner label="Loading decisions" />}

      {data && data.items.length === 0 && (
        <EmptyState
          title={q || status ? "No decisions match" : "No decisions yet"}
          action={
            !readOnly && !q && !status ? (
              <Button onClick={() => setCreating(true)}>Record the first decision</Button>
            ) : undefined
          }
        >
          {q || status ? "Try another status or search term." : "Record a decision so the team can find out later why it was made."}
        </EmptyState>
      )}

      {data && data.items.length > 0 && (
        <>
          <ul className={cn("space-y-3 transition-opacity", loading && "opacity-60")}>
            {data.items.map((decision) => (
              <li key={decision.id}>
                <Link
                  href={`/decisions/${decision.id}`}
                  className={cn(
                    "block rounded-xl border border-line border-l-4 bg-surface px-5 py-4 transition-shadow hover:shadow-md",
                    STATUS_META[decision.status].rule
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="font-serif text-xl leading-snug">{decision.title}</h2>
                    <StatusBadge status={decision.status} />
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm text-muted">{decision.outcome}</p>
                  <p className="mt-3 text-xs text-muted">
                    {decision.author.name} · {formatDate(decision.createdAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination meta={data.meta} onPage={setPage} />
        </>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Record a decision">
        <DecisionForm
          onCancel={() => setCreating(false)}
          onSaved={(decision) => {
            setCreating(false);
            toast.success("Decision recorded");
            router.push(`/decisions/${decision.id}`);
          }}
        />
      </Modal>
    </>
  );
}

export function DecisionList() {
  return (
    <WorkspaceGate>
      <DecisionListContent />
    </WorkspaceGate>
  );
}
