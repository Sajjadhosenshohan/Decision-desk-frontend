"use client";

import { useState } from "react";
import { Download, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/features/auth/AuthProvider";
import { errorMessage } from "@/lib/format";
import type { DecisionStatus } from "@/lib/types";
import { decisionApi } from "./api";

export function ExportButton({ status }: { status: DecisionStatus | "" }) {
  const { hasFeature, workspaceName } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (!hasFeature("export")) {
    return (
      <Button variant="secondary" disabled title="CSV export is not included in this plan">
        <Lock className="size-4" aria-hidden /> Export CSV
      </Button>
    );
  }

  const download = async () => {
    setBusy(true);
    try {
      const blob = await decisionApi.exportCsv(status);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `decisions-${(workspaceName ?? "workspace").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="secondary" onClick={download} loading={busy}>
      <Download className="size-4" aria-hidden /> Export CSV
    </Button>
  );
}
