# NineCube Digital — HQ Admin Re-Architecture & Owner-Only Merchant Portal Blueprint

**Status:** Proposal & SDLC Specification (Ready for Executive Approval)  
**Database Strategy:** **PostgreSQL 16+ Primary (Neon / Render)** via `DATABASE_URL` (pooled queries) & `DATABASE_URL_UNPOOLED` (startup migrations). *SQLite is retained strictly for offline local dev/CI unit tests only.*  
**Aligned With:** *NineCube Authority — Executive Brief: Multi-Category Client Systems (Pages 1–3)*  
**Scope:** NineCube HQ Admin Console, Owner-Only Merchant Services Portal, Public Site → Admin Validation Sequence, PostgreSQL Schema, API Contracts, Security & QA Plan

---

## 1. Executive Decisions & Non-Negotiable Principles

| # | Decision | Source / Rule |
| :- | :--- | :--- |
| **D1** | **No Live Merchant Operational System Inside NineCube** | Clients' live apps (e.g., `rexyl-sourcing-desk.onrender.com`) run **independently**. NineCube **does not** embed `/desk`, `<iframe>`s, or duplicate CRM databases inside the merchant panel. |
| **D2** | **Owner-Only Merchant Portal inside NineCube** | Only the registered business's **`Owner`** can access NineCube's merchant portal showing **NineCube dealings, active packages, services (SEO, Social, Inventory, Billing), invoices, renewals, ratings/reviews, and support requests**. `Staff`, `Inventory`, and `Customer` roles do **not** see NineCube commercial dealings. |
| **D3** | **Approved Payment Tiers & Strict Validity Lifecycle** | Keep 4 tiers (`Starter`, `Growth`, `Professional`, `Enterprise`). Validity follows: `Trial → Active / Live → Expiring Soon (≤14d) → Pending Payment → Past Due → Suspended`. Renewal dates **never** extend until payment clears or an authorized HQ override is logged. |
| **D4** | **Dedicated NineCube HQ Control Tower** | `ten_ninecube_hq` (`admin@ninecubedigital.online`) is the sole Platform Admin authority. It must never appear as a paying client merchant or mix with demo store data (`SKIP_DEMO_SEED=true` in production). |
| **D5** | **Full Lifecycle CRM, Retention & Review Intelligence** | HQ tracks revenue (`Paid`, `Unpaid`, `Overdue`), free trials (`Trial`, conversion funnel), **stay/cancel reasons**, upcoming renewals, **merchant ratings & reviews**, and **dynamic ticket resolution** across every merchant. |

---

## 2. Current State vs. Target State Gap Analysis

Based on the current repository (`apps/api` + `apps/web` + `db/migrations/001..009`):

| Area | Current State (Implemented) | Executive Target State (To Build) |
| :--- | :--- | :--- |
| **Merchant Portal Access** | `Owner` and `Staff` (Finance/Ops) see `My services & renewals` + internal workspace modules (`store`, `departments`, `tickets`). | **Strict `Owner`-only NineCube Portal**: shows only NineCube dealings, packages, service delivery status, invoices, renewals, ratings/reviews, and support requests. No embedded external CRM. |
| **External Systems (e.g., Rexyl)** | Sidebar has `Open Live /desk ↗` and Rexyl's 9 deep-links inside `My services & renewals`. | Clean **neutral reference card** only (*"External system managed separately — NineCube manages your subscribed packages, billing & support"*). Zero `/desk` deep-linking clutter. |
| **HQ Executive Summary** | Basic 5 KPI cards (Total, Live, Expiring, Past Due, MRR) + thin telemetry strip. | Modern **HQ Executive Dashboard**: Revenue (`MRR`, `ARR`, `Collected`, `Unpaid`, `Overdue`), Subscription Funnel (`Trial`, `Paid`, `Unpaid`, `Renewed`, `Past Due`, `Suspended`, `Cancelled`), Upcoming Renewals (7/14/30d), Avg Rating & Review Feed, Conversion Funnel, Open Ticket SLA metrics. |
| **Per-Merchant Report** | Modal with basic edit, renew, members, subs, invoices, and audit logs. | Full **Merchant 360 Dossier**: profile, payment & invoice ledger, renewal timeline, **conversion/onboarding stage**, **health score**, **stay/exit reason log**, **ratings/reviews**, **ticket stats**, and downloadable merchant report (CSV/print). |
| **Churn & Retention ("Stay or Exit")** | Cancellation simply sets `status = 'Cancelled'` with no reason captured. | Required **Exit / Retention Reason** capture on cancel/suspend (`Price`, `Budget`, `Switched vendor`, `Service quality`, `Temporary pause`, `Other`) + **Stay / Save action** log (`Discount`, `Pause`, `Support escalation`, `Plan downgrade`). |
| **Merchant Ratings & Reviews** | Does not exist. | New **1–5 ★ Ratings & Reviews** module where `Owner` submits feedback per service/overall, and HQ monitors average score, negative-review alerts, and response status. |
| **Ticket CRM & Analytics** | Flat cross-tenant table with `Open` / `In Progress` / `Resolved`. | Dynamic **Support & Ticket CRM** with priority (`Low`/`Normal`/`High`/`Urgent`), category (`Billing`, `SEO`, `Marketing`, `Inventory`, `Technical`, `General`), SLA age, assignee, resolution note, and statistical breakdown. |
| **Public Site → Admin Flow** | `#contact` inserts into `service_requests` (`tenant_id = NULL`). | Validated **Lead → Convince / Follow-up → Trial → Paid Conversion** pipeline in HQ with source tracking, stage timestamps, and conversion rate metrics. |

---

## 3. End-to-End Architecture & Public-to-Admin Validation Sequence

```mermaid
flowchart TD
  subgraph Public["1. Public Website (ninecubedigital.online)"]
    P1["Landing / Services / Plans"]
    P2["Lead Form (#contact) or Public Guide"]
    P3["Register Account (/api/auth/register)"]
  end

  subgraph HQ["2. NineCube HQ Admin Console (ten_ninecube_hq)"]
    H1["Lead & Convince Funnel<br/>(New -> Contacted -> Proposal -> Trial -> Won/Lost)"]
    H2["Merchant 360 & Renewals<br/>(Trial / Active / Expiring / Pending / Past Due / Suspended)"]
    H3["Revenue & Payment Analytics<br/>(Paid / Unpaid / Overdue / MRR / ARR)"]
    H4["Retention, Stay/Exit Reasons & Reviews<br/>(1-5 Star Feedback + Churn Alerts)"]
    H5["Dynamic Ticket CRM & SLA<br/>(Open -> In Progress -> Resolved)"]
    H6["Service Catalog & Outbox Health"]
  end

  subgraph Owner["3. Client Owner Portal (Owner Role Only)"]
    O1["My Dealings & Active Packages"]
    O2["Service Status (SEO, Social, Inventory, Billing)"]
    O3["Invoices & Hosted Pay Links (/pay/i/token)"]
    O4["Renew / Cancel (with Reason) / Submit Review"]
    O5["Support Tickets to NineCube HQ"]
  end

  P1 --> P2 --> H1
  P1 --> P3 --> H2
  H1 -->|"Convert to Trial"| H2
  H2 -->|"Provision Package"| O1
  O3 -->|"Payment Confirmed"| H3
  H3 -->|"Auto-Activate & Extend"| O1
  O4 --> H4
  O5 --> H5
  H5 -->|"Status Update"| O5
```

### Public Site ↔ Admin Logical Validation Rules
1. **Lead Validation (`POST /api/contact`)**: Valid email/phone, valid business type & stage, rate-limit friendly, deduplicate repeated identical submissions within a short window, write `lead_stage = 'New'` into HQ funnel.
2. **Registration Validation (`POST /api/auth/register`)**: Unique email (case-insensitive `409`), password minimum policy, valid `business_type` & `stage`, creates tenant with `store_status = 'Trial'`, sets `trial_ends_at = now + 14 days`, initializes owner membership, emits `auth.registered` outbox event & audit log so HQ sees the new merchant instantly via SSE.
3. **Renewal & Payment Validation**:
   - Invoiced renewals set subscription to `Pending payment` **without** extending `renews_at`.
   - Duplicate unpaid renewal invoices for the same subscription return **`409 Conflict`**.
   - Confirmed settlement (`/pay/i/<token>` or `POST /api/invoices/:id/pay` or authorized Admin `activate_paid`) **atomically** marks invoice `Paid`, sets subscription `Active`, extends `renews_at` from `max(current renews_at, now)`, restores tenant `Live`, records ledger `expense` (`Platform subscription`), and logs audit event.
4. **Cancellation / Suspension Validation**:
   - Client cancellation or HQ suspension **requires** a structured `reason_category` + optional `reason_note` (captured for retention/churn analytics).
   - Data is **never** deleted on suspension; write actions lock while history remains readable.

---

## 4. PostgreSQL Schema Blueprint (`db/migrations/010_hq_crm_analytics_reviews.sql`)

**Primary Engine:** **PostgreSQL 16+ (Neon connected on Render)**.  
Startup migrations run strictly via the direct `DATABASE_URL_UNPOOLED` connection (`db/migrations/001` → `010`), and runtime queries use the pooled `DATABASE_URL`.  
All changes below are **additive, idempotent (`IF NOT EXISTS`), and backward-compatible** with existing Render data:

```sql
-- PostgreSQL 16+ Migration 010: HQ Executive Analytics, Retention, Lead CRM & Reviews
-- Applied automatically on Render startup via DATABASE_URL_UNPOOLED

-- 1. Extend tenants with lifecycle, conversion & retention fields
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS lifecycle_stage TEXT NOT NULL DEFAULT 'Active';
  -- 'Lead' | 'Trial' | 'Onboarding' | 'Active' | 'At Risk' | 'Churned'
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS health_score INTEGER NOT NULL DEFAULT 80;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS retention_status TEXT NOT NULL DEFAULT 'Healthy';
  -- 'Healthy' | 'Watch' | 'Save in progress' | 'Insisted exit' | 'Churned'
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS exit_reason TEXT;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS exit_note TEXT;

-- 2. Extend service_requests with CRM convince/conversion funnel fields
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS lead_stage TEXT NOT NULL DEFAULT 'New';
  -- 'New' | 'Contacted' | 'Demo' | 'Proposal' | 'Won' | 'Lost'
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS assigned_to TEXT;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS follow_up_at TIMESTAMPTZ;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS lost_reason TEXT;

-- 3. Extend tickets with priority, category, SLA & resolution metadata
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS priority TEXT NOT NULL DEFAULT 'Normal';
  -- 'Low' | 'Normal' | 'High' | 'Urgent'
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'General';
  -- 'Billing' | 'SEO' | 'Marketing' | 'Inventory' | 'Technical' | 'General'
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS resolution_note TEXT NOT NULL DEFAULT '';
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ;

-- 4. Merchant Ratings & Reviews (Owner submits, HQ monitors & replies)
CREATE TABLE IF NOT EXISTS merchant_reviews (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  author_user_id TEXT NOT NULL,
  service_id TEXT,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT NOT NULL DEFAULT '',
  comment TEXT NOT NULL,
  sentiment TEXT NOT NULL DEFAULT 'neutral', -- 'positive' | 'neutral' | 'negative'
  hq_reply TEXT NOT NULL DEFAULT '',
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Retention / Stay-or-Exit Decision Log
CREATE TABLE IF NOT EXISTS retention_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  actor_user_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'cancel_requested' | 'stay_saved' | 'suspended' | 'reactivated' | 'trial_extended'
  reason_category TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. PostgreSQL Performance Indexes for HQ Executive Dashboard
CREATE INDEX IF NOT EXISTS idx_tenants_lifecycle_retention ON tenants (lifecycle_stage, retention_status);
CREATE INDEX IF NOT EXISTS idx_service_requests_lead_stage ON service_requests (lead_stage, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tickets_priority_status ON tickets (priority, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_merchant_reviews_tenant_created ON merchant_reviews (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_retention_events_tenant_created ON retention_events (tenant_id, created_at DESC);
```

> **Note:** On Render (`postgres` dialect), transactions use row-level locks (`FOR UPDATE`) and advisory locks (`pg_advisory_xact_lock`) for safe concurrent renewals and settlements. SQLite parity (`TEXT` timestamps via `ensureSqliteColumn`) is kept only so offline `npm test` runs fast without a live DB.

---

## 5. API Contract Blueprint

### A. NineCube HQ Admin Endpoints (Strictly `requirePlatformAdmin`)
- `GET /api/admin/dashboard` — Single fast executive summary payload:
  - `revenue`: `{ mrrMinor, arrMinor, collectedMinor, unpaidMinor, overdueMinor }`
  - `subscriptions`: `{ paid, unpaid, pendingPayment, pastDue, trial, active, expiring7d, expiring14d, expiring30d, suspended, cancelled, renewedCount }`
  - `merchants`: `{ total, live, trial, pastDue, suspended, atRisk, churned, newThisMonth }`
  - `funnel`: `{ newLeads, contacted, demo, proposal, won, lost, trialToPaidRate }`
  - `reviews`: `{ avgRating, totalReviews, positive, neutral, negative, latest[] }`
  - `tickets`: `{ open, inProgress, resolved, urgent, avgResolutionHours }`
  - `systemHealth`: `{ dbEngine, outboxPending, outboxFailed, uptimeSeconds }`
- `GET /api/admin/merchants/:tenantId/report` — Full Merchant 360 report (profile, subscriptions, invoices, payments, tickets, reviews, retention events, audit logs) + CSV export option.
- `POST /api/admin/merchants/:tenantId/retention` — Log a **stay/save** action, **trial extension**, **suspension**, or **reactivation** with mandatory reason category & audit log.
- `PATCH /api/admin/service-requests/:id` — Extend to update `leadStage`, `assignedTo`, `followUpAt`, `lostReason`, and `status`.
- `PATCH /api/admin/tickets/:id` — Extend to update `status`, `priority`, `category`, `assignedTo`, and `resolutionNote` (auto-sets `resolved_at`).
- `GET /api/admin/reviews` & `PATCH /api/admin/reviews/:id/reply` — View all merchant feedback & post HQ responses.

### B. Owner-Only Merchant Portal Endpoints (Strictly `requireRole(["Owner"])`, tenant-scoped)
- `GET /api/merchant/portal` — Consolidated Owner dashboard (active packages, service delivery cards, renewal countdown, pending invoices, own tickets, own submitted reviews).
- `POST /api/subscriptions/:id/cancel` — Requires `{ reasonCategory, note }`; records `retention_events` row and updates subscription status.
- `GET /api/merchant/reviews` & `POST /api/merchant/reviews` — Submit/view merchant's own 1–5 ★ reviews (sentiment computed server-side: 4–5 positive, 3 neutral, 1–2 negative).

---

## 6. Security, RBAC & Multi-Tenant Isolation Rules

1. **Server-Side Enforcement Everywhere** (never rely only on hidden sidebar items):
   - Every `/api/admin/*` route uses `requirePlatformAdmin` (`role === 'Owner' && tenantId === PLATFORM_ADMIN_TENANT_ID`).
   - Merchant commercial dealings (`/api/subscriptions*`, `/api/merchant/portal`, `/api/merchant/reviews`) are restricted strictly to **`Owner`** (blocking `Staff`, `Inventory`, and `Customer` with `403 Forbidden`, per executive directive **D2**).
   - Every query scopes strictly by `tenant_id = req.auth.tenantId` for merchant routes.
2. **Auditability**: Every payment, renewal, override, suspension, stay/exit event, review reply, and catalog price change writes an immutable `audit_logs` record.
3. **Production Cleanliness**: `SKIP_DEMO_SEED=true` prevents any dummy store data from appearing in production; only `ten_ninecube_hq` initializes automatically.
4. **No Iframe / No Credential Sharing**: External apps (like Rexyl Render) never share login sessions or embed inside NineCube.

---

## 7. SDLC Phased Implementation & QA Verification Plan

| Phase | Deliverable | Duration | Verification Gate |
| :--- | :--- | :--- | :--- |
| **Phase 1: Schema & Migrations** | `db/migrations/010_hq_crm_analytics_reviews.sql` + SQLite parity in `database.js` | 0.5 day | Fresh & upgraded SQLite boot cleanly; migration 010 valid SQL. |
| **Phase 2: Backend APIs & RBAC** | `/api/admin/dashboard`, Merchant 360 report, retention events, reviews, enhanced lead/ticket CRM, strict **Owner-only** portal guards | 1–1.5 days | Unit/integration tests in `api.test.js` covering all roles (`HQ Admin`, `Merchant Owner`, `Staff`, `Inventory`, `Customer`) + 403/409 edge cases. |
| **Phase 3: Modern HQ Admin UI** | Upgraded HQ Control Tower: Executive Summary Dashboard (revenue, funnel, trials, upcoming renewals, tickets, ratings), Merchant 360 Report drawer/modal, Retention/Exit log, Reviews & Replies, Lead Convince Pipeline, Dynamic Ticket CRM | 1.5–2 days | `tsc --noEmit` + `vite build` + visual check across desktop & mobile widths. |
| **Phase 4: Owner-Only Merchant Portal** | Focused Owner-only NineCube Portal (active dealings, packages, invoices/pay links, renewal, cancel-with-reason, submit review, support tickets); remove external `/desk` iframe/deep-link clutter | 1 day | Owner sees only NineCube dealings; Staff/Inventory/Customer blocked from portal & API. |
| **Phase 5: Full QA & Handover** | End-to-end validation (`Public Lead → Trial → Pay → Active → Review → Cancel Reason → Reactivate`), CSV export check, plain-language executive user guide update | 0.5 day | `npm run lint`, `npm run build`, `npm test` 100% green + updated `site.zip`. |

---

## 8. Confirmed Decision Record

1. **Merchant Portal Access (`Owner`-Only Now, Optional Read-Only `Finance` Later)**:
   - **Current / Launch Rule**: All NineCube commercial dealings—packages, service activations, renewals, cancellations, stay/exit reasons, and ratings/reviews—are **strictly `Owner`-only** (zero `Staff` access).
   - **Future State Option**: When requested by enterprise clients, enable a single config flag in `profiles.js` to grant **`Finance` staff *read-only* invoice & `/pay/i/` link viewing** (still blocking plan changes, renewals, cancellations, and reviews).
2. **Database Target**: **PostgreSQL 16+ (Neon on Render)** is the primary production database; SQLite is strictly for offline local/CI test runs.
3. **Implementation Gate**: Ready to begin **Phases 1–5** upon executive go-ahead.
