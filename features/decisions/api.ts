import { apiData, apiDownload, apiList } from "@/lib/api";
import type { DecisionStatus } from "@/lib/types";
import type { Decision, DecisionInput, VoteSummary } from "./types";

export const decisionApi = {
  list: (query: { page?: number; status?: DecisionStatus | ""; q?: string }) =>
    apiList<Decision>("/decisions", { ...query, limit: 10 }),
  get: (id: string) => apiData<Decision>(`/decisions/${id}`),
  create: (body: DecisionInput) => apiData<Decision>("/decisions", { method: "POST", body }),
  update: (id: string, body: Partial<DecisionInput>) => apiData<Decision>(`/decisions/${id}`, { method: "PATCH", body }),
  setStatus: (id: string, status: DecisionStatus) =>
    apiData<Decision>(`/decisions/${id}/status`, { method: "PATCH", body: { status } }),
  remove: (id: string) => apiData<null>(`/decisions/${id}`, { method: "DELETE" }),

  votes: (id: string) => apiData<VoteSummary>(`/decisions/${id}/votes`),
  vote: (id: string, value: "UP" | "DOWN") => apiData<VoteSummary>(`/decisions/${id}/vote`, { method: "PUT", body: { value } }),
  removeVote: (id: string) => apiData<VoteSummary>(`/decisions/${id}/vote`, { method: "DELETE" }),

  exportCsv: (status?: DecisionStatus | "") => apiDownload("/export/decisions", { status }),
};
