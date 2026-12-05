import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

// Every page inside (app) needs a signed-in user. AppShell redirects to /login when there is none.
export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
