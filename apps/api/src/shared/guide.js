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
  "How do connectors & webhooks work?",
  "Explain the Merchant Club",
  "Book a walkthrough"
];

export const WORKSPACE_SUGGESTIONS = {
  Owner: [
    "Which SKUs are low on stock?",
    "Check overdue invoices",
    "How do outgoing webhooks work?",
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
  if (/plan|pricing|price|tier|starter|growth|professional|enterprise|subscription|how much|cost|bundle|yearly|annual|monthly|discount/.test(t)) return "plans";
  if (/cmp|cockpit|layer 4|reconcil|margin|profit|revenue|dashboard|owner'?s overview|needs attention/.test(t)) return "cmp";
  if (/stock|inventory|sku|reorder|warehouse|oversell|restock/.test(t)) return "stock";
  if (/invoice|bill|overdue|payment link|settlement|receivable|remind|accounts receivable/.test(t)) return "invoice";
  if (/webhook|hmac|connect|connector|woocommerce|woo\b|shopify|stripe|sslcommerz|bkash|nagad|sync|integration|layer 3|erp|api/.test(t)) return "connectors";
  if (/ticket|help desk|support queue|complaint|return request/.test(t)) return "tickets";
  if (/order|courier|steadfast|pathao|dhl|fedex|carrier|ship|deliver|parcel|rto|fulfil|dispatch|tracking/.test(t)) return "orders";
  if (/role|rbac|permission|access control|login|sandbox|switch user|\b(staff|inventory|customer|owner|md)\b/.test(t)) return "roles";
  if (/enablement|service|brand|logo|photo|ads|marketing|seo|social|marketplace|training|consult|accounting|custom (build|website|software)|website build/.test(t)) return "services";
  if (/storefront|website|online shop|my shop|product page|checkout|multi-currency|currenc|\bdemo\b|live demo|demo store/.test(t)) return "storefront";
  if (/audit|immutable|secure|security|recordable|ledger|compliance|tenant isolat|data isolat/.test(t)) return "security";
  if (/department|team|budget|kpi|project/.test(t)) return "departments";
  if (/walkthrough|talk to|speak to|contact|book (a|an)? ?(call|demo|walkthrough)|request a quote|advisor|sales|discuss/.test(t)) return "contact";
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
        text:
          "Welcome to NineCube Digital. I can walk you through our 4-layer commerce platform, bundled BDT & USD plans, 14 enablement services, Layer 3 connectors and webhooks, or the South Asia Merchant Club.\n\nWhat would you like to review first?",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Explore the platform", route: "#platform" },
          { label: "Explore enablement", route: "#enablement" }
        ]
      };

    case "plans":
      return {
        ...base,
        text:
          "NineCube Digital offers four bundled plans with Monthly or Yearly billing (20% annual savings), priced clearly in BDT and USD:\n\n" +
          "• Starter — ৳5,000/mo · 1 online store, 100 SKUs, 3 staff seats, BDT & USD checkout\n" +
          "• Growth — ৳12,500/mo · 2 online stores, 1,000 SKUs, 10 staff seats, Steadfast & WooCommerce sync\n" +
          "• Professional — ৳24,000/mo · 5 online stores, 10,000 SKUs, unlimited staff, Layer 4 CMP Cockpit & Merchant Club\n" +
          "• Enterprise — ৳48,000/mo · unlimited branches, custom ERP webhooks, SLA & dedicated onboarding\n\n" +
          "Every tier includes the atomic stock ledger, hosted payment links, and immutable audit trail.",
        actions: [
          { label: "Compare plans in BDT & USD", route: "#plans" },
          { label: "Discuss a project", route: "#contact" }
        ],
        suggestions: [
          "What is included in Professional?",
          "Is Merchant Club included?",
          "Launch a 24h sandbox",
          "How do connectors & webhooks work?"
        ]
      };

    case "club":
      return {
        ...base,
        text:
          "Merchant Club is NineCube Digital's verified South Asia B2B network connecting manufacturers, wholesale hubs, distributors, importers/exporters, and trade advisors across Bangladesh, India, Sri Lanka, Pakistan, and Nepal.\n\n" +
          "• Access — Included inside the Professional plan, or ৳2,500/month standalone\n" +
          "• Verification — Business credentials are reviewed before contact details are shared\n" +
          "• Cross-border ready — Supports both local BDT orders and USD export invoicing",
        actions: [
          { label: "See Professional + Club", route: "#plans" },
          { label: "Apply for membership", route: "#contact" }
        ],
        suggestions: [
          "What plans include Merchant Club?",
          "How does BDT & USD billing work?",
          "Book a walkthrough"
        ]
      };

    case "cmp":
      return {
        ...base,
        text:
          "Layer 4 is the Owner-only CMP Cockpit. It consolidates showroom and online revenue, order velocity, channel share, 12-week trends, and net margin into one executive view:\n\n" +
          "• 3-Way Reconciliation — Matches storefront orders against courier COD collections and bank settlements\n" +
          "• Needs Attention — Surfaces low-stock SKUs, overdue receivables, and budget overruns automatically\n" +
          "• Immutable Traceability — Every figure links back to timestamped ledger and audit entries",
        actions: [
          { label: "Explore the platform", route: "#platform" },
          { label: "Launch 24h sandbox", route: "sandbox" }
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
          "• Full Ledger Trace — Every sale, restock, and return logs actor, role, quantity delta, and reference ID",
        actions: [
          { label: "Explore the platform", route: "#platform" },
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
          { label: "Compare plans", route: "#plans" }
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
          "• Outgoing Webhooks — Subscribe external ERPs or fulfillment tools to real-time `order.placed` and `inventory.adjusted` events signed with `X-NineCube-Signature` (HMAC-SHA256)\n" +
          "• Security — Credentials sit in an AES-256-GCM vault with idempotent event deduplication and HTTPS/SSRF protection",
        actions: [
          { label: "Explore platform layers", route: "#platform" },
          { label: "Launch 24h sandbox", route: "sandbox" }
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
          "• Live Demo — Test the complete storefront and checkout journey on Dhaka Thread & Co.",
        actions: [
          { label: "Open live demo store", route: "/shop/dhaka-thread" },
          { label: "See how it works", route: "#how" }
        ],
        suggestions: [
          "How does Layer 3 sync work?",
          "Explain 3-way reconciliation",
          "Launch 24h sandbox"
        ]
      };

    case "roles":
      return {
        ...base,
        text:
          "NineCube Digital enforces strict 5-role access control across both UI navigation and backend API endpoints:\n\n" +
          "• Owner / MD — Full access to CMP Cockpit, Money & Profit, Connectors, Webhooks, and Audit Logs\n" +
          "• Staff — Daily orders, invoicing, department tasks, support tickets, and Merchant Club\n" +
          "• Inventory — Focused shop and stock ledger controls without financial exposure\n" +
          "• Customer & Guest — Scoped order tracking, invoices, and public storefront access\n\n" +
          "You can switch between live demo roles immediately or spin up an isolated 24-hour sandbox.",
        actions: [
          { label: "Test the 5 roles", route: "auth" },
          { label: "Launch 24h sandbox", route: "sandbox" }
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
          "Alongside the software platform, NineCube Digital delivers 14 scoped enablement services for growing businesses:\n\n" +
          "• Digital Foundations — Business websites, custom e-commerce storefronts, and catalog setup\n" +
          "• Commerce Integration — bKash, Nagad, SSLCommerz, Stripe, Pathao/Steadfast courier, and ERP connections\n" +
          "• Growth & Operations — Brand design, product photography, SEO, paid ads, staff training, and full accounting\n\n" +
          "Every engagement receives a clear written scope and connects directly into your NineCube workspace.",
        actions: [
          { label: "Explore enablement", route: "#enablement" },
          { label: "Discuss a project", route: "#contact" }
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
          "• Tenant Isolation — Clean multi-tenant separation across catalogs, orders, and settlements",
        actions: [
          { label: "Open live demo store", route: "/shop/dhaka-thread" },
          { label: "View plans", route: "#plans" }
        ],
        suggestions: [
          "Can I keep my WooCommerce store?",
          "What plans do you offer?",
          "Launch 24h sandbox"
        ]
      };

    case "security":
      return {
        ...base,
        text:
          "Operational integrity is built into every transaction on NineCube Digital:\n\n" +
          "• Immutable Audit Logs — Every SKU edit, stock movement, invoice settlement, void, and webhook rotation records actor, role, and timestamp\n" +
          "• Exact Ledger Math — Money is stored as integer minor units per currency code — never floating point\n" +
          "• Transport & Vault Security — AES-256-GCM connector vault, HMAC-SHA256 webhook signatures, and SSRF-hardened delivery",
        actions: [
          { label: "Explore the platform", route: "#platform" },
          { label: "Launch 24h sandbox", route: "sandbox" }
        ],
        suggestions: [
          "Test the 5 roles",
          "How do outgoing webhooks work?",
          "Book a walkthrough"
        ]
      };

    case "departments":
      return {
        ...base,
        text:
          "Teams & Budgets coordinates all 7 core departments — Leadership, Operations, Sales, Marketing, Inventory, Finance, and Customer Care — inside one shared operating rhythm:\n\n" +
          "• Department Budgets — Track allocated limits, spent-to-date, and variance\n" +
          "• KPI & Project Alignment — Link daily orders and dispatches straight to team goals\n" +
          "• Owner Rollup — Consolidated automatically inside the Layer 4 CMP Cockpit",
        actions: [
          { label: "Explore the platform", route: "#platform" },
          { label: "See how it works", route: "#how" }
        ],
        suggestions: [
          "How does the CMP cockpit work?",
          "Test the 5 roles",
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
          { label: "Book a walkthrough", route: "#contact" }
        ],
        suggestions: [
          "Test the 5 roles",
          "How does courier dispatch work?",
          "What plans do you offer?"
        ]
      };

    case "contact":
      return {
        ...base,
        text:
          "We recommend a focused 45-minute working walkthrough with our Dhaka team. We review your current storefront, payment gateways, courier workflows, inventory structure, and cross-border goals — then deliver a clear scope and transparent pricing.\n\n" +
          "You can also launch an isolated 24-hour sandbox right now to test the full system live.",
        actions: [
          { label: "Discuss a project", route: "#contact" },
          { label: "Launch 24h sandbox", route: "sandbox" }
        ],
        suggestions: [
          "What plans do you offer?",
          "Explore enablement services",
          "Test the 5 roles"
        ]
      };

    case "help":
      return {
        ...base,
        text:
          "I'm the NineCube Guide. Ask me anything about:\n\n" +
          "• Bundled Plans — Monthly & yearly pricing in BDT and USD\n" +
          "• 4-Layer Platform — Storefront, Inventory & Billing, Layer 3 Connectors & HMAC Webhooks, Layer 4 CMP Cockpit\n" +
          "• Enablement Services — 14 done-for-you websites, integrations, and growth services\n" +
          "• Live Access — 5-role demo tenant, 24-hour sandbox, or Merchant Club",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Explore the platform", route: "#platform" },
          { label: "Explore enablement", route: "#enablement" }
        ],
        suggestions: GUEST_SUGGESTIONS
      };

    case "thanks":
      return {
        ...base,
        text: "You're very welcome. Whenever you're ready, you can compare plans, test the live demo store, or launch a 24-hour sandbox.",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Open live demo store", route: "/shop/dhaka-thread" },
          { label: "Launch 24h sandbox", route: "sandbox" }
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
          "I can help you explore NineCube Digital's bundled BDT & USD plans, the 4-layer platform architecture, Layer 3 connectors & outgoing webhooks, our 14 enablement services, or the Merchant Club.\n\nSelect a topic below or ask your question directly.",
        actions: [
          { label: "View plans", route: "#plans" },
          { label: "Explore the platform", route: "#platform" },
          { label: "Discuss a project", route: "#contact" }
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
  const more = lowStockSkus.length > 6 ? `\n• …and ${lowStockSkus.length - 6} more SKUs below threshold` : "";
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
        "That operational view is restricted to the merchant team. With your Customer account, you can:\n\n" +
        "• Track Orders — Monitor dispatch progress and Steadfast courier status\n" +
        "• Review Invoices — View and settle your issued bills\n" +
        "• Contact Support — Open a ticket linked directly to your order",
      actions: [
        { label: "Open My Online Shop", route: "store" },
        { label: "Open Billing & Invoices", route: "billing" },
        { label: "Open Support", route: "tickets" }
      ]
    });
  }

  if (isCustomer && intent === "greeting") {
    return reply({
      text: `Hello ${firstName} — I can help you track active orders, review invoices, or raise a support ticket with ${place}. How can I assist?`,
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
        "Open the Support desk to create a ticket. Your order and invoice references attach automatically so the team can respond with full context.",
      actions: [
        { label: "Open Support", route: "tickets" },
        { label: "Open My Online Shop", route: "store" }
      ]
    });
  }

  if (isCustomer && (intent === "help" || intent === "fallback")) {
    return reply({
      text:
        "I can help you check order status, view your invoices, browse products, or reach customer support. Select a shortcut below or ask a question.",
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
      cmp: "The executive CMP Cockpit is limited to Owner accounts. You can continue managing SKU balances, reorder thresholds, and stock movements inside My Online Shop.",
      invoice: "Billing and settlement controls are limited to Owner and Staff accounts. You can continue managing stock levels inside My Online Shop.",
      connectors: "Channel connectors and outgoing webhooks are configured by the Owner. You can continue managing stock movements inside My Online Shop.",
      departments: "Department budgets are visible to Owner and Staff accounts. You can continue working from the SKU ledger in My Online Shop.",
      plans: "Subscription and plan upgrades are managed by the Owner. You can continue working from the stock ledger.",
      club: "Merchant Club membership is managed by the Owner and Staff leads. You can continue managing inventory inside My Online Shop.",
      services: "Done-for-you service scopes are coordinated by the Owner or Staff lead. You can continue working from the stock ledger.",
      tickets: "The Customer Help Desk is handled by Staff. You can continue managing warehouse stock inside My Online Shop.",
      contact: "For plan changes or onboarding requests, please coordinate with your workspace Owner.",
      help: `I'm the NineCube Guide for ${place} (Inventory role). I can run live checks on SKU balances and reorder alerts, or jump you straight to the shop ledger.`,
      fallback: `I can check live SKU stock counts and low-inventory alerts for ${place}. Ask about a check or open My Online Shop below.`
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
          ? `Hello ${firstName} — I have live visibility into ${place}'s stock ledger, overdue invoices, courier dispatches, Layer 3 webhooks, and CMP metrics.\n\nWhat would you like to inspect?`
          : role === "Inventory"
            ? `Hello ${firstName} — I have live visibility into SKU balances and reorder alerts for ${place}. What should we check?`
            : `Hello ${firstName} — I have live visibility into ${place}'s stock levels, orders, invoices, and support queue. What should we check?`,
        actions: isOwner
          ? [{ label: "Open CMP Cockpit", route: "cmp" }, { label: "Check Inventory", route: "store" }]
          : role === "Inventory"
            ? [{ label: "Open My Online Shop", route: "store" }]
            : [{ label: "Open My Online Shop", route: "store" }, { label: "Open Billing", route: "billing" }]
      });

    case "plans":
      return reply({
        text:
          `${place} is currently operating on the ${planTier} tier.\n\n` +
          "• Starter — ৳5,000/mo · 1 store, 100 SKUs, 3 staff\n" +
          "• Growth — ৳12,500/mo · 2 stores, 1,000 SKUs, 10 staff, Steadfast & WooCommerce\n" +
          "• Professional — ৳24,000/mo · 5 stores, 10,000 SKUs, unlimited staff, Layer 4 CMP & Merchant Club\n" +
          "• Enterprise — ৳48,000/mo · unlimited entities, custom ERP webhooks & dedicated SLA\n\n" +
          "Annual billing includes 20% savings across every tier in BDT or USD.",
        actions: [
          { label: "Find tools & services", route: "solutions" },
          { label: "Open Merchant Club", route: "club" }
        ]
      });

    case "club":
      return reply({
        text:
          "Merchant Club connects verified South Asia manufacturers, wholesalers, distributors, importers/exporters, and trade advisors across Bangladesh, India, Sri Lanka, Pakistan, and Nepal.\n\n" +
          "Open the directory to filter partners by trade zone or submit verification details for cross-border introductions.",
        actions: [
          { label: "Open Merchant Club", route: "club" },
          { label: "Find tools & services", route: "solutions" }
        ]
      });

    case "cmp":
      return reply({
        text: isOwner
          ? "The Executive CMP Cockpit consolidates revenue, orders, average order value, channel share, 12-week trends, and net margin in real time:\n\n" +
            "• 3-Way Reconciliation — Compares storefront orders against courier collections and bank payouts\n" +
            "• Needs Attention — Flags low SKUs, overdue receivables, and budget pressure immediately\n" +
            "• Audit Trace — Every figure traces back to an immutable audit entry"
          : "The executive CMP Cockpit is restricted to the Owner role. Your account can still manage daily orders, billing, department budgets, and support tickets.",
        actions: isOwner
          ? [{ label: "Open CMP Cockpit", route: "cmp" }, { label: "Open Money & Profit", route: "finance" }]
          : [{ label: "Open Teams & Budgets", route: "departments" }, { label: "Open My Online Shop", route: "store" }]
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
          ? `Live Inventory Check: ${plural(lowStockSkus.length, "SKU is", "SKUs are")} currently at or below reorder point:\n\n${stockListText(lowStockSkus)}\n\nOpen My Online Shop to log a restock — each adjustment updates the immutable stock ledger and emits real-time \`inventory.adjusted\` webhook events.`
          : `Live Inventory Check: All active SKUs for ${place} are currently above their reorder thresholds. Every sale, restock, and adjustment is recorded on the immutable stock ledger.`,
        actions: [
          { label: "Open My Online Shop", route: "store" },
          ...(isOwner ? [{ label: "Check Webhooks", route: "connectors" }] : [])
        ]
      });

    case "invoice":
      if (!canSeeMoney) {
        return reply({
          text: "Invoice and settlement controls are limited to Owner and Staff roles.",
          actions: [{ label: "Open Billing & Invoices", route: "billing" }, { label: "Open Support", route: "tickets" }]
        });
      }
      return reply({
        text:
          (overdueCount === 0
            ? `Live Receivables Check: ${place} has zero overdue invoices right now.\n\n`
            : `Live Receivables Check: ${plural(overdueCount, "overdue invoice needs", "overdue invoices need")} follow-up.\n\n`) +
          "• Hosted Pay Links — Issue signed links in BDT or USD for instant buyer settlement\n" +
          "• Ledger Reconciliation — Compares gateway, courier COD, and bank receipts in integer minor units",
        actions: [
          { label: "Open Billing & Invoices", route: "billing" },
          ...(isOwner ? [{ label: "Open CMP Cockpit", route: "cmp" }] : [])
        ]
      });

    case "connectors":
      return reply({
        text: isOwner
          ? "Layer 3 Connectors Hub manages both inbound channel syncs and real-time outgoing webhooks:\n\n" +
            "• Inbound Channels — WooCommerce, Shopify, bKash/SSLCommerz, Stripe, and Steadfast with idempotent deduplication and AES-256-GCM credential storage\n" +
            "• Outgoing Webhooks — Subscribe HTTPS endpoints to `order.placed` and `inventory.adjusted` events signed with `X-NineCube-Signature` (HMAC-SHA256), with test pings, delivery status, and one-click secret rotation"
          : "Connectors and outgoing webhooks are configured by the Owner. Your role can continue working across orders, invoices, and support.",
        actions: isOwner
          ? [{ label: "Open Connectors & Webhooks", route: "connectors" }, { label: "Open CMP Cockpit", route: "cmp" }]
          : [{ label: "Open My Online Shop", route: "store" }, { label: "Open Support", route: "tickets" }]
      });

    case "orders":
      return reply({
        text:
          "Orders move straight from checkout into fulfillment and courier tracking:\n\n" +
          "• Steadfast Dispatch — Book parcels in one click from My Online Shop with automatic tracking updates\n" +
          "• Real-Time Webhooks — Every `order.placed` event pushes signed updates to subscribed external endpoints\n" +
          "• RTO & Returns — Courier exceptions reconcile cleanly back to the original order ledger",
        actions: [
          { label: "Manage & Dispatch Orders", route: "store" },
          ...(isOwner ? [{ label: "Open Connectors Hub", route: "connectors" }] : [{ label: "Open Support", route: "tickets" }])
        ]
      });

    case "roles":
      return reply({
        text:
          "This workspace enforces 5 isolated roles (Guest, Customer, Staff, Inventory, and Owner/MD) across navigation and every API endpoint.\n\n" +
          `You are currently signed in as ${role} on ${place}.`,
        actions: [
          { label: "Open Account", route: "account" },
          { label: "Open Overview", route: "home" }
        ]
      });

    case "services":
      return reply({
        text:
          "Solutions catalogs 8 modular software tools and 14 done-for-you enablement services — covering custom websites, branding, product photography, paid ads, payment/courier setup, ERP integration, staff training, and accounting.\n\n" +
          "Every scoped service connects directly into your workspace.",
        actions: [
          { label: "Find tools & services", route: "solutions" },
          { label: "Open Merchant Club", route: "club" }
        ]
      });

    case "storefront":
      return reply({
        text:
          "My Online Shop manages products, SKUs, atomic checkout, customer orders, and multi-currency BDT & USD totals from one unified ledger.\n\n" +
          "Every product update and stock movement is logged with actor and timestamp.",
        actions: [{ label: "Open My Online Shop", route: "store" }]
      });

    case "security":
      return reply({
        text: isOwner
          ? "Every stock adjustment, invoice settlement, void, RBAC login, and webhook change is recorded in the immutable audit log with actor, role, and timestamp."
          : "All workspace actions are recorded with your role and timestamp. Full audit log inspection is restricted to the Owner role.",
        actions: isOwner
          ? [{ label: "Open Audit Logs", route: "audit" }, { label: "Open CMP Cockpit", route: "cmp" }]
          : [{ label: "Open Account", route: "account" }, { label: "Open Overview", route: "home" }]
      });

    case "departments":
      return reply({
        text: canSeeOps
          ? "Teams & Budgets coordinates all 7 business departments with budget caps, spent-to-date tracking, KPIs, and project boards — rolling straight into the Owner CMP Cockpit."
          : "Department budgets are visible to Owner and Staff roles.",
        actions: canSeeOps
          ? [{ label: "Open Teams & Budgets", route: "departments" }, { label: "Open CMP Cockpit", route: "cmp" }]
          : [{ label: "Open My Online Shop", route: "store" }, { label: "Open Support", route: "tickets" }]
      });

    case "tickets":
      return reply({
        text:
          "The Customer Help Desk tracks every buyer inquiry, return request, and complaint alongside its linked order and measured first-reply SLA.",
        actions: [{ label: "Open Support", route: "tickets" }]
      });

    case "contact":
      return reply({
        text:
          "Open Find tools & services to request a scoped implementation or upgrade, or raise a Support ticket with your workspace context already attached.",
        actions: [
          { label: "Find tools & services", route: "solutions" },
          { label: "Open Support", route: "tickets" }
        ]
      });

    case "help":
      return reply({
        text: isOwner
          ? `I'm the NineCube Guide for ${place} (Owner). I can run live checks on stock, overdue invoices, orders, outgoing webhooks, team budgets, and CMP metrics, and jump you straight to any screen.`
          : `I'm the NineCube Guide for ${place} (${role}). I can run live checks on stock, overdue invoices, orders, and support tickets, and jump you directly to the right screen.`,
        actions: [{ label: "Open Overview", route: "home" }]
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
          ? `I checked the ${place} workspace. I can run live diagnostics on low stock, overdue invoices, orders, connectors & outgoing webhooks, department budgets, and CMP metrics.\n\nSelect a prompt below or ask a specific question.`
          : `I checked the ${place} workspace. I can run live diagnostics on low stock, overdue invoices, orders, and support tickets.\n\nSelect a prompt below or ask a specific question.`,
        actions: [
          { label: "Open Overview", route: "home" },
          ...(isOwner ? [{ label: "Open CMP Cockpit", route: "cmp" }] : [{ label: "Open My Online Shop", route: "store" }])
        ]
      });
  }
}
