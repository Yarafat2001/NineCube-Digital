# NineCube Digital — Full-Stack Testing Platform (`NineCube.Hub`)

Complete implementation of the 14-day roadmap from [CLIENT_FINAL_ROADMAP_AND_SYSTEM_BLUEPRINT.md](docs/prototype-audit/CLIENT_FINAL_ROADMAP_AND_SYSTEM_BLUEPRINT.md):

- **Backend (`apps/api`)**: Node 22 LTS + Fastify 5 + Zod + `node:sqlite` ACID runtime database (with PostgreSQL 16 RLS DDL parity in `db/migrations/001_postgresql_16.sql`).
- **Frontend (`apps/web`)**: React 19 + TypeScript + Tailwind CSS v4 + Radix UI (`Dialog`, `Popover`) + Lucide icons (`DM Sans` + `JetBrains Mono` `tabular-nums`).
- **SSR & Hosted Surfaces**:
  - Public Front Door + `#contact` lead capture (`/` + `POST /api/contact`)
  - Multi-Currency SSR Storefront (`/shop/dhaka-thread` + atomic `BEGIN IMMEDIATE` stock-locked checkout)
  - Hosted Invoice Payment Links (`/pay/i/<token>` + IPN settlement)
  - Light Operational Workspace (`#F7F5F2`) + Layer 4 Dark CMP Executive Cockpit (`#141112`)

## Quick Start (Testing Mode)

```bash
npm install
npm run build
npm start
```

Open `http://localhost:3000`:
- Click **Login & Roles** to switch instantly between **Owner (`Tariq Rahman`)**, **Staff (`Nadia Karim`)**, **Inventory (`Rafiq Hasan`)**, **Customer (`Amina Chowdhury`)**, or launch an **isolated 24-hour Sandbox tenant**.
- Visit `http://localhost:3000/shop/dhaka-thread` to test the multi-currency SSR storefront and atomic checkout.

## Automated Verification

```bash
npm test
```

Runs `apps/api/tests/api.test.js` covering 5-role RBAC enforcement, parallel checkout oversell prevention, SSR storefront & hosted invoice IPN settlement, SQL ledger reconciliation, CSV formula-injection escaping, CCE v1 connector idempotency, 24-hour sandbox isolation, and `audit_logs`.
