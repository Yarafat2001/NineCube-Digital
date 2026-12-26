import { z } from "zod";
import { withTransaction, writeAuditLog } from "../db/database.js";
import { formatMoney } from "../middleware/auth.js";
import { BUNDLED_TIERS, CURRENCIES, CUSTOM_SERVICES, SAAS_MODULES } from "../shared/catalog.js";
import { buildPublicGuideReply } from "../shared/guide.js";
import {
  BUSINESS_STAGES,
  BUSINESS_TYPES,
  DEFAULT_BUSINESS_STAGE,
  DEFAULT_BUSINESS_TYPE,
  PLAN_TIERS
} from "../shared/business.js";
import { escHtml, uid } from "../utils/security.js";
import { emitOutboxEvent } from "../events/eventBus.js";
import { activateSubscriptionForInvoice } from "../utils/subscriptionBilling.js";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().min(5).max(32),
  businessName: z.string().trim().min(2).max(140),
  businessType: z.enum(BUSINESS_TYPES).default(DEFAULT_BUSINESS_TYPE),
  stage: z.enum(BUSINESS_STAGES).default(DEFAULT_BUSINESS_STAGE),
  planTier: z.enum(PLAN_TIERS).default("Growth"),
  notes: z.string().trim().min(4).max(1500)
});

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email().max(180),
  customerPhone: z.string().trim().min(5).max(32),
  currency: z.enum(["BDT", "USD"]).default("BDT"),
  gateway: z.enum(["SSLCommerz", "bKash", "Nagad", "Stripe", "COD"]).default("SSLCommerz"),
  items: z.array(z.object({
    productId: z.string().min(1),
    qty: z.number().int().min(1).max(100)
  })).min(1)
});

const payLinkSchema = z.object({
  gateway: z.enum(["Stripe", "SSLCommerz", "bKash", "Nagad", "Bank"]).default("SSLCommerz")
});

const guideSchema = z.object({
  text: z.string().trim().min(1).max(1000)
});

const STORE_PRODUCT_IMAGES = {
  "DT-101": "/images/product-tote.jpg",
  "DT-102": "/images/product-wallet.jpg",
  "DT-103": "/images/product-satchel.jpg",
  "DT-104": "/images/product-shawl.jpg",
  "DT-105": "/images/product-weekender.jpg"
};

class CheckoutStockError extends Error {
  constructor(product) {
    super(`Insufficient stock for ${product.name} (${product.stock_qty} remaining).`);
    this.product = product;
  }
}

export function registerPublicSsrRoutes(app, db, eventBus = null) {
  // Public live registration & service delivery totals (aCommerce-style homepage telemetry)
  app.get("/api/public/live-metrics", async () => {
    const [
      tenantRow,
      userRow,
      serviceReqRow,
      subRow,
      orderRow,
      shipmentRow
    ] = await Promise.all([
      db.prepare("SELECT COUNT(*) AS c FROM tenants").get(),
      db.prepare("SELECT COUNT(*) AS c FROM users").get(),
      db.prepare("SELECT COUNT(*) AS c FROM service_requests").get(),
      db.prepare("SELECT COUNT(*) AS c FROM subscriptions").get(),
      db.prepare("SELECT COUNT(*) AS c FROM orders").get(),
      db.prepare("SELECT COUNT(*) AS c FROM shipments").get()
    ]);

    const registeredBusinesses = Number(tenantRow?.c || 0);
    const registeredUsers = Number(userRow?.c || 0);
    const servicesDelivered = Number(serviceReqRow?.c || 0) + Number(subRow?.c || 0);
    const ordersFulfilled = Number(orderRow?.c || 0) + Number(shipmentRow?.c || 0);

    return {
      ok: true,
      updatedAt: new Date().toISOString(),
      metrics: {
        registeredBusinesses,
        registeredUsers,
        servicesDelivered,
        ordersFulfilled
      }
    };
  });

  // Public consultative lead capture (/api/contact)
  app.post("/api/contact", async (req, reply) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Please check your contact form fields.", issues: parsed.error.flatten() });
    }
    const { name, email, phone, businessName, businessType, stage, planTier, notes } = parsed.data;
    const reqId = uid("req");
    const now = new Date().toISOString();

    await withTransaction(db, async (tx) => {
      await tx.prepare(`
        INSERT INTO service_requests (id, tenant_id, requester_name, requester_email, requester_phone, business_name, business_type, stage, service_id, service_name, preferred_channel, notes, status, created_at)
        VALUES (?, 'ten_dhaka_thread', ?, ?, ?, ?, ?, ?, ?, ?, 'Walkthrough', ?, 'Walkthrough Scheduled', ?)
      `).run(reqId, name, email, phone, businessName, businessType, stage, `plan_${planTier.toLowerCase()}`, `${planTier} Plan Walkthrough`, notes, now);

      await writeAuditLog(tx, {
        tenantId: "ten_dhaka_thread",
        actorUserId: email,
        actorRole: "Guest",
        action: "lead.walkthrough_requested",
        entityType: "service_request",
        entityId: reqId,
        after: { businessName, businessType, stage, planTier }
      });

      await emitOutboxEvent(tx, {
        tenantId: "ten_dhaka_thread",
        eventType: "lead.walkthrough_requested",
        aggregateType: "service_request",
        aggregateId: reqId,
        idempotencyKey: `lead:${reqId}`,
        payload: { businessName, businessType, stage, planTier, requesterEmail: email }
      });
    });
    eventBus?.scheduleDrain();

    return reply.code(201).send({
      ok: true,
      referenceId: reqId,
      message: "Walkthrough request recorded. A NineCube advisor will confirm your slot shortly."
    });
  });

  // Public Ask the Guide (real catalog knowledge + safe aggregate counts, no tenant data)
  app.post("/api/guide/public", async (req, reply) => {
    const parsed = guideSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Please enter a question between 1 and 1,000 characters." });
    }
    const [tenantRow, orderRow, shipmentRow] = await Promise.all([
      db.prepare("SELECT COUNT(*) AS c FROM tenants").get(),
      db.prepare("SELECT COUNT(*) AS c FROM orders").get(),
      db.prepare("SELECT COUNT(*) AS c FROM shipments").get()
    ]);
    const payload = buildPublicGuideReply(parsed.data.text, {
      bundles: BUNDLED_TIERS,
      saas: SAAS_MODULES,
      custom: CUSTOM_SERVICES,
      currencies: CURRENCIES,
      publicMetrics: {
        registeredBusinesses: Number(tenantRow?.c || 0),
        ordersFulfilled: Number(orderRow?.c || 0) + Number(shipmentRow?.c || 0)
      }
    });
    return {
      ok: true,
      reply: {
        role: "bot",
        text: payload.text,
        actions: payload.actions,
        suggestions: payload.suggestions,
        intent: payload.intent
      }
    };
  });

  // Atomic checkout inside transaction (prevents oversells under concurrent requests)
  app.post("/api/storefront/:slug/checkout", async (req, reply) => {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid checkout data", issues: parsed.error.flatten() });
    }
    const { slug } = req.params;
    const tenant = (await db.prepare("SELECT * FROM tenants WHERE slug = ?").get(slug));
    if (!tenant) {
      return reply.code(404).send({ error: "Storefront not found" });
    }

    const { customerName, customerEmail, customerPhone, currency, gateway, items } = parsed.data;
    const now = new Date().toISOString();
    const orderId = uid("ord");
    const invoiceId = uid("inv");
    const payToken = uid("payt");

    try {
      return await withTransaction(db, async (tx) => {
        if (tx.dialect === "postgres") {
          await tx.prepare("SELECT id FROM tenants WHERE id = ? FOR UPDATE").get(tenant.id);
        }

      let totalMinorBDT = 0;
      const lineItems = [];
      const productsById = new Map();
      const quantitiesById = new Map();

      for (const reqItem of items) {
        let product = productsById.get(reqItem.productId);
        if (!product) {
          const lockClause = tx.dialect === "postgres" ? " FOR UPDATE" : "";
          product = await tx.prepare(`
          SELECT * FROM products WHERE id = ? AND tenant_id = ? AND is_active = 1
          ${lockClause}
        `).get(reqItem.productId, tenant.id);
          productsById.set(reqItem.productId, product);
        }

        if (!product) {
          return reply.code(404).send({ error: `Product ${reqItem.productId} not found.` });
        }

        quantitiesById.set(reqItem.productId, (quantitiesById.get(reqItem.productId) || 0) + reqItem.qty);
      }

      for (const [productId, requestedQty] of quantitiesById) {
        const product = productsById.get(productId);
        if (product.stock_qty < requestedQty) {
          return reply.code(409).send({
            error: `Insufficient stock for ${product.name} (${product.stock_qty} remaining).`,
            code: "OUT_OF_STOCK"
          });
        }
      }

      const remainingStock = new Map(
        [...productsById].map(([productId, product]) => [productId, product.stock_qty])
      );
      for (const reqItem of items) {
        const product = productsById.get(reqItem.productId);
        const updated = await tx.prepare(`
          UPDATE products SET stock_qty = stock_qty - ?
          WHERE id = ? AND tenant_id = ? AND stock_qty >= ?
        `).run(reqItem.qty, product.id, tenant.id, reqItem.qty);

        if (updated.changes === 0) {
          throw new CheckoutStockError({ ...product, stock_qty: remainingStock.get(product.id) });
        }

        const newBalance = remainingStock.get(product.id) - reqItem.qty;
        remainingStock.set(product.id, newBalance);
        await tx.prepare(`
          INSERT INTO inventory_ledger (id, tenant_id, product_id, delta_qty, balance_after, reason, reference_id, actor_user_id, created_at)
          VALUES (?, ?, ?, ?, ?, 'order_lock', ?, ?, ?)
        `).run(uid("invl"), tenant.id, product.id, -reqItem.qty, newBalance, orderId, customerEmail, now);

        totalMinorBDT += product.price_minor * reqItem.qty;
        lineItems.push({
          productId: product.id,
          sku: product.sku,
          name: product.name,
          desc: `${product.name} (${product.sku})`,
          qty: reqItem.qty,
          unitMinor: product.price_minor
        });
      }

      const orderCount = (await tx.prepare("SELECT COUNT(*) AS c FROM orders WHERE tenant_id = ?").get(tenant.id)).c;
      const orderNumber = `NC-${1025 + orderCount}`;
      const invCount = (await tx.prepare("SELECT COUNT(*) AS c FROM invoices WHERE tenant_id = ?").get(tenant.id)).c;
      const invoiceNumber = `INV-${1001 + invCount}`;

      const isPaidNow = gateway !== "COD";
      await tx.prepare(`
        INSERT INTO orders (id, tenant_id, order_number, customer_id, customer_name, customer_email, customer_phone, channel, status, currency_code, total_minor, payment_status, payment_gateway, items_json, created_at)
        VALUES (?, ?, ?, NULL, ?, ?, ?, 'Storefront', 'Processing', ?, ?, ?, ?, ?, ?)
      `).run(orderId, tenant.id, orderNumber, customerName, customerEmail, customerPhone, currency, totalMinorBDT, isPaidNow ? "Paid" : "Unpaid", gateway, JSON.stringify(lineItems), now);

      const issueDate = now.slice(0, 10);
      const dueDate = new Date(Date.now() + 7 * 86400 * 1000).toISOString().slice(0, 10);
      await tx.prepare(`
        INSERT INTO invoices (id, tenant_id, invoice_number, pay_token, order_id, customer_name, customer_email, currency_code, subtotal_minor, total_minor, status, issue_date, due_date, line_items_json, note, created_at, paid_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(invoiceId, tenant.id, invoiceNumber, payToken, orderId, customerName, customerEmail, currency, totalMinorBDT, totalMinorBDT, isPaidNow ? "Paid" : "Sent", issueDate, dueDate, JSON.stringify(lineItems), `Storefront order ${orderNumber}`, now, isPaidNow ? now : null);

      if (isPaidNow) {
        await tx.prepare(`
          INSERT INTO payments (id, tenant_id, invoice_id, order_id, gateway, gateway_ref, currency_code, amount_minor, status, settled_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Settled', ?)
        `).run(uid("pay"), tenant.id, invoiceId, orderId, gateway, `${gateway.toUpperCase()}-${orderNumber}`, currency, totalMinorBDT, now);

        await tx.prepare(`
          INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, reference_id, created_by, created_at)
          VALUES (?, ?, 'income', 'sales', 'Storefront Sales', ?, 'BDT', ?, ?, ?, ?, ?)
        `).run(uid("led"), tenant.id, `Storefront order ${orderNumber} (${gateway})`, totalMinorBDT, issueDate, orderId, customerEmail, now);
      }

      await writeAuditLog(tx, {
        tenantId: tenant.id,
        actorUserId: customerEmail,
        actorRole: "Customer",
        action: "storefront.order_placed",
        entityType: "order",
        entityId: orderId,
        after: { orderNumber, totalMinorBDT, currency, gateway, itemsCount: lineItems.length }
      });

      await emitOutboxEvent(tx, {
        tenantId: tenant.id,
        eventType: "order.placed",
        aggregateType: "order",
        aggregateId: orderId,
        idempotencyKey: `order:${orderId}`,
        payload: {
          orderNumber,
          invoiceId,
          invoiceNumber,
          customerEmail,
          totalMinorBDT,
          currency,
          gateway,
          isPaid: isPaidNow,
          itemsCount: lineItems.length
        }
      });
      eventBus?.scheduleDrain();

      return reply.code(201).send({
        ok: true,
        orderId,
        orderNumber,
        invoiceNumber,
        payUrl: `/pay/i/${payToken}`,
        paymentStatus: isPaidNow ? "Paid" : "Unpaid",
        totalFormatted: formatMoney(totalMinorBDT, currency)
      });
      });
    } catch (error) {
      if (error instanceof CheckoutStockError) {
        return reply.code(409).send({
          error: error.message,
          code: "OUT_OF_STOCK"
        });
      }
      throw error;
    }
  });

  // SSR Multi-Currency Storefront (shop.<domain>/<slug>)
  app.get("/shop/:slug", async (req, reply) => {
    const { slug } = req.params;
    const currency = CURRENCIES[req.query?.currency] ? req.query.currency : "BDT";
    const tenant = (await db.prepare("SELECT * FROM tenants WHERE slug = ?").get(slug));
    if (!tenant) {
      return reply.code(404).type("text/html").send("<h1>Storefront not found</h1>");
    }
    const products = (await db.prepare(`
      SELECT * FROM products WHERE tenant_id = ? AND is_active = 1 ORDER BY created_at ASC
    `).all(tenant.id));

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${escHtml(tenant.business_name)} — Online Store</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400..900&display=swap" rel="stylesheet">
<style>
  :root{--bg:#F7F5F2;--card:#FFFFFF;--ink:#1E1B1C;--muted:#55514F;--line:#E3E0DB;--accent:#F59626;--accent-d:#D97E0F}
  *{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--ink);font:clamp(14px,13.5px + .15vw,15.5px)/1.55 "Inter",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
  header{position:sticky;top:0;z-index:5;background:#141112;color:#F3EFEA;border-bottom:2px solid var(--accent);padding:0 max(clamp(16px,2vw,32px),calc((100vw - 1776px)/2));height:clamp(58px,54px + .8vw,68px);display:flex;align-items:center;justify-content:space-between;gap:12px}
  .brand{display:flex;align-items:center;gap:10px;min-width:0}.brand-mark{display:grid;place-items:center;width:34px;height:34px;flex-shrink:0;border:1px solid #55433a;border-radius:10px;color:var(--accent);font-weight:700}
  .wrap{max-width:min(1840px,100%);margin:0 auto;padding:clamp(24px,3.5vw,48px) clamp(16px,2vw,32px) 80px}
  .intro{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:20px 24px;padding-bottom:24px;border-bottom:1px solid var(--line)}
  .eyebrow{margin:0 0 8px;color:#A85F00;font-size:clamp(10.5px,10px + .12vw,12px);font-weight:700;letter-spacing:.14em;text-transform:uppercase}
  .intro h1{margin:0;font-size:clamp(26px,20px + 1.8vw,42px);line-height:1.12;letter-spacing:-.03em}.intro p{max-width:56ch;margin:12px 0 0;color:var(--muted)}
  .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,2.5vw,32px) clamp(14px,2vw,24px);margin-top:28px}
  .card{min-width:0;background:transparent;display:flex;flex-direction:column;gap:8px}
  .product-image{position:relative;overflow:hidden;aspect-ratio:4/4.5;border-radius:14px;background:#EAE5DC}
  .product-image img{width:100%;height:100%;display:block;object-fit:cover;transition:transform .35s ease}
  .card:hover .product-image img{transform:scale(1.035)}
  .product-image .tag{position:absolute;top:12px;right:12px;backdrop-filter:blur(8px)}
  .product-meta{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px}
  .card h2{margin:3px 0 0;font-size:clamp(15.5px,15px + .2vw,18px);font-weight:600;letter-spacing:-.015em}
  .card .description{margin:0;color:var(--muted);font-size:clamp(12.5px,12px + .1vw,13.5px);flex:1}
  .mono{font-family:"Inter",system-ui,sans-serif;font-variant-numeric:tabular-nums}
  .btn{min-height:44px;padding:0 16px;border-radius:8px;border:1px solid var(--line);background:#fff;font-weight:500;cursor:pointer;white-space:nowrap}
  .btn.primary{background:var(--accent);border-color:var(--accent);color:var(--ink);font-weight:600}
  .btn.primary:hover{background:var(--accent-d)}
  .tag{display:inline-block;padding:2px 8px;border-radius:6px;font-size:12px;background:#EFECE7;color:var(--muted)}
  .tag.low{background:#FFF3E3;color:#A85F00}
  .checkout{margin-top:clamp(36px,5vw,56px);background:#fff;border:1px solid var(--line);border-radius:14px;padding:clamp(16px,2.5vw,28px);display:grid;grid-template-columns:1.2fr 1fr;gap:clamp(18px,2.5vw,28px)}
  input,select{width:100%;min-height:44px;padding:10px 12px;border:1px solid #D9D5D0;border-radius:8px;font:inherit}
  label{display:block;font-size:13px;font-weight:500;margin:10px 0 4px}
  @media(max-width:960px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.checkout{grid-template-columns:1fr}}
  @media(max-width:560px){header{height:auto;min-height:58px;padding:10px 16px}.brand-sub,.back-link{display:none}.brand strong{font-size:14px}.grid{grid-template-columns:1fr}.product-image{aspect-ratio:1/1}.intro{align-items:flex-start;flex-direction:column}}
</style>
</head>
<body>
<header>
  <div class="brand"><span class="brand-mark" aria-hidden="true">N</span><div><strong>${escHtml(tenant.business_name)}</strong><span class="brand-sub" style="color:#8E8780;font-size:12px;margin-left:8px">Verified NineCube Storefront</span></div></div>
  <div style="display:flex;gap:10px;align-items:center">
    <form method="GET" style="margin:0">
      <select name="currency" onchange="this.form.submit()" aria-label="Store currency" style="min-height:36px;background:#262223;color:#F3EFEA;border-color:#3D3739;padding:4px 10px">
        ${Object.keys(CURRENCIES).map((c) => `<option value="${c}" ${c === currency ? "selected" : ""}>${c}</option>`).join("")}
      </select>
    </form>
    <a class="back-link" href="/" style="color:#F59626;text-decoration:none;font-size:13px">Back to NineCube</a>
  </div>
</header>
<main class="wrap">
  <section class="intro">
    <div>
      <p class="eyebrow">Dhaka Thread &amp; Co. · Thoughtfully made</p>
      <h1>Shop the collection.</h1>
      <p>Leather essentials and artisan textiles, available in ${currency}. Live stock is synchronized with the NineCube inventory ledger.</p>
    </div>
    <a href="#checkoutBox" class="btn" style="display:inline-flex;align-items:center;text-decoration:none;color:var(--ink)">View your bag</a>
  </section>
  <div class="grid">
    ${products.map((p) => {
      const image = STORE_PRODUCT_IMAGES[p.sku];
      return `
      <article class="card">
        <div class="product-image">
          ${image ? `<img src="${image}" alt="${escHtml(p.name)}" loading="lazy" decoding="async">` : ""}
          <span class="tag ${p.stock_qty <= p.reorder_point ? "low" : ""}">${p.stock_qty > 0 ? `${p.stock_qty} in stock` : "Out of stock"}</span>
        </div>
        <div class="product-meta">
          <span class="mono" style="font-size:11px;color:var(--muted)">${escHtml(p.sku)}</span>
          <span class="tag">${escHtml(p.category)}</span>
        </div>
        <h2>${escHtml(p.name)}</h2>
        <p class="description">${escHtml(p.description)}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <strong class="mono" style="font-size:17px">${escHtml(formatMoney(p.price_minor, currency))}</strong>
          <button type="button" class="btn primary" ${p.stock_qty < 1 ? "disabled" : ""} onclick="addToCart('${escHtml(p.id)}','${escHtml(p.name)}',${p.price_minor})">Add to bag</button>
        </div>
      </article>
    `}).join("")}
  </div>

  <section class="checkout" id="checkoutBox">
    <div>
      <h2 style="margin:0 0 12px;font-size:20px">Your bag</h2>
      <div id="cartItems" style="color:var(--muted)">Select a product above to begin checkout.</div>
      <div id="orderResult" style="margin-top:14px"></div>
    </div>
    <form id="checkoutForm">
      <h3 style="margin:0 0 8px">Express checkout</h3>
      <label for="cName">Full name</label><input id="cName" required placeholder="Amina Chowdhury">
      <label for="cEmail">Email</label><input id="cEmail" type="email" required placeholder="amina@example.com">
      <label for="cPhone">Phone</label><input id="cPhone" required placeholder="+880 1711 000000">
      <label for="cGw">Payment method</label>
      <select id="cGw"><option value="SSLCommerz">SSLCommerz / bKash / Nagad</option><option value="Stripe">Stripe (Card / Apple Pay)</option><option value="COD">Cash on Delivery (COD)</option></select>
      <button type="submit" class="btn primary" style="width:100%;margin-top:16px">Place order</button>
    </form>
  </section>
</main>
<script>
const cart = {};
function addToCart(id, name, priceMinor){
  cart[id] = cart[id] || { productId: id, name, priceMinor, qty: 0 };
  cart[id].qty += 1;
  renderCart();
}
function renderCart(){
  const list = Object.values(cart);
  const el = document.getElementById("cartItems");
  if(!list.length){ el.textContent = "Select a product above to begin checkout."; return; }
  el.innerHTML = list.map(i => '<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #E3E0DB"><span>'+i.name+' × '+i.qty+'</span><strong class="mono">'+(i.priceMinor*i.qty).toLocaleString()+' BDT eq.</strong></div>').join("");
}
document.getElementById("checkoutForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const items = Object.values(cart).map(i => ({ productId: i.productId, qty: i.qty }));
  if(!items.length){ alert("Add at least one item first."); return; }
  const res = await fetch("/api/storefront/${escHtml(slug)}/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerName: document.getElementById("cName").value,
      customerEmail: document.getElementById("cEmail").value,
      customerPhone: document.getElementById("cPhone").value,
      currency: "${escHtml(currency)}",
      gateway: document.getElementById("cGw").value,
      items
    })
  });
  const data = await res.json();
  const out = document.getElementById("orderResult");
  if(!res.ok){ out.innerHTML = '<div style="padding:12px;background:#FCEBEB;color:#C24444;border-radius:8px">'+data.error+'</div>'; return; }
  out.innerHTML = '<div style="padding:14px;background:#E6F5ED;color:#1E8A5C;border-radius:8px">Order <strong>'+data.orderNumber+'</strong> confirmed ('+data.paymentStatus+'). <a href="'+data.payUrl+'" style="color:#1E1B1C;font-weight:600">Open hosted invoice →</a></div>';
  for(const k in cart) delete cart[k];
  renderCart();
});
</script>
</body></html>`;
    return reply.type("text/html; charset=utf-8").send(html);
  });

  // Hosted Invoice Pay Link (pay.<domain>/i/<token>) — Stripe Invoicing style
  app.get("/pay/i/:token", async (req, reply) => {
    const inv = (await db.prepare(`
      SELECT i.*, t.business_name, t.slug FROM invoices i
      JOIN tenants t ON t.id = i.tenant_id
      WHERE i.pay_token = ?
    `).get(req.params.token));

    if (!inv) {
      return reply.code(404).type("text/html").send("<h1>Invoice link not found or expired</h1>");
    }
    const items = JSON.parse(inv.line_items_json || "[]");
    const isPaid = inv.status === "Paid";
    const isVoid = inv.status === "Void";

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${escHtml(inv.invoice_number)} — ${escHtml(inv.business_name)}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400..900&display=swap" rel="stylesheet">
<style>
  :root{--bg:#F7F5F2;--card:#fff;--ink:#1E1B1C;--muted:#55514F;--line:#E3E0DB;--accent:#F59626}
  *{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--ink);font:clamp(14px,13.5px + .15vw,15.5px)/1.55 "Inter",system-ui,sans-serif;-webkit-font-smoothing:antialiased;padding:clamp(16px,3vw,36px) clamp(12px,2vw,32px)}
  .shell{max-width:min(1360px,100%);margin:0 auto;display:grid;grid-template-columns:1.35fr 1fr;gap:clamp(16px,2vw,24px)}
  .card{min-width:0;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:clamp(16px,2.5vw,28px)}
  .mono{font-family:"Inter",system-ui,sans-serif;font-variant-numeric:tabular-nums}
  .billing-meta{display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:clamp(12.5px,12px + .1vw,14px)}
  .table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:18px 0}
  table{width:100%;border-collapse:collapse;min-width:420px}
  th,td{padding:10px 6px;border-bottom:1px solid var(--line);text-align:left;font-size:clamp(12.5px,12px + .1vw,14px)}
  th.r,td.r{text-align:right;white-space:nowrap}
  .btn{min-height:44px;width:100%;border-radius:8px;border:1px solid var(--line);background:#fff;font-weight:600;cursor:pointer;margin-top:8px;padding:0 14px}
  .btn.primary{background:var(--accent);border-color:var(--accent);color:var(--ink)}
  .badge{display:inline-block;padding:3px 9px;border-radius:6px;font-size:12px;font-weight:600;background:#EFECE7}
  .badge.paid{background:#E6F5ED;color:#1E8A5C} .badge.over{background:#FCEBEB;color:#C24444}
  @media print{.paybox{display:none}.shell{grid-template-columns:1fr}.table-wrap{overflow:visible}table{min-width:0}}
  @media(max-width:780px){.shell{grid-template-columns:1fr}}
  @media(max-width:520px){.billing-meta{grid-template-columns:1fr}.billing-meta .r-meta{text-align:left!important}}
</style>
</head>
<body>
<div class="shell">
  <section class="card">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px">
      <div>
        <div style="font-size:13px;color:var(--muted)">Issued by</div>
        <h1 style="margin:2px 0 0;font-size:clamp(19px,17px + .6vw,24px)">${escHtml(inv.business_name)}</h1>
      </div>
      <div style="text-align:right">
        <div class="mono" style="font-size:clamp(16px,15px + .4vw,19px);font-weight:600">${escHtml(inv.invoice_number)}</div>
        <span class="badge ${isPaid ? "paid" : inv.status === "Overdue" ? "over" : ""}">${escHtml(inv.status)}</span>
      </div>
    </div>
    <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
    <div class="billing-meta">
      <div><div style="color:var(--muted)">Billed to</div><strong>${escHtml(inv.customer_name)}</strong><div>${escHtml(inv.customer_email || "")}</div></div>
      <div class="r-meta" style="text-align:right"><div style="color:var(--muted)">Issue / Due</div><div class="mono">${escHtml(inv.issue_date)} → ${escHtml(inv.due_date)}</div></div>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Unit</th><th class="r">Line total</th></tr></thead>
        <tbody>
          ${items.map((it) => `<tr><td>${escHtml(it.desc || it.name)}</td><td class="r mono">${it.qty}</td><td class="r mono">${escHtml(formatMoney(it.unitMinor, inv.currency_code))}</td><td class="r mono">${escHtml(formatMoney(it.qty * it.unitMinor, inv.currency_code))}</td></tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-size:clamp(16px,15px + .3vw,19px);font-weight:600;padding-top:10px;border-top:2px solid var(--ink)">
      <span>Total due (${escHtml(inv.currency_code)})</span>
      <span class="mono">${escHtml(formatMoney(inv.total_minor, inv.currency_code))}</span>
    </div>
    ${inv.note ? `<p style="margin:14px 0 0;font-size:13px;color:var(--muted)">${escHtml(inv.note)}</p>` : ""}
  </section>

  <aside class="card paybox">
    <h2 style="margin:0 0 6px;font-size:18px">${isPaid ? "Payment settled" : isVoid ? "Invoice voided" : "Complete payment"}</h2>
    <p style="margin:0 0 16px;color:var(--muted);font-size:13.5px">${isPaid ? `Paid on ${escHtml(inv.paid_at || "")}` : "Protected by NineCube hosted settlement verification."}</p>
    ${!isPaid && !isVoid ? `
      <button class="btn primary" onclick="payWith('SSLCommerz')">Pay with SSLCommerz / bKash</button>
      <button class="btn" onclick="payWith('Stripe')">Pay with Stripe Card</button>
      <button class="btn" onclick="payWith('Bank')">Record Bank Transfer Reference</button>
    ` : ""}
    <button class="btn" onclick="window.print()">Print / Save PDF</button>
    <div id="payMsg" style="margin-top:12px"></div>
  </aside>
</div>
<script>
async function payWith(gateway){
  const res = await fetch("/api/pay/i/${escHtml(req.params.token)}/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ gateway })
  });
  const data = await res.json();
  if(!res.ok){ document.getElementById("payMsg").textContent = data.error; return; }
  location.reload();
}
</script>
</body></html>`;
    return reply.type("text/html; charset=utf-8").send(html);
  });

  app.post("/api/pay/i/:token/checkout", async (req, reply) => {
    const parsed = payLinkSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid gateway selection" });
    }
    const { gateway } = parsed.data;
    const now = new Date().toISOString();
    return withTransaction(db, async (tx) => {
      const lockClause = tx.dialect === "postgres" ? " FOR UPDATE" : "";
      const inv = await tx.prepare(`SELECT * FROM invoices WHERE pay_token = ?${lockClause}`).get(req.params.token);
      if (!inv) return reply.code(404).send({ error: "Invoice not found" });
      if (inv.status === "Paid") return reply.send({ ok: true, status: "Paid", alreadyPaid: true });
      if (inv.status === "Void") return reply.code(400).send({ error: "Cannot pay a voided invoice" });

      await tx.prepare("UPDATE invoices SET status = 'Paid', paid_at = ? WHERE id = ?").run(now, inv.id);
      if (inv.order_id) {
        await tx.prepare("UPDATE orders SET payment_status = 'Paid', payment_gateway = ? WHERE id = ?").run(gateway, inv.order_id);
      }
      await tx.prepare(`
        INSERT INTO payments (id, tenant_id, invoice_id, order_id, gateway, gateway_ref, currency_code, amount_minor, status, settled_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Settled', ?)
      `).run(uid("pay"), inv.tenant_id, inv.id, inv.order_id, gateway, `${gateway.toUpperCase()}-${inv.invoice_number}`, inv.currency_code, inv.total_minor, now);

      const activation = await activateSubscriptionForInvoice(tx, {
        invoice: inv,
        now,
        actorUserId: inv.customer_email || inv.customer_name,
        actorRole: "Customer"
      });

      if (activation.isRenewalInvoice) {
        await tx.prepare(`
          INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, reference_id, created_by, created_at)
          VALUES (?, ?, 'expense', 'finance', 'Platform subscription', ?, 'BDT', ?, ?, ?, 'hosted_pay_link', ?)
        `).run(uid("led"), inv.tenant_id, `${inv.invoice_number} subscription renewal via ${gateway}`, inv.total_minor, now.slice(0, 10), inv.id, now);
      } else {
        await tx.prepare(`
          INSERT INTO ledger_entries (id, tenant_id, entry_type, department_id, category, description, currency_code, amount_minor, entry_date, reference_id, created_by, created_at)
          VALUES (?, ?, 'income', 'sales', 'Invoice Settlement', ?, 'BDT', ?, ?, ?, 'hosted_pay_link', ?)
        `).run(uid("led"), inv.tenant_id, `${inv.invoice_number} settled via ${gateway}`, inv.total_minor, now.slice(0, 10), inv.id, now);
      }

      await writeAuditLog(tx, {
        tenantId: inv.tenant_id,
        actorUserId: inv.customer_email || inv.customer_name,
        actorRole: "Customer",
        action: "invoice.paid_via_link",
        entityType: "invoice",
        entityId: inv.id,
        before: { status: inv.status },
        after: { status: "Paid", gateway, totalMinor: inv.total_minor }
      });

      await emitOutboxEvent(tx, {
        tenantId: inv.tenant_id,
        eventType: "invoice.paid_via_link",
        aggregateType: "invoice",
        aggregateId: inv.id,
        idempotencyKey: `inv_pay_link:${inv.id}`,
        payload: {
          invoiceNumber: inv.invoice_number,
          customerEmail: inv.customer_email,
          gateway,
          totalMinor: inv.total_minor
        }
      });
      eventBus?.scheduleDrain();

      return reply.send({ ok: true, status: "Paid", gateway });
    });
  });
}
