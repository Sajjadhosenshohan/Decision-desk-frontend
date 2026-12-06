# DecisionDesk Web (Frontend)

The frontend of **DecisionDesk**, a multi-tenant SaaS where teams write down their decisions: what was decided, why, who decided, and the current status.

Built with **Next.js (App Router), TypeScript and Tailwind CSS**. It talks to the [DecisionDesk API](https://github.com/Sajjadhosenshohan/Decision-desk-backend).

## Quick links

| What | Link |
|---|---|
| **Live app** | https://decision-desk-frontend.vercel.app |
| Live API | https://decision-desk-backend.vercel.app/api/v1 |
| **Swagger API docs** | https://decision-desk-backend.vercel.app/docs |
| **Postman collection** | [in the backend repo](https://github.com/Sajjadhosenshohan/Decision-desk-backend/blob/main/postman/DecisionDesk.postman_collection.json) |
| Backend repo (schema, system design, ADRs) | https://github.com/Sajjadhosenshohan/Decision-desk-backend |

## Contents

1. [What problem does it solve?](#what-problem-does-it-solve)
2. [Test accounts](#test-accounts)
3. [Try it in 5 minutes](#try-it-in-5-minutes)
4. [Screens](#screens)
5. [System design](#system-design)
6. [How feature gating works in the UI](#how-feature-gating-works-in-the-ui)
7. [Project structure](#project-structure)
8. [Run it locally](#run-it-locally)
9. [Environment variables](#environment-variables)
10. [Deploy](#deploy-vercel)
11. [Design and accessibility notes](#design-and-accessibility-notes)

## What problem does it solve?

Teams decide things in chats and meetings, then forget **why**. DecisionDesk is a shared log. Each decision has a context, an outcome, an owner and a status (`PROPOSED`, `ACCEPTED`, `REJECTED`, `SUPERSEDED`).

It is a **multi-tenant SaaS**: many companies use the same app and each company sees only its own decisions. The platform owner (Super Admin) sells plans (Free, Pro, Enterprise) and chooses which features each plan has: voting, insights, CSV export. When a feature is switched off, the screen is locked in the UI **and** the API refuses the request.

## Test accounts

The login page has one-click buttons for these. All demo users share one password.

| Role | Email | Password | Workspace and plan | What to look for |
|---|---|---|---|---|
| **Super Admin** | `superadmin@decisiondesk.dev` | `SuperAdmin-2027!` | Platform | *Tenants* and *Plans and features*. Switch a feature on or off per plan. *Open workspace* looks into a tenant (read-only) |
| **Tenant Admin** | `admin@acme.test` | `Demo-2027-Pass` | Acme Corp, **Free** | Locked *Insights*, locked voting panel, disabled *Export CSV* |
| Member | `member@acme.test` | `Demo-2027-Pass` | Acme Corp, **Free** | No *Team* page, cannot change status |
| **Tenant Admin** | `admin@globex.test` | `Demo-2027-Pass` | Globex Ltd, **Pro** | Voting and *Insights* work, export locked, *Team* page |
| Member | `member@globex.test` | `Demo-2027-Pass` | Globex Ltd, **Pro** | Can vote and see *Insights*, no admin controls |
| **Tenant Admin** | `admin@initech.test` | `Demo-2027-Pass` | Initech, **Enterprise** | Everything, including *Export CSV* |
| Member | `member@initech.test` | `Demo-2027-Pass` | Initech, **Enterprise** | Voting, insights and export, no admin controls |

1 Super Admin and 3 tenants on 3 different plans. These are demo accounts with demo data only.

## Try it in 5 minutes

1. Sign in as `admin@acme.test`, then `admin@globex.test`, then `admin@initech.test`. Watch the locks disappear as the plan gets bigger.
2. Sign in as `member@globex.test`. There is no *Team* page and no status or delete buttons.
3. Sign in as the Super Admin, open *Plans and features* and switch **CSV export** on for **Pro**. In another browser, as `admin@globex.test`, the export button is now active, with no new login. Switch it off again.
4. As Super Admin open *Tenants* and choose **Open workspace** on Acme. You see Acme's data with a read-only banner.

## Screens

| Screen | Who | Notes |
|---|---|---|
| Sign in | everyone | One-click demo accounts when `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true` |
| Decisions list and detail | any workspace user | Filter, search, pages. Edit (author or admin), change status and delete (admin) |
| Voting panel | Pro, Enterprise | A locked note on the Free plan |
| Insights | Pro, Enterprise | Counts by status, decisions per month. Locked page on Free |
| CSV export | Enterprise | Disabled button with a lock on other plans |
| Team | Tenant Admin | Add people, change role, deactivate |
| Tenants | Super Admin | Create, change plan, suspend, **Open workspace** |
| Plans and features | Super Admin | One switch per plan and feature. Applies on the tenant's next request |

## System design

```mermaid
flowchart LR
  U[User's browser] -->|pages| F[Next.js app<br/>Vercel]
  U -->|/api/v1/...| F
  F -->|rewrite to BACKEND_URL| A[Express API<br/>Vercel]
  A --> DB[(PostgreSQL<br/>Neon)]
```

- The browser calls **`/api/v1/...` on the frontend's own address**. Next.js forwards it to `BACKEND_URL` (the `rewrites` in [next.config.ts](next.config.ts)). So there is **no CORS setup** and the API address is not exposed to the browser.
- After login the **JWT token** is kept in `localStorage`. [lib/api.ts](lib/api.ts) adds it to every request as `Authorization: Bearer <token>`.
- The tenant is decided **by the server** from the logged-in user. The frontend never sends a tenant ID for normal users.

### Sign-in and page flow

```mermaid
sequenceDiagram
  participant B as Browser
  participant F as Next.js
  participant A as API
  B->>F: POST /api/v1/auth/login
  F->>A: forward
  A-->>B: token
  B->>F: GET /api/v1/auth/me (with token)
  F->>A: forward
  A-->>B: user, workspace, plan, feature keys
  Note over B: AuthProvider stores them.<br/>The sidebar and pages use hasFeature(...)
```

### Where the database and API design live

This repo is only the UI. The database design, tenant isolation, system design and the API docs are in the **backend repo**: [README](https://github.com/Sajjadhosenshohan/Decision-desk-backend#readme), [ERD](https://github.com/Sajjadhosenshohan/Decision-desk-backend/blob/main/docs/ERD.md), [Swagger docs](https://decision-desk-backend.vercel.app/docs).

## How feature gating works in the UI

1. After sign-in the app calls `GET /auth/me`. The answer lists the feature keys of the workspace's plan (like `voting`).
2. `useAuth().hasFeature("voting")` decides what to show: a locked note instead of a panel, a lock icon in the sidebar, a disabled button.
3. The app calls `/auth/me` again when the browser tab becomes visible, and whenever the API answers `FEATURE_NOT_IN_PLAN`. So a plan change appears without signing in again.
4. This is **only for looks**. The API refuses gated requests on its own ([ADR-0002](https://github.com/Sajjadhosenshohan/Decision-desk-backend/blob/main/docs/adr/0002-feature-gating.md)).

**Tenant switching:** a Super Admin chooses *Open workspace* on a tenant. The app then sends the header `X-Tenant-Id` with each request. The API allows reads only, and the UI hides every write button and shows a banner. The choice is kept in `sessionStorage`, so it ends when the tab closes.

## Project structure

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

Rules:

- A page file holds no logic. It only renders a feature component.
- A feature talks to the API only through its own `api.ts`.
- Shared UI in `components/ui` never imports from `features/`.

## Run it locally

You need Node 20.9+ (22 recommended) and the API running (see the backend README).

```bash
npm install
cp .env.example .env     # BACKEND_URL points at the API, without /api/v1
npm run dev              # http://localhost:3000
npm run build && npm start
```

To use the live API while developing, set `BACKEND_URL=https://decision-desk-backend.vercel.app`.

## Environment variables

| Name | Purpose |
|---|---|
| `BACKEND_URL` | API address **without** `/api/v1`, for example `https://decision-desk-backend.vercel.app` |
| `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS` | `true` shows the demo sign-in buttons. Use `false` for a real product |
| `NEXT_PUBLIC_DEMO_PASSWORD`, `NEXT_PUBLIC_SUPER_ADMIN_PASSWORD` | Passwords behind those buttons. They are visible in the browser, so use them for demo data only |

## Deploy (Vercel)

1. Import the repo in Vercel. The Next.js preset needs no changes.
2. Set `BACKEND_URL` to the deployed API address. Set the demo variables if you want the demo buttons.
3. Deploy. The API needs no CORS change, because the browser never calls it directly.

## Design and accessibility notes

- Semantic landmarks and headings, labelled form fields, errors announced with `role="alert"`, switches with `role="switch"`.
- Modals use the native `<dialog>`, so focus trapping and Escape come from the browser.
- Colors are tokens in `app/globals.css` with light and dark themes. Status colors only ever mean status.
- The reduced-motion setting is respected.
