import test from "node:test";
import assert from "node:assert/strict";
import { buildApp } from "../src/app.js";
import { createPostgresDatabase, isTransientPostgresError, toPostgresPlaceholders } from "../src/db/postgres.js";

test("PostgreSQL placeholders ignore quoted strings and comments", () => {
  const sql = "SELECT ? AS value, '?' AS literal -- ?\n, ? /* ? */";
  assert.equal(toPostgresPlaceholders(sql), "SELECT $1 AS value, '?' AS literal -- ?\n, $2 /* ? */");
});

test("PostgreSQL transient connection error classifier handles ECONNRESET", () => {
  assert.equal(isTransientPostgresError(Object.assign(new Error("read ECONNRESET"), { code: "ECONNRESET" })), true);
  assert.equal(isTransientPostgresError(new Error("read ECONNRESET")), true);
  assert.equal(isTransientPostgresError(Object.assign(new Error("syntax error"), { code: "42601" })), false);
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
      businessType: "Wholesale / Distribution",
      stage: "Growing an existing business",
      planTier: "Professional",
      notes: "Need WooCommerce sync and BDT/USD multi-currency CMP."
    }
  });
  assert.equal(contactRes.statusCode, 201);
  assert.equal(contactRes.json().ok, true);
  const storedLead = await db
    .prepare("SELECT * FROM service_requests WHERE requester_email = ?")
    .get("karim@exportbrand.bd");
  assert.equal(storedLead.business_type, "Wholesale / Distribution");
  assert.equal(storedLead.stage, "Growing an existing business");

  // 2b. Registration uses the same business metadata contract
  const registerRes = await app.inject({
    method: "POST",
    url: "/api/auth/register",
    payload: {
      fullName: "Nadia Rahman",
      phone: "+880 1711 223344",
      email: "nadia@loomledger.test",
      password: "NineCube2026!",
      businessName: "Loom & Ledger",
      businessType: "Fashion / Lifestyle",
      stage: "Growing an existing business"
    }
  });
  assert.equal(registerRes.statusCode, 201);
  assert.equal(registerRes.json().user.businessType, "Fashion / Lifestyle");
  assert.equal(registerRes.json().user.stage, "Growing an existing business");

  // Verify user, tenant, membership, and audit log are persisted in the database
  const registeredUser = registerRes.json().user;
  const dbUser = await db.prepare("SELECT * FROM users WHERE id = ?").get(registeredUser.userId);
  const dbTenant = await db.prepare("SELECT * FROM tenants WHERE id = ?").get(registeredUser.tenantId);
  const dbMembership = await db
    .prepare("SELECT * FROM memberships WHERE user_id = ? AND tenant_id = ?")
    .get(registeredUser.userId, registeredUser.tenantId);
  assert.equal(dbUser.email, "nadia@loomledger.test");
  assert.equal(dbUser.full_name, "Nadia Rahman");
  assert.equal(dbUser.phone, "+880 1711 223344");
  assert.equal(dbTenant.business_name, "Loom & Ledger");
  assert.equal(dbTenant.business_type, "Fashion / Lifestyle");
  assert.equal(dbTenant.stage, "Growing an existing business");
  assert.equal(dbMembership.role, "Owner");

  // Verify newly registered user can log in and fetch /api/auth/me with persisted profile
  const registeredLogin = await app.inject({
    method: "POST",
    url: "/api/auth/login",
    payload: { email: "NADIA@LOOMLEDGER.TEST", password: "NineCube2026!" }
  });
  assert.equal(registeredLogin.statusCode, 200);
  const registeredMe = await app.inject({
    method: "GET",
    url: "/api/auth/me",
    headers: { authorization: `Bearer ${registeredLogin.json().token}` }
  });
  assert.equal(registeredMe.statusCode, 200);
  assert.equal(registeredMe.json().user.businessName, "Loom & Ledger");
  assert.equal(registeredMe.json().user.businessType, "Fashion / Lifestyle");
  assert.equal(registeredMe.json().user.stage, "Growing an existing business");
  assert.equal(registeredMe.json().user.phone, "+880 1711 223344");

  // Duplicate email rejected with 409
  const duplicateRegister = await app.inject({
    method: "POST",
    url: "/api/auth/register",
    payload: {
      fullName: "Nadia Duplicate",
      phone: "+880 1711 223344",
      email: "nadia@loomledger.test",
      password: "NineCube2026!",
      businessName: "Another Shop",
      businessType: "Retail / E-commerce",
      stage: "Planning to start"
    }
  });
  assert.equal(duplicateRegister.statusCode, 409);

  // Empty businessType rejected with 400
  const emptyBusinessType = await app.inject({
    method: "POST",
    url: "/api/auth/register",
    payload: {
      fullName: "Missing Type",
      phone: "+880 1711 223344",
      email: "missing-type@loomledger.test",
      password: "NineCube2026!",
      businessName: "Missing Type Co",
      businessType: "",
      stage: "Planning to start"
    }
  });
  assert.equal(emptyBusinessType.statusCode, 400);
  assert.ok(emptyBusinessType.json().issues.fieldErrors.businessType);

  const badRegister = await app.inject({
    method: "POST",
    url: "/api/auth/register",
    payload: {
      fullName: "Bad Metadata",
      phone: "+880 1711 223344",
      email: "bad-meta@loomledger.test",
      password: "NineCube2026!",
      businessName: "Bad Metadata Co",
      businessType: "Not A Business Type",
      stage: "Already selling"
    }
  });
  assert.equal(badRegister.statusCode, 400);
  assert.ok(badRegister.json().issues.fieldErrors.businessType);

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

  // 12. Hybrid Event-Driven Architecture: Outbox, Idempotent Consumers, CQRS Projections & Async 202 Ingestion
  const guestStream = await app.inject({ method: "GET", url: "/api/events/stream" });
  assert.equal(guestStream.statusCode, 401);

  const staffOutbox = await app.inject({ method: "GET", url: "/api/events/outbox", headers: { authorization: `Bearer ${staffToken}` } });
  assert.equal(staffOutbox.statusCode, 403);

  const staffIngest = await app.inject({
    method: "POST",
    url: "/api/connectors/WooCommerce/ingest",
    headers: { authorization: `Bearer ${staffToken}` },
    payload: { externalEventId: "wc_rbac_block" }
  });
  assert.equal(staffIngest.statusCode, 403);

  const ingest1 = await app.inject({
    method: "POST",
    url: "/api/connectors/WooCommerce/ingest",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { externalEventId: "wc_async_202_1" }
  });
  assert.equal(ingest1.statusCode, 202);
  assert.equal(ingest1.json().accepted, true);
  assert.equal(ingest1.json().deduplicated, false);
  assert.equal(ingest1.json().status, "queued");

  const ingestDup = await app.inject({
    method: "POST",
    url: "/api/connectors/WooCommerce/ingest",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { externalEventId: "wc_async_202_1" }
  });
  assert.equal(ingestDup.statusCode, 202);
  assert.equal(ingestDup.json().deduplicated, true);

  const flushRes = await app.inject({
    method: "POST",
    url: "/api/events/outbox/flush",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: {}
  });
  assert.equal(flushRes.statusCode, 200);
  assert.ok(flushRes.json().processed >= 1, "Flushing outbox must process queued domain and async webhook events");

  const outboxAfterFlush = await app.inject({
    method: "GET",
    url: "/api/events/outbox?limit=50",
    headers: { authorization: `Bearer ${ownerToken}` }
  });
  assert.equal(outboxAfterFlush.statusCode, 200);
  const outboxData = outboxAfterFlush.json();
  assert.equal(outboxData.counts.pending, 0);
  assert.ok(outboxData.counts.processed >= 4);
  assert.ok(outboxData.deliveries.some((d) => d.consumer_name === "cmp_alert_projector"));
  assert.ok(outboxData.deliveries.some((d) => d.consumer_name === "connector_async_ingestor"));
  assert.ok(outboxData.deliveries.some((d) => d.consumer_name === "inventory_reorder_guard"));

  // Re-flushing an empty queue must remain a safe no-op without duplicating deliveries
  const deliveryCountBefore = db.prepare("SELECT COUNT(*) AS c FROM event_deliveries WHERE tenant_id = 'ten_dhaka_thread'").get().c;
  const secondFlush = await app.inject({
    method: "POST",
    url: "/api/events/outbox/flush",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: {}
  });
  assert.equal(secondFlush.json().processed, 0);
  const deliveryCountAfter = db.prepare("SELECT COUNT(*) AS c FROM event_deliveries WHERE tenant_id = 'ten_dhaka_thread'").get().c;
  assert.equal(deliveryCountAfter, deliveryCountBefore);

  // CMP overview now serves alerts from the CQRS projection maintained by cmp_alert_projector
  const cmpProjected = await app.inject({ method: "GET", url: "/api/cmp/overview", headers: { authorization: `Bearer ${ownerToken}` } });
  assert.equal(cmpProjected.statusCode, 200);
  assert.equal(cmpProjected.json().projectionMeta?.source, "cqrs_projection");
  assert.ok(cmpProjected.json().projectionMeta?.eventSeq >= 1);
});

test("Outgoing webhooks: RBAC, HTTPS/SSRF validation, HMAC signing & real-time order/inventory dispatch", async (t) => {
  const capturedDeliveries = [];
  const mockWebhookFetch = async (url, init) => {
    capturedDeliveries.push({
      url,
      method: init.method,
      headers: init.headers,
      body: JSON.parse(init.body),
      rawBody: init.body,
      redirect: init.redirect
    });
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  };

  const { app } = await buildApp({
    dbPath: ":memory:",
    startEventWorker: false,
    webhookFetch: mockWebhookFetch
  });
  t.after(async () => {
    await app.close();
  });

  const staffLogin = await app.inject({ method: "POST", url: "/api/auth/login", payload: { demoRole: "Staff" } });
  const staffToken = staffLogin.json().token;
  const ownerLogin = await app.inject({ method: "POST", url: "/api/auth/login", payload: { demoRole: "Owner" } });
  const ownerToken = ownerLogin.json().token;

  // RBAC: Guest & Staff rejected
  const guestGet = await app.inject({ method: "GET", url: "/api/connectors/webhooks" });
  assert.equal(guestGet.statusCode, 401);
  const staffGet = await app.inject({
    method: "GET",
    url: "/api/connectors/webhooks",
    headers: { authorization: `Bearer ${staffToken}` }
  });
  assert.equal(staffGet.statusCode, 403);

  // SSRF & protocol validation
  for (const badUrl of [
    "http://hooks.example.com/orders",
    "https://localhost/webhook",
    "https://127.0.0.1/webhook",
    "https://169.254.169.254/latest/meta-data",
    "https://10.0.0.5/internal",
    "https://192.168.1.25/hook"
  ]) {
    const badRes = await app.inject({
      method: "POST",
      url: "/api/connectors/webhooks",
      headers: { authorization: `Bearer ${ownerToken}` },
      payload: {
        name: "Unsafe Hook",
        targetUrl: badUrl,
        events: ["order.placed"]
      }
    });
    assert.equal(badRes.statusCode, 400, `Expected 400 for unsafe URL ${badUrl}`);
  }

  // Create valid outgoing webhook
  const createRes = await app.inject({
    method: "POST",
    url: "/api/connectors/webhooks",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: {
      name: "ERP Order & Stock Listener",
      targetUrl: "https://hooks.merchant-erp.example/ninecube",
      events: ["order.placed", "inventory.adjusted"]
    }
  });
  assert.equal(createRes.statusCode, 201);
  const createdBody = createRes.json();
  assert.ok(createdBody.signingSecret.startsWith("whsec_"));
  assert.equal(createdBody.webhook.name, "ERP Order & Stock Listener");
  assert.deepEqual(createdBody.webhook.events, ["order.placed", "inventory.adjusted"]);
  const webhookId = createdBody.webhook.id;
  const initialSecret = createdBody.signingSecret;

  // GET must mask signing secret and never leak plaintext
  const listRes = await app.inject({
    method: "GET",
    url: "/api/connectors/webhooks",
    headers: { authorization: `Bearer ${ownerToken}` }
  });
  assert.equal(listRes.statusCode, 200);
  const listedHook = listRes.json().webhooks.find((w) => w.id === webhookId);
  assert.ok(listedHook);
  assert.equal(listedHook.signingSecret, undefined);
  assert.ok(listedHook.secretPreview.startsWith("whsec_••••"));

  // Test ping delivery & HMAC-SHA256 verification
  const testPing = await app.inject({
    method: "POST",
    url: `/api/connectors/webhooks/${webhookId}/test`,
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { eventType: "order.placed" }
  });
  assert.equal(testPing.statusCode, 200);
  assert.equal(testPing.json().delivery.status, "delivered");
  assert.equal(testPing.json().delivery.isTest, true);
  assert.equal(capturedDeliveries.length, 1);

  const crypto = await import("node:crypto");
  const pingReq = capturedDeliveries[0];
  assert.equal(pingReq.redirect, "error");
  assert.equal(pingReq.headers["X-NineCube-Event"], "order.placed");
  assert.equal(pingReq.body.test, true);
  const sigMatch = pingReq.headers["X-NineCube-Signature"].match(/^t=(\d+),v1=([a-f0-9]+)$/);
  assert.ok(sigMatch, "Signature header must match t=<ts>,v1=<hex>");
  const expectedSig = crypto
    .createHmac("sha256", initialSecret)
    .update(`${sigMatch[1]}.${pingReq.rawBody}`)
    .digest("hex");
  assert.equal(sigMatch[2], expectedSig);

  // Live order placement & inventory adjustment trigger real-time deliveries via outbox
  const prodsRes = await app.inject({
    method: "GET",
    url: "/api/store/products",
    headers: { authorization: `Bearer ${ownerToken}` }
  });
  const firstProd = prodsRes.json().products[0];

  const orderRes = await app.inject({
    method: "POST",
    url: "/api/storefront/dhaka-thread/checkout",
    payload: {
      customerName: "Webhook Buyer",
      customerEmail: "wh-buyer@example.com",
      customerPhone: "+880 1711 112233",
      currency: "BDT",
      gateway: "SSLCommerz",
      items: [{ productId: firstProd.id, qty: 1 }]
    }
  });
  assert.equal(orderRes.statusCode, 201);

  const adjRes = await app.inject({
    method: "POST",
    url: `/api/store/products/${firstProd.id}/adjust`,
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { deltaQty: 3, reason: "restock", referenceId: "PO-WH-1" }
  });
  assert.equal(adjRes.statusCode, 200);

  const flushRes = await app.inject({
    method: "POST",
    url: "/api/events/outbox/flush",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: {}
  });
  assert.equal(flushRes.statusCode, 200);

  const liveEventTypes = capturedDeliveries.slice(1).map((d) => d.headers["X-NineCube-Event"]);
  assert.ok(liveEventTypes.includes("order.placed"), "Subscribed webhook must receive order.placed");
  assert.ok(liveEventTypes.includes("inventory.adjusted"), "Subscribed webhook must receive inventory.adjusted");

  // Rotate secret & pause
  const rotateRes = await app.inject({
    method: "PATCH",
    url: `/api/connectors/webhooks/${webhookId}`,
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { rotateSecret: true, isActive: false }
  });
  assert.equal(rotateRes.statusCode, 200);
  assert.ok(rotateRes.json().signingSecret);
  assert.notEqual(rotateRes.json().signingSecret, initialSecret);
  assert.equal(rotateRes.json().webhook.isActive, false);

  // Delete webhook
  const delRes = await app.inject({
    method: "DELETE",
    url: `/api/connectors/webhooks/${webhookId}`,
    headers: { authorization: `Bearer ${ownerToken}` }
  });
  assert.equal(delRes.statusCode, 200);
  assert.equal(delRes.json().ok, true);
});

test("Guide chatbots: public auth boundary & live role-scoped operational SQL telemetry", async (t) => {
  const { app } = await buildApp({ dbPath: ":memory:" });
  t.after(async () => {
    await app.close();
  });

  // 1. Public guide requires no auth for public catalog Q&A, never exposes unauthenticated sandbox/club
  const guestWorkspaceChat = await app.inject({
    method: "POST",
    url: "/api/guide/chat",
    payload: { text: "Give me a live business summary" }
  });
  assert.equal(guestWorkspaceChat.statusCode, 401);

  const pubHello = await app.inject({
    method: "POST",
    url: "/api/guide/public",
    payload: { text: "Hello" }
  });
  assert.equal(pubHello.statusCode, 200);
  const pubHelloReply = pubHello.json().reply;
  assert.equal(/Merchant Club/i.test(pubHelloReply.text), false);
  assert.equal(pubHelloReply.actions.some((a) => a.route === "sandbox"), false);
  assert.ok(pubHelloReply.actions.some((a) => a.route === "signup"));
  assert.ok(pubHelloReply.actions.some((a) => a.route === "auth"));

  const pubClub = await app.inject({
    method: "POST",
    url: "/api/guide/public",
    payload: { text: "Explain the Merchant Club" }
  });
  assert.equal(pubClub.statusCode, 200);
  assert.match(pubClub.json().reply.text, /no public Merchant Club/i);
  assert.ok(pubClub.json().reply.actions.some((a) => a.route === "signup"));

  const pubPlans = await app.inject({
    method: "POST",
    url: "/api/guide/public",
    payload: { text: "What plans do you offer?" }
  });
  assert.equal(pubPlans.statusCode, 200);
  assert.match(pubPlans.json().reply.text, /5,000/);
  assert.match(pubPlans.json().reply.text, /24,000/);
  assert.equal(pubPlans.json().reply.actions.some((a) => a.route === "sandbox"), false);

  // 2. Authenticate Owner, Inventory, and Customer
  const [ownerLogin, invLogin, custLogin] = await Promise.all([
    app.inject({ method: "POST", url: "/api/auth/login", payload: { demoRole: "Owner" } }),
    app.inject({ method: "POST", url: "/api/auth/login", payload: { demoRole: "Inventory" } }),
    app.inject({ method: "POST", url: "/api/auth/login", payload: { demoRole: "Customer" } })
  ]);
  const ownerToken = ownerLogin.json().token;
  const invToken = invLogin.json().token;
  const custToken = custLogin.json().token;

  // Create an outgoing webhook so Owner connector telemetry picks up live webhook state
  const createHook = await app.inject({
    method: "POST",
    url: "/api/connectors/webhooks",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: {
      name: "Guide Live Hook",
      targetUrl: "https://hooks.merchant-erp.example/guide-test",
      events: ["order.placed", "inventory.adjusted"]
    }
  });
  assert.equal(createHook.statusCode, 201);

  // Owner live summary includes real SQL financials, stock, invoices, and webhooks
  const ownerSummary = await app.inject({
    method: "POST",
    url: "/api/guide/chat",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { text: "Give me a live business summary" }
  });
  assert.equal(ownerSummary.statusCode, 200);
  const summaryText = ownerSummary.json().reply.text;
  assert.match(summaryText, /Profit & Ledger/i);
  assert.match(summaryText, /1 active outgoing webhook/i);

  const ownerConnectors = await app.inject({
    method: "POST",
    url: "/api/guide/chat",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { text: "Check connectors & webhooks" }
  });
  assert.equal(ownerConnectors.statusCode, 200);
  assert.match(ownerConnectors.json().reply.text, /Guide Live Hook/);
  assert.match(ownerConnectors.json().reply.text, /WooCommerce/);

  const ownerInvoices = await app.inject({
    method: "POST",
    url: "/api/guide/chat",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { text: "Check overdue invoices" }
  });
  assert.equal(ownerInvoices.statusCode, 200);
  assert.match(ownerInvoices.json().reply.text, /INV-1003/);

  // Real Merchant Club state transitions from Not applied -> Pending verification
  const clubBefore = await app.inject({
    method: "POST",
    url: "/api/guide/chat",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { text: "What is our Merchant Club status?" }
  });
  assert.equal(clubBefore.statusCode, 200);
  assert.match(clubBefore.json().reply.text, /Not applied/i);

  const applyClub = await app.inject({
    method: "POST",
    url: "/api/club/apply",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: {
      businessName: "Dhaka Thread Export Unit",
      tradeRole: "Importer / Exporter",
      marketFocus: "EU & GCC",
      primaryInterest: "Export wholesale buyers",
      annualVolume: "$250k"
    }
  });
  assert.equal(applyClub.statusCode, 200);

  const clubAfter = await app.inject({
    method: "POST",
    url: "/api/guide/chat",
    headers: { authorization: `Bearer ${ownerToken}` },
    payload: { text: "What is our Merchant Club status?" }
  });
  assert.equal(clubAfter.statusCode, 200);
  assert.match(clubAfter.json().reply.text, /Pending verification/i);
  assert.match(clubAfter.json().reply.text, /Dhaka Thread Export Unit/);

  // 3. RBAC isolation: Inventory & Customer never receive Owner P&L or webhooks
  const invCmp = await app.inject({
    method: "POST",
    url: "/api/guide/chat",
    headers: { authorization: `Bearer ${invToken}` },
    payload: { text: "What is our revenue and profit margin?" }
  });
  assert.equal(invCmp.statusCode, 200);
  assert.match(invCmp.json().reply.text, /limited to Owner/i);
  assert.equal(invCmp.json().reply.actions.some((a) => a.route === "cmp" || a.route === "finance"), false);

  const custConnectors = await app.inject({
    method: "POST",
    url: "/api/guide/chat",
    headers: { authorization: `Bearer ${custToken}` },
    payload: { text: "Check connectors & webhooks" }
  });
  assert.equal(custConnectors.statusCode, 200);
  assert.match(custConnectors.json().reply.text, /restricted to the merchant team/i);
  assert.equal(/Guide Live Hook/.test(custConnectors.json().reply.text), false);

  const custOrders = await app.inject({
    method: "POST",
    url: "/api/guide/chat",
    headers: { authorization: `Bearer ${custToken}` },
    payload: { text: "Track my order" }
  });
  assert.equal(custOrders.statusCode, 200);
  assert.match(custOrders.json().reply.text, /Your Live Orders/i);
});

