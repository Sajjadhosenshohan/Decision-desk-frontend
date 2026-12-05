"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { TeamGate, WorkspaceGate } from "@/components/common/Gates";
import { Button } from "@/components/ui/Button";
import { ErrorNotice, Spinner } from "@/components/ui/Feedback";
import { Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/features/auth/AuthProvider";
import { errorMessage, formatDate } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";
import { teamApi, type TeamMember } from "./api";
import { MemberForm } from "./MemberForm";

function TeamContent() {
  const toast = useToast();
  const { me, readOnly, workspaceName } = useAuth();
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const { data, error, loading, reload, setData } = useAsync(() => teamApi.list(page), [page, workspaceName]);

  const change = async (member: TeamMember, body: Parameters<typeof teamApi.update>[1]) => {
    try {
      const saved = await teamApi.update(member.id, body);
      setData((current) => (current ? { ...current, items: current.items.map((item) => (item.id === saved.id ? saved : item)) } : current));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Team"
        description="People who can sign in to this workspace."
        actions={
          !readOnly && (
            <Button onClick={() => setAdding(true)}>
              <Plus className="size-4" aria-hidden /> Add person
            </Button>
          )
        }
      />

      {error && <ErrorNotice message={error} onRetry={reload} />}
      {loading && !data && <Spinner label="Loading team" />}

      {data && (
        <>
          <div className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <caption className="sr-only">Workspace members</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Person</th>
                  <th scope="col" className="px-4 py-3 font-medium">Role</th>
                  <th scope="col" className="px-4 py-3 font-medium">Joined</th>
                  <th scope="col" className="px-4 py-3 font-medium">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((member) => {
                  const isSelf = member.id === me?.user.id;
                  return (
                    <tr key={member.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium">
                          {member.name} {isSelf && <span className="text-xs font-normal text-muted">(you)</span>}
                        </p>
                        <p className="text-muted">{member.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          aria-label={`Role of ${member.name}`}
                          value={member.role}
                          disabled={readOnly || isSelf}
                          onChange={(e) => change(member, { role: e.target.value as "MEMBER" | "TENANT_ADMIN" })}
                          className="h-9 w-44"
                        >
                          <option value="MEMBER">Member</option>
                          <option value="TENANT_ADMIN">Workspace admin</option>
                        </Select>
                      </td>
                      <td className="px-4 py-3 text-muted">{formatDate(member.createdAt)}</td>
                      <td className="px-4 py-3">
                        <Switch
                          label={`${member.name} is active`}
                          checked={member.isActive}
                          disabled={readOnly || isSelf}
                          onChange={(next) => change(member, { isActive: next })}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination meta={data.meta} onPage={setPage} />
        </>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a person">
        <MemberForm
          onCancel={() => setAdding(false)}
          onSaved={(member) => {
            setAdding(false);
            toast.success(`${member.name} can now sign in`);
            void reload();
          }}
        />
      </Modal>
    </>
  );
}

export function TeamView() {
  return (
    <WorkspaceGate>
      <TeamGate>
        <TeamContent />
      </TeamGate>
    </WorkspaceGate>
  );
}
