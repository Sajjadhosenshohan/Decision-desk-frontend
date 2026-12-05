"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { errorMessage } from "@/lib/format";
import { adminApi } from "./api";
import type { PlanDto, TenantDto } from "./types";

type Props = { plans: PlanDto[]; onSaved: (tenant: TenantDto) => void; onCancel: () => void };

export function TenantForm({ plans, onSaved, onCancel }: Props) {
  const [values, setValues] = useState({
    name: "",
    planId: plans[0]?.id ?? "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof values) => (value: string) => setValues((current) => ({ ...current, [key]: value }));

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (values.adminPassword.length < 8) {
      setError("The admin password must be at least 8 characters");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const { result } = await adminApi.createTenant({
        name: values.name.trim(),
        planId: values.planId,
        admin: { name: values.adminName.trim(), email: values.adminEmail.trim(), password: values.adminPassword },
      });
      onSaved(result);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Organization name" id="tenant-name">
        <Input id="tenant-name" value={values.name} onChange={(e) => set("name")(e.target.value)} required minLength={2} maxLength={80} />
      </Field>
      <Field label="Plan" id="tenant-plan">
        <Select id="tenant-plan" value={values.planId} onChange={(e) => set("planId")(e.target.value)} required>
          {plans.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name}
            </option>
          ))}
        </Select>
      </Field>
      <fieldset className="space-y-4 rounded-xl border border-line p-4">
        <legend className="px-1 text-sm font-medium">First workspace admin</legend>
        <Field label="Full name" id="tenant-admin-name">
          <Input id="tenant-admin-name" value={values.adminName} onChange={(e) => set("adminName")(e.target.value)} required minLength={2} />
        </Field>
        <Field label="Email" id="tenant-admin-email">
          <Input id="tenant-admin-email" type="email" value={values.adminEmail} onChange={(e) => set("adminEmail")(e.target.value)} required />
        </Field>
        <Field label="Temporary password" id="tenant-admin-password" hint="At least 8 characters.">
          <Input
            id="tenant-admin-password"
            type="password"
            autoComplete="new-password"
            value={values.adminPassword}
            onChange={(e) => set("adminPassword")(e.target.value)}
            required
          />
        </Field>
      </fieldset>
      {error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          Create tenant
        </Button>
      </div>
    </form>
  );
}
