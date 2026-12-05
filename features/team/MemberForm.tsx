"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { errorMessage } from "@/lib/format";
import { teamApi, type TeamMember } from "./api";

type Props = { onSaved: (member: TeamMember) => void; onCancel: () => void };

export function MemberForm({ onSaved, onCancel }: Props) {
  const [values, setValues] = useState({ name: "", email: "", password: "", role: "MEMBER" as "MEMBER" | "TENANT_ADMIN" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof values) => (value: string) => setValues((current) => ({ ...current, [key]: value }));

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (values.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      onSaved(await teamApi.create({ ...values, name: values.name.trim(), email: values.email.trim() }));
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Full name" id="member-name">
        <Input id="member-name" value={values.name} onChange={(e) => set("name")(e.target.value)} required minLength={2} />
      </Field>
      <Field label="Email" id="member-email">
        <Input id="member-email" type="email" value={values.email} onChange={(e) => set("email")(e.target.value)} required />
      </Field>
      <Field label="Temporary password" id="member-password" hint="At least 8 characters. Share it with the person directly.">
        <Input id="member-password" type="password" autoComplete="new-password" value={values.password} onChange={(e) => set("password")(e.target.value)} required />
      </Field>
      <Field label="Role" id="member-role">
        <Select id="member-role" value={values.role} onChange={(e) => set("role")(e.target.value)}>
          <option value="MEMBER">Member</option>
          <option value="TENANT_ADMIN">Workspace admin</option>
        </Select>
      </Field>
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
          Add to team
        </Button>
      </div>
    </form>
  );
}
