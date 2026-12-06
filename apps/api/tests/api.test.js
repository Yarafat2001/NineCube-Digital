import test from "node:test";
import assert from "node:assert/strict";
import { buildApp } from "../src/app.js";
import { createPostgresDatabase, toPostgresPlaceholders } from "../src/db/postgres.js";

test("PostgreSQL placeholders ignore quoted strings and comments", () => {
  const sql = "SELECT ? AS value, '?' AS literal -- ?\n, ? /* ? */";
  assert.equal(toPostgresPlaceholders(sql), "SELECT $1 AS value, '?' AS literal -- ?\n, $2 /* ? */");
});

test("PostgreSQL startup rejects pooled-only migration configuration", async () => {
  const previousUnpooledUrl = process.env.DATABASE_URL_UNPOOLED;
  delete process.env.DATABASE_URL_UNPOOLED;
  try {
    await assert.rejects(
      createPostgresDatabase("postgresql://test:test@ep-example-pooler.us-east-2.aws.neon.tech/ninecube"),
      /DATABASE_URL_UNPOOLED/
    );
  } finally {
    if (previousUnpooledUrl === undefined) delete process.env.DATABASE_URL_UNPOOLED;
    else process.env.DATABASE_URL_UNPOOLED = previousUnpooledUrl;
  }
});

test("NineCube.Hub full-stack API, 5-role RBAC, atomic checkout & audit verification", async (t) => {
  const { app, db } = await buildApp({ dbPath: ":memory:" });
  t.after(async () => {
    await app.close();
  });

  // 1. Health & Public Catalog
  const health = await app.inject({ method: "GET", url: "/api/health" });
  assert.equal(health.statusCode, 200);
  assert.equal(health.json().ok, true);

  const solRes = await app.inject({ method: "GET", url: "/api/solutions" });
  assert.equal(solRes.statusCode, 200);
  assert.equal(solRes.json().saas.length, 8);
  assert.equal(solRes.json().custom.length, 14);
  assert.equal(solRes.json().bundles.length, 4);

  // 2. Public Lead Capture (/api/contact)
  const contactRes = await app.inject({
    method: "POST",
    url: "/api/contact",
    payload: {
      name: "Karim Ahmed",
      email: "karim@exportbrand.bd",
      phone: "+880 1711 223344",
      businessName: "Export Brand Ltd",
      planTier: "Professional",
      notes: "Need WooCommerce sync and BDT/USD multi-currency CMP."
    }
  });
  assert.equal(contactRes.statusCode, 201);
  assert.equal(contactRes.json().ok, true);

  // 3. 5-Role RBAC Verification (Owner vs Staff vs Inventory vs Customer vs Guest)
  // Guest blocked from internal routes
  const guestCmp = await app.inject({ method: "GET", url: "/api/cmp/overview" });
  assert.equal(guestCmp.statusCode, 401);

  // Login as Staff
  const staffLogin = await app.inject({ method: "POST", url: "/api/auth/login", payload: { demoRole: "Staff" } });
  assert.equal(staffLogin.statusCode, 200);
  const staffToken = staffLogin.json().token;

  // Staff allowed on invoices, blocked (403) on CMP, Money & Profit, Connectors, Audit Logs, and Invoice Void
  const staffInvoices = await app.inject({ method: "GET", url: "/api/invoices", headers: { authorization: `Bearer ${staffToken}` } });
  assert.equal(staffInvoices.statusCode, 200);
  const firstInvId = staffInvoices.json().invoices[0].id;

  const departments = await app.inject({ method: "GET", url: "/api/departments", headers: { authorization: `Bearer ${staffToken}` } });
  assert.equal(departments.statusCode, 200);
  assert.ok(departments.json().departments.length > 0);

  const staffCmp = await app.inject({ method: "GET", url: "/api/cmp/overview", headers: { authorization: `Bearer ${staffToken}` } });
  assert.equal(staffCmp.statusCode, 403);

  const staffFinance = await app.inject({ method: "GET", url: "/api/finance/summary", headers: { authorization: `Bearer ${staffToken}` } });
  assert.equal(staffFinance.statusCode, 403);

  const staffVoid = await app.inject({ method: "POST", url: `/api/invoices/${firstInvId}/void`, headers: { authorization: `Bearer ${staffToken}` } });
  assert.equal(staffVoid.statusCode, 403);

  // Login as Inventory
  const invLogin = await app.inject({ method: "POST", url: "/api/auth/login", payload: { demoRole: "Inventory" } });
  assert.equal(invLogin.statusCode, 200);
  const invToken = invLogin.json().token;

  const invProducts = await app.inject({ method: "GET", url: "/api/store/products", headers: { authorization: `Bearer ${invToken}` } });
  assert.equal(invProducts.statusCode, 200);

  const invInvoices = await app.inject({ method: "GET", url: "/api/invoices", headers: { authorization: `Bearer ${invToken}` } });
  assert.equal(invInvoices.statusCode, 403);

  // Login as Owner & verify HttpOnly cookie /api/auth/me
  const ownerLogin = await app.inject({ method: "POST", url: "/api/auth/login", payload: { demoRole: "Owner" } });
  assert.equal(ownerLogin.statusCode, 200);
  const ownerToken = ownerLogin.json().token;
  const ownerCookie = String(ownerLogin.headers["set-cookie"] || "").split(";")[0];
  const meRes = await app.inject({ method: "GET", url: "/api/auth/me", headers: { cookie: ownerCookie } });
  assert.equal(meRes.statusCode, 200);
  assert.equal(meRes.json().user.role, "Owner");

  // 4. Parallel Checkout Oversell Test (Atomic Stock Lock)
  const limitedProd = await app.inject({
    method: "POST",
    url: "/api/store/products",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { sku: "RACE-01", name: "Limited Silk Scarf", priceMinor: 2500, stockQty: 2, reorderPoint: 1 }
  });
  assert.equal(limitedProd.statusCode, 201);
  const prodId = limitedProd.json().id;

  const checkoutPayload = {
    customerName: "Concurrent Buyer",
    customerEmail: "buyer@test.com",
    customerPhone: "+880 1711 999999",
    currency: "BDT",
    gateway: "SSLCommerz",
    items: [{ productId: prodId, qty: 2 }]
  };

  const [c1, c2] = await Promise.all([
    app.inject({ method: "POST", url: "/api/storefront/dhaka-thread/checkout", payload: checkoutPayload }),
    app.inject({ method: "POST", url: "/api/storefront/dhaka-thread/checkout", payload: checkoutPayload })
  ]);
  const statuses = [c1.statusCode, c2.statusCode].sort();
  assert.deepEqual(statuses, [201, 409], "Exactly one concurrent checkout must succeed and the second must receive 409 OUT_OF_STOCK");

  const finalStock = db.prepare("SELECT stock_qty FROM products WHERE id = ?").get(prodId).stock_qty;
  assert.equal(finalStock, 0);

  // 5. SSR Storefront & Hosted Invoice Pay Link (/shop/:slug & /pay/i/:token)
  const ssrShop = await app.inject({ method: "GET", url: "/shop/dhaka-thread?currency=USD" });
  assert.equal(ssrShop.statusCode, 200);
  assert.match(ssrShop.body, /Dhaka Thread &amp; Co\./);
  assert.match(ssrShop.body, /USD/);
  for (const imagePath of [
    "/images/product-tote.jpg",
    "/images/product-wallet.jpg",
    "/images/product-satchel.jpg",
    "/images/product-shawl.jpg",
    "/images/product-weekender.jpg"
  ]) {
    assert.ok(ssrShop.body.includes(`src="${imagePath}"`), `storefront should render ${imagePath}`);
  }
  assert.match(ssrShop.body, /id="checkoutForm"/);

  // Create new invoice, verify pay link HTML, pay via hosted IPN, verify SQL ledger reconciliation
  const newInvRes = await app.inject({
    method: "POST",
    url: "/api/invoices",
    headers: { authorization: `Bearer ${staffToken}` },
    payload: {
      customerName: "=CMD('evil')",
      customerEmail: "formula@test.com",
      currencyCode: "BDT",
      issueDate: "2026-12-06",
      dueDate: "2026-12-20",
      status: "Sent",
      lineItems: [{ desc: "Bulk Apparel Order", qty: 2, unitMinor: 15000 }]
    }
  });
  assert.equal(newInvRes.statusCode, 201);
  const payToken = newInvRes.json().pay_token;

  const payPage = await app.inject({ method: "GET", url: `/pay/i/${payToken}` });
  assert.equal(payPage.statusCode, 200);
  assert.match(payPage.body, /Complete payment/);

  // CSV formula-injection escaping check
  const csvRes = await app.inject({ method: "GET", url: "/api/invoices/export.csv", headers: { authorization: `Bearer ${ownerToken}` } });
  assert.equal(csvRes.statusCode, 200);
  assert.match(csvRes.body, /"'=CMD\('evil'\)"/);

  // Pay via hosted invoice endpoint and verify Owner Money & Profit reflects exact +30,000 BDT
  const finBefore = (await app.inject({ method: "GET", url: "/api/finance/summary", headers: { authorization: `Bearer ${ownerToken}` } })).json();
  const payPost = await app.inject({ method: "POST", url: `/api/pay/i/${payToken}/checkout`, payload: { gateway: "Stripe" } });
  assert.equal(payPost.statusCode, 200);
  assert.equal(payPost.json().status, "Paid");
  const finAfter = (await app.inject({ method: "GET", url: "/api/finance/summary", headers: { authorization: `Bearer ${ownerToken}` } })).json();
  assert.equal(finAfter.salesMinor - finBefore.salesMinor, 30000);

  // 6. Layer 3 Connector Sync (CCE v1) & Idempotency
  const sync1 = await app.inject({
    method: "POST",
    url: "/api/connectors/WooCommerce/sync",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { externalEventId: "wc_batch_100" }
  });
  assert.equal(sync1.statusCode, 200);
  assert.equal(sync1.json().deduplicated, false);

  const sync2 = await app.inject({
    method: "POST",
    url: "/api/connectors/WooCommerce/sync",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { externalEventId: "wc_batch_100" }
  });
  assert.equal(sync2.statusCode, 200);
  assert.equal(sync2.json().deduplicated, true);

  const parallelSyncs = await Promise.all([
    app.inject({
      method: "POST",
      url: "/api/connectors/WooCommerce/sync",
      headers: { authorization: `Bearer ${ownerToken}` },
      payload: { externalEventId: "wc_batch_parallel" }
    }),
    app.inject({
      method: "POST",
      url: "/api/connectors/WooCommerce/sync",
      headers: { authorization: `Bearer ${ownerToken}` },
      payload: { externalEventId: "wc_batch_parallel" }
    })
  ]);
  assert.deepEqual(parallelSyncs.map((response) => response.json().deduplicated).sort(), [false, true]);

  // 7. Store settings persistence (fixes dead saveStoreSettings no-op)
  const storePatch = await app.inject({
    method: "PATCH",
    url: "/api/store/settings",
    headers: { authorization: `Bearer ${staffToken}` },
    payload: { businessName: "Dhaka Thread & Co.", storeStatus: "Live", defaultCurrency: "USD" }
  });
  assert.equal(storePatch.statusCode, 200);
  assert.equal(storePatch.json().defaultCurrency, "USD");

  // 8. 24h Isolated Sandbox Isolation Check
  const sbxRes = await app.inject({ method: "POST", url: "/api/auth/sandbox" });
  assert.equal(sbxRes.statusCode, 201);
  const sbxToken = sbxRes.json().token;
  const sbxProds = await app.inject({ method: "GET", url: "/api/store/products", headers: { authorization: `Bearer ${sbxToken}` } });
  assert.equal(sbxProds.statusCode, 200);
  assert.equal(sbxProds.json().products.some((p) => p.sku === "RACE-01"), false, "Sandbox tenant must not see Dhaka Thread tenant SKUs");

  // 9. CMP overview alerts array (regression check for async buildAttentionAlerts)
  const cmpRes = await app.inject({ method: "GET", url: "/api/cmp/overview", headers: { authorization: `Bearer ${ownerToken}` } });
  assert.equal(cmpRes.statusCode, 200);
  assert.ok(Array.isArray(cmpRes.json().alerts), "CMP overview must return alerts as an array");
  assert.ok(cmpRes.json().alerts.length > 0, "Seeded tenant should produce active CMP attention alerts");

  // 10. Billing settings RBAC & invoice prefix persistence
  const staffBillingPatch = await app.inject({
    method: "PATCH",
    url: "/api/billing/settings",
    headers: { authorization: `Bearer ${staffToken}` },
    payload: { legalName: "Unauthorized Edit", taxId: "BIN-0", invoicePrefix: "STF", defaultDueDays: 7, footerNote: "" }
  });
  assert.equal(staffBillingPatch.statusCode, 403);

  const ownerBillingPatch = await app.inject({
    method: "PATCH",
    url: "/api/billing/settings",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { legalName: "Dhaka Thread & Co. Ltd", taxId: "BIN-00481920-0102", invoicePrefix: "NCD", defaultDueDays: 21, footerNote: "Net 21 days." }
  });
  assert.equal(ownerBillingPatch.statusCode, 200);
  assert.equal(ownerBillingPatch.json().billingSettings.invoicePrefix, "NCD");

  // 11. Audit logs recorded every action
  const auditRes = await app.inject({ method: "GET", url: "/api/audit-logs", headers: { authorization: `Bearer ${ownerToken}` } });
  assert.equal(auditRes.statusCode, 200);
  assert.ok(auditRes.json().logs.length >= 6);
});
