// Shapes returned by the backend. Keep in sync with Backend/postman and Backend/README.md.

export type Role = "SUPER_ADMIN" | "TENANT_ADMIN" | "MEMBER";
export type DecisionStatus = "PROPOSED" | "ACCEPTED" | "REJECTED" | "SUPERSEDED";
export type FeatureKey = "voting" | "insights" | "export";

export interface Meta {
  page: number;
  limit: number;
  total: number;
}

export interface Me {
  user: { id: string; name: string; email: string; role: Role };
  tenant: { id: string; name: string; slug: string; plan: string } | null;
  features: string[];
}

export const FEATURE_LABELS: Record<FeatureKey, string> = {
  voting: "Voting",
  insights: "Insights",
  export: "CSV export",
};
