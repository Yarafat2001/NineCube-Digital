// Shared "Ask the Guide" intent engine.
// Used by both:
//   POST /api/guide/public  — public landing widget (no auth, catalog knowledge)
//   POST /api/guide/chat    — authenticated workspace (live tenant data, role-safe actions)
//
// Keeping the intent routing in one place means the public widget and the
// workspace assistant never drift apart or contradict each other.

// Mirror of NAV_ITEMS in apps/web/src/components/WorkspaceShell.tsx.
// Actions the current role cannot open are removed before they reach the UI.
const ROUTE_ROLES = {
  home: ["Owner", "Staff", "Inventory", "Customer"],
  solutions: ["Owner", "Staff"],
  assistant: ["Owner", "Staff", "Inventory"],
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
  "How does Layer 3 sync work?",
  "Explain the Merchant Club",
  "Book a walkthrough"
];

export const WORKSPACE_SUGGESTIONS = {
  Owner: [
    "Which SKUs are low on stock?",
    "Check overdue invoices",
    "Explain 3-way reconciliation",
    "Open Merchant Club"
  ],
  Staff: [
    "Which SKUs are low on stock?",
    "Check overdue invoices",
    "How do I book Steadfast?",
    "Explain Merchant Club"
  ],
  Inventory: [
    "Which SKUs are low on stock?",
    "What does the stock ledger record?",
    "How do reorder points work?",
    "How does the atomic stock lock work?"
  ],
  Customer: [
    "Track my order",
    "Open my invoices",
    "Open a support ticket",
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

  if (/club|supplier|wholesale|\bexports?\b|\bimports?\b|\bimporters?\b|\bexporters?\b|b2b|sourcing|directory|trade network|partner|apply|membership|\bmembers?\b|\bmarkets?\b|\bregions?\b|\bcountr(y|ies)\b/.test(t)) return "club";
  if (/plan|pricing|price|tier|starter|growth|professional|enterprise|subscription|how much|cost|bundle/.test(t)) return "plans";
  if (/cmp|cockpit|layer 4|reconcil|margin|profit|revenue|dashboard|owner'?s overview|needs attention/.test(t)) return "cmp";
  if (/stock|inventory|sku|reorder|warehouse|oversell|restock/.test(t)) return "stock";
  if (/invoice|bill|overdue|payment link|settlement|receivable|remind|accounts receivable/.test(t)) return "invoice";
  if (/connect|connector|woocommerce|woo\b|shopify|stripe|sslcommerz|bkash|sync|integration|layer 3|erp|api/.test(t)) return "connectors";
  if (/ticket|help desk|support queue|complaint|return request/.test(t)) return "tickets";
  if (/order|courier|steadfast|dhl|fedex|carrier|ship|deliver|parcel|rto|fulfil|dispatch|tracking/.test(t)) return "orders";
  if (/role|rbac|permission|access control|login|sandbox|switch user|\b(staff|inventory|customer|owner|md)\b/.test(t)) return "roles";
  if (/service|brand|logo|photo|ads|marketing|seo|social|marketplace|training|consult|accounting|custom (build|website|software)|website build/.test(t)) return "services";
  if (/storefront|website|online shop|my shop|product page|checkout|multi-currency|currenc|\bdemo\b|live demo|demo store/.test(t)) return "storefront";
  if (/audit|immutable|secure|security|recordable|ledger|compliance|tenant isolat|data isolat/.test(t)) return "security";
  if (/department|team|budget|kpi|project/.test(t)) return "departments";
  if (/walkthrough|talk to|speak to|contact|book (a|an)? ?(call|demo|walkthrough)|request a quote|advisor|sales/.test(t)) return "contact";
  if (/help|what can you do|how can you help|capabilities|what is ninecube|who are you|getting started|how does it work/.test(t)) return "help";

  return "fallback";
}

export function filterActionsForRole(actions, role) {
  const list = (actions || []).filter((a) => {
    if (!a || !a.route) return false;
    if (a.route.startsWith("#") || a.route.startsWith("/")) return true;
    if (a.route === "sandbox" || a.route === "auth" || a.route === "retry") return true;
    const allowed = ROUTE_ROLES[a.route];
    return !allowed || allowed.includes(role);
  });
  if (!list.length) {
    list.push({ label: "Open Overview", route: "home" });
  }
  return list;
}

/* ------------------------------------------------------------------ */
/* Public (guest) answers — catalog facts only, no tenant data          */
/* ------------------------------------------------------------------ */

export function buildPublicGuideReply(raw) {
  const intent = classifyGuideIntent(raw);
  const base = { intent, suggestions: GUEST_SUGGESTIONS };

  switch (intent) {
    case "greeting":
      return {
        ...base,
        text: "Hi — I'm the NineCube Guide. I can explain the 8 SaaS modules, 14 done-for-you services, the 4-layer CMP, bundled pricing and the Merchant Club. What would you like to explore?",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Explore the platform", route: "#platform" }
        ]
      };

    case "plans":
      return {
        ...base,
        text:
          "NineCube has four bundled tiers, billed monthly in BDT and displayed in six currencies:\n\n" +
          "• Starter — ৳5,000/mo · 1 storefront, 100 SKUs, 3 staff, BDT/USD checkout\n" +
          "• Growth — ৳12,500/mo · 2 storefronts, 1,000 SKUs, 10 staff, Steadfast + WooCommerce\n" +
          "• Professional — ৳24,000/mo · 5 storefronts, 10,000 SKUs, unlimited staff, 6 currencies, Layer 4 CMP and Merchant Club\n" +
          "• Enterprise — ৳48,000/mo · unlimited entities, dedicated SLA, custom APIs and training\n\n" +
          "Every tier includes the storefront, atomic stock ledger and hosted invoicing.",
        actions: [
          { label: "View bundled plans", route: "#plans" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "What is included in Professional?",
          "Is Merchant Club included?",
          "Can I start with a sandbox?",
          "How many currencies are supported?"
        ]
      };

    case "club":
      return {
        ...base,
        text:
          "Merchant Club is NineCube's verified B2B network — ৳2,500/month or regional equivalent, and included in Professional.\n\n" +
          "Members include manufacturers, suppliers, distributors, importers/exporters and service providers across Bangladesh, the GCC, Europe, North America and ASEAN. Membership adds a verified directory, market-intelligence briefs and cross-border sourcing introductions.",
        actions: [
          { label: "Explore Merchant Club", route: "#club" },
          { label: "Apply to the Club", route: "#contact" }
        ],
        suggestions: [
          "Who is in the directory?",
          "What does membership cost?",
          "How do I apply?",
          "Which markets are covered?"
        ]
      };

    case "cmp":
      return {
        ...base,
        text:
          "Layer 4 is the executive CMP cockpit. It consolidates revenue, orders, average order value, channel share, a 12-week trend and net margin, then runs 3-way settlement reconciliation and raises Needs Attention alerts.\n\n" +
          "Every transition is written to an immutable audit log, so the number you see can be traced back to the record that produced it.",
        actions: [
          { label: "See the CMP cockpit", route: "#platform" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "What is 3-way reconciliation?",
          "Is there an audit log?",
          "Which roles can see the cockpit?",
          "How is net margin calculated?"
        ]
      };

    case "stock":
      return {
        ...base,
        text:
          "The Stock Tracker is an append-only ledger. Checkout runs inside an atomic stock lock, so parallel buyers cannot take the same unit. Reorder thresholds flag low SKUs before they run out, and every adjustment is recorded against the SKU with actor and timestamp.",
        actions: [
          { label: "See the platform", route: "#platform" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "How does the stock lock work?",
          "What happens at the reorder point?",
          "Can I import my SKUs?",
          "Does it support multiple warehouses?"
        ]
      };

    case "invoice":
      return {
        ...base,
        text:
          "Billing & Invoices creates hosted invoices with signed payment links, tracks overdue balances, records settlements and reconciles gateway, courier and bank figures in one ledger.\n\n" +
          "Money is stored as integer minor units with an explicit currency code — never floating point — so BDT, USD, AED, GBP, EUR and SGD totals stay exact.",
        actions: [
          { label: "See the platform", route: "#platform" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "Do you support Stripe?",
          "Can customers pay in USD?",
          "How does reconciliation work?",
          "Can I send payment reminders?"
        ]
      };

    case "connectors":
      return {
        ...base,
        text:
          "Layer 3 CCE v1 connects what you already run. It ingests signed webhooks and 15-minute scheduled syncs from WooCommerce, Stripe, SSLCommerz/bKash and Steadfast, deduplicates events idempotently and seals tokens in an AES-256-GCM vault.\n\n" +
          "There is no risky migration — you can disconnect any connector at any time.",
        actions: [
          { label: "See the platform layers", route: "#platform" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "Does it support Shopify?",
          "Can I keep WooCommerce?",
          "How are payments reconciled?",
          "Is there an API?"
        ]
      };

    case "orders":
      return {
        ...base,
        text:
          "Orders flow from checkout to packing slip, Steadfast booking, tracking and settlement. Returns and RTO are tracked against the original order, and courier status is pulled back into the same record.\n\n" +
          "You can see the full flow running on the Dhaka Thread & Co. demo storefront.",
        actions: [
          { label: "Open the live demo", route: "/shop/dhaka-thread" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "Can I book Steadfast in one click?",
          "How is RTO tracked?",
          "Show me a live order",
          "Does it support DHL?"
        ]
      };

    case "roles":
      return {
        ...base,
        text:
          "NineCube uses 5 isolated roles: Guest, Customer, Staff, Inventory and Owner/MD. Navigation and API actions are checked per role, so a Staff member cannot open owner-only CMP or finance pages.\n\n" +
          "You can test the roles in the demo tenant or launch an isolated 24-hour sandbox.",
        actions: [
          { label: "Test the 5 roles", route: "auth" },
          { label: "Launch 24h sandbox", route: "sandbox" }
        ],
        suggestions: [
          "How do I switch roles?",
          "What can Staff see?",
          "Is the sandbox isolated?",
          "Can I invite my team?"
        ]
      };

    case "services":
      return {
        ...base,
        text:
          "NineCube's 14 done-for-you services cover growth planning, brand and logo design, product photography, ads, social media, SEO, marketplace setup, payments/delivery integration, custom software, ERP integration, staff training, process consulting, custom websites and full accounting.\n\n" +
          "Each engagement is scoped with a written quote, and the work lands in the same workspace and ledger as your software.",
        actions: [
          { label: "See all 14 services", route: "#solutions" },
          { label: "Request a scope", route: "#contact" }
        ],
        suggestions: [
          "Do you build custom websites?",
          "Can you run our ads?",
          "Do you integrate ERP?",
          "Can you train our staff?"
        ]
      };

    case "storefront":
      return {
        ...base,
        text:
          "The Online Shop is a multi-currency SSR storefront with atomic checkout, customer order history and a sales/channel summary. It supports BDT, USD, AED, GBP, EUR and SGD from one ledger.\n\n" +
          "Dhaka Thread & Co. is the seeded demo tenant — a real storefront running on NineCube, not NineCube's own brand.",
        actions: [
          { label: "Open the live demo", route: "/shop/dhaka-thread" },
          { label: "View plans", route: "#plans" }
        ],
        suggestions: [
          "Is the demo a real store?",
          "How many currencies?",
          "Can I use my own domain?",
          "Does it work on mobile?"
        ]
      };

    case "security":
      return {
        ...base,
        text:
          "Every SKU edit, stock movement, order, invoice, settlement, courier scan, expense and instruction is written to immutable audit logs with actor, role and timestamp.\n\n" +
          "Tenant data is isolated, money is stored as integer minor units per currency, and owner-only views are protected by role checks.",
        actions: [
          { label: "See the recordable guarantee", route: "#platform" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "Who can see audit logs?",
          "Is my data isolated?",
          "How long is history kept?",
          "Can I export my records?"
        ]
      };

    case "departments":
      return {
        ...base,
        text:
          "Teams & Budgets runs the 7 departments — leadership, operations, sales, marketing, inventory, finance and customer care — with budgets, spent-to-date, KPI targets and project boards.\n\n" +
          "The CMP rolls those results into the owner's consolidated view, so team performance and company performance are the same conversation.",
        actions: [
          { label: "See the platform", route: "#platform" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "How many departments?",
          "Can I set budgets?",
          "How are KPIs tracked?",
          "Does the owner see everything?"
        ]
      };

    case "tickets":
      return {
        ...base,
        text:
          "The Customer Help Desk keeps every question, return request and complaint tracked until it is resolved. Tickets can be linked to an order, and the first-reply SLA is measured automatically.\n\n" +
          "Support history stays with the customer record, so context is never lost between conversations.",
        actions: [
          { label: "See the platform", route: "#platform" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "Can tickets link to orders?",
          "Is there an SLA?",
          "Can customers open tickets?",
          "Does it replace email support?"
        ]
      };

    case "contact":
      return {
        ...base,
        text:
          "The fastest next step is a 45-minute working session. We map your storefront, stock, invoices, departments, connectors and cross-border trade, then give you a clear scope and honest pricing.\n\n" +
          "You can also launch a 24-hour sandbox first and test the system with your own data.",
        actions: [
          { label: "Book a walkthrough", route: "#contact" },
          { label: "Launch 24h sandbox", route: "sandbox" }
        ],
        suggestions: [
          "What happens in the walkthrough?",
          "Can I try a sandbox first?",
          "Do you work outside Bangladesh?",
          "How long does setup take?"
        ]
      };

    case "help":
      return {
        ...base,
        text:
          "I can help with plans and pricing, the 4-layer platform, Layer 3 connectors, multi-currency storefronts, the 5 roles, the Merchant Club and the live demo.\n\n" +
          "Ask in plain words, or pick one of the prompts below.",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Explore the platform", route: "#platform" }
        ],
        suggestions: GUEST_SUGGESTIONS
      };

    case "thanks":
      return {
        ...base,
        text: "You're welcome. If you want, I can point you to pricing, the live demo storefront or the Merchant Club.",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Open the live demo", route: "/shop/dhaka-thread" }
        ],
        suggestions: ["What plans do you offer?", "Explain the Merchant Club", "Book a walkthrough"]
      };

    case "bye":
      return {
        ...base,
        text: "Thanks for stopping by. You can reopen the Guide any time, or book a walkthrough when you're ready.",
        actions: [{ label: "Book a walkthrough", route: "#contact" }],
        suggestions: ["View plans", "Explore the platform"]
      };

    default:
      return {
        ...base,
        text:
          "I can help with plans and pricing, the 4-layer platform, Layer 3 connectors, multi-currency storefronts, the 5 roles, the Merchant Club and the live demo.\n\n" +
          "Pick a prompt below or ask in your own words.",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Explore the platform", route: "#platform" },
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: GUEST_SUGGESTIONS
      };
  }
}

/* ------------------------------------------------------------------ */
/* Workspace answers — live tenant data, filtered by role              */
/* ------------------------------------------------------------------ */

function stockListText(lowStockSkus) {
  const rows = lowStockSkus.slice(0, 6).map((s) => `• ${s.sku} — ${s.name}: ${s.stock_qty} left`);
  const more = lowStockSkus.length > 6 ? `\n…and ${lowStockSkus.length - 6} more.` : "";
  return rows.join("\n") + more;
}

// "Dhaka Thread & Co." already ends in a period — don't produce "Co..".
function sentenceName(name) {
  return String(name || "your workspace").replace(/[.\s]+$/, "");
}

function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function buildWorkspaceGuideReply(ctx) {
  const {
    text: raw,
    role = "Staff",
    fullName = "",
    tenantName = "your workspace",
    planTier = "Growth",
    lowStockSkus = [],
    overdueCount = 0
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

  const reply = (body) => ({
    intent,
    suggestions,
    text: body.text,
    actions: filterActionsForRole(body.actions || [], role)
  });

  // Customer-safe guard: never expose owner/ops data to a Customer account.
  if (
    isCustomer &&
    ["cmp", "connectors", "security", "departments", "stock", "invoice", "club", "plans", "services"].includes(intent)
  ) {
    return reply({
      text:
        "That area is managed by the store team. As a customer you can browse the shop, view your own invoices, track an order or open a support ticket.\n\n" +
        "If you need something specific, the help desk will route it to the right person.",
      actions: [
        { label: "Open My Online Shop", route: "store" },
        { label: "Open Billing & Invoices", route: "billing" },
        { label: "Open Support", route: "tickets" }
      ]
    });
  }

  if (isCustomer && intent === "greeting") {
    return reply({
      text: `Hi ${firstName} — I can help you track orders, view your invoices and reach support. What do you need?`,
      actions: [
        { label: "Track orders", route: "store" },
        { label: "Open invoices", route: "billing" },
        { label: "Open support", route: "tickets" }
      ]
    });
  }

  if (isCustomer && intent === "contact") {
    return reply({
      text:
        "Open the support desk to raise a ticket. It is linked to your orders and invoices, so the team has the full context before they reply.",
      actions: [
        { label: "Open Support", route: "tickets" },
        { label: "Open My Online Shop", route: "store" }
      ]
    });
  }

  if (isCustomer && (intent === "help" || intent === "fallback")) {
    return reply({
      text:
        "I can help you track orders, view your invoices, browse the shop and open a support ticket. Ask in plain words or pick a prompt below.",
      actions: [
        { label: "Track orders", route: "store" },
        { label: "Open invoices", route: "billing" },
        { label: "Open support", route: "tickets" }
      ]
    });
  }

  // Inventory works the stock ledger only; keep answers and actions inside that lane.
  if (
    role === "Inventory" &&
    ["cmp", "invoice", "connectors", "departments", "plans", "club", "services", "tickets", "contact", "help", "fallback"].includes(intent)
  ) {
    const inventoryText = {
      cmp: "The executive CMP cockpit is owner-only. You can continue working from the shop and stock ledger.",
      invoice: "Invoice and settlement controls are limited to owner and staff roles. You can continue working from the shop and stock ledger.",
      connectors: "Connectors are configured by the owner. You can continue working from the shop and stock ledger.",
      departments: "Department budgets are visible to owner and staff roles. You can continue working from the shop and stock ledger.",
      plans: "Plan changes are handled by the owner. You can continue working from the shop and stock ledger.",
      club: "Merchant Club is a business membership managed by the owner. You can continue working from the shop and stock ledger.",
      services: "Done-for-you services are scoped with the owner or staff lead. You can continue working from the shop and stock ledger.",
      tickets: "The Customer Help Desk is handled by staff and customer roles. You can continue working from the shop and stock ledger.",
      contact: "For onboarding, upgrades or custom scoping, ask the account owner. You can continue working from the shop and stock ledger.",
      help: `I'm the NineCube Guide for ${place}. I can check live SKU balances and reorder alerts, and jump you to the shop. You are signed in as Inventory.`,
      fallback: `I can check live SKU balances and reorder alerts for ${place}, or take you to the shop. Pick a quick action below.`
    };
    return reply({
      text: inventoryText[intent],
      actions: [{ label: "Open My Online Shop", route: "store" }]
    });
  }

  switch (intent) {
    case "greeting":
      return reply({
        text: isOwner
          ? `Hi ${firstName} — I can see live stock, invoices, orders, connectors and CMP metrics for ${place}. What should we check?`
          : role === "Inventory"
            ? `Hi ${firstName} — I can see live SKU balances and reorder alerts for ${place}. What should we check?`
            : `Hi ${firstName} — I can see live stock, orders, invoices and support tickets for ${place}. What should we check?`,
        actions: isOwner
          ? [{ label: "Open CMP Cockpit", route: "cmp" }, { label: "Low stock", route: "store" }]
          : role === "Inventory"
            ? [{ label: "Open My Online Shop", route: "store" }]
            : [{ label: "Open My Online Shop", route: "store" }, { label: "Open Billing", route: "billing" }]
      });

    case "plans":
      return reply({
        text:
          `Your workspace is on the ${planTier} tier. Bundled tiers are Starter (৳5,000/mo), Growth (৳12,500/mo), Professional (৳24,000/mo with Layer 4 CMP and Merchant Club) and Enterprise (৳48,000/mo with custom ERP and a dedicated lead).\n\n` +
          "Open Find tools & services to compare limits, or book a walkthrough to scope an upgrade.",
        actions: [
          { label: "Find tools & services", route: "solutions" },
          { label: "Explain Merchant Club", route: "club" }
        ]
      });

    case "club":
      return reply({
        text:
          "Merchant Club is the verified B2B network: manufacturers, suppliers, distributors, importers/exporters and service providers across South Asia, the GCC, Europe, North America and ASEAN.\n\n" +
          "Open Merchant Club to browse the directory, or ask the team about a cross-border introduction.",
        actions: [
          { label: "Open Merchant Club", route: "club" },
          { label: "Find tools & services", route: "solutions" }
        ]
      });

    case "cmp":
      return reply({
        text: isOwner
          ? "The CMP cockpit reconciles settled invoices, storefront sales, connector events and 7-department budgets in real time. It shows revenue, orders, AOV, channel share, a 12-week trend, net margin and Needs Attention alerts.\n\nEvery figure is traceable to the immutable audit log."
          : "The executive CMP cockpit is owner-only. Your role can still work from the shop, invoices, team budgets and support queue.",
        actions: isOwner
          ? [{ label: "Open CMP Cockpit", route: "cmp" }, { label: "Open Money & Profit", route: "finance" }]
          : [{ label: "Open Teams & Budgets", route: "departments" }, { label: "Open My Online Shop", route: "store" }]
      });

    case "stock":
      if (!canSeeStock) {
        return reply({
          text: "Stock levels are managed by the store team. You can browse the shop or open a support ticket if an item looks wrong.",
          actions: [{ label: "Open My Online Shop", route: "store" }, { label: "Open Support", route: "tickets" }]
        });
      }
      return reply({
        text: lowStockSkus.length
          ? `Live check: ${plural(lowStockSkus.length, "SKU is", "SKUs are")} below the reorder threshold.\n\n${stockListText(lowStockSkus)}\n\nEvery adjustment writes to the immutable stock ledger. Open My Online Shop to restock or raise a purchase order.`
          : "Live check: all current SKUs are above their reorder thresholds. Open My Online Shop to add products or log a restock — every movement is written to the immutable ledger.",
        actions: [
          { label: "Open My Online Shop", route: "store" },
          ...(isOwner ? [{ label: "Open CMP Cockpit", route: "cmp" }] : [])
        ]
      });

    case "invoice":
      if (!canSeeMoney) {
        return reply({
          text: "Invoice and settlement controls are limited to owner and staff roles. You can open your own billing view or the support desk.",
          actions: [{ label: "Open Billing & Invoices", route: "billing" }, { label: "Open Support", route: "tickets" }]
        });
      }
      return reply({
        text:
          (overdueCount === 0
            ? "Live check: no overdue invoices right now. "
            : `Live check: ${plural(overdueCount, "overdue invoice", "overdue invoices")}. `) +
          "Billing & Invoices creates hosted payment links, sends reminders and records each settlement against the ledger.\n\n" +
          "Reconciliation compares gateway, courier and bank figures so mismatches surface the same day, not at month end.",
        actions: [
          { label: "Open Billing & Invoices", route: "billing" },
          ...(isOwner ? [{ label: "Open CMP Cockpit", route: "cmp" }] : [])
        ]
      });

    case "connectors":
      return reply({
        text: isOwner
          ? "Connectors Hub (Layer 3 CCE v1) syncs WooCommerce orders, Stripe/SSLCommerz settlements and Steadfast tracking into the CMP cockpit with signed webhooks, 15-minute scheduled syncs and idempotent deduplication.\n\nTokens are sealed in an AES-256-GCM vault, and any connector can be disconnected without a migration."
          : "Connectors are configured by the owner. Your role can still work from the shop, invoices and support queue.",
        actions: isOwner
          ? [{ label: "Open Connectors Hub", route: "connectors" }, { label: "Open CMP Cockpit", route: "cmp" }]
          : [{ label: "Open My Online Shop", route: "store" }, { label: "Open Support", route: "tickets" }]
      });

    case "orders":
      return reply({
        text:
          "Orders from your SSR storefront or a connected channel can be dispatched through Steadfast in one click inside My Online Shop. Tracking numbers, courier scans and SLA days are recorded back on the order.\n\n" +
          "Returns and RTO stay linked to the original order so the settlement view is always complete.",
        actions: [
          { label: "Dispatch Orders", route: "store" },
          ...(isOwner ? [{ label: "Check Connectors", route: "connectors" }] : [{ label: "Open Support", route: "tickets" }])
        ]
      });

    case "roles":
      return reply({
        text:
          "This workspace uses 5 isolated roles: Guest, Customer, Staff, Inventory and Owner/MD. Navigation and API actions are checked per role.\n\n" +
          `You are signed in as ${role}. You can review your access or ask the owner to adjust your membership.`,
        actions: [
          { label: "Open Account", route: "account" },
          { label: "Open Overview", route: "home" }
        ]
      });

    case "services":
      return reply({
        text:
          "Find tools & services lists the 8 ready-made modules and 14 done-for-you services — brand, photography, ads, SEO, marketplace setup, payments, custom builds, ERP integration, training, consulting, custom websites and full accounting.\n\n" +
          "Each service is scoped with a written quote and lands in the same workspace.",
        actions: [
          { label: "Find tools & services", route: "solutions" },
          { label: "Open Merchant Club", route: "club" }
        ]
      });

    case "storefront":
      return reply({
        text:
          "My Online Shop is the multi-currency storefront: products, SKUs, atomic checkout, customer order history and a sales/channel summary. Six currencies are supported from one BDT ledger.\n\n" +
          "Every product edit and stock movement is recorded against your tenant.",
        actions: [{ label: "Open My Online Shop", route: "store" }]
      });

    case "security":
      return reply({
        text: isOwner
          ? "Every operational change, stock lock, payment settlement, void and RBAC login is written to the immutable audit log with actor, role and timestamp. Owner-only views are protected by role checks."
          : "The audit log is owner-only. Your actions are still recorded with your role and timestamp, and the owner can review them.",
        actions: isOwner
          ? [{ label: "Open Audit Logs", route: "audit" }, { label: "Open CMP Cockpit", route: "cmp" }]
          : [{ label: "Open Account", route: "account" }, { label: "Open Overview", route: "home" }]
      });

    case "departments":
      return reply({
        text: canSeeOps
          ? "Teams & Budgets runs the 7 departments with budgets, spent-to-date, KPI targets and project boards. The CMP rolls those results into the owner's consolidated view."
          : "Department budgets are visible to owner and staff roles. You can still open your shop, invoices or support queue.",
        actions: canSeeOps
          ? [{ label: "Open Teams & Budgets", route: "departments" }, { label: "Open CMP Cockpit", route: "cmp" }]
          : [{ label: "Open My Online Shop", route: "store" }, { label: "Open Support", route: "tickets" }]
      });

    case "tickets":
      return reply({
        text:
          "The Customer Help Desk keeps every question, return request and complaint tracked until it is resolved. Tickets can be linked to an order, and the first-reply SLA is measured automatically.",
        actions: [{ label: "Open Support", route: "tickets" }]
      });

    case "contact":
      return reply({
        text:
          "For onboarding, upgrades or custom scoping, open Find tools & services and submit a request, or raise a support ticket. A NineCube advisor will pick it up with the context already attached.",
        actions: [
          { label: "Find tools & services", route: "solutions" },
          { label: "Open Support", route: "tickets" }
        ]
      });

    case "help":
      return reply({
        text: isOwner
          ? `I'm the NineCube Guide for ${place}. I can check live stock, overdue invoices, orders, connectors, team budgets and CMP metrics, and I can jump you straight to the right screen.\n\nYou are signed in as ${role}. Ask in plain words or pick a prompt below.`
          : `I'm the NineCube Guide for ${place}. I can check live stock, overdue invoices, orders and support tickets, and I can jump you straight to the right screen.\n\nYou are signed in as ${role}. Ask in plain words or pick a prompt below.`,
        actions: [{ label: "Open Overview", route: "home" }]
      });

    case "thanks":
      return reply({
        text: "You're welcome. I'm here whenever you need a live check or a shortcut.",
        actions: [{ label: "Open Overview", route: "home" }]
      });

    case "bye":
      return reply({
        text: "Done. Your conversation is saved, so you can pick it up later.",
        actions: [{ label: "Open Overview", route: "home" }]
      });

    default:
      return reply({
        text: isOwner
          ? `I checked the workspace for ${place}. I can run live checks on stock, overdue invoices, orders, connectors, budgets and CMP metrics, or take you straight to a screen.\n\nPick a quick action below, or ask in your own words.`
          : `I checked the workspace for ${place}. I can run live checks on stock, overdue invoices, orders and support tickets, or take you straight to a screen.\n\nPick a quick action below, or ask in your own words.`,
        actions: [
          { label: "Open Overview", route: "home" },
          ...(isOwner ? [{ label: "Open CMP Cockpit", route: "cmp" }] : [{ label: "Open My Online Shop", route: "store" }])
        ]
      });
  }
}
