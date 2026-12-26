# NineCube Digital — Plain-Language Guide to Admin Control, Merchant Panels & Rexyl Alignment

This guide explains how **NineCube Digital** manages client businesses, services, and renewals in plain, everyday language—so both business owners and team members can use the system without technical knowledge.

---

## 1. The Big Picture (Two Sides of NineCube)

Think of the platform as **one headquarters connected to many client businesses**:

1. **NineCube HQ (Service Provider / Platform Admin)**
   - Your internal team that oversees all registered businesses, manages service pricing, responds to inquiries/tickets, tracks monthly recurring revenue (MRR), and processes renewals.
2. **Client Businesses (Merchants)**
   - Every business that signs up with NineCube (for example, **Rexyl Textile Limited**) gets its **own private workspace**.
   - Clients can **never** see other clients' data, invoices, notes, or NineCube's internal controls.

---

## 2. Who Sees What (Roles Explained)

| Role | Whose Business They Access | What They Can Do |
| :--- | :--- | :--- |
| **NineCube Platform Admin** *(HQ Owner)* | All registered clients + NineCube's own service catalog | See all merchants, renew or pause accounts, edit service prices/availability, export CSV reports, answer all public leads and support tickets, monitor live system health. |
| **Client Owner** *(e.g. Rexyl MD)* | **Only their own business** | Run their shop/stock/billing/team workspace, view their connected live site, track active services, renew plans, toggle auto-renew, and submit service requests. |
| **Client Staff** | **Only their own business** | Handle day-to-day orders, invoices, teams, help desk tickets, and view/renew services (no private profit reports or system settings). |
| **Client Inventory** | **Only their own warehouse** | Update stock counts, view low-stock alerts, and dispatch orders. |
| **End Customer** *(Buyer)* | **Only their own orders** | Track their purchases, view/pay their invoices, and open support tickets. |

---

## 3. NineCube Admin Control (4 Tabs Explained)

Sign in as the **NineCube Platform Admin** and click **Merchants & renewals** in the left menu. You will see four tabs:

### Tab 1: Registered Merchants
- **Live Oversight Strip**: Shows whether the database is healthy, if any background notifications failed, how many invoices are unpaid, and how long the server has been running.
- **Quick-Filter Summary Cards**: Click **Registered merchants**, **Active / Live**, **Expiring ≤ 14 days**, or **Past due / Suspended** to filter the list immediately.
- **Search & Export**: Search by business name, owner name, email, or phone. Click **Export CSV** to download a spreadsheet-safe merchant list.
- **Manage & Renew Button**: Opens a full client profile where you can:
  - Change their **Plan Tier** (`Starter`, `Growth`, `Professional`, `Enterprise`).
  - Change their **Status** (`Live`, `Trial`, `Past Due`, `Suspended`).
  - Update their **Next Renewal Date** and add private **Internal Operator Notes**.
  - **Renew Service**: Choose `1`, `3`, or `12` months, pick a payment method, and either:
    - **Mark Paid & Set Live** *(immediately extends their renewal date and records the payment)*, or
    - **Issue Payable Invoice** *(creates a hosted payment link you can copy in 1 click and send via WhatsApp or Email)*.
  - View their **Team Members**, **Subscriptions**, **Recent Invoices**, and **Recent Activity History**.

### Tab 2: Service Catalog
- Shows every service NineCube offers (**4 Bundled Tiers**, **8 Ready-Made Software Modules**, and **14 Custom Services**) grouped by category (`bundles`, `sell`, `stock`, `customers`, `money`, `team`, `grow`).
- Tracks how many clients actively use each service, how much monthly revenue it generates, and how many open requests exist.
- Click **Edit** on any service to:
  - Change its **monthly price** *(takes effect immediately across the platform)*.
  - Toggle **Active / Paused** *(pausing hides it from new sign-ups)*.
  - Add an **internal HQ note**.

### Tab 3: Leads & Tickets
- **All Merchant Support Tickets**: One combined inbox for tickets from every registered business. Change status between `Open`, `In Progress`, and `Resolved`.
- **All Public Leads & Service Requests**: Shows both inquiries from the public website contact form (`#contact`) and requests submitted by logged-in clients. Move them through `Submitted → In review → Quoted → Completed` (or `Declined`).
- **Event Outbox Monitor**: Shows background system notifications. If any item shows `failed`, click **Retry**.

### Tab 4: My Services & Renewals
- The client-facing self-service screen (this is the **only** tab a regular merchant sees).

---

## 4. Rexyl Textile Limited — Merchant Panel & Live Alignment

**Rexyl Textile Limited** is pre-configured as a managed **Enterprise** merchant connected to its live system:
- **Live Site**: `https://rexyl-sourcing-desk.onrender.com/`
- **Direct Shortcuts** inside the Rexyl panel:
  - **Live Site** (`/`)
  - **Open Desk** (`/desk` — buyer intake CRM)
  - **Buyer Brief** (`/brief` — client requirement wizard)

### 4 Core Business Alignment Pillars
Inside **My services & renewals**, Rexyl sees live status cards for all core business areas:
1. **SEO Management** — Search visibility, indexing, keywords, and B2B buyer organic growth.
2. **Social Media Marketing** — LinkedIn, Meta, and Google B2B acquisition campaigns.
3. **Inventory System** — Direct link to **My online shop** for SKU tracking, stock alerts, and movement history.
4. **Billing & Invoicing** — Direct link to **Billing & invoices** for quotes, BDT/USD invoices, hosted payment links, and reconciliation.

### All 8 Aligned Services Active for Rexyl
| Service | Monthly Rate | Purpose |
| :--- | :--- | :--- |
| NineCube Enterprise Bundle | ৳48,000 | Core platform tier & priority support |
| SEO & Google Visibility | ৳15,000 | B2B export SEO & search indexing |
| Social Media Handling | ৳12,000 | LinkedIn & Meta brand management |
| Online Ads & Campaigns | ৳10,000 | Targeted buyer lead acquisition |
| Full Accounting (Advanced) | ৳8,000 | Billing, settlements & reconciliation |
| Payments & Delivery Integration | ৳5,000 | Sync with live Rexyl Render desk |
| Stock Tracker | ৳3,000 | Fabric, roll & sample stock ledger |
| Sales & Orders Tracker | ৳2,000 | Sourcing order pipeline tracking |

---

## 5. How Service Renewals & Payments Work (Step-by-Step)

1. A client opens **Merchants & renewals → My services & renewals** and clicks **Renew** (or **Renew service**).
2. They choose **1, 3, or 12 months** and a payment method (`bKash / Nagad`, `SSLCommerz`, `Bank transfer`, or `Card / Stripe`).
3. The system creates a **Renewal Invoice** with a secure payment link (`/pay/i/...`).
   - *Safety rule*: The service renewal date does **not** extend until payment is actually received, and duplicate unpaid invoices for the same service are blocked automatically.
4. When the invoice is paid (through the payment link or marked paid by NineCube Admin):
   - The subscription automatically switches back to **Active**.
   - The **renewal date extends** by the paid months *(without losing any remaining days if renewed early)*.
   - The business status returns to **Live**.
   - The payment is recorded properly as a **Platform subscription expense** (never counted as fake sales revenue).
5. If an unpaid renewal invoice is voided/cancelled, the subscription safely moves to **Past due** so nothing stays stuck.

---

## 6. Local Testing Guide (`http://localhost:3005`)

Start the server locally, open `http://localhost:3005`, and test both viewpoints:

| Viewpoint | Email | Password | What to Check |
| :--- | :--- | :--- | :--- |
| **NineCube Platform Admin** | `admin@ninecubedigital.online` | `NineCube2026!` *(or click **NineCube HQ Admin**)* | Dedicated **NineCube HQ Console**: `Registered merchants`, `Service catalog`, `Leads & tickets`, `Platform audit logs`, and `HQ account`. |
| **Rexyl Merchant Owner** | `md@rexyl.net` | `NineCube2026!` *(or click **Rexyl Textile Limited**)* | Lands directly on **My services & renewals** with live `https://rexyl-sourcing-desk.onrender.com/` links, 4 alignment cards, and 8 services. |
| **Demo Staff** | `staff@dhakathread.com` | `NineCube2026!` *(or click **Nadia Karim**)* | Merchant workspace only — sees `My services & renewals` (blocked from NineCube HQ Admin). |

---

## 7. Going Live Checklist

When you are ready to deploy updates:
1. **Backend (Render)**: Push/deploy the repository to Render so the latest API routes and database migrations (`008_merchant_subscriptions_lifecycle.sql` and `009_platform_service_catalog.sql`) run automatically.
2. **Frontend (Webuzo — `/home/annexlea/public_html/ninecube/`)**: Upload the latest `index.html`, `favicon.svg`, and the updated `assets/` CSS/JS files (or extract `site.zip` while keeping `.htaccess`), set file permissions to **`644`** (folders **`755`**), and hard-refresh the browser (`Ctrl + Shift + R`).
