import { Building2, ChartColumn, FileText, SlidersHorizontal, Users, type LucideIcon } from "lucide-react";
import type { FeatureKey, Role } from "@/lib/types";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  // Shown with a lock when the workspace's plan does not include this feature
  feature?: FeatureKey;
};

type NavContext = { role: Role | null; inWorkspace: boolean; canSeeTeam: boolean };

// What the sidebar offers. The server enforces the same rules, so hiding a link is only a convenience.
export function getNavItems({ role, inWorkspace, canSeeTeam }: NavContext): NavItem[] {
  if (role === "SUPER_ADMIN" && !inWorkspace) {
    return [
      { href: "/admin/tenants", label: "Tenants", icon: Building2 },
      { href: "/admin/plans", label: "Plans and features", icon: SlidersHorizontal },
    ];
  }

  const items: NavItem[] = [
    { href: "/decisions", label: "Decisions", icon: FileText },
    { href: "/insights", label: "Insights", icon: ChartColumn, feature: "insights" },
  ];
  if (canSeeTeam) items.push({ href: "/team", label: "Team", icon: Users });
  return items;
}
