// One-click sign-in for reviewers. Shown only when NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true.
// These match the accounts created by the backend seed (Backend/README.md).
const demoPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "";
const superAdminPassword = process.env.NEXT_PUBLIC_SUPER_ADMIN_PASSWORD ?? "";

export const SHOW_DEMO_ACCOUNTS = process.env.NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS === "true";

export const DEMO_ACCOUNTS = [
  { title: "Super Admin", detail: "Platform: plans, features, tenants", email: "superadmin@decisiondesk.dev", password: superAdminPassword },
  { title: "Acme Corp admin", detail: "Free plan", email: "admin@acme.test", password: demoPassword },
  { title: "Globex Ltd admin", detail: "Pro plan", email: "admin@globex.test", password: demoPassword },
  { title: "Globex Ltd member", detail: "Pro plan, standard user", email: "member@globex.test", password: demoPassword },
  { title: "Initech admin", detail: "Enterprise plan", email: "admin@initech.test", password: demoPassword },
];
