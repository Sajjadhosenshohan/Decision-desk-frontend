# DecisionDesk Web

Frontend for **DecisionDesk**, a multi-tenant SaaS for recording team decisions. Next.js (App Router), TypeScript, Tailwind CSS. It talks to the [DecisionDesk API](https://github.com/Sajjadhosenshohan/Decision-desk-backend).

## Live

- App: https://decision-desk-frontend.vercel.app
- API: https://decision-desk-backend.vercel.app/api/v1 (docs: Postman collection in the backend repo)
- Demo sign-in buttons on the login page cover the Super Admin and the Free, Pro and Enterprise tenants.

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
