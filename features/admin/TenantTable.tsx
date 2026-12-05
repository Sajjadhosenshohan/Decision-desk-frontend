"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { PlatformGate } from "@/components/common/Gates";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorNotice, Spinner } from "@/components/ui/Feedback";
import { Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/features/auth/AuthProvider";
import { errorMessage } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";
import { adminApi } from "./api";
import { TenantForm } from "./TenantForm";
import type { TenantDto } from "./types";

function TenantTableContent() {
  const router = useRouter();
  const toast = useToast();
  const { enterWorkspace } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const tenantsQuery = useAsync(() => adminApi.tenants({ page, q }), [page, q]);
  const plansQuery = useAsync(adminApi.plans, []);
  const tenants = tenantsQuery.data;
  const plans = plansQuery.data;

  const update = async (tenant: TenantDto, body: Parameters<typeof adminApi.updateTenant>[1], message: string) => {
    try {
      const saved = await adminApi.updateTenant(tenant.id, body);
      tenantsQuery.setData((current) => (current ? { ...current, items: current.items.map((item) => (item.id === saved.id ? saved : item)) } : current));
      toast.success(message);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const open = async (tenant: TenantDto) => {
    try {
      await enterWorkspace(tenant.id);
      router.push("/decisions");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Tenants"
        description="Every organization on the platform. Change a plan, suspend a workspace, or open one to look inside (read-only)."
        actions={
          <Button onClick={() => setCreating(true)} disabled={!plans}>
            <Plus className="size-4" aria-hidden /> New tenant
          </Button>
        }
      />

      <div className="relative mb-4 w-full sm:w-72">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <Input type="search" aria-label="Search tenants" placeholder="Search name or slug" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      {tenantsQuery.error && <ErrorNotice message={tenantsQuery.error} onRetry={tenantsQuery.reload} />}
      {tenantsQuery.loading && !tenants && <Spinner label="Loading tenants" />}

      {tenants && tenants.items.length === 0 && <EmptyState title="No tenants found">Try a different search, or create the first tenant.</EmptyState>}

      {tenants && tenants.items.length > 0 && plans && (
        <>
          <div className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full min-w-[46rem] text-left text-sm">
              <caption className="sr-only">Tenants</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Organization</th>
                  <th scope="col" className="px-4 py-3 font-medium">Plan</th>
                  <th scope="col" className="px-4 py-3 font-medium">Users</th>
                  <th scope="col" className="px-4 py-3 font-medium">Decisions</th>
                  <th scope="col" className="px-4 py-3 font-medium">Active</th>
                  <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {tenants.items.map((tenant) => (
                  <tr key={tenant.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{tenant.name}</p>
                      <p className="text-muted">{tenant.slug}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Select
                        aria-label={`Plan of ${tenant.name}`}
                        value={tenant.plan.id}
                        onChange={(e) => update(tenant, { planId: e.target.value }, `${tenant.name} moved to ${plans.find((p) => p.id === e.target.value)?.name}`)}
                        className="h-9 w-40"
                      >
                        {plans.map((plan) => (
                          <option key={plan.id} value={plan.id}>
                            {plan.name}
                          </option>
                        ))}
                      </Select>
                    </td>
                    <td className="px-4 py-3">{tenant.userCount}</td>
                    <td className="px-4 py-3">{tenant.decisionCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          label={`${tenant.name} is active`}
                          checked={tenant.isActive}
                          onChange={(next) => update(tenant, { isActive: next }, next ? `${tenant.name} reactivated` : `${tenant.name} suspended`)}
                        />
                        {!tenant.isActive && <Badge tone="rejected">Suspended</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="secondary" size="sm" onClick={() => open(tenant)}>
                        Open workspace <ExternalLink className="size-3.5" aria-hidden />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={tenants.meta} onPage={setPage} />
        </>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="New tenant">
        {plans && (
          <TenantForm
            plans={plans}
            onCancel={() => setCreating(false)}
            onSaved={(tenant) => {
              setCreating(false);
              toast.success(`${tenant.name} created`);
              void tenantsQuery.reload();
            }}
          />
        )}
      </Modal>
    </>
  );
}

export function TenantTable() {
  return (
    <PlatformGate>
      <TenantTableContent />
    </PlatformGate>
  );
}
