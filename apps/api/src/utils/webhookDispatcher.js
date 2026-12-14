import crypto from "node:crypto";
import dns from "node:dns/promises";
import net from "node:net";
import { uid } from "./security.js";

export const WEBHOOK_EVENT_CATALOG = [
  {
    type: "order.placed",
    category: "Order",
    label: "Order placed",
    description: "Triggered when a customer places a new storefront order."
  },
  {
    type: "shipment.booked",
    category: "Order",
    label: "Order dispatched",
    description: "Triggered when courier tracking is booked and an order moves to Shipped."
  },
  {
    type: "inventory.adjusted",
    category: "Inventory",
    label: "Stock adjusted",
    description: "Triggered on restocks, RTO returns, QC write-offs, or manual ledger adjustments."
  },
  {
    type: "inventory.below_reorder",
    category: "Inventory",
    label: "Low stock reorder alert",
    description: "Triggered when an active SKU drops at or below its reorder threshold."
  },
  {
    type: "product.created",
    category: "Inventory",
    label: "Product SKU created",
    description: "Triggered when a new SKU is added to the catalog and inventory ledger."
  }
];

export const ALLOWED_WEBHOOK_EVENTS = new Set(WEBHOOK_EVENT_CATALOG.map((item) => item.type));

export function generateWebhookSecret() {
  return `whsec_${crypto.randomBytes(24).toString("hex")}`;
}

export function maskWebhookSecret(secret) {
  const s = String(secret || "");
  if (s.length <= 10) return "whsec_••••";
  return `whsec_••••${s.slice(-4)}`;
}

function isPrivateOrReservedIpv4(ip) {
  const parts = ip.split(".").map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmark
  if (a >= 224) return true; // multicast & reserved
  return false;
}

function normalizeIpv4FromMappedV6(host) {
  const mapped = host.match(/^::ffff:(.+)$/i);
  if (!mapped) return null;
  const tail = mapped[1];
  if (net.isIPv4(tail)) return tail;
  const hexPair = tail.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i);
  if (!hexPair) return null;
  const hi = parseInt(hexPair[1], 16);
  const lo = parseInt(hexPair[2], 16);
  return `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
}

export function isBlockedIpAddress(rawIp) {
  const ip = String(rawIp || "").replace(/^\[|\]$/g, "").split("%")[0].toLowerCase();
  const family = net.isIP(ip);
  if (family === 4) return isPrivateOrReservedIpv4(ip);
  if (family === 6) {
    if (ip === "::" || ip === "::1") return true;
    const mappedV4 = normalizeIpv4FromMappedV6(ip);
    if (mappedV4) return isPrivateOrReservedIpv4(mappedV4);
    if (ip.startsWith("fc") || ip.startsWith("fd")) return true; // Unique local fc00::/7
    if (/^fe[89ab]/.test(ip)) return true; // Link-local fe80::/10
    if (ip.startsWith("ff")) return true; // Multicast
    return false;
  }
  return true;
}

export function validateWebhookUrl(rawUrl) {
  const value = String(rawUrl || "").trim();
  if (!value || value.length > 500) {
    return { ok: false, error: "Enter a valid HTTPS webhook URL under 500 characters." };
  }

  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return { ok: false, error: "Invalid URL format. Include https://." };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, error: "Webhook endpoints must use HTTPS." };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: "Webhook URLs must not include embedded credentials." };
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host) {
    return { ok: false, error: "Webhook URL must include a valid domain host." };
  }

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localdomain") ||
    host === "metadata.google.internal"
  ) {
    return { ok: false, error: "Local and internal network destinations are not allowed." };
  }

  if (net.isIP(host)) {
    if (isBlockedIpAddress(host)) {
      return { ok: false, error: "Private, loopback, and link-local IP addresses are not allowed." };
    }
  } else if (!host.includes(".")) {
    return { ok: false, error: "Webhook host must be a fully qualified public domain." };
  }

  return { ok: true, normalizedUrl: parsed.toString(), hostname: host };
}

async function assertResolvedHostIsPublic(hostname) {
  if (net.isIP(hostname)) {
    if (isBlockedIpAddress(hostname)) {
      throw new Error("Blocked private or loopback destination IP.");
    }
    return;
  }
  let records = [];
  try {
    records = await dns.lookup(hostname, { all: true, verbatim: true });
  } catch (err) {
    if (err?.code === "ENOTFOUND" || err?.code === "EAI_AGAIN") {
      return;
    }
    return;
  }
  for (const record of records) {
    if (isBlockedIpAddress(record.address)) {
      throw new Error("Destination hostname resolved to a private or internal IP address.");
    }
  }
}

export function buildSignedWebhookRequest(webhook, eventType, data, { deliveryId, isTest = false, createdAt = new Date().toISOString() } = {}) {
  const id = deliveryId || uid("whdlv");
  const envelope = {
    id,
    event: eventType,
    tenantId: webhook.tenant_id,
    createdAt,
    test: Boolean(isTest),
    data: data ?? {}
  };
  const body = JSON.stringify(envelope);
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto
    .createHmac("sha256", String(webhook.signing_secret))
    .update(`${timestamp}.${body}`)
    .digest("hex");

  return {
    deliveryId: id,
    body,
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "NineCube-Webhooks/1.0",
      "X-NineCube-Event": eventType,
      "X-NineCube-Delivery": id,
      "X-NineCube-Signature": `t=${timestamp},v1=${signature}`
    }
  };
}

export function parseSubscribedEvents(eventsJson) {
  try {
    const parsed = JSON.parse(eventsJson || "[]");
    return Array.isArray(parsed) ? parsed.filter((ev) => ALLOWED_WEBHOOK_EVENTS.has(ev)) : [];
  } catch {
    return [];
  }
}

export function serializeWebhookRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    targetUrl: row.target_url,
    events: parseSubscribedEvents(row.events_json),
    secretPreview: row.secret_preview || maskWebhookSecret(row.signing_secret),
    isActive: Boolean(row.is_active),
    lastTriggeredAt: row.last_triggered_at || null,
    lastStatusCode: row.last_status_code != null ? Number(row.last_status_code) : null,
    lastError: row.last_error || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function buildSampleEventData(eventType) {
  const now = new Date().toISOString();
  switch (eventType) {
    case "order.placed":
      return {
        orderNumber: "NC-TEST-1042",
        customerEmail: "sample-buyer@example.com",
        totalMinorBDT: 4500,
        currency: "BDT",
        gateway: "SSLCommerz",
        isPaid: true,
        itemsCount: 2,
        sampledAt: now
      };
    case "shipment.booked":
      return {
        orderNumber: "NC-TEST-1042",
        carrier: "Steadfast",
        trackingCode: "SF-904218",
        zone: "Dhaka Metro",
        sampledAt: now
      };
    case "inventory.adjusted":
      return {
        sku: "DT-101",
        name: "Leather Tote Bag",
        stockQty: 24,
        deltaQty: 6,
        reason: "restock",
        sampledAt: now
      };
    case "inventory.below_reorder":
      return {
        lowCount: 1,
        sku: "DT-103",
        name: "Crossbody Messenger",
        stockQty: 7,
        reorderPoint: 10,
        sampledAt: now
      };
    case "product.created":
      return {
        sku: "DT-TEST-900",
        name: "Artisan Silk Scarf",
        stockQty: 15,
        reorderPoint: 5,
        sampledAt: now
      };
    default:
      return { eventType, sampledAt: now };
  }
}

export async function deliverSingleWebhook(
  db,
  webhook,
  eventType,
  data,
  { outboxEventId = null, isTest = false, fetchImpl = globalThis.fetch } = {}
) {
  const deliveryId = uid("whdlv");
  const now = new Date().toISOString();
  const startedAt = Date.now();
  let status = "failed";
  let httpStatus = null;
  let responseExcerpt = "";

  try {
    const urlCheck = validateWebhookUrl(webhook.target_url);
    if (!urlCheck.ok) {
      throw new Error(urlCheck.error);
    }

    if (fetchImpl === globalThis.fetch) {
      await assertResolvedHostIsPublic(urlCheck.hostname);
    }

    const signed = buildSignedWebhookRequest(webhook, eventType, data, {
      deliveryId,
      isTest,
      createdAt: now
    });

    const response = await fetchImpl(urlCheck.normalizedUrl, {
      method: "POST",
      headers: signed.headers,
      body: signed.body,
      redirect: "error",
      signal: AbortSignal.timeout(5000)
    });

    httpStatus = Number(response.status);
    let bodyText = "";
    try {
      bodyText = await response.text();
    } catch {
      bodyText = "";
    }
    const cleanText = String(bodyText || "").replace(/\s+/g, " ").trim().slice(0, 220);

    if (response.ok) {
      status = "delivered";
      responseExcerpt = cleanText || `HTTP ${httpStatus} OK`;
    } else {
      status = "failed";
      responseExcerpt = cleanText ? `HTTP ${httpStatus}: ${cleanText}` : `HTTP ${httpStatus} response`;
    }
  } catch (err) {
    status = "failed";
    responseExcerpt = String(err?.message || "Webhook delivery failed")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 220);
  }

  const durationMs = Math.max(0, Date.now() - startedAt);
  const completedAt = new Date().toISOString();

  await db.prepare(`
    INSERT INTO webhook_deliveries (
      id, tenant_id, webhook_id, outbox_event_id, event_type,
      status, http_status, duration_ms, response_excerpt, is_test, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    deliveryId,
    webhook.tenant_id,
    webhook.id,
    outboxEventId,
    eventType,
    status,
    httpStatus,
    durationMs,
    responseExcerpt,
    isTest ? 1 : 0,
    completedAt
  );

  await db.prepare(`
    UPDATE outgoing_webhooks
    SET last_triggered_at = ?,
        last_status_code = ?,
        last_error = ?,
        updated_at = ?
    WHERE id = ? AND tenant_id = ?
  `).run(
    completedAt,
    httpStatus,
    status === "delivered" ? null : responseExcerpt,
    completedAt,
    webhook.id,
    webhook.tenant_id
  );

  return {
    id: deliveryId,
    tenantId: webhook.tenant_id,
    webhookId: webhook.id,
    outboxEventId,
    eventType,
    status,
    httpStatus,
    durationMs,
    responseExcerpt,
    isTest: Boolean(isTest),
    createdAt: completedAt
  };
}

export async function dispatchOutgoingWebhooksForEvent(db, event, payload, { fetchImpl = globalThis.fetch } = {}) {
  if (!ALLOWED_WEBHOOK_EVENTS.has(event.event_type)) {
    return { matched: 0, delivered: 0, failed: 0 };
  }

  const activeWebhooks = await db.prepare(`
    SELECT * FROM outgoing_webhooks
    WHERE tenant_id = ? AND is_active = 1
    ORDER BY created_at ASC
  `).all(event.tenant_id);

  const subscribed = activeWebhooks.filter((wh) => parseSubscribedEvents(wh.events_json).includes(event.event_type));
  if (subscribed.length === 0) {
    return { matched: 0, delivered: 0, failed: 0 };
  }

  const results = await Promise.all(
    subscribed.map((wh) =>
      deliverSingleWebhook(db, wh, event.event_type, payload, {
        outboxEventId: event.id,
        isTest: false,
        fetchImpl
      })
    )
  );

  const delivered = results.filter((r) => r.status === "delivered").length;
  return {
    matched: subscribed.length,
    delivered,
    failed: subscribed.length - delivered
  };
}
