"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { PlatformGate } from "@/components/common/Gates";
import { Button } from "@/components/ui/Button";
import { ErrorNotice, Spinner } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/components/ui/Toast";
import { errorMessage, formatPrice } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";
import { adminApi } from "./api";
import { PlanForm } from "./PlanForm";
import type { PlanDto } from "./types";

// The Super Admin's control panel: one switch per plan and feature.
// A switch takes effect for every tenant on that plan on their next request.
function PlanMatrixContent() {
  const toast = useToast();
  const plansQuery = useAsync(adminApi.plans, []);
  const featuresQuery = useAsync(adminApi.features, []);
  const [creating, setCreating] = useState(false);
  const [pending, setPending] = useState<string | null>(null);

  const plans = plansQuery.data;
  const features = featuresQuery.data;

  const toggle = async (plan: PlanDto, key: string, enabled: boolean) => {
    const cell = `${plan.id}:${key}`;
    setPending(cell);
    try {
      const saved = await adminApi.setPlanFeature(plan.id, key, enabled);
      plansQuery.setData((current) => (current ? current.map((item) => (item.id === saved.id ? saved : item)) : current));
      toast.success(`${enabled ? "Enabled" : "Disabled"} ${key} for ${plan.name}`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPending(null);
    }
  };

  if ((plansQuery.loading && !plans) || (featuresQuery.loading && !features)) return <Spinner label="Loading plans" />;
  if (plansQuery.error || featuresQuery.error || !plans || !features) {
    return <ErrorNotice message={plansQuery.error ?? featuresQuery.error ?? "No data"} onRetry={() => { void plansQuery.reload(); void featuresQuery.reload(); }} />;
  }

  return (
    <>
      <PageHeader
        title="Plans and features"
        description="Choose which modules each plan includes. A change applies to every tenant on that plan on their next request."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden /> New plan
          </Button>
        }
      />

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <caption className="sr-only">Features included in each plan</caption>
          <thead>
            <tr className="border-b border-line align-bottom">
              <th scope="col" className="px-5 py-4 font-medium text-muted">Feature</th>
              {plans.map((plan) => (
                <th key={plan.id} scope="col" className="px-5 py-4 text-center">
                  <span className="block font-serif text-xl">{plan.name}</span>
                  <span className="block font-normal text-muted">{formatPrice(plan.priceCents)}</span>
                  <span className="block text-xs font-normal text-muted">
                    {plan.tenantCount} {plan.tenantCount === 1 ? "tenant" : "tenants"}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <tr>
              <th scope="row" className="px-5 py-4 text-left font-normal">
                <span className="block font-medium">Decisions</span>
                <span className="text-muted">Core module, always on</span>
              </th>
              {plans.map((plan) => (
                <td key={plan.id} className="px-5 py-4 text-center">
                  <Check className="mx-auto size-5 text-accepted" aria-label="Always included" />
                </td>
              ))}
            </tr>
            {features.map((feature) => (
              <tr key={feature.key}>
                <th scope="row" className="px-5 py-4 text-left font-normal">
                  <span className="block font-medium">{feature.name}</span>
                  <span className="text-muted">{feature.description}</span>
                </th>
                {plans.map((plan) => (
                  <td key={plan.id} className="px-5 py-4 text-center">
                    <Switch
                      label={`${feature.name} in the ${plan.name} plan`}
                      checked={plan.features.includes(feature.key)}
                      disabled={pending === `${plan.id}:${feature.key}`}
                      onChange={(next) => toggle(plan, feature.key, next)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="New plan">
        <PlanForm
          features={features}
          onCancel={() => setCreating(false)}
          onSaved={(plan) => {
            setCreating(false);
            toast.success(`${plan.name} plan created`);
            void plansQuery.reload();
          }}
        />
      </Modal>
    </>
  );
}

export function PlanMatrix() {
  return (
    <PlatformGate>
      <PlanMatrixContent />
    </PlatformGate>
  );
}
