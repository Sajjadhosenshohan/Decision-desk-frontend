import { api, apiData, apiList } from "@/lib/api";
import type { FeatureDto, PlanDto, TenantDto } from "./types";

export const adminApi = {
  features: () => apiData<FeatureDto[]>("/features"),
  plans: () => apiData<PlanDto[]>("/plans"),
  createPlan: (body: { name: string; priceCents: number; featureKeys: string[] }) =>
    apiData<PlanDto>("/plans", { method: "POST", body }),
  setPlanFeature: (planId: string, key: string, enabled: boolean) =>
    apiData<PlanDto>(`/plans/${planId}/features/${key}`, { method: "PATCH", body: { enabled } }),

  tenants: (query: { page?: number; q?: string }) => apiList<TenantDto>("/tenants", { ...query, limit: 10 }),
  tenant: (id: string) => apiData<TenantDto>(`/tenants/${id}`),
  createTenant: (body: {
    name: string;
    planId: string;
    admin: { name: string; email: string; password: string };
  }) => api<TenantDto>("/tenants", { method: "POST", body }),
  updateTenant: (id: string, body: { name?: string; planId?: string; isActive?: boolean }) =>
    apiData<TenantDto>(`/tenants/${id}`, { method: "PATCH", body }),
};
