# NineCube Digital — Full-Stack Testing Platform (`NineCube.Hub`)

Complete implementation of the 14-day roadmap from [CLIENT_FINAL_ROADMAP_AND_SYSTEM_BLUEPRINT.md](docs/prototype-audit/CLIENT_FINAL_ROADMAP_AND_SYSTEM_BLUEPRINT.md). For a plain-language guide to NineCube Admin Control, merchant renewals, roles, and Rexyl alignment, see [ADMIN_MERCHANT_AND_REXYL_GUIDE.md](docs/ADMIN_MERCHANT_AND_REXYL_GUIDE.md).

- **Backend (`apps/api`)**: Node 22 LTS + Fastify 5 + Zod + SQLite for local development/tests and PostgreSQL for production.
- **Frontend (`apps/web`)**: React 19 + TypeScript + Tailwind CSS v4 + Radix UI (`Dialog`, `Popover`) + Lucide icons (Inter with tabular numerals).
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

## Deploy on Render with Docker

Create a Render Blueprint from this repository and its root [`render.yaml`](./render.yaml). It builds the root Dockerfile, deploys to Ohio (near the configured Neon region), and checks `/api/health`. The free plan sleeps when idle, so the first request after inactivity may take longer.

When Render prompts for the Blueprint's unsynced variables, enter the **rotated** Neon credentials: `DATABASE_URL` must be the pooled connection string and `DATABASE_URL_UNPOOLED` the direct, non-pooled connection string. Render stores these as service secrets; never put the URLs in this file or commit them. Startup migrations use the direct URL, and application queries use the pooled URL. The container applies numbered SQL files from `db/migrations` before serving traffic.

Local development and tests continue to use SQLite. Its default file is `apps/api/data/ninecube.db`; `DB_PATH` overrides the location. Production uses Neon and does not rely on a container disk.

To build and run the image locally:

```bash
docker build -t ninecube-digital .
docker run --rm -p 10000:10000 -e DATABASE_URL -e DATABASE_URL_UNPOOLED ninecube-digital
```
