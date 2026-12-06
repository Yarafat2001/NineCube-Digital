# NineCube Digital — International Business Enablement, CMP & Merchant Network System Blueprint

> **Document Purpose:** Formal, client-ready system specification and 14-day launch roadmap for **NineCube Digital** (**[ninecubedigital.online](https://ninecubedigital.online)**), uniting the public platform website with the selected **Merchant Workspace Prototype ([ninecube-workspace-v2.html](file:///C:/Users/yeasi/OneDrive/Desktop/NineCube-Digital/ninecube-workspace-v2.html))** into one **multi-market, multi-currency, 100% recordable and manageable platform**.
>
> **Attached Technical Reference:** [COMPONENT_INVENTORY.md](file:///C:/Users/yeasi/OneDrive/Desktop/NineCube-Digital/docs/prototype-audit/COMPONENT_INVENTORY.md) | [Live & Prototype Visual Captures](file:///C:/Users/yeasi/OneDrive/Desktop/NineCube-Digital/docs/prototype-audit/captures)

---

## 1. About the Business & System Overview (What NineCube Digital Is)

### 1.1 Core Business Identity & International Reach
**NineCube Digital** is an **International Business Enablement Platform, Commerce Management Platform (CMP), and B2B Merchant Network** built for retail, fashion/lifestyle, wholesale/distribution, food/restaurant, healthcare, manufacturing, and professional service businesses across **Bangladesh, South Asia, the Middle East, Europe, North America, and cross-border markets**.

Unlike narrow storefront-only tools or disconnected agencies, NineCube combines **four integrated pillars** so founders can launch operations, automate teams, track every financial/inventory record, and access cross-border B2B trade from one connected system:

1. **Pillar 1 — Ready-Made SaaS Software (8 Core Modules):**
   `Online Shop` (Starter / Growth / Business), `Business Website`, `Stock Tracker`, `Customer List & Follow-ups (CRM)`, `Sales & Orders Tracker`, `Team & Task Manager` (7 departments), `Customer Help Desk`, and `Owner's Dashboard (CMP)`.
2. **Pillar 2 — Done-For-You Enablement, Advisory & Training Services (14 Offerings):**
   `Business Growth Plan`, `Brand & Logo Design`, `Product Photos & Descriptions`, `Online Ads & Campaigns`, `Social Media Handling`, `SEO & Google Visibility`, `Online Marketplace Setup`, `Payments & Delivery Integration`, `Custom Software & Automation`, `ERP & System Integration`, `Staff Training`, `Business Process Consulting`, `Custom-Built Website or Shop`, and `Full Accounting (Advanced)`.
3. **Pillar 3 — Unified Workspace & 4-Layer CMP Intelligence (`ninecubedigital.online` + `ninecube-workspace-v2.html`):**
   Daily operational execution (**My Online Shop**, **Billing & Invoices**, **Money & Profit**, **Teams & Budgets** across 7 departments) + **Layer 3 Data Connectors** (APIs, webhooks, scheduled sync, approved exports) feeding **Layer 4 Executive CMP** (`Owner's Overview`, `Needs Attention` anomaly engine, performance trends, and channel attribution).
4. **Pillar 4 — NineCube Merchant Club (B2B Trade, Supplier & Market Intelligence Network):**
   A members-only business network connecting verified **Manufacturers, Suppliers/Wholesalers, Distributors/Retailers, Importers/Exporters, and Service Providers** (`৳2,500/month*` or regional equivalent), providing a vetted directory, market intelligence briefs, and cross-border sourcing/trade opportunities.

### 1.2 100% Recordable & Manageable System Guarantee
- **Every Operational Event Recorded:** Every SKU edit, stock movement (`inventory_ledger`), order, invoice, payment settlement, courier scan, team expense, executive instruction, service quote, and Merchant Club application is stored with actor ID, timestamp, and before/after diff in immutable `audit_logs`.
- **Multi-Currency Ledger Architecture:** All monetary records use `currency_code` + integer `amount_minor` (`BDT`, `USD`, `AED`, `GBP`, `EUR`, `SGD`)—never floating-point numbers.
- **Bundled & Transparent Packaging:** Combines consultative onboarding (**`Starter`**, **`Growth`**, **`Professional`**, **`Enterprise`** bundled plans) with clear modular add-ons and honest system limits.

---

## 2. Prototype Selection & Website Alignment

### Selected Foundation: **Merchant Workspace Prototype ([ninecube-workspace-v2.html](file:///C:/Users/yeasi/OneDrive/Desktop/NineCube-Digital/ninecube-workspace-v2.html))**

Between the two workspace prototypes audited, the **Merchant Workspace Prototype (`ninecube-workspace-v2.html`, scored `7.40 / 10`)** is selected over the **Earlier Concept Prototype ([ninecube-prototype-updated (1).html](file:///C:/Users/yeasi/OneDrive/Desktop/NineCube-Digital/ninecube-prototype-updated%20(1).html), scored `5.36 / 10`)** to become the live system behind `ninecubedigital.online`'s reserved `#/login` and `#/merchant` routes.

| Evaluation Dimension | Live Website (`ninecubedigital.online`) | Earlier Concept Prototype (`ninecube-prototype-updated (1).html`) | Selected Merchant Workspace (`ninecube-workspace-v2.html`) |
| :--- | :--- | :--- | :--- |
| **Role in Final System** | Public front door, 4-layer CMP thesis & lead capture (`#/login`, `#/merchant` placeholders) | Superseded early draft with dead task code and truncated mobile nav | **Operational Platform Core** behind `#/login` and `#/merchant` |
| **Service & Ops Depth** | Explains Enablement + CMP + bundled tiers | Basic CRUD; lacks invoicing and guided onboarding | Full **Billing & Invoices**, **Money & Profit**, **Online Shop**, **Teams & Budgets**, **SaaS/Custom Catalog (8+14)**, **Merchant Club**, Tour & Glossary |
| **Visual & Mobile Fit** | `#111011` ink, `#F59726` accent, `#FAFAF8` paper, `#141112` dark CMP | Generic navy `#15243b`, raw emojis, drops `My Account` on mobile | Warm ink `#231F20`, `#F59626`, SVG icons, all 11 routes reachable on mobile |

---

## 3. All User Types & Role-Based Governance (RBAC)

To ensure every record is safely managed across global and regional teams, the live platform enforces **5 explicit user roles**:

| # | User Type / Role | Access Entry / Surface | Recordable & Manageable Capabilities | Strict Security & Access Boundaries |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **`Guest`**<br>*(Public Visitor / Shopper)* | `ninecubedigital.online`<br>`shop.<domain>/<slug>` | • Browse NineCube capabilities/plans & book consultative walkthrough (`/api/contact`).<br>• Launch an isolated 24-hour **Interactive Sandbox** from `#/login`.<br>• Browse multi-currency SSR storefront & add items to cart. | Public read + lead/order submission only; zero access to internal merchant workspaces. |
| **2** | **`Customer`**<br>*(Verified B2C / B2B Buyer)* | `shop.<domain>/<slug>/account`<br>`pay.<domain>/i/<token>` | • Complete checkout via international/regional gateways (**Stripe / SSLCommerz / COD**).<br>• Track live courier deliveries & order history.<br>• Open hosted invoice links (`pay./i/<token>`), download PDFs, pay online, submit return/support requests. | Scoped strictly to own `customer_id` orders and cryptographically signed invoice tokens. |
| **3** | **`Staff`**<br>*(Sales, Support, Ops & Dept Leads)* | `app.<domain>/ops/*` | • Process orders, print packing slips, book courier parcels in 1 click.<br>• Issue/send customer invoices, record payments, handle **Customer Help Desk** tickets, update assigned **Teams & Budgets** projects/KPIs/expenses. | **Blocked** from voiding paid invoices, viewing company-wide net margin/bank balances, revoking connectors, or editing company RBAC. |
| **4** | **`Inventory`**<br>*(Warehouse & Fulfillment Lead)* | `app.<domain>/inventory/*` | • Manage products, variants, SKUs, and reorder thresholds.<br>• Execute pick/pack dispatch & record every restock, transfer, and courier return (RTO) QC write-off in append-only `inventory_ledger`. | **Blocked** from customer invoicing, financial ledger exports, marketing spend, and billing settings. |
| **5** | **`Owner / MD`**<br>*(Executive / Tenant Admin)* | `app.<domain>/cmp/*`<br>`app.<domain>/settings/*` | • Full **Layer 4 CMP Cockpit** (multi-currency revenue, orders, AOV, channel share, cohorts, ROAS, net margin, `"Needs Attention"` feed).<br>• Full **Money & Profit** SQL ledger, **Connectors Hub**, **Executive Instructions**, **Merchant Club** membership/directory, RBAC & `audit_logs` viewer. | Full tenant authority (`tenant_id` isolated); every void, refund, connector revoke, and role change is logged immutably in `audit_logs`. |

---

## 4. Platform Gaps, Service Alignment & Chatbot Upgrade

### 4.1 Confirmed Gaps & Concrete Remediation Plan

| ID | Asset & Area | Confirmed Gap / Defect | Impact on Real Users | Specific Fix in 14-Day Release |
| :---: | :--- | :--- | :--- | :--- |
| **G1** | **Workspace** *(Missing CMP Cockpit)* | Lacks `ninecubedigital.online`'s **Layer 4 CMP Executive View** (12-week trend, conversion, channel share, cohorts, ROAS, zone delivery SLA alerts). | Owners expect the executive visibility promised on the public website. | Add **CMP Executive Overview** (`#141112` dark mode) + **Needs Attention** alerts driven by live SQL aggregations. |
| **G2** | **Workspace** *(Missing Layer 3 Connectors)* | Lacks **Connectors Hub** to link existing storefronts, gateways, or couriers without migrating. | Breaks the core promise of connecting existing business systems. | Add **Connectors Hub** (`WooCommerce`, `Shopify`-ready, `Stripe / SSLCommerz`, `Steadfast`) via `CCE v1` + Disconnect button. |
| **G3** | **Recordability, Multi-Currency & Merchant Club** | Prototype hardcodes `BDT`-only `৳`, `cash: 410000`, `localStorage`, and `logout()` leaks data; `Shop Save` & `sendReminder()` are no-ops; **Merchant Club** & **Service Quotes** are browser-only without verification or CRM routing. | Blocks international brands, falsifies cash, loses service/Club leads, and leaks session state. | Move all entities to **PostgreSQL (`currency_code + amount_minor`, RLS, `audit_logs`)**; wire `Shop Save`, SMS/email reminders, real **Service Quote CRM routing**, and verified **Merchant Club** directory/intake. |
| **G4** | **Packaging Alignment** | Workspace lists standalone `৳2k–৳15k` SaaS prices vs. website's bundled **`Starter / Growth / Professional / Enterprise`** tiers. | Creates pricing confusion between website and app. | Align bundled tier mapping (`Starter..Enterprise`) with optional SaaS/Service add-on selection and walkthrough quotes. |
| **G5** | **Live Website (`#/contact`, `#/login`)** | `#/contact` overflows horizontally on mobile (`460px` on `390px`, `+70px`); contact form is demo-only; `#/login` & `#/merchant` are static stubs. | Mobile visitors face horizontal scroll and dead lead/login routes. | Fix `.stack > .row` CSS wrapping (`0px` overflow), deploy `POST /api/contact`, and connect `#/login` & `#/merchant` to `NineCube.Hub`. |
| **G6** | **Mobile UX, Security & A11y** | `24` workspace & `19` site targets `<40px`; toast overlaps nav; `CODE th` clips; CSV exports lack `= + - @` escaping; modals lack focus traps. | Hard to tap on phones, inaccessible dialogs, and Excel formula-injection risk. | Enforce `44px` tap targets, place toast at `bottom-20`, use Radix `FocusScope` modals, prefix dangerous CSV cells with `'`. |

### 4.2 Chatbot (`Ask the Guide`) Verification & Upgrade Plan
Direct inspection of `ninecube-workspace-v2.html` (`pages.assistant` / `askGuide()`, lines 778–805) confirms:
- **Current Behavior:** It is **not AI**—it is an offline **6-rule regex keyword matcher** (`stock`, `profit`, `sell`, `customer`, `market`, `manual`). It misses prompts like *"invoice"*, *"Merchant Club"*, or *"courier"*, loses chat history on refresh, cannot launch app actions, cannot read live metrics, and has no human support escalation.
- **Day 1–14 Release (Actionable Guided Helper):** Persist conversation history per user, remove the misleading `"DEMO GUIDE"` badge, add **1-click action buttons** (*"Create Invoice"*, *"Add Product"*, *"Apply to Merchant Club"*, *"Connect Store"*), cover invoice/service/courier keywords, and show a **"Talk to NineCube Support / Book Walkthrough"** button when unmatched.
- **Week 3–4 Upgrade (Read-Only Live-Data AI):** Connect an LLM strictly scoped to `tenant_id` via read-only SQL views so owners ask *"Which SKUs risk stockout this week?"* or *"What are my top service requests?"* and get verified live answers.

---

## 5. Why We Use **Node.js 22 LTS + Fastify + Zod** for the Backend

| Component | Specific Role in NineCube.Hub | Why Chosen Over Alternatives | Business & Long-Term Support Impact |
| :--- | :--- | :--- | :--- |
| **Node.js 22 LTS** *(Support through Apr 2027)* | Runs the API server, `BullMQ` workers (PDFs, SMS/email, webhook retries), and SSR storefront in **one TypeScript runtime**. | Unlike Python/PHP/Go backends paired with React, **one language** shares exact multi-currency `amount_minor` math and state enums across frontend, API, and workers. | Eliminates data-drift bugs; a small team ships 2× faster; guaranteed security patches through **2027+**. |
| **Fastify** *(TypeScript Framework)* | Modular API handling Auth/RBAC, multi-currency checkout, invoicing, Merchant Club, service quotes, and concurrent webhooks (Stripe, SSLCommerz, couriers, WooCommerce). | **2–3× lower overhead than Express** with clean plugin isolation per domain (`orders`, `invoices`, `connectors`, `cmp`, `club`) and auto-generated **OpenAPI** docs—without NestJS boilerplate slowing a 14-day build. | Clean module boundaries scale smoothly from founding merchants to multi-country enterprise tenants. |
| **Zod** *(Runtime Schema Validator)* | Validates **every** API payload, CSV import, service quote, and third-party webhook at the system boundary before business logic runs. | Plain TypeScript types disappear at runtime; Zod validates untrusted external JSON live and infers TypeScript types from the same schema. | Rejects invalid currencies, negative quantities, or tampered webhook payloads (`400`) before touching PostgreSQL. |

---

## 6. Frontend, Backend & UI/UX Renewal Architecture

### 6.1 Frontend (5 Roles) <-> Backend (Node 22 + Fastify + Zod) <-> Database & Global/Regional Ecosystem

```mermaid
flowchart LR
    subgraph FE["Frontend Layer (React 19 + TypeScript + Tailwind + Radix UI)"]
        R1["1. Guest: ninecubedigital.online<br/>+ Multi-Currency Storefront SSR"]
        R2["2. Customer: Store Account<br/>+ pay.ninecube/i/token"]
        R3["3 & 4. Staff & Inventory: Light Ops<br/>(#FAFAF8 Orders, Stock, Invoices, Support)"]
        R4["5. Owner / MD: Dark CMP Cockpit<br/>(#141112 Metrics, Alerts, Club, Audit Log)"]
    end

    subgraph BE["Backend Modular Monolith (Node.js 22 LTS + Fastify + Zod)"]
        MW["Zod Boundary Validation + Auth & 5-Role RBAC Guard (tenant_id)"]
        M1["Layer 1 Ops: Storefront, Atomic Stock Ledger, Invoices, Teams, Club"]
        M3["Layer 3 CCE v1 Ingestion: Signed Webhooks + 15m Poll + Dedup"]
        M4["Layer 4 CMP Engine: 3-Way Settlement Reconciliation + Anomaly Alerts"]
    end

    subgraph INFRA["Recordable ACID Data, Queues & Global/Regional Ecosystem"]
        PG[("PostgreSQL 16 (RLS + currency/amount_minor)<br/>Immutable audit_logs + WAL PITR <= 5m")]
        RD[("Redis + BullMQ + R2<br/>PDFs, Notifications, Retry DLQ")]
        BD["Global & Regional Ecosystem<br/>Stripe / SSLCommerz / bKash • Steadfast / DHL<br/>WooCommerce / Shopify / Marketplaces"]
    end

    R1 & R2 & R3 & R4 --> MW
    MW --> M1 & M3 & M4
    M1 & M3 & M4 --> PG
    M1 & M3 --> RD
    RD <--> BD
    BD -- "Signed Webhooks" --> MW
```

### 6.2 UI/UX Renewal Standards
- **Dual-Surface Brand Harmony:** Bright, calm operational workspace (`#FAFAF8` paper, `#111011` ink, `#F59726` amber primary actions, `tabular-nums` aligned multi-currency columns) paired with the `#141112` Dark Executive CMP Cockpit from `ninecubedigital.online`.
- **Recordability & Mobile Craft:** Activity drawer & `audit_logs` viewer on every core module, minimum `44×44px` mobile tap targets, toasts safely positioned at `bottom-20`, zero table clipping, and Radix `FocusScope` dialogs (`Escape` + focus restoration).

---

## 7. Step-by-Step 14-Day Release & Deployment Roadmap (User-Level)

### Scope Freeze: Day-14 Live Release vs. Week 3–4 Global & Service Expansion
- **Day-14 Live System (Safe P0 International Base):** Live website `#/contact` fix + `/api/contact`; Phone OTP/Email Auth + **5-Role RBAC** + 24h Sandbox; **Multi-Currency Storefront SSR (`BDT`/`USD`)** + **Hosted Invoice Pay Links** + **Atomic Stock Ledger (`SELECT ... FOR UPDATE`)**; **SSLCommerz + Stripe-ready Payment Adapter + COD** + **Steadfast Courier Adapter** + **WooCommerce** Layer 3 sync; **Dark CMP Cockpit** + **SQL Money & Profit** + **Teams & Budgets** + **Service Quote & Merchant Club CRM Intake** + **Needs Attention Alerts** + **Guided Helper Chatbot** + full `audit_logs` recordability.
- **Week 3–4 Fast-Follow (Omnichannel & AI Scale):** Shopify, Shopee, Lazada, Amazon & Daraz marketplace connectors via `CCE v1`, DHL/Pathao/RedX carriers, Meta/TikTok Marketing API auto-ROAS sync, verified Merchant Club public B2B directory matching, and LLM-powered read-only Q&A in *Ask the Guide*.

| Days | Sprint Track | Specific Engineering Deliverables | Clear "Done" Check |
| :---: | :--- | :--- | :--- |
| **Days 1–2** | **Website Hotfix & Recordable DB** | Fix `ninecubedigital.online` `#/contact` `460px` mobile overflow & `<40px` targets; deploy `POST /api/contact`. Init `pnpm` monorepo (`storefront`, `workspace`, `api`, `worker`). Migrate PostgreSQL 16 DDL (`tenants`, `users`, `memberships`, `products`, `inventory_balances/ledger`, `orders`, `invoices`, `payments`, `shipments`, `ledger_entries`, `service_requests`, `club_applications`, `raw_connector_events`, `audit_logs`) with `currency_code + BIGINT amount_minor` & RLS. | `#/contact` has `0px` mobile overflow; DB migrations & CI pass green. |
| **Days 3–4** | **Auth, 5-Role RBAC & Shell** | Build Phone OTP / Email Auth (`Argon2id` + HttpOnly cookies) + Fastify RBAC guard (`Guest`, `Customer`, `Staff`, `Inventory`, `Owner`). Seed isolated 24h **Demo Sandbox** from `#/login`. Build renewed React shell (`44px` tap targets, Radix dialogs, non-overlapping toasts). | Cross-tenant & RBAC tests pass 100%; `Staff` blocked from Owner P&L; clean logout. |
| **Days 5–7** | **Storefront SSR, Stock & Invoices** | Build **Storefront SSR** (`shop.<domain>/<slug>`) & checkout inside `SELECT ... FOR UPDATE` stock locks. Persist `Shop details`. Build **Billing & Invoices** (`INV-1001` DB sequence, BullMQ PDFs to R2, `pay.<domain>/i/<token>`, SMS/email reminders, safe `'=` CSV exports). | Parallel checkout test proves zero oversells; merchant prints & sends live invoice pay link. |
| **Days 8–9** | **Gateways, Courier & Connectors** | Wire **Payment Adapters (SSLCommerz + Stripe-ready interface + IPN verification)** + **COD**. Wire **Steadfast** parcel booking + tracking webhook (`Order <-> Settlement` match). Build **Connectors Hub** (`CCE v1` WooCommerce sync + `AES-256-GCM` token vault + Disconnect). | Sandbox IPN marks invoice Paid; courier tracking updates order; WooCommerce orders sync cleanly. |
| **Days 10–11** | **CMP Cockpit, Club, Quotes & Guide** | Build **Layer 4 CMP Executive View** (`#141112`: consolidated Revenue, Orders, AOV, Channels, 12-wk Trend, Net Margin); SQL *Money & Profit*; *Teams & Budgets*; live **Service Quotes & Merchant Club Intake** (with admin review status); `audit_logs` viewer + **Guided Helper Chatbot**. | Every dashboard figure & Club/Quote record reconciles cleanly in PostgreSQL and `audit_logs`. |
| **Days 12–13** | **E2E QA, 2× Load & Security Audit** | Run Playwright E2E across all 5 roles at `1440×900` & `390×844`. Run `k6` `2×` peak checkout concurrency test. Run `open-code-review-delegate` security audit (auth, RBAC, webhooks, SQL locks, XSS/CSV). | Zero critical security bugs; `p95 < 300ms`; zero stock oversells under `2×` load. |
| **Day 14** | **Production Cutover & Founding Launch** | Deploy behind Cloudflare WAF with WAL PITR (`RPO <= 5m`), Sentry, and BullMQ DLQ alerts. Connect `ninecubedigital.online` `#/login` & `#/merchant` to live `NineCube.Hub`. Onboard **3–5 Founding Brands** via 45-min walkthroughs. | **LIVE USER RELEASE:** Real brands invoicing, booking services/Club, shipping parcels & auditing every record in CMP. |
