"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { WorkspaceGate } from "@/components/common/Gates";
import { Button } from "@/components/ui/Button";
import { ErrorNotice, Spinner } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/features/auth/AuthProvider";
import { formatDate, errorMessage } from "@/lib/format";
import type { DecisionStatus } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { decisionApi } from "./api";
import { DecisionForm } from "./DecisionForm";
import { StatusBadge } from "./StatusBadge";
import { NEXT_STATUS } from "./status";
import { VotePanel } from "./VotePanel";

function DecisionDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const { me, role, readOnly } = useAuth();
  const { data: decision, error, loading, reload, setData } = useAsync(() => decisionApi.get(id), [id]);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  if (loading && !decision) return <Spinner label="Loading decision" />;
  if (error || !decision) return <ErrorNotice message={error ?? "Decision not found"} onRetry={reload} />;

  const isAdmin = role === "TENANT_ADMIN" && !readOnly;
  const canEdit = !readOnly && (isAdmin || decision.author.id === me?.user.id);

  const changeStatus = async (status: DecisionStatus) => {
    setBusy(true);
    try {
      setData(await decisionApi.setStatus(id, status));
      toast.success("Status updated");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await decisionApi.remove(id);
      toast.success("Decision deleted");
      router.replace("/decisions");
    } catch (err) {
      toast.error(errorMessage(err));
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  return (
    <>
      <Link href="/decisions" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> All decisions
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <article>
          <StatusBadge status={decision.status} />
          <h1 className="mt-3 font-serif text-4xl leading-tight">{decision.title}</h1>
          <p className="mt-2 text-sm text-muted">
            Recorded by {decision.author.name} on {formatDate(decision.createdAt)}
            {decision.updatedAt !== decision.createdAt && ` · updated ${formatDate(decision.updatedAt)}`}
          </p>

          <section className="mt-8">
            <h2 className="text-xs font-medium uppercase tracking-wider text-muted">Context</h2>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed">{decision.context}</p>
          </section>

          <section className="mt-8 rounded-xl border-l-4 border-accent bg-accent-soft px-5 py-4">
            <h2 className="text-xs font-medium uppercase tracking-wider text-accent">Outcome</h2>
            <p className="mt-2 whitespace-pre-wrap font-serif text-xl leading-relaxed">{decision.outcome}</p>
          </section>
        </article>

        <aside className="space-y-4">
          <VotePanel decisionId={id} />

          {isAdmin && NEXT_STATUS[decision.status].length > 0 && (
            <section className="rounded-xl border border-line bg-surface p-4">
              <h2 className="text-sm font-medium">Move this decision</h2>
              <div className="mt-3 flex flex-col gap-2">
                {NEXT_STATUS[decision.status].map((step) => (
                  <Button key={step.to} variant="secondary" disabled={busy} onClick={() => changeStatus(step.to)}>
                    {step.action}
                  </Button>
                ))}
              </div>
            </section>
          )}

          {(canEdit || isAdmin) && (
            <div className="flex gap-2">
              {canEdit && (
                <Button variant="secondary" className="flex-1" onClick={() => setEditing(true)}>
                  <Pencil className="size-4" aria-hidden /> Edit
                </Button>
              )}
              {isAdmin && (
                <Button variant="ghost" className="text-danger hover:text-danger" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="size-4" aria-hidden /> Delete
                </Button>
              )}
            </div>
          )}
        </aside>
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit decision">
        <DecisionForm
          initial={decision}
          onCancel={() => setEditing(false)}
          onSaved={(saved) => {
            setData(saved);
            setEditing(false);
            toast.success("Decision updated");
          }}
        />
      </Modal>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete this decision?">
        <p className="text-sm text-muted">
          &quot;{decision.title}&quot; and its votes will be removed for everyone. This cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={busy} onClick={remove}>
            Delete decision
          </Button>
        </div>
      </Modal>
    </>
  );
}

export function DecisionDetail({ id }: { id: string }) {
  return (
    <WorkspaceGate>
      <DecisionDetailContent id={id} />
    </WorkspaceGate>
  );
}
