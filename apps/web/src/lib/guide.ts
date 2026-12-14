import type { Role } from "./api";

export interface GuideAction {
  label: string;
  route: string;
  modal?: string;
}

export interface GuideMsg {
  id?: string;
  role: "user" | "bot";
  text: string;
  actions?: GuideAction[];
  suggestions?: string[];
  createdAt?: string;
  error?: boolean;
  welcome?: boolean;
}

export const GUIDE_MAX_LENGTH = 1000;

// Mirrors NAV_ITEMS in components/WorkspaceShell.tsx. Used to hide actions a
// role cannot open (for example, Staff must never see "Open CMP Cockpit").
const ROUTE_ROLES: Record<string, Role[]> = {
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

export function hasWorkspaceNavAccess(role: Role | null | undefined, route: string): boolean {
  if (!role || !route) return false;
  const allowed = ROUTE_ROLES[route];
  return Boolean(allowed && allowed.includes(role));
}

export function canAccessWorkspaceRoute(role: Role | null | undefined, route: string): boolean {
  if (!route) return false;
  if (
    route.startsWith("#") ||
    route.startsWith("/") ||
    route === "sandbox" ||
    route === "auth" ||
    route === "retry"
  ) {
    return true;
  }
  if (!role) return false;
  const allowed = ROUTE_ROLES[route];
  // Unknown routes are allowed through so a future page is not silently hidden.
  return allowed ? allowed.includes(role) : true;
}

export function normalizeGuideMessage(raw: any): GuideMsg {
  const actions = Array.isArray(raw?.actions)
    ? raw.actions.filter((a: any) => a && typeof a.label === "string" && typeof a.route === "string")
    : [];
  const suggestions = Array.isArray(raw?.suggestions)
    ? raw.suggestions.filter((s: any) => typeof s === "string" && s.trim().length > 0).slice(0, 4)
    : [];
  return {
    id: typeof raw?.id === "string" ? raw.id : undefined,
    role: raw?.role === "user" ? "user" : "bot",
    text: typeof raw?.text === "string" ? raw.text : "",
    actions,
    suggestions,
    createdAt: typeof raw?.createdAt === "string" ? raw.createdAt : raw?.created_at,
    error: Boolean(raw?.error),
    welcome: Boolean(raw?.welcome)
  };
}

export function formatGuideTime(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function guestWelcome(): GuideMsg {
  return {
    role: "bot",
    welcome: true,
    text:
      "Welcome to NineCube Digital. I can guide you through our bundled BDT & USD plans, the 4-layer platform architecture, Layer 3 connectors & outgoing webhooks, 14 enablement services, and the Merchant Club.",
    actions: [
      { label: "View plans", route: "#plans" },
      { label: "Explore the platform", route: "#platform" },
      { label: "Launch 24h sandbox", route: "sandbox" }
    ],
    suggestions: [
      "What plans do you offer?",
      "How do connectors & webhooks work?",
      "Explain the Merchant Club",
      "Book a walkthrough"
    ]
  };
}

export function workspaceWelcome(role: Role, tenantName: string): GuideMsg {
  const text =
    role === "Owner"
      ? `Connected to live stock, overdue invoices, orders, outgoing webhooks, and CMP metrics for ${tenantName}. Run a check or jump directly to any module.`
      : role === "Inventory"
        ? `Connected to live SKU balances and reorder thresholds for ${tenantName}. Run a check or open the shop ledger below.`
        : role === "Customer"
          ? `Connected to your orders, invoices, and support history with ${tenantName}.`
          : `Connected to live stock, orders, invoices, and support tickets for ${tenantName}. Run a check or jump directly to a screen.`;

  const actions: GuideAction[] =
    role === "Owner"
      ? [
          { label: "Open CMP Cockpit", route: "cmp" },
          { label: "Check Webhooks", route: "connectors" },
          { label: "Check Stock", route: "store" }
        ]
      : role === "Inventory"
        ? [{ label: "Open My Online Shop", route: "store" }]
        : role === "Customer"
          ? [
              { label: "Track orders", route: "store" },
              { label: "Open support", route: "tickets" }
            ]
          : [
              { label: "Open My Online Shop", route: "store" },
              { label: "Open Billing", route: "billing" }
            ];

  return { role: "bot", welcome: true, text, actions, suggestions: guidePrompts(role) };
}

export function guidePrompts(role?: Role | null): string[] {
  if (role === "Owner") {
    return ["Which SKUs are low on stock?", "Check overdue invoices", "How do outgoing webhooks work?", "Open Merchant Club"];
  }
  if (role === "Inventory") {
    return [
      "Which SKUs are low on stock?",
      "What does the stock ledger record?",
      "How do reorder points work?",
      "How does the atomic stock lock work?"
    ];
  }
  if (role === "Customer") {
    return ["Track my order", "Open my invoices", "Open a support ticket", "How do I contact support?"];
  }
  if (role === "Staff") {
    return ["Which SKUs are low on stock?", "Check overdue invoices", "How do I book Steadfast?", "Explain Merchant Club"];
  }
  return ["What plans do you offer?", "How do connectors & webhooks work?", "Explain the Merchant Club", "Book a walkthrough"];
}

/**
 * Offline fallback for the public widget if /api/guide/public is unreachable.
 * Deliberately concise but factually aligned with the live catalog and backend engine.
 */
export function fallbackGuestReply(text: string): { text: string; actions: GuideAction[]; suggestions: string[] } {
  const t = text.toLowerCase();

  if (/plan|pricing|price|tier|starter|growth|professional|enterprise|cost|yearly|annual|monthly|discount/.test(t)) {
    return {
      text:
        "NineCube Digital offers four bundled tiers with Monthly or Yearly billing (20% annual savings) in BDT and USD:\n\n" +
        "• Starter — ৳5,000/mo · 1 online store, 100 SKUs, 3 staff seats\n" +
        "• Growth — ৳12,500/mo · 2 online stores, 1,000 SKUs, 10 staff seats\n" +
        "• Professional — ৳24,000/mo · 5 stores, 10,000 SKUs, unlimited staff, CMP Cockpit & Merchant Club\n" +
        "• Enterprise — ৳48,000/mo · unlimited entities, custom webhooks & dedicated SLA",
      actions: [
        { label: "Compare plans in BDT & USD", route: "#plans" },
        { label: "Discuss a project", route: "#contact" }
      ],
      suggestions: ["What is included in Professional?", "Is Merchant Club included?", "Launch a 24h sandbox"]
    };
  }
  if (/club|supplier|wholesale|export|b2b|sourcing|directory/.test(t)) {
    return {
      text:
        "Merchant Club is NineCube Digital's verified South Asia B2B network connecting manufacturers, wholesalers, distributors, importers/exporters, and trade advisors across Bangladesh, India, Sri Lanka, Pakistan, and Nepal — included in Professional.",
      actions: [
        { label: "See Professional + Club", route: "#plans" },
        { label: "Apply for membership", route: "#contact" }
      ],
      suggestions: ["What plans include Merchant Club?", "How does BDT & USD billing work?", "Book a walkthrough"]
    };
  }
  if (/webhook|hmac|connect|woo|shopify|stripe|ssl|bkash|nagad|sync|integration|layer 3/.test(t)) {
    return {
      text:
        "Layer 3 CCE v1 connects WooCommerce, Shopify, bKash, Nagad, SSLCommerz, Stripe, and Steadfast via signed webhooks and 15-minute syncs — plus real-time outgoing HMAC-SHA256 webhooks for `order.placed` and `inventory.adjusted` events.",
      actions: [
        { label: "Explore platform layers", route: "#platform" },
        { label: "Launch 24h sandbox", route: "sandbox" }
      ],
      suggestions: ["Can I keep my WooCommerce store?", "How does Steadfast courier sync work?", "Book a walkthrough"]
    };
  }
  if (/stock|inventory|sku|reorder|oversell/.test(t)) {
    return {
      text:
        "The Stock Tracker uses an append-only ledger with transactional atomic stock locks at checkout so parallel orders never oversell, plus automated low-SKU reorder alerts.",
      actions: [
        { label: "Explore the platform", route: "#platform" },
        { label: "Book a walkthrough", route: "#contact" }
      ],
      suggestions: ["How do outgoing webhooks track inventory?", "What plans do you offer?"]
    };
  }
  if (/invoice|bill|payment|overdue|settlement|remind/.test(t)) {
    return {
      text:
        "Billing & Invoices creates hosted BDT & USD payment links, tracks overdue receivables, and reconciles gateway, courier COD, and bank settlements in integer minor units.",
      actions: [
        { label: "Explore the platform", route: "#platform" },
        { label: "Compare plans", route: "#plans" }
      ],
      suggestions: ["What gateways are supported?", "Explain 3-way reconciliation"]
    };
  }
  if (/role|rbac|permission|login|sandbox|switch user/.test(t)) {
    return {
      text:
        "NineCube Digital enforces 5 isolated roles: Guest, Customer, Staff, Inventory, and Owner/MD. You can test every role live in the demo tenant or spin up an isolated 24-hour sandbox.",
      actions: [
        { label: "Test the 5 roles", route: "auth" },
        { label: "Launch 24h sandbox", route: "sandbox" }
      ],
      suggestions: ["What can Staff see?", "View bundled plans"]
    };
  }
  if (/walkthrough|contact|talk|book|demo|quote|advisor|discuss/.test(t)) {
    return {
      text:
        "Book a 45-minute working walkthrough with our Dhaka team to map your storefront, stock, invoicing, connectors, and cross-border workflow — or launch a 24-hour sandbox first.",
      actions: [
        { label: "Discuss a project", route: "#contact" },
        { label: "Launch 24h sandbox", route: "sandbox" }
      ],
      suggestions: ["What plans do you offer?", "Explore enablement services"]
    };
  }
  return {
    text:
      "I can help with bundled BDT & USD plans, the 4-layer platform, Layer 3 connectors & outgoing webhooks, the 5 isolated roles, our 14 enablement services, and the Merchant Club.",
    actions: [
      { label: "View plans", route: "#plans" },
      { label: "Explore the platform", route: "#platform" },
      { label: "Discuss a project", route: "#contact" }
    ],
    suggestions: [
      "What plans do you offer?",
      "How do connectors & webhooks work?",
      "Explain the Merchant Club",
      "Book a walkthrough"
    ]
  };
}
