"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { ApiClientError } from "@/lib/api";
import { errorMessage } from "@/lib/format";
import { decisionApi } from "./api";
import type { Decision, DecisionInput } from "./types";

type Props = { initial?: Decision; onSaved: (decision: Decision) => void; onCancel: () => void };

export function DecisionForm({ initial, onSaved, onCancel }: Props) {
  const [values, setValues] = useState<DecisionInput>({
    title: initial?.title ?? "",
    context: initial?.context ?? "",
    outcome: initial?.outcome ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof DecisionInput, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (key: keyof DecisionInput) => (value: string) => setValues((current) => ({ ...current, [key]: value }));

  const validate = () => {
    const next: typeof errors = {};
    if (values.title.trim().length < 3) next.title = "Give the decision a title of at least 3 characters";
    if (!values.context.trim()) next.context = "Explain the situation that led to this decision";
    if (!values.outcome.trim()) next.outcome = "State what was decided";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSaving(true);
    try {
      const saved = initial ? await decisionApi.update(initial.id, values) : await decisionApi.create(values);
      onSaved(saved);
    } catch (error) {
      // Show the server's field messages next to the right field when it sends them
      if (error instanceof ApiClientError && error.fieldErrors.length > 0) {
        const fromServer: typeof errors = {};
        error.fieldErrors.forEach((item) => {
          if (item.path === "title" || item.path === "context" || item.path === "outcome") fromServer[item.path] = item.message;
        });
        setErrors(fromServer);
      }
      setFormError(errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="Title" id="decision-title" error={errors.title}>
        <Input
          id="decision-title"
          value={values.title}
          onChange={(e) => set("title")(e.target.value)}
          maxLength={200}
          aria-invalid={Boolean(errors.title)}
          placeholder="Choose PostgreSQL for the core product"
        />
      </Field>
      <Field label="Context" id="decision-context" error={errors.context} hint="What problem or situation led to this?">
        <Textarea id="decision-context" value={values.context} onChange={(e) => set("context")(e.target.value)} maxLength={5000} aria-invalid={Boolean(errors.context)} />
      </Field>
      <Field label="Outcome" id="decision-outcome" error={errors.outcome} hint="What did the team decide to do?">
        <Textarea id="decision-outcome" value={values.outcome} onChange={(e) => set("outcome")(e.target.value)} maxLength={5000} aria-invalid={Boolean(errors.outcome)} />
      </Field>
      {formError && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {formError}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {initial ? "Save changes" : "Record decision"}
        </Button>
      </div>
    </form>
  );
}
