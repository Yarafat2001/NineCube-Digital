// Shared "Ask the Guide" intent engine.
// Used by both:
//   POST /api/guide/public  — public landing widget (no auth, catalog + public site guidance)
//   POST /api/guide/chat    — authenticated workspace (live tenant SQL data, role-safe actions)
//
// Keeping the intent routing in one place ensures the public Guide never claims
// unauthenticated access to gated workspace tools, and the workspace Guide reports
// real-time figures strictly scoped to the caller's tenant and role.

// Mirror of NAV_ITEMS in apps/web/src/components/WorkspaceShell.tsx.
// Actions the current role cannot open are removed before they reach the UI.
const ROUTE_ROLES = {
  home: ["Owner", "Staff", "Inventory", "Customer"],
  solutions: ["Owner", "Staff"],
  assistant: ["Owner", "Staff", "Inventory", "Customer"],
  store: ["Owner", "Staff", "Inventory", "Customer"],
  billing: ["Owner", "Staff", "Customer"],
  departments: ["Owner", "Staff"],
  tickets: ["Owner", "Staff", "Customer"],
  cmp: ["Owner"],
  finance: ["Owner"],
  connectors: ["Owner"],
  club: ["Owner", "Staff"],
  audit: ["Owner"],
  activation: ["Owner", "Staff", "Inventory"],
  account: ["Owner", "Staff", "Inventory", "Customer"]
};

export const GUEST_SUGGESTIONS = [
  "What plans do you offer?",
  "How do connectors & webhooks work?",
  "How do I sign up or sign in?",
  "Book a walkthrough"
];

export const WORKSPACE_SUGGESTIONS = {
  Owner: [
    "Give me a live business summary",
    "Which SKUs are low on stock?",
    "Check overdue invoices",
    "Check connectors & webhooks"
  ],
  Staff: [
    "Give me an operations summary",
    "Which SKUs are low on stock?",
    "Check overdue invoices",
    "Check open support tickets"
  ],
  Inventory: [
    "Which SKUs are low on stock?",
    "How many orders need dispatch?",
    "What does the stock ledger record?",
    "How does the atomic stock lock work?"
  ],
  Customer: [
    "Track my order",
    "Check my invoices",
    "Check my support tickets",
    "How do I contact support?"
  ]
};

/**
 * Classify a free-text question into a stable intent id.
 * Order matters: specific operational intents are checked before broad ones.
 */
export function classifyGuideIntent(raw) {
  const t = String(raw || "").toLowerCase().trim();

  if (!t) return "fallback";
  if (/^(hi|hello|hey|salam|assalamu alaikum|good (morning|afternoon|evening))[\s!.,]*$/.test(t)) return "greeting";
  if (/^(thanks|thank you|thx|great|perfect|awesome|nice|cool)[\s!.,]*$/.test(t)) return "thanks";
  if (/^(bye|goodbye|see you|that'?s all|done)[\s!.,]*$/.test(t)) return "bye";

  if (/club|supplier|wholesale|\bexports?\b|\bimports?\b|\bimporters?\b|\bexporters?\b|b2b|sourcing|directory|trade network|membership|\bmembers?\b|\bmarkets?\b|\bregions?\b/.test(t)) return "club";
  if (/plan|pricing|price|tier|starter|growth|professional|enterprise|subscription|how much|cost|bundle|yearly|annual|monthly|discount/.test(t)) return "plans";
  if (/cmp|cockpit|layer 4|reconcil|margin|profit|revenue|expense|cash|owner'?s overview|needs attention|\balerts?\b/.test(t)) return "cmp";
  if (/stock|inventory|sku|reorder|warehouse|oversell|restock|out of stock/.test(t)) return "stock";
  if (/invoice|bill|overdue|payment link|settlement|receivable|remind|accounts receivable|pending invoice|paid invoice/.test(t)) return "invoice";
  if (/webhook|hmac|connect|connector|woocommerce|woo\b|shopify|stripe|sslcommerz|bkash|nagad|sync|integration|layer 3|erp|\bapi\b/.test(t)) return "connectors";
  if (/ticket|help desk|support queue|complaint|return request|support/.test(t)) return "tickets";
  if (/order|courier|steadfast|pathao|dhl|fedex|carrier|ship|deliver|parcel|rto|fulfil|dispatch|tracking|unpaid/.test(t)) return "orders";
  if (/department|team|budget|kpi|project|directive|executive order/.test(t)) return "departments";
  if (/audit|immutable|secure|security|recordable|ledger|compliance|tenant isolat|data isolat/.test(t)) return "security";
  if (/role|rbac|permission|access control|login|signin|sign in|signup|sign up|sandbox|switch user|who am i|\b(staff|inventory|customer|owner|md)\b/.test(t)) return "roles";
  if (/enablement|service|brand|logo|photo|ads|marketing|seo|social|marketplace|training|consult|accounting|custom (build|website|software)|website build/.test(t)) return "services";
  if (/storefront|website|online shop|my shop|product page|checkout|multi-currency|currenc|\bdemo\b|live demo|demo store/.test(t)) return "storefront";
  if (/walkthrough|talk to|speak to|contact|book (a|an)? ?(call|demo|walkthrough)|request a quote|advisor|sales|discuss/.test(t)) return "contact";
  if (/\b(summary|overview|brief|health|status|snapshot|report|how is (the|my) business|how are things)\b/.test(t)) return "overview";
  if (/help|what can you do|how can you help|capabilities|what is ninecube|who are you|getting started|how does it work/.test(t)) return "help";

  return "fallback";
}

export function filterActionsForRole(actions, role) {
  const list = (actions || []).filter((a) => {
    if (!a || !a.route) return false;
    if (a.route.startsWith("#") || a.route.startsWith("/")) return true;
    if (a.route === "sandbox" || a.route === "auth" || a.route === "signup" || a.route === "retry") return true;
    const allowed = ROUTE_ROLES[a.route];
    return !allowed || allowed.includes(role);
  });
  if (!list.length) {
    list.push({ label: "Open Overview", route: "home" });
  }
  return list;
}

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                  */
/* ------------------------------------------------------------------ */

function fmtBdt(minor) {
  return `৳${Math.round(Number(minor || 0)).toLocaleString("en-US")}`;
}

function fmtUsdFromBdt(minor) {
  return `$${(Number(minor || 0) / 120).toFixed(2)}`;
}

function fmtMoney(minor, currency = "BDT") {
  if (currency === "USD") {
    return `${fmtUsdFromBdt(minor)} (${fmtBdt(minor)})`;
  }
  return fmtBdt(minor);
}

function sentenceName(name) {
  return String(name || "your workspace").replace(/[.\s]+$/, "");
}

function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function stockListText(lowStockSkus) {
  const rows = lowStockSkus
    .slice(0, 6)
    .map((s) => `• ${s.sku} — ${s.name}: ${s.stock_qty} left (reorder ≤ ${s.reorder_point ?? 0})`);
  const more = lowStockSkus.length > 6 ? `\n• …and ${lowStockSkus.length - 6} more SKUs below threshold` : "";
  return rows.join("\n") + more;
}

/* ------------------------------------------------------------------ */
/* Public (guest) answers — real catalog facts + strict auth gating    */
/* ------------------------------------------------------------------ */

function formatPublicPlansText(bundles = []) {
  if (!Array.isArray(bundles) || bundles.length === 0) {
    return (
      "• Starter — ৳5,000/mo ($41.67/mo) · 1 online store · 100 items · 3 staff seats\n" +
      "• Growth — ৳12,500/mo ($104.17/mo) · 2 online stores · 1,000 items · 10 staff seats\n" +
      "• Professional — ৳24,000/mo ($200.00/mo) · 5 online stores · 10,000 items · Unlimited staff\n" +
      "• Enterprise — ৳48,000/mo ($400.00/mo) · Unlimited branches · Custom ERP & onboarding"
    );
  }
  return bundles
    .map((b) => {
      const monthlyBdt = fmtBdt(b.monthlyMinorBDT);
      const monthlyUsd = fmtUsdFromBdt(b.monthlyMinorBDT);
      return `• ${b.name} — ${monthlyBdt}/mo (${monthlyUsd}/mo) · ${b.limits}`;
    })
    .join("\n");
}

export function buildPublicGuideReply(raw, catalogCtx = {}) {
  const intent = classifyGuideIntent(raw);
  const base = { intent, suggestions: GUEST_SUGGESTIONS };
  const bundles = Array.isArray(catalogCtx.bundles) ? catalogCtx.bundles : [];
  const saasModules = Array.isArray(catalogCtx.saas) ? catalogCtx.saas : [];
  const customServices = Array.isArray(catalogCtx.custom) ? catalogCtx.custom : [];
  const moduleCount = saasModules.length || 8;
  const serviceCount = customServices.length || 14;
  const publicMetrics = catalogCtx.publicMetrics || null;

  switch (intent) {
    case "greeting":
      return {
        ...base,
        text:
          `Welcome to NineCube Digital. I can walk you through our 4-layer commerce platform, bundled BDT & USD plans, ${moduleCount} software modules, ${serviceCount} enablement services, and Layer 3 connectors & outgoing webhooks.\n\n` +
          "All live workspace tools and operations require signing up or signing in first.",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Explore the platform", route: "#platform" },
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" }
        ]
      };

    case "plans":
      return {
        ...base,
        text:
          "NineCube Digital offers four bundled plans with Monthly or Yearly billing (20% annual savings), priced in BDT and USD (1 USD = ৳120):\n\n" +
          formatPublicPlansText(bundles) +
          "\n\nEvery tier includes the atomic stock ledger, hosted payment links, and immutable audit trail. Sign up or sign in to start.",
        actions: [
          { label: "Compare plans in BDT & USD", route: "#plans" },
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" }
        ],
        suggestions: [
          "What is included in Professional?",
          "How do connectors & webhooks work?",
          "How do I sign up or sign in?",
          "Book a walkthrough"
        ]
      };

    case "club":
      return {
        ...base,
        text:
          "There is no public Merchant Club on the public NineCube Digital site.\n\n" +
          "All operational modules — including live inventory, orders, billing, webhooks, and workspace partner tools — are strictly gated inside authenticated merchant workspaces after you sign up or sign in.",
        actions: [
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" },
          { label: "View plans", route: "#plans" }
        ],
        suggestions: [
          "What plans do you offer?",
          "How do connectors & webhooks work?",
          "Book a walkthrough"
        ]
      };

    case "cmp":
      return {
        ...base,
        text:
          "Layer 4 is the Owner-only CMP Cockpit inside your authenticated workspace. It consolidates showroom and online revenue, order velocity, channel share, 12-week trends, and net margin into one executive view:\n\n" +
          "• 3-Way Reconciliation — Matches storefront orders against courier COD collections and bank settlements\n" +
          "• Needs Attention — Surfaces low-stock SKUs, overdue receivables, and budget overruns automatically\n" +
          "• Immutable Traceability — Every figure links back to timestamped ledger and audit entries\n\n" +
          "Sign up or sign in to access the workspace cockpit.",
        actions: [
          { label: "Explore the platform", route: "#platform" },
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" }
        ],
        suggestions: [
          "What is 3-way reconciliation?",
          "Which roles can see the cockpit?",
          "How do connectors & webhooks work?"
        ]
      };

    case "stock":
      return {
        ...base,
        text:
          "NineCube's Stock Tracker uses an append-only inventory ledger built to prevent overselling across showroom counters and online storefronts:\n\n" +
          "• Atomic Stock Lock — Concurrent checkouts lock inventory transactionally so two buyers never claim the final unit\n" +
          "• Early Reorder Alerts — Low-SKU thresholds warn Inventory and Owner teams before stockouts occur\n" +
          "• Full Ledger Trace — Every sale, restock, and return logs actor, role, quantity delta, and reference ID\n\n" +
          "Sign up or sign in to inspect the live stock ledger.",
        actions: [
          { label: "Explore the platform", route: "#platform" },
          { label: "Sign up", route: "signup" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "How do outgoing webhooks track inventory?",
          "Can I keep WooCommerce?",
          "What plans do you offer?"
        ]
      };

    case "invoice":
      return {
        ...base,
        text:
          "Billing & Invoices unifies customer billing, wholesale payment links, and settlement tracking on one ledger:\n\n" +
          "• Hosted Payment Links — Send signed links where buyers pay in BDT or USD via bKash, Nagad, SSLCommerz, or Stripe\n" +
          "• Integer Minor Units — Monetary totals are stored as exact integer minor units with explicit currency codes\n" +
          "• Automated Status — Settled invoices clear overdue queues and update the Owner profit summary immediately",
        actions: [
          { label: "Explore the platform", route: "#platform" },
          { label: "Compare plans", route: "#plans" },
          { label: "Sign up", route: "signup" }
        ],
        suggestions: [
          "What gateways are supported?",
          "Explain 3-way reconciliation",
          "Book a walkthrough"
        ]
      };

    case "connectors":
      return {
        ...base,
        text:
          "Layer 3 CCE v1 connects your existing commerce stack with zero forced migration:\n\n" +
          "• Storefronts & Gateways — Sync WooCommerce, Shopify, bKash, Nagad, SSLCommerz, Stripe, and Steadfast via signed webhooks and 15-minute scheduled syncs\n" +
          "• Outgoing Webhooks — Subscribe HTTPS endpoints to `order.placed` and `inventory.adjusted` events signed with `X-NineCube-Signature` (HMAC-SHA256)\n" +
          "• Security — Credentials sit in an AES-256-GCM vault with idempotent event deduplication and HTTPS/SSRF protection\n\n" +
          "Sign up or sign in as Owner to configure connectors and outgoing webhooks.",
        actions: [
          { label: "Explore platform layers", route: "#platform" },
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" }
        ],
        suggestions: [
          "Can I keep my WooCommerce store?",
          "How does Steadfast courier sync work?",
          "Book a walkthrough"
        ]
      };

    case "orders":
      return {
        ...base,
        text:
          "Every order moves cleanly from checkout through packing slip, courier dispatch, and cash reconciliation:\n\n" +
          "• One-Click Dispatch — Book Steadfast pickups directly from your storefront order queue\n" +
          "• Return & RTO Tracking — Returns and Cash-on-Delivery exceptions reconcile back to the original order ledger\n" +
          "• Live Storefront Demo — Test public checkout on the Dhaka Thread & Co. demo store, or sign in to manage fulfillment.",
        actions: [
          { label: "Open live demo store", route: "/shop/dhaka-thread" },
          { label: "Sign in", route: "auth" },
          { label: "See how it works", route: "#how" }
        ],
        suggestions: [
          "How does Layer 3 sync work?",
          "Explain 3-way reconciliation",
          "How do I sign up or sign in?"
        ]
      };

    case "roles":
      return {
        ...base,
        text:
          "NineCube Digital enforces strict 5-role access control across both UI navigation and backend API endpoints:\n\n" +
          "• Owner / MD — Full access to CMP Cockpit, Money & Profit, Connectors, Webhooks, and Audit Logs\n" +
          "• Staff — Daily orders, invoicing, department tasks, and support tickets\n" +
          "• Inventory — Focused shop and stock ledger controls without financial exposure\n" +
          "• Customer & Guest — Scoped order tracking, invoices, and public marketing access\n\n" +
          "On the public site, workspace access is not open without signing up or signing in first.",
        actions: [
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" }
        ],
        suggestions: [
          "What can Staff see?",
          "View bundled plans",
          "Book a walkthrough"
        ]
      };

    case "services":
      return {
        ...base,
        text:
          `Alongside the ${moduleCount} software modules, NineCube Digital delivers ${serviceCount} scoped enablement services for growing businesses:\n\n` +
          "• Digital Foundations — Business websites, custom e-commerce storefronts, and catalog setup\n" +
          "• Commerce Integration — bKash, Nagad, SSLCommerz, Stripe, Pathao/Steadfast courier, and ERP connections\n" +
          "• Growth & Operations — Brand design, product photography, SEO, paid ads, staff training, and full accounting\n\n" +
          "Every engagement receives a clear written scope and connects directly into your NineCube workspace.",
        actions: [
          { label: "Explore enablement", route: "#enablement" },
          { label: "Discuss a project", route: "#contact" },
          { label: "Sign up", route: "signup" }
        ],
        suggestions: [
          "Do you build custom websites?",
          "What plans do you offer?",
          "See how an engagement works"
        ]
      };

    case "storefront":
      return {
        ...base,
        text:
          "NineCube's Online Shop provides a fast, mobile-ready BDT & USD storefront backed by your live inventory and billing ledger:\n\n" +
          "• Atomic Checkout — Reserves stock immediately to prevent overselling during peak campaigns\n" +
          "• Dual Currency — Switch seamlessly between Bangladeshi Taka (৳) and US Dollars ($)\n" +
          "• Tenant Isolation — Clean multi-tenant separation across catalogs, orders, and settlements\n\n" +
          "Sign up or sign in to launch and manage your own merchant storefront.",
        actions: [
          { label: "Open live demo store", route: "/shop/dhaka-thread" },
          { label: "Sign up", route: "signup" },
          { label: "View plans", route: "#plans" }
        ],
        suggestions: [
          "Can I keep my WooCommerce store?",
          "What plans do you offer?",
          "How do I sign up or sign in?"
        ]
      };

    case "security":
      return {
        ...base,
        text:
          "Operational integrity is built into every transaction on NineCube Digital:\n\n" +
          "• Immutable Audit Logs — Every SKU edit, stock movement, invoice settlement, void, and webhook rotation records actor, role, and timestamp\n" +
          "• Exact Ledger Math — Money is stored as integer minor units per currency code — never floating point\n" +
          "• Strict Auth Boundary — All workspace endpoints enforce session authentication and role checks; public visitors must sign up or sign in to access any workspace",
        actions: [
          { label: "Explore the platform", route: "#platform" },
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" }
        ],
        suggestions: [
          "How do roles work?",
          "How do outgoing webhooks work?",
          "Book a walkthrough"
        ]
      };

    case "departments":
      return {
        ...base,
        text:
          "Teams & Budgets coordinates all 7 core departments — Sales, Operations, Stock, Money, Marketing, Customer Help, and People — inside one shared operating rhythm:\n\n" +
          "• Department Budgets — Track allocated limits, spent-to-date, and variance\n" +
          "• KPI & Project Alignment — Link daily orders and dispatches straight to team goals\n" +
          "• Owner Rollup — Consolidated automatically inside the Layer 4 CMP Cockpit",
        actions: [
          { label: "Explore the platform", route: "#platform" },
          { label: "Sign up", route: "signup" }
        ],
        suggestions: [
          "How does the CMP cockpit work?",
          "How do I sign up or sign in?",
          "What plans do you offer?"
        ]
      };

    case "tickets":
      return {
        ...base,
        text:
          "The Customer Help Desk connects every buyer inquiry, return request, and delivery issue straight to the underlying order and invoice record:\n\n" +
          "• Order-Linked Context — Staff see customer history and dispatch status without switching tabs\n" +
          "• Measured First-Reply SLA — Track response speed across your Customer Care team\n" +
          "• Full Ownership Trail — Clear assignment and resolution logging",
        actions: [
          { label: "Explore the platform", route: "#platform" },
          { label: "Book a walkthrough", route: "#contact" },
          { label: "Sign in", route: "auth" }
        ],
        suggestions: [
          "How do roles work?",
          "How does courier dispatch work?",
          "What plans do you offer?"
        ]
      };

    case "contact":
      return {
        ...base,
        text:
          "We recommend a focused 45-minute working walkthrough with our Dhaka team. We review your current storefront, payment gateways, courier workflows, inventory structure, and cross-border goals — then deliver a clear scope and transparent pricing.\n\n" +
          "Or sign up to create your own workspace account directly.",
        actions: [
          { label: "Discuss a project", route: "#contact" },
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" }
        ],
        suggestions: [
          "What plans do you offer?",
          "Explore enablement services",
          "How do I sign up or sign in?"
        ]
      };

    case "overview":
    case "help": {
      const metricLine = publicMetrics
        ? `\n\nLive platform pulse: ${publicMetrics.registeredBusinesses} registered workspaces · ${publicMetrics.ordersFulfilled} orders & dispatches tracked.`
        : "";
      return {
        ...base,
        text:
          "I'm the NineCube Guide. On the public site, you can explore:\n\n" +
          "• Bundled Plans — Monthly & yearly pricing in BDT and USD\n" +
          "• 4-Layer Platform — Storefront, Inventory & Billing, Layer 3 Connectors & HMAC Webhooks, Layer 4 CMP Cockpit\n" +
          `• Enablement & Software — ${moduleCount} software modules and ${serviceCount} done-for-you services\n` +
          "• Workspace Access — Sign up or sign in to access operational tools (public visitors cannot bypass authentication)" +
          metricLine,
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Explore the platform", route: "#platform" },
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" }
        ],
        suggestions: GUEST_SUGGESTIONS
      };
    }

    case "thanks":
      return {
        ...base,
        text: "You're very welcome. Whenever you're ready, you can compare plans, book a walkthrough, or sign up / sign in to access your workspace.",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" }
        ],
        suggestions: GUEST_SUGGESTIONS
      };

    case "bye":
      return {
        ...base,
        text: "Thank you for visiting NineCube Digital. Reopen this Guide anytime, or start a conversation with our team whenever you're ready.",
        actions: [{ label: "Discuss a project", route: "#contact" }],
        suggestions: ["View plans", "Explore the platform"]
      };

    default:
      return {
        ...base,
        text:
          `I can help you explore NineCube Digital's bundled BDT & USD plans, the 4-layer platform architecture, Layer 3 connectors & outgoing webhooks, and our ${serviceCount} enablement services.\n\n` +
          "Workspace access requires signing up or signing in. Select a topic below or ask your question directly.",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Explore the platform", route: "#platform" },
          { label: "Sign up", route: "signup" },
          { label: "Sign in", route: "auth" }
        ],
        suggestions: GUEST_SUGGESTIONS
      };
  }
}

/* ------------------------------------------------------------------ */
/* Workspace answers — live tenant SQL data, strictly filtered by role */
/* ------------------------------------------------------------------ */

export function buildWorkspaceGuideReply(ctx) {
  const {
    text: raw,
    role = "Staff",
    fullName = "",
    tenantName = "your workspace",
    planTier = "Growth",
    defaultCurrency = "BDT",
    storeStatus = "Live",
    isSandbox = false,
    stockSummary = { skuCount: 0, totalUnits: 0, outOfStockCount: 0 },
    lowStockSkus = [],
    orders = [],
    shipments = [],
    invoices = [],
    tickets = [],
    finance = null,
    attentionAlerts = [],
    connectors = [],
    webhooks = [],
    webhookDeliveries = [],
    departments = [],
    clubApplication = null,
    clubDirectory = [],
    auditStats = null,
    catalog = {},
    subscriptionsCount = 0,
    serviceRequestsCount = 0
  } = ctx || {};

  const intent = classifyGuideIntent(raw);
  const firstName = String(fullName).trim().split(/\s+/)[0] || "there";
  const isOwner = role === "Owner";
  const isCustomer = role === "Customer";
  const canSeeStock = ["Owner", "Staff", "Inventory"].includes(role);
  const canSeeMoney = ["Owner", "Staff"].includes(role);
  const canSeeOps = ["Owner", "Staff"].includes(role);
  const suggestions = WORKSPACE_SUGGESTIONS[role] || WORKSPACE_SUGGESTIONS.Staff;
  const place = sentenceName(tenantName);
  const curr = defaultCurrency || "BDT";

  // Pre-compute live operational aggregates from real SQL rows passed in ctx
  const overdueInvoices = invoices.filter((i) => i.status === "Overdue");
  const pendingInvoices = invoices.filter((i) => i.status === "Sent" || i.status === "Draft");
  const paidInvoices = invoices.filter((i) => i.status === "Paid");
  const overdueMinor = overdueInvoices.reduce((s, i) => s + Number(i.total_minor || 0), 0);
  const pendingMinor = pendingInvoices.reduce((s, i) => s + Number(i.total_minor || 0), 0);
  const paidMinor = paidInvoices.reduce((s, i) => s + Number(i.total_minor || 0), 0);
  const overdueCount = overdueInvoices.length;

  const activeOrders = orders.filter((o) => ["Pending", "Processing", "Shipped"].includes(o.status));
  const pendingDispatchOrders = orders.filter((o) => ["Pending", "Processing"].includes(o.status));
  const unpaidOrders = orders.filter((o) => o.payment_status !== "Paid");
  const unpaidOrdersMinor = unpaidOrders.reduce((s, o) => s + Number(o.total_minor || 0), 0);
  const slowShipments = shipments.filter((s) => Number(s.sla_days || 0) > 2.5);

  const openTickets = tickets.filter((t) => ["Open", "In progress"].includes(t.status));
  const resolvedTickets = tickets.filter((t) => t.status === "Resolved" || t.status === "Closed");

  const connectedChannels = connectors.filter((c) => c.status === "Connected");
  const activeWebhooks = webhooks.filter((w) => w.is_active);
  const failedDeliveries = webhookDeliveries.filter((d) => d.status !== "delivered");

  const reply = (body) => ({
    intent,
    suggestions,
    text: body.text,
    actions: filterActionsForRole(body.actions || [], role)
  });

  // ------------------------------------------------------------------
  // Customer-safe branch: strictly scoped to the Customer's own records
  // ------------------------------------------------------------------
  if (
    isCustomer &&
    ["cmp", "connectors", "security", "departments", "stock", "club", "plans", "services"].includes(intent)
  ) {
    return reply({
      text:
        "That operational view is restricted to the merchant team. With your Customer account, you can:\n\n" +
        `• Orders (${orders.length}) — Track dispatch progress and courier status\n` +
        `• Invoices (${invoices.length}) — View and settle your issued bills\n` +
        `• Support (${openTickets.length} active) — Open a ticket linked to your order`,
      actions: [
        { label: "Open My Online Shop", route: "store" },
        { label: "Open Billing & Invoices", route: "billing" },
        { label: "Open Support", route: "tickets" }
      ]
    });
  }

  if (isCustomer) {
    if (intent === "greeting") {
      return reply({
        text: `Hello ${firstName} — you have ${plural(orders.length, "order", "orders")}, ${plural(overdueCount + pendingInvoices.length, "open invoice", "open invoices")}, and ${plural(openTickets.length, "active support ticket", "active support tickets")} with ${place}. How can I help?`,
        actions: [
          { label: "Track orders", route: "store" },
          { label: "Open billing", route: "billing" },
          { label: "Open support", route: "tickets" }
        ]
      });
    }

    if (intent === "orders") {
      if (!orders.length) {
        return reply({
          text: `You do not have any orders recorded yet with ${place}. Browse My Online Shop to place an order.`,
          actions: [{ label: "Open My Online Shop", route: "store" }]
        });
      }
      const shipByOrderId = new Map(shipments.map((s) => [s.order_id, s]));
      const lines = orders.slice(0, 4).map((o) => {
        const sh = shipByOrderId.get(o.id);
        const track = sh ? ` · ${sh.carrier} (${sh.tracking_code}: ${sh.status})` : "";
        return `• ${o.order_number} — ${o.status} · ${fmtMoney(o.total_minor, o.currency_code || curr)} (${o.payment_status})${track}`;
      });
      return reply({
        text: `Your Live Orders (${orders.length} total):\n\n${lines.join("\n")}`,
        actions: [
          { label: "Track in My Online Shop", route: "store" },
          { label: "Open Support", route: "tickets" }
        ]
      });
    }

    if (intent === "invoice") {
      if (!invoices.length) {
        return reply({
          text: `You currently have zero invoices on file with ${place}.`,
          actions: [{ label: "Open Billing & Invoices", route: "billing" }]
        });
      }
      const lines = invoices
        .slice(0, 4)
        .map((i) => `• ${i.invoice_number} — ${i.status} · ${fmtMoney(i.total_minor, i.currency_code || curr)} (due ${i.due_date})`);
      return reply({
        text:
          `Your Invoices (${invoices.length} total · ${paidInvoices.length} paid · ${overdueCount} overdue):\n\n` +
          lines.join("\n"),
        actions: [
          { label: "Open Billing & Invoices", route: "billing" },
          { label: "Open Support", route: "tickets" }
        ]
      });
    }

    if (intent === "tickets" || intent === "contact") {
      const lines = tickets
        .slice(0, 4)
        .map((t) => `• ${t.ticket_number} — ${t.subject} (${t.status}${t.order_number ? ` · Order ${t.order_number}` : ""})`);
      return reply({
        text: tickets.length
          ? `Your Support Tickets (${openTickets.length} active · ${resolvedTickets.length} resolved):\n\n${lines.join("\n")}\n\nOpen Support to reply or raise a new ticket.`
          : `You have zero open support tickets with ${place}. Open Support anytime to raise a question linked to your orders.`,
        actions: [
          { label: "Open Support", route: "tickets" },
          { label: "Open My Online Shop", route: "store" }
        ]
      });
    }

    if (intent === "roles") {
      return reply({
        text: `You are signed in as ${role} (${fullName || "Customer"}) on ${place}. Your view is strictly scoped to your own orders, invoices, and support tickets.`,
        actions: [
          { label: "Open Account", route: "account" },
          { label: "Open Overview", route: "home" }
        ]
      });
    }

    if (intent === "storefront") {
      return reply({
        text: `My Online Shop is ${storeStatus} (${curr}). You currently have ${plural(orders.length, "order", "orders")} with ${place}.`,
        actions: [{ label: "Open My Online Shop", route: "store" }]
      });
    }

    if (intent === "thanks") {
      return reply({
        text: "You're welcome. Check back anytime to track your orders, invoices, or support requests.",
        actions: [{ label: "Open Overview", route: "home" }]
      });
    }

    if (intent === "bye") {
      return reply({
        text: "Done — your conversation history is saved cleanly so you can resume whenever needed.",
        actions: [{ label: "Open Overview", route: "home" }]
      });
    }

    // Customer overview / help / fallback
    return reply({
      text:
        `Your Live Account Summary with ${place}:\n\n` +
        `• Orders — ${orders.length} total (${activeOrders.length} active)\n` +
        `• Invoices — ${overdueCount + pendingInvoices.length} unpaid · ${paidInvoices.length} paid\n` +
        `• Support — ${openTickets.length} active tickets\n\n` +
        "Select a shortcut below or ask about any order, invoice, or ticket.",
      actions: [
        { label: "Track orders", route: "store" },
        { label: "Open billing", route: "billing" },
        { label: "Open support", route: "tickets" }
      ]
    });
  }

  // ------------------------------------------------------------------
  // Inventory-safe branch: warehouse stock & fulfillment queues only
  // ------------------------------------------------------------------
  if (
    role === "Inventory" &&
    ["cmp", "invoice", "connectors", "departments", "plans", "club", "services", "tickets", "contact"].includes(intent)
  ) {
    const inventoryText = {
      cmp: "The executive CMP Cockpit is limited to Owner accounts. You can manage SKU balances, reorder thresholds, and fulfillment inside My Online Shop.",
      invoice: "Billing and settlement controls are limited to Owner and Staff accounts. You can continue managing stock levels inside My Online Shop.",
      connectors: "Channel connectors and outgoing webhooks are configured by the Owner. You can continue managing stock movements inside My Online Shop.",
      departments: "Department budgets are visible to Owner and Staff accounts. You can continue working from the SKU ledger in My Online Shop.",
      plans: "Subscription and plan upgrades are managed by the Owner. You can continue working from the stock ledger.",
      club: "B2B Trade Directory & Club settings are managed by Owner and Staff leads. You can continue managing inventory inside My Online Shop.",
      services: "Done-for-you service scopes are coordinated by the Owner or Staff lead. You can continue working from the stock ledger.",
      tickets: "The Customer Help Desk is handled by Staff. You can continue managing warehouse stock inside My Online Shop.",
      contact: "For plan changes or onboarding requests, please coordinate with your workspace Owner."
    };
    return reply({
      text: inventoryText[intent],
      actions: [{ label: "Open My Online Shop", route: "store" }]
    });
  }

  // ------------------------------------------------------------------
  // Merchant / Warehouse / Executive live SQL intent responses
  // ------------------------------------------------------------------
  switch (intent) {
    case "greeting":
      return reply({
        text: isOwner
          ? `Hello ${firstName} — live SQL pulse for ${place}: ${fmtMoney(finance?.salesMinor || 0, curr)} revenue, ${plural(activeOrders.length, "active order", "active orders")}, ${plural(lowStockSkus.length, "low-stock SKU", "low-stock SKUs")}, and ${plural(overdueCount, "overdue invoice", "overdue invoices")}.\n\nWhat would you like to inspect?`
          : role === "Inventory"
            ? `Hello ${firstName} — live warehouse pulse for ${place}: ${stockSummary.skuCount} active SKUs (${stockSummary.totalUnits} total units), ${plural(lowStockSkus.length, "low-stock SKU", "low-stock SKUs")}, and ${plural(pendingDispatchOrders.length, "order", "orders")} awaiting dispatch.`
            : `Hello ${firstName} — live operations pulse for ${place}: ${plural(activeOrders.length, "active order", "active orders")}, ${plural(lowStockSkus.length, "low-stock SKU", "low-stock SKUs")}, ${plural(overdueCount, "overdue invoice", "overdue invoices")}, and ${plural(openTickets.length, "open ticket", "open tickets")}.`,
        actions: isOwner
          ? [{ label: "Open CMP Cockpit", route: "cmp" }, { label: "Check Stock", route: "store" }]
          : role === "Inventory"
            ? [{ label: "Open My Online Shop", route: "store" }]
            : [{ label: "Open My Online Shop", route: "store" }, { label: "Open Billing", route: "billing" }]
      });

    case "overview":
    case "help": {
      if (isOwner) {
        const alertHeadline = attentionAlerts.length
          ? attentionAlerts.slice(0, 2).map((a) => a.title).join("; ")
          : "No critical alerts";
        return reply({
          text:
            `Live Business Summary — ${place} (${planTier} plan${isSandbox ? " · 24h Sandbox" : ""} · ${curr}):\n\n` +
            `• Profit & Ledger — Revenue ${fmtMoney(finance?.salesMinor || 0, curr)} · Expenses ${fmtMoney(finance?.expensesMinor || 0, curr)} · Net Profit ${fmtMoney(finance?.profitMinor || 0, curr)} (${Number(finance?.marginPct || 0).toFixed(1)}% margin)\n` +
            `• Orders & Couriers — ${orders.length} total (${pendingDispatchOrders.length} awaiting dispatch, ${unpaidOrders.length} unpaid)\n` +
            `• Inventory — ${stockSummary.skuCount} SKUs (${stockSummary.totalUnits} units) · ${lowStockSkus.length} below reorder point\n` +
            `• Receivables — ${overdueCount} overdue (${fmtMoney(overdueMinor, curr)}) · ${pendingInvoices.length} sent/draft (${fmtMoney(pendingMinor, curr)})\n` +
            `• Layer 3 Hub — ${connectedChannels.length}/${connectors.length} channels connected · ${activeWebhooks.length} active outgoing webhook(s)\n` +
            `• Support & Alerts — ${openTickets.length} active ticket(s) · Top attention: ${alertHeadline}`,
          actions: [
            { label: "Open CMP Cockpit", route: "cmp" },
            { label: "Open Money & Profit", route: "finance" },
            { label: "Open Connectors", route: "connectors" }
          ]
        });
      }
      if (role === "Inventory") {
        return reply({
          text:
            `Live Warehouse Summary — ${place}:\n\n` +
            `• Active Catalog — ${stockSummary.skuCount} SKUs · ${stockSummary.totalUnits} total units on hand\n` +
            `• Reorder Alerts — ${lowStockSkus.length} SKU(s) at or below reorder point (${stockSummary.outOfStockCount} out of stock)\n` +
            `• Dispatch Queue — ${pendingDispatchOrders.length} order(s) in Pending/Processing`,
          actions: [{ label: "Open My Online Shop", route: "store" }]
        });
      }
      const totalBudget = departments.reduce((s, d) => s + Number(d.budgetMinor || 0), 0);
      const totalSpent = departments.reduce((s, d) => s + Number(d.spentMinor || 0), 0);
      const utilPct = totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(0) : "0";
      return reply({
        text:
          `Live Operations Summary — ${place} (${planTier} plan):\n\n` +
          `• Orders — ${orders.length} total (${pendingDispatchOrders.length} pending/processing, ${unpaidOrders.length} unpaid)\n` +
          `• Inventory — ${stockSummary.skuCount} SKUs (${stockSummary.totalUnits} units) · ${lowStockSkus.length} low-stock alert(s)\n` +
          `• Billing — ${overdueCount} overdue (${fmtMoney(overdueMinor, curr)}) · ${pendingInvoices.length} open\n` +
          `• Support & Teams — ${openTickets.length} open ticket(s) · 7-team budget utilization at ${utilPct}%`,
        actions: [
          { label: "Open My Online Shop", route: "store" },
          { label: "Open Billing", route: "billing" },
          { label: "Open Support", route: "tickets" }
        ]
      });
    }

    case "plans": {
      const bundles = Array.isArray(catalog.bundles) && catalog.bundles.length ? catalog.bundles : [];
      const tierLines = bundles.length
        ? bundles.map((b) => `• ${b.name} — ${fmtMoney(b.monthlyMinorBDT, curr)}/mo · ${b.limits}`).join("\n")
        : "• Starter — ৳5,000/mo · 1 store, 100 SKUs, 3 staff\n" +
          "• Growth — ৳12,500/mo · 2 stores, 1,000 SKUs, 10 staff\n" +
          "• Professional — ৳24,000/mo · 5 stores, 10,000 SKUs, unlimited staff, CMP & Layer 3 webhooks\n" +
          "• Enterprise — ৳48,000/mo · unlimited entities, custom ERP webhooks & SLA";
      return reply({
        text:
          `${place} is currently running on the **${planTier}** tier (${subscriptionsCount} saved subscription choice(s), ${serviceRequestsCount} service request(s) on file).\n\n` +
          tierLines +
          "\n\nAnnual billing saves 20% across every tier in BDT or USD.",
        actions: [
          { label: "Find tools & services", route: "solutions" },
          { label: "Open Account", route: "account" }
        ]
      });
    }

    case "club": {
      const appSummary = clubApplication
        ? `Current Status: **${clubApplication.status}** · Registered as ${clubApplication.business_name} (${clubApplication.trade_role} · Focus: ${clubApplication.market_focus})`
        : `Current Status: **Not applied** yet for ${place}. Submit your membership intake inside the Merchant Club workspace tab if your business sources or exports across regions.`;
      const countries = [...new Set(clubDirectory.map((m) => m.country))];
      const sampleMembers = clubDirectory
        .slice(0, 4)
        .map((m) => `• ${m.name} (${m.role} · ${m.country} · ${m.market})`)
        .join("\n");
      return reply({
        text:
          `Live Workspace B2B Network & Merchant Club Status:\n\n` +
          `${appSummary}\n\n` +
          `Verified Directory (${clubDirectory.length} partners across ${countries.join(", ") || "Bangladesh, UAE, Singapore"}):\n` +
          (sampleMembers || "• No directory entries loaded"),
        actions: [
          { label: "Open Merchant Club", route: "club" },
          { label: "Find tools & services", route: "solutions" }
        ]
      });
    }

    case "cmp":
      if (!isOwner) {
        return reply({
          text: "The executive CMP Cockpit is restricted to the Owner role. Your account can manage daily orders, billing, department budgets, and support tickets.",
          actions: [{ label: "Open Teams & Budgets", route: "departments" }, { label: "Open My Online Shop", route: "store" }]
        });
      }
      return reply({
        text:
          `Live Executive CMP & Financial Pulse — ${place}:\n\n` +
          `• Revenue — ${fmtMoney(finance?.salesMinor || 0, curr)} · Settled Payments: ${fmtMoney(finance?.settledPaymentsMinor || 0, curr)}\n` +
          `• Expenses & Net Profit — ${fmtMoney(finance?.expensesMinor || 0, curr)} spent · ${fmtMoney(finance?.profitMinor || 0, curr)} net profit (${Number(finance?.marginPct || 0).toFixed(1)}% margin)\n` +
          `• Needs Attention (${attentionAlerts.length}) — ` +
          (attentionAlerts.length
            ? "\n" + attentionAlerts.slice(0, 4).map((a) => `  • [${a.severity.toUpperCase()}] ${a.title}`).join("\n")
            : "All monitored stock, invoice, courier, and budget thresholds are healthy."),
        actions: [
          { label: "Open CMP Cockpit", route: "cmp" },
          { label: "Open Money & Profit", route: "finance" }
        ]
      });

    case "stock":
      if (!canSeeStock) {
        return reply({
          text: "Stock levels are managed by the store and inventory team.",
          actions: [{ label: "Open My Online Shop", route: "store" }, { label: "Open Support", route: "tickets" }]
        });
      }
      return reply({
        text: lowStockSkus.length
          ? `Live Inventory Check (${stockSummary.skuCount} active SKUs · ${stockSummary.totalUnits} total units · ${stockSummary.outOfStockCount} out of stock):\n\n` +
            `${plural(lowStockSkus.length, "SKU is", "SKUs are")} currently at or below reorder point:\n\n${stockListText(lowStockSkus)}\n\n` +
            "Log a restock inside My Online Shop — each update writes to the immutable stock ledger and fires `inventory.adjusted` webhooks."
          : `Live Inventory Check: All ${stockSummary.skuCount} active SKUs (${stockSummary.totalUnits} total units) for ${place} are above their reorder points.`,
        actions: [
          { label: "Open My Online Shop", route: "store" },
          ...(isOwner ? [{ label: "Check Webhooks", route: "connectors" }] : [])
        ]
      });

    case "invoice": {
      if (!canSeeMoney) {
        return reply({
          text: "Invoice and settlement controls are limited to Owner and Staff roles.",
          actions: [{ label: "Open Billing & Invoices", route: "billing" }, { label: "Open Support", route: "tickets" }]
        });
      }
      const overdueLines = overdueInvoices
        .slice(0, 4)
        .map((i) => `• ${i.invoice_number} — ${i.customer_name} · ${fmtMoney(i.total_minor, i.currency_code || curr)} (due ${i.due_date})`);
      return reply({
        text:
          `Live Receivables & Billing Check (${invoices.length} total invoices):\n\n` +
          `• Overdue — ${overdueCount} (${fmtMoney(overdueMinor, curr)})\n` +
          `• Open (Sent / Draft) — ${pendingInvoices.length} (${fmtMoney(pendingMinor, curr)})\n` +
          `• Settled (Paid) — ${paidInvoices.length} (${fmtMoney(paidMinor, curr)})` +
          (overdueLines.length ? `\n\nOverdue follow-up queue:\n${overdueLines.join("\n")}` : "\n\nZero overdue invoices right now."),
        actions: [
          { label: "Open Billing & Invoices", route: "billing" },
          ...(isOwner ? [{ label: "Open CMP Cockpit", route: "cmp" }] : [])
        ]
      });
    }

    case "connectors": {
      if (!isOwner) {
        return reply({
          text: "Connectors and outgoing webhooks are configured by the Owner. Your role can continue working across orders, invoices, and support.",
          actions: [{ label: "Open My Online Shop", route: "store" }, { label: "Open Support", route: "tickets" }]
        });
      }
      const conLines = connectors.length
        ? connectors
            .map((c) => `• ${c.provider} — ${c.status} (${c.events_synced} events synced)`)
            .join("\n")
        : "• No connectors seeded";
      const hookLines = webhooks.length
        ? webhooks
            .slice(0, 4)
            .map((w) => `• ${w.name} — ${w.is_active ? "Active" : "Paused"} · Events: ${(w.events || []).join(", ")}`)
            .join("\n")
        : "• No outgoing webhook endpoints subscribed yet.";
      return reply({
        text:
          `Live Layer 3 Connectors & Outgoing Webhooks (${connectedChannels.length}/${connectors.length} channels connected):\n\n` +
          `${conLines}\n\n` +
          `Outgoing Webhooks (${activeWebhooks.length}/${webhooks.length} active · ${webhookDeliveries.length} recent deliveries, ${failedDeliveries.length} failed):\n` +
          hookLines,
        actions: [
          { label: "Open Connectors & Webhooks", route: "connectors" },
          { label: "Open CMP Cockpit", route: "cmp" }
        ]
      });
    }

    case "orders": {
      const counts = { Pending: 0, Processing: 0, Shipped: 0, Delivered: 0 };
      const byChannel = new Map();
      for (const o of orders) {
        counts[o.status] = (counts[o.status] || 0) + 1;
        byChannel.set(o.channel, (byChannel.get(o.channel) || 0) + 1);
      }
      const channelText = [...byChannel.entries()].map(([ch, c]) => `${ch}: ${c}`).join(" · ") || "None";
      const recentLines = orders.slice(0, 4).map((o) => {
        const amtPart = role === "Inventory" ? "" : ` · ${fmtMoney(o.total_minor, o.currency_code || curr)} (${o.payment_status})`;
        return `• ${o.order_number} — ${o.status} · ${o.channel}${amtPart}`;
      });
      const slaNote = slowShipments.length
        ? `\n• Courier SLA Watch — ${slowShipments.length} shipment(s) above 2.5 days (${slowShipments.map((s) => `${s.tracking_code} via ${s.carrier}: ${s.sla_days}d`).slice(0, 2).join(", ")})`
        : "";
      const unpaidLine =
        role === "Inventory"
          ? `• Dispatch Queue — ${pendingDispatchOrders.length} awaiting packing/dispatch`
          : `• Unpaid / COD — ${unpaidOrders.length} order(s) totaling ${fmtMoney(unpaidOrdersMinor, curr)}`;
      return reply({
        text:
          `Live Orders & Fulfillment Check (${orders.length} total):\n\n` +
          `• Status — Pending: ${counts.Pending} · Processing: ${counts.Processing} · Shipped: ${counts.Shipped} · Delivered: ${counts.Delivered}\n` +
          `• Channels — ${channelText}\n` +
          `${unpaidLine}${slaNote}` +
          (recentLines.length ? `\n\nLatest orders:\n${recentLines.join("\n")}` : ""),
        actions: [
          { label: "Manage & Dispatch Orders", route: "store" },
          ...(isOwner ? [{ label: "Open Connectors Hub", route: "connectors" }] : [{ label: "Open Support", route: "tickets" }])
        ]
      });
    }

    case "roles":
      return reply({
        text:
          `You are signed in as **${role}** (${fullName || role}) on **${place}** (${planTier} tier${isSandbox ? " · 24h Sandbox" : ""}).\n\n` +
          "NineCube enforces 5 isolated roles (Guest, Customer, Staff, Inventory, and Owner/MD) across navigation and every API endpoint.",
        actions: [
          { label: "Open Account", route: "account" },
          { label: "Open Overview", route: "home" }
        ]
      });

    case "services": {
      const saasCount = Array.isArray(catalog.saas) && catalog.saas.length ? catalog.saas.length : 8;
      const customCount = Array.isArray(catalog.custom) && catalog.custom.length ? catalog.custom.length : 14;
      return reply({
        text:
          `Solutions catalogs ${saasCount} software modules and ${customCount} done-for-you enablement services.\n\n` +
          `For ${place}, you currently have ${subscriptionsCount} saved module/plan selection(s) and ${serviceRequestsCount} scoped service request(s).`,
        actions: [
          { label: "Find tools & services", route: "solutions" },
          { label: "Open Support", route: "tickets" }
        ]
      });
    }

    case "storefront":
      return reply({
        text:
          `Live Storefront Status for ${place}:\n\n` +
          `• Status — ${storeStatus} · Default Currency: ${curr}\n` +
          `• Catalog — ${stockSummary.skuCount} active SKUs (${stockSummary.totalUnits} total units)\n` +
          `• Orders — ${orders.length} recorded across Storefront & connected channels`,
        actions: [{ label: "Open My Online Shop", route: "store" }]
      });

    case "security":
      if (!isOwner) {
        return reply({
          text: "All workspace actions are recorded with your role and timestamp. Full audit log inspection is restricted to the Owner role.",
          actions: [{ label: "Open Account", route: "account" }, { label: "Open Overview", route: "home" }]
        });
      }
      return reply({
        text:
          `Live Audit Trail for ${place}: ${auditStats?.count ?? 0} immutable log entries recorded.\n\n` +
          (auditStats?.latest
            ? `• Latest event — \`${auditStats.latest.action}\` on ${auditStats.latest.entity_type} by ${auditStats.latest.actor_role} (${auditStats.latest.created_at})`
            : "• No audit events recorded yet."),
        actions: [
          { label: "Open Audit Logs", route: "audit" },
          { label: "Open CMP Cockpit", route: "cmp" }
        ]
      });

    case "departments": {
      if (!canSeeOps) {
        return reply({
          text: "Department budgets are visible to Owner and Staff roles.",
          actions: [{ label: "Open My Online Shop", route: "store" }, { label: "Open Support", route: "tickets" }]
        });
      }
      const totalBudget = departments.reduce((s, d) => s + Number(d.budgetMinor || 0), 0);
      const totalSpent = departments.reduce((s, d) => s + Number(d.spentMinor || 0), 0);
      const warnDepts = departments
        .filter((d) => d.budgetMinor > 0 && d.spentMinor / d.budgetMinor >= 0.8)
        .map((d) => `${d.name} (${((d.spentMinor / d.budgetMinor) * 100).toFixed(0)}%)`);
      const allProjects = departments.flatMap((d) => d.projects || []);
      const flaggedProjects = allProjects.filter((p) => p.status === "Needs attention" || p.status === "Delayed");
      const execOrdersCount = departments.reduce((s, d) => s + (d.executiveOrders?.length || 0), 0);
      return reply({
        text:
          `Live Teams & Budgets Check (${departments.length} departments):\n\n` +
          `• Spend vs Budget — ${fmtMoney(totalSpent, curr)} spent of ${fmtMoney(totalBudget, curr)} allocated\n` +
          `• High-Utilization Teams (≥80%) — ${warnDepts.length ? warnDepts.join(", ") : "None"}\n` +
          `• Projects — ${allProjects.length} active (${flaggedProjects.length} flagged/delayed) · ${execOrdersCount} executive directive(s)`,
        actions: [
          { label: "Open Teams & Budgets", route: "departments" },
          ...(isOwner ? [{ label: "Open CMP Cockpit", route: "cmp" }] : [])
        ]
      });
    }

    case "tickets": {
      const activeLines = openTickets
        .slice(0, 4)
        .map((t) => `• ${t.ticket_number} — ${t.subject} (${t.status} · ${t.assigned_to || "Customer Help"} · ${t.customer_name})`);
      return reply({
        text:
          `Live Customer Help Desk (${tickets.length} total tickets · ${openTickets.length} active · ${resolvedTickets.length} resolved):\n\n` +
          (activeLines.length ? activeLines.join("\n") : "Zero open support tickets right now."),
        actions: [{ label: "Open Support", route: "tickets" }]
      });
    }

    case "contact":
      return reply({
        text:
          "Open Find tools & services to request a scoped implementation or upgrade, or raise a Support ticket with your workspace context already attached.",
        actions: [
          { label: "Find tools & services", route: "solutions" },
          { label: "Open Support", route: "tickets" }
        ]
      });

    case "thanks":
      return reply({
        text: "You're welcome. Reach out anytime you need a live operational check or workspace shortcut.",
        actions: [{ label: "Open Overview", route: "home" }]
      });

    case "bye":
      return reply({
        text: "Done — your conversation history is saved cleanly so you can resume whenever needed.",
        actions: [{ label: "Open Overview", route: "home" }]
      });

    default:
      return reply({
        text: isOwner
          ? `Live SQL Snapshot for ${place}: ${fmtMoney(finance?.salesMinor || 0, curr)} revenue · ${orders.length} orders · ${lowStockSkus.length} low-stock SKU(s) · ${overdueCount} overdue invoice(s) · ${activeWebhooks.length} active webhook(s).\n\nSelect a prompt below or ask a specific question.`
          : `Live SQL Snapshot for ${place}: ${orders.length} orders · ${lowStockSkus.length} low-stock SKU(s) · ${overdueCount} overdue invoice(s) · ${openTickets.length} open ticket(s).\n\nSelect a prompt below or ask a specific question.`,
        actions: [
          { label: "Open Overview", route: "home" },
          ...(isOwner ? [{ label: "Open CMP Cockpit", route: "cmp" }] : [{ label: "Open My Online Shop", route: "store" }])
        ]
      });
  }
}
