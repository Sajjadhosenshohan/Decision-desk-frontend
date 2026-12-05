import { apiData, apiList } from "@/lib/api";
import type { Role } from "@/lib/types";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export const teamApi = {
  list: (page: number) => apiList<TeamMember>("/users", { page, limit: 10 }),
  create: (body: { name: string; email: string; password: string; role: "TENANT_ADMIN" | "MEMBER" }) =>
    apiData<TeamMember>("/users", { method: "POST", body }),
  update: (id: string, body: { name?: string; role?: "TENANT_ADMIN" | "MEMBER"; isActive?: boolean }) =>
    apiData<TeamMember>(`/users/${id}`, { method: "PATCH", body }),
};
