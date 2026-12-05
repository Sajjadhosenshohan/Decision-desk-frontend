export interface PlanDto {
  id: string;
  name: string;
  priceCents: number;
  features: string[];
  tenantCount: number;
}

export interface FeatureDto {
  id: string;
  key: string;
  name: string;
  description: string;
}

export interface TenantDto {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  plan: { id: string; name: string };
  features: string[];
  userCount: number;
  decisionCount: number;
}
