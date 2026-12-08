# NineCube Digital (`NineCube.Hub`) — Business & Operations User Manual

Welcome to **NineCube.Hub**, the unified Commerce Operating System and B2B Enablement Platform for retail, wholesale, fashion/lifestyle, and cross-border businesses.

This manual explains how every team member and customer uses NineCube.Hub in day-to-day operations—from launching a business workspace and running an online shop to managing stock, billing, 7 departments, external store connectors, and executive financial monitoring.

---

## 1. Quick Overview: What NineCube.Hub Does for Your Business

NineCube.Hub connects your storefront, inventory, billing, customer support, teams, external tools, and profit ledger into **one system**:

1. **Public Storefront & Hosted Payment Links (Layer 1):** Customers browse `/shop/<your-slug>` in 6 currencies (`BDT`, `USD`, `AED`, `GBP`, `EUR`, `SGD`), check out safely with atomic stock locking, and pay hosted invoices at `/pay/i/<token>`.
2. **Daily Operations (Layer 2):** Staff and warehouse teams manage SKUs, stock counts, courier parcel bookings (`Steadfast` / `DHL`), B2B invoices, support tickets, and 7 department budgets.
3. **External Connectors & Event Engine (Layer 3 · CCE v1):** Sync existing tools (`WooCommerce`, `SSLCommerz`, `Stripe`, `Steadfast`, `Shopify`) into your ledger using idempotent syncs and asynchronous webhook ingestion (`202 Accepted`) without migrating away from what already works.
4. **Executive Control (Layer 4 · CMP Cockpit):** Business owners monitor consolidated revenue, net margin, 3-way settlement reconciliation, immutable audit logs, and automated **Needs Attention** alerts updated live across the workspace.

---

## 2. Getting Started & Signing In

### Option A: Explore Immediately with the Demo Workspace or 24-Hour Sandbox
1. Open the application and click **Sign in** (or **Try 24h Sandbox** from the landing page).
2. On the Sign-In screen, you have three tabs:
   * **Testing Role Switcher:** One-click sign-in as any of the 4 workspace roles on the sample business (*Dhaka Thread & Co.*):
     * **Owner (`owner@dhakathread.com`)** — Full executive control
     * **Staff (`staff@dhakathread.com`)** — Daily operations, billing, teams & support
     * **Inventory (`inventory@dhakathread.com`)** — Products, warehouse counts & dispatch
     * **Customer (`customer@dhakathread.com`)** — Buyer portal (own orders, invoices, tickets)
     * *(Demo password for Email Sign In: `NineCube2026!`)*
   * **Email Sign In:** Log in with your registered email and password.
   * **Create Account:** Register a brand-new, isolated business workspace (you automatically become the **Owner** of your new tenant).
3. **24-Hour Sandbox:** Creates a completely isolated temporary workspace preloaded with sample SKUs, orders, invoices, and departments so your team can test safely without affecting live data.

---

## 3. Roles & Permissions Matrix

NineCube enforces strict **Role-Based Access Control (RBAC)** on both navigation menus and backend API routes:

| Role | Primary Responsibility | Allowed Screens & Actions | Restricted From |
| :--- | :--- | :--- | :--- |
| **Guest** (Public) | Browse & buy | Public site, Solutions/Pricing, Public Guide bot, Book Walkthrough, `/shop/:slug` checkout, `/pay/i/:token` payments, launch 24h Sandbox | All internal workspace screens |
| **Customer** | Track purchases | **Overview** (own summary), **My online shop** (own orders & tracking), **Billing & invoices** (own invoices & pay links), **Customer help desk** (own tickets), **My account** | Other customers' data, stock editing, creating invoices, teams, finance, connectors, audit logs |
| **Inventory** | Warehouse & fulfillment | **Overview**, **My online shop** (add SKUs, restock/adjust stock ledger, view orders, book couriers), **Ask the Guide** (stock checks), **Getting started**, **My account** | Billing & invoices, teams & budgets, help desk, finance, connectors, audit logs |
| **Staff** | Day-to-day business ops | Everything in **Inventory** + **Find tools & services**, **Billing & invoices** (create, send, remind, record payments, export CSV), **Teams & budgets** (log expenses, update KPIs/projects/directive status), **Customer help desk**, **Merchant Club** (view) | Voiding invoices, billing legal/tax settings, issuing executive directives, **CMP Executive Cockpit**, **Money & Profit**, **Connectors Hub**, **Audit logs** |
| **Owner** | Business Owner / MD | **Full tenant access** across every operational and executive screen, including voiding invoices, billing settings, issuing directives, **Money & Profit**, **Connectors Hub & Event Outbox**, **Merchant Club** apply/verify, and **Audit logs** | Other merchants' tenants (each business is strictly isolated by `tenant_id`) |

---

## 4. Workspace Navigation & Tools

* **Left Sidebar:** Organized into **Start**, **Run my business**, **Executive CMP**, and **Account**. Only pages permitted for your role are shown. You can collapse/expand the sidebar anytime.
* **Breadcrumb Trail:** Located at the top of the workspace so you always know which module, department, or order detail you are viewing and can jump back in one click.
* **Quick Search (`Ctrl + K` / `⌘ + K`):** Jump directly to any workspace screen by typing its name.
* **Currency Switcher:** Switch display figures live across `BDT (৳)`, `USD ($)`, `AED`, `GBP (£)`, `EUR (€)`, and `SGD (S$)`. All underlying transactions remain stored accurately in integer minor units.
* **Plain-Words Glossary (`?`):** Explains accounting and operations terms (e.g., *Minor units*, *3-way reconciliation*, *RTO*, *CCE v1*) inside the workspace.

---

## 5. Step-by-Step Daily Operating Guide

### A. Launch Readiness (`Getting started`) — *Owner, Staff, Inventory*
1. Open **Getting started** in the sidebar.
2. Work through the **4-step Activation Checklist**:
   1. Business profile confirmed
   2. Software & service selections reviewed
   3. Initial SKUs & reorder points loaded
   4. Final launch sign-off
3. Your completion percentage updates on the **Overview** screen.

---

### B. Managing Products, Stock & Online Orders (`My online shop`) — *Owner, Staff, Inventory*

#### 1. Add a New Product (SKU)
1. Go to **My online shop** → click **Add product**.
2. Enter **SKU** (unique code, e.g., `DT-106`), **Name**, **Description**, **Price (BDT)**, **Initial Stock**, and **Reorder Point**.
3. Click **Save**. The product immediately appears on your public storefront (`/shop/<your-slug>`) and records an initial entry in the **Inventory Ledger**.

#### 2. Adjust Stock (Restock, Return, or QC Write-Off)
1. Under **Products & orders**, click **Adjust stock** beside any SKU.
2. Enter a positive or negative quantity delta and choose the reason:
   * `restock` — New inventory received from supplier
   * `rto_return` — Returned courier parcel verified back into sellable stock
   * `qc_writeoff` — Damaged/failed QC unit removed from stock
   * `manual_adjustment` — Physical stock count correction
3. Submit. Stock balances cannot go below `0`, and every movement is permanently recorded in the **Inventory ledger** tab.

#### 3. Storefront Checkout (How Customer Purchases Work)
1. Click **Visit SSR shop** to open `/shop/<your-slug>`.
2. Customers pick a currency, add items to their bag, fill in delivery contact details, choose **SSLCommerz / bKash / Nagad**, **Stripe**, or **COD**, and click **Place order**.
3. **Atomic Protection:** Checkout locks product stock inside a database transaction—if two buyers try to buy the last unit at the same time, the first succeeds and the second sees an out-of-stock notice (preventing oversells).
4. Paid orders automatically record settled payments and income in **Money & Profit** and generate a hosted invoice link.

#### 4. Book Courier Dispatch (`Steadfast` / `DHL`)
1. In **My online shop**, locate an order with status `Processing`.
2. Click **Book Steadfast** (or dispatch action).
3. NineCube books the shipment, generates a tracking code (e.g., `SF-******`), sets the order status to `Shipped`, and updates 3-way reconciliation metrics.

#### 5. Update Shop Settings (*Staff, Owner*)
* Update **Business Name**, **Store Status** (`Draft`, `Ready for review`, `Live`), and **Default Currency** under shop settings.

---

### C. Billing, Hosted Invoices & Settlements (`Billing & invoices`) — *Owner, Staff*

#### 1. Create & Send an Invoice
1. Open **Billing & invoices** → click **New invoice**.
2. Fill in **Customer Name**, **Email**, **Address**, **Currency**, **Issue Date**, **Due Date**, optional **Discount** / **Tax %**, and **Line Items** (description, quantity, unit price).
3. Save as **Draft** or **Sent**.
   * If **Draft**, click **Send** when ready to make it payable.
   * Every invoice gets a unique hosted payment URL (`/pay/i/<token>`).

#### 2. Remind Customers or Record Manual Payment
* **Send Reminder:** Click **Remind** on any `Sent` or `Overdue` invoice to log a reminder (`reminder_count` increments and timestamps `last_reminded_at`).
* **Customer Online Payment:** Share the `/pay/i/<token>` link. Customers can pay via **SSLCommerz/bKash**, **Stripe**, or submit a **Bank** transfer reference, or print/save a clean PDF copy.
* **Manual Settlement:** Staff or Owner can click **Mark paid** to settle an invoice directly; this automatically creates a `Settled` payment and posts an income line in **Money & Profit**.
* **Export & Print:** Export CSV reports safely (formula-injection protected) or use the dedicated print layout for clean physical invoices.

#### 3. Owner-Only Billing Controls (*Owner*)
* **Void an Invoice:** Only the **Owner** can void erroneous or cancelled invoices.
* **Billing Settings:** Configure legal company name, Tax/BIN ID, invoice numbering prefix (e.g., `INV` or `NCD`), default due days, and invoice footer notes.

---

### D. Running Your 7 Departments (`Teams & budgets`) — *Owner, Staff*

NineCube organizes company operations into **7 departments**:
1. **Sales** — Leads, conversion, monthly revenue
2. **Operations** — On-time delivery, task completion, operational issues
3. **Stock** — Inventory accuracy, low-stock SKU count, turnover
4. **Money** — Expense capture, invoice collection, bank settlement match
5. **Marketing** — Campaign reach, customer enquiries, cost per enquiry
6. **Customer Help** — Ticket resolution %, first-reply hours, satisfaction
7. **People** — Staff training %, attendance, open positions

#### What Staff & Owner Do Here:
* **Log Department Expense:** Select a department → click **Add expense** → enter description, category, amount, and date. Spend updates against the department budget immediately and posts to **Money & Profit**.
* **Update KPI Actuals:** Click **Update** on any KPI card to record current performance. KPIs automatically evaluate whether higher or lower values are better (e.g., *Low-stock SKUs* or *Hours to first reply* flag green when lower).
* **Track Projects:** Create department projects with budgets and due dates, and update statuses (`Planned` → `In progress` → `Needs attention` / `Delayed` → `Done`).
* **Respond to Executive Instructions:** Update directives issued by the Owner (`Sent` → `In progress` / `Stuck` → `Done`).

---

### E. Customer Support (`Customer help desk`) — *Owner, Staff, Customer*

1. **Customers** submit support tickets linked to an order number (e.g., courier tracking query or return request) and view live status updates.
2. **Staff & Owner** review all incoming tickets and advance statuses from `Open` → `In Progress` → `Resolved`.

---

### F. Selecting Tools & Requesting Done-For-You Services (`Find tools & services`) — *Owner, Staff*

1. Browse the **4 Bundled Tiers**, **8 SaaS Modules**, and **14 Custom Enablement Services** (Brand design, Ads, SEO, Marketplace setup, Custom Software, ERP integration, Staff Training, Full Accounting).
2. Click **Select plan** on any SaaS module to record a subscription selection, or submit a **Service Request** choosing your preferred contact channel (`WhatsApp`, `Email`, or `Phone`).

---

## 6. Executive Control & Monitoring (*Owner Only*)

### A. CMP Executive Cockpit (`CMP executive cockpit`)
The dark Layer 4 cockpit gives the business Owner a live executive briefing:
* **Headline KPIs:** Consolidated Revenue, Net Margin, Orders & Average Order Value (AOV), **3-way Settlement Match** (`Paid Orders / Total Orders` + courier parcels booked), and Active Projects.
* **12-Week Revenue Trend & Channel Attribution:** See revenue momentum and channel breakdown (Storefront, WooCommerce, etc.).
* **Needs Attention Queue (CQRS Projection):** Automatically highlights:
  * Departments at ≥80% or ≥100% of monthly budget
  * KPIs below 85% of target
  * SKUs at or below reorder point
  * Overdue invoices & rising courier SLA times
* **Issue Executive Instruction:** Click **+ Issue instruction** to assign an urgent directive directly to any of the 7 departments.

### B. Money & Profit (`Money & profit`)
* View total settled sales, total recorded expenses, net profit, margin %, outstanding receivables, and spend per department.
* Record ad-hoc income or expense ledger entries directly.
* Export the entire financial ledger to CSV (`ninecube-ledger.csv`).

### C. Connectors Hub & Event Outbox (`Connectors hub`)
1. **Connect a Tool:** Click **Connect** on `WooCommerce`, `SSLCommerz`, `Stripe`, `Steadfast`, or `Shopify`.
2. **Sync Now vs. Async (`202`):**
   * **Sync now:** Synchronously ingests an idempotent batch and updates orders/ledger immediately.
   * **Async (202):** Queues an incoming webhook event into the **Transactional Event Outbox** (`202 Accepted`) for non-blocking background processing.
3. **Outbox & Consumer Deliveries Panel:** Monitor `Pending`, `Processed`, and `Failed` domain events, inspect which consumers ran (`cmp_alert_projector`, `inventory_reorder_guard`, `billing_fulfillment_dispatcher`, `connector_async_ingestor`, `live_stream_broadcaster`), click **Flush outbox** to drain pending events on demand, or click **Retry** on any failed event.

### D. Merchant Club (`Merchant Club`) — *Owner, Staff*
* **Staff & Owner** can browse the verified B2B directory across Bangladesh, UAE, Singapore, and global trade corridors.
* **Owner** can submit or update the company's Merchant Club application (`Manufacturer`, `Supplier / Wholesaler`, `Distributor / Retailer`, `Importer / Exporter`, `Service Provider`) and verify membership status.

### E. Audit Logs (`Audit logs`)
* Displays a chronological, immutable log of every sensitive action across the business (logins, stock adjustments, invoice creations/payments/voids, expenses, directives, connector syncs) with actor, role, entity, and before/after values. Supports clean physical/PDF printing.

---

## 7. Using **Ask the Guide** Effectively

You can open **Ask the Guide** from the bottom-right floating button on any page or from the sidebar inside the workspace:
* **On the Public Site (`Guest`):** Ask about plans, pricing, Layer 3 connectors, atomic stock locks, or Merchant Club, or click suggested quick actions to jump straight to booking a walkthrough or starting a sandbox.
* **Inside the Workspace (`Owner`, `Staff`, `Inventory`, `Customer`):** Ask natural questions such as:
  * *"Which SKUs are low on stock?"*
  * *"Check overdue invoices"*
  * *"Explain 3-way reconciliation"*
  * *"Track my order"* *(Customer)*
* Your chat history is saved privately per user and business, and you can clear your conversation anytime.

---

## 8. Best Practices for Running a Successful Business on NineCube

1. **Set realistic reorder points on every SKU:** Let the automatic stock guard warn you before weekend campaigns or supplier lead times cause stockouts.
2. **Check the 3-way reconciliation daily:** Ensure `Total Orders`, `Paid Orders`, and `Courier Booked` stay aligned—any gap reveals uncollected COD, pending gateway settlements, or unshipped orders.
3. **Require Staff to log all department expenses:** Accurate net profit and margin depend on recording marketing, operations, and logistics costs under their respective departments.
4. **Always use Hosted Pay Links (`/pay/i/:token`) for B2B invoices:** Customers pay faster with Stripe/SSLCommerz/bKash, and settlement reconciles automatically without manual bookkeeping.
5. **Review `Needs Attention` & `Audit logs` weekly:** Catch budget overruns, courier SLA bottlenecks, and unauthorized changes early.
6. **Keep Roles Strictly Separated:** Assign warehouse staff to `Inventory`, sales/ops coordinators to `Staff`, and reserve `Owner` strictly for founders/finance leads.
