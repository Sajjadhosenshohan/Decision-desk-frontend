import type { Metadata } from "next";
import { TenantTable } from "@/features/admin/TenantTable";

export const metadata: Metadata = { title: "Tenants" };

export default function TenantsPage() {
  return <TenantTable />;
}
