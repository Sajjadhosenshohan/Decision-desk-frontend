"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { errorMessage } from "@/lib/format";
import { adminApi } from "./api";
import type { FeatureDto, PlanDto } from "./types";

type Props = { features: FeatureDto[]; onSaved: (plan: PlanDto) => void; onCancel: () => void };

export function PlanForm({ features, onSaved, onCancel }: Props) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("0");
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggle = (key: string) =>
    setSelected((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const dollars = Number(price);
    if (!Number.isFinite(dollars) || dollars < 0) {
      setError("Enter a price of 0 or more");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      onSaved(await adminApi.createPlan({ name: name.trim(), priceCents: Math.round(dollars * 100), featureKeys: selected }));
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Plan name" id="plan-name">
        <Input id="plan-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={40} />
      </Field>
      <Field label="Price per month (USD)" id="plan-price">
        <Input id="plan-price" type="number" min={0} step={1} value={price} onChange={(e) => setPrice(e.target.value)} required />
      </Field>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Included features</legend>
        <div className="space-y-2">
          {features.map((feature) => (
            <label key={feature.key} className="flex items-start gap-3 rounded-lg border border-line p-3 text-sm">
              <input type="checkbox" checked={selected.includes(feature.key)} onChange={() => toggle(feature.key)} className="mt-0.5 size-4 accent-[var(--accent)]" />
              <span>
                <span className="block font-medium">{feature.name}</span>
                <span className="text-muted">{feature.description}</span>
              </span>
            </label>
          ))}
        </div>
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
          Create plan
        </Button>
      </div>
    </form>
  );
}
