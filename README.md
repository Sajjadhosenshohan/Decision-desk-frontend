# DecisionDesk Web

Frontend for **DecisionDesk**, a multi-tenant SaaS for recording team decisions. Next.js (App Router), TypeScript, Tailwind CSS. It talks to the [DecisionDesk API](https://github.com/Sajjadhosenshohan/Decision-desk-backend).

## Live

- App: https://decision-desk-frontend.vercel.app
- API: https://decision-desk-backend.vercel.app/api/v1 (docs: Postman collection in the [backend repo](https://github.com/Sajjadhosenshohan/Decision-desk-backend))

## What problem it solves

Teams decide things in chat and meetings, then forget why. DecisionDesk is a shared log: each decision has a context, an outcome, an owner and a status. It runs as a multi-tenant SaaS, so many companies share one app and each sees only its own decisions, while the platform owner sells plans (Free, Pro, Enterprise) and controls which modules each plan includes.

## Test accounts

The login page has one-click buttons for these. All demo users share one password.

| Role | Email | Password | Workspace and plan | What to look for |
|---|---|---|---|---|
| **Super Admin** | `superadmin@decisiondesk.dev` | `SuperAdmin-2027!` | Platform | *Tenants* and *Plans and features*. Switch a feature on or off per plan. *Open workspace* looks into a tenant read-only |
| **Tenant Admin** | `admin@acme.test` | `Demo-2027-Pass` | Acme Corp, **Free** | Locked *Insights*, locked voting panel, disabled *Export CSV* |
| Member | `member@acme.test` | `Demo-2027-Pass` | Acme Corp, **Free** | No *Team* page, cannot change status |
| **Tenant Admin** | `admin@globex.test` | `Demo-2027-Pass` | Globex Ltd, **Pro** | Voting and *Insights* work, export locked, *Team* page |
| Member | `member@globex.test` | `Demo-2027-Pass` | Globex Ltd, **Pro** | Can vote and see *Insights*, no admin controls |
| **Tenant Admin** | `admin@initech.test` | `Demo-2027-Pass` | Initech, **Enterprise** | Everything, including *Export CSV* |
| Member | `member@initech.test` | `Demo-2027-Pass` | Initech, **Enterprise** | Voting, insights and export, no admin controls |

## Try it in 5 minutes

1. Sign in as `admin@acme.test`, then `admin@globex.test`, then `admin@initech.test`. Watch the locks disappear as the plan grows.
2. Sign in as `member@globex.test`: no *Team* page, no status or delete buttons.
3. As Super Admin open *Plans and features* and switch **CSV export** on for **Pro**. As `admin@globex.test` (in another browser) the export button is now active, without signing in again. Switch it off again.
4. As Super Admin open *Tenants*, choose **Open workspace** on Acme: read-only view with a banner.

## What it shows

| Screen | Who | Notes |
|---|---|---|
| Sign in | everyone | One-click demo accounts when `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true` |
| Decisions list and detail | any workspace user | Filter, search, paginate. Edit (author or admin), change status and delete (admin) |
| Voting panel | Pro, Enterprise | Locked note on the Free plan |
| Insights | Pro, Enterprise | Counts by status, decisions per month. Locked page on Free |
| CSV export | Enterprise | Disabled button with a lock on other plans |
| Team | Tenant Admin | Add people, change role, deactivate |
| Tenants | Super Admin | Create, change plan, suspend, **Open workspace** (read-only switch into a tenant) |
| Plans and features | Super Admin | One switch per plan and feature, applied on the tenant's next request |

## How gating works in the UI

1. After sign-in the app calls `GET /auth/me`. The response lists the workspace's feature keys.
2. `useAuth().hasFeature("voting")` decides what to render: a locked note instead of a panel, a lock icon in the sidebar, a disabled button.
3. The app reloads `/auth/me` when the tab becomes visible again, and whenever the API answers `FEATURE_NOT_IN_PLAN`, so a plan change shows up without signing in again.
4. This is only presentation. The API refuses gated requests on its own ([ADR-0002](https://github.com/Sajjadhosenshohan/Decision-desk-backend/blob/main/docs/adr/0002-feature-gating.md)).

**Tenant switching:** a Super Admin chooses *Open workspace* on a tenant. The app then sends `X-Tenant-Id` with every request. The API allows reads only, and the UI hides every write control and shows a banner.

## Structure

```
app/                  routes only: each page renders one feature component
  (app)/              signed-in area, wrapped by AppShell
  login/
features/             one folder per feature: api, types, components
  auth/ decisions/ insights/ team/ admin/
components/
  ui/                 Button, Field, Modal (native <dialog>), Switch, Toast, Pagination ...
  layout/             AppShell, Sidebar, navigation rules
  common/             PageHeader, LockedFeature, route gates
lib/                  api client, useAsync, formatting, shared types
```

Rules: a page file holds no logic. A feature talks to the API only through its own `api.ts`. Shared UI never imports from `features/`.

## Setup

Needs Node 20.9+ (22 recommended, see `.nvmrc`) and the API running.

```bash
npm install
cp .env.example .env     # BACKEND_URL points at the API, without /api/v1
npm run dev              # http://localhost:3000
npm run build && npm start
```

The browser calls `/api/v1/...` on this app and Next.js forwards it to `BACKEND_URL` (`rewrites` in [next.config.ts](next.config.ts)). That means no CORS setup and the API address is not exposed to the browser.

## Environment variables

| Name | Purpose |
|---|---|
| `BACKEND_URL` | API address, for example `https://decisiondesk-api.onrender.com` |
| `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS` | `true` shows demo sign-in buttons. Use `false` for a real deployment |
| `NEXT_PUBLIC_DEMO_PASSWORD`, `NEXT_PUBLIC_SUPER_ADMIN_PASSWORD` | Passwords behind those buttons. They are visible in the browser, so use them for demo data only |

## Deploy (Vercel)

1. Import the repo in Vercel. The Next.js preset needs no changes.
2. Set `BACKEND_URL` to the deployed API address. Set the demo variables if you want the demo buttons.
3. Deploy. Nothing needs to change on the API for CORS, because the browser never calls it directly.

## Accessibility and design notes

- Semantic landmarks and headings, labelled form fields, errors announced with `role="alert"`, switches with `role="switch"`.
- Modals use the native `<dialog>`, so focus trapping and Escape come from the browser.
- Colors are tokens in `app/globals.css` with light and dark themes. Status colors only ever mean status.
- Reduced-motion preference is respected.
