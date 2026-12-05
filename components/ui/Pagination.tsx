import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Meta } from "@/lib/types";
import { Button } from "./Button";

export function Pagination({ meta, onPage }: { meta: Meta; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(meta.total / meta.limit));
  if (pages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between pt-4">
      <p className="text-sm text-muted">
        Page {meta.page} of {pages} · {meta.total} total
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
          <ChevronLeft className="size-4" aria-hidden /> Previous
        </Button>
        <Button variant="secondary" size="sm" disabled={meta.page >= pages} onClick={() => onPage(meta.page + 1)}>
          Next <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </nav>
  );
}
