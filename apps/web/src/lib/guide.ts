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
      "Hi — I'm the NineCube Guide. I can explain the 8 SaaS modules, 14 done-for-you services, the 4-layer CMP, bundled pricing and the Merchant Club.",
    actions: [
      { label: "View plans", route: "#plans" },
      { label: "Explore the platform", route: "#platform" }
    ],
    suggestions: [
      "What plans do you offer?",
      "How does Layer 3 sync work?",
      "Explain the Merchant Club",
      "Book a walkthrough"
    ]
  };
}

export function workspaceWelcome(role: Role, tenantName: string): GuideMsg {
  const text =
    role === "Owner"
      ? `I can see live stock, overdue invoices, orders, connectors and CMP metrics for ${tenantName}. Ask for a check or jump straight to a screen.`
      : role === "Inventory"
        ? `I can see live SKU balances and reorder alerts for ${tenantName}. Ask for a check or jump straight to the shop.`
        : role === "Customer"
          ? "I can help you track orders, view your invoices and reach support."
          : `I can see live stock, orders, invoices and support tickets for ${tenantName}. Ask for a check or jump straight to a screen.`;

  const actions: GuideAction[] =
    role === "Owner"
      ? [
          { label: "Open CMP Cockpit", route: "cmp" },
          { label: "Low stock", route: "store" }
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
    return ["Which SKUs are low on stock?", "Check overdue invoices", "Explain 3-way reconciliation", "Open Merchant Club"];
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
  return ["What plans do you offer?", "How does Layer 3 sync work?", "Explain the Merchant Club", "Book a walkthrough"];
}

/**
 * Offline fallback for the public widget if /api/guide/public is unreachable.
 * Deliberately concise but factually aligned with the live catalog.
 */
export function fallbackGuestReply(text: string): { text: string; actions: GuideAction[]; suggestions: string[] } {
  const t = text.toLowerCase();

  if (/plan|pricing|price|tier|starter|growth|professional|enterprise|cost/.test(t)) {
    return {
      text:
        "NineCube Digital offers four bundled tiers: Starter (৳5,000/mo), Growth (৳12,500/mo), Professional (৳24,000/mo with Executive Cockpit and Merchant Club) and Enterprise (৳48,000/mo with custom ERP and dedicated onboarding). Prices are available in BDT and USD.",
      actions: [
        { label: "View bundled plans", route: "#plans" },
        { label: "Enlist your business", route: "#contact" }
      ],
      suggestions: ["What is included in Professional?", "Is Merchant Club included?", "Can I start with a free trial?"]
    };
  }
  if (/club|supplier|wholesale|export|b2b|sourcing|directory/.test(t)) {
    return {
      text:
        "The Merchant Club is NineCube Digital's verified South Asia B2B network connecting manufacturers, wholesalers, distributors, importers/exporters, and trade advisors across Bangladesh, India, Sri Lanka, Pakistan, and Nepal — included in Professional.",
      actions: [
        { label: "Explore Merchant Club", route: "#club" },
        { label: "Enlist your business", route: "#contact" }
      ],
      suggestions: ["Who is in the directory?", "What does membership cost?", "How do I apply?"]
    };
  }
  if (/connect|woo|shopify|stripe|ssl|bkash|sync|integration|layer 3/.test(t)) {
    return {
      text:
        "Layer 3 CCE v1 connects WooCommerce, Stripe, SSLCommerz/bKash and Steadfast through signed webhooks and 15-minute scheduled syncs, with idempotent deduplication and an AES-256-GCM token vault. No migration is required.",
      actions: [
        { label: "See the platform layers", route: "#platform" },
        { label: "Book a walkthrough", route: "#contact" }
      ],
      suggestions: ["Does it support Shopify?", "Can I keep WooCommerce?", "How are payments reconciled?"]
    };
  }
  if (/stock|inventory|sku|reorder|oversell/.test(t)) {
    return {
      text:
        "The Stock Tracker is an append-only ledger with an atomic stock lock at checkout, so parallel buyers cannot take the same unit. Reorder thresholds flag low SKUs before they run out.",
      actions: [
        { label: "See the platform", route: "#platform" },
        { label: "Book a walkthrough", route: "#contact" }
      ],
      suggestions: ["How does the stock lock work?", "What happens at the reorder point?", "Can I import my SKUs?"]
    };
  }
  if (/invoice|bill|payment|overdue|settlement|remind/.test(t)) {
    return {
      text:
        "Billing & Invoices creates hosted invoices with signed payment links, tracks overdue balances and reconciles gateway, courier and bank figures in one ledger. Money is stored as integer minor units with an explicit currency code.",
      actions: [
        { label: "See the platform", route: "#platform" },
        { label: "Book a walkthrough", route: "#contact" }
      ],
      suggestions: ["Do you support Stripe?", "Can customers pay in USD?", "How does reconciliation work?"]
    };
  }
  if (/role|rbac|permission|login|sandbox|switch user/.test(t)) {
    return {
      text:
        "NineCube Digital uses 5 isolated roles: Guest, Customer, Staff, Inventory and Owner/MD. Navigation and API actions are checked per role. You can test them in the demo tenant or launch an isolated 24-hour sandbox.",
      actions: [
        { label: "Test the 5 roles", route: "auth" },
        { label: "Launch 24h sandbox", route: "sandbox" }
      ],
      suggestions: ["How do I switch roles?", "What can Staff see?", "Is the sandbox isolated?"]
    };
  }
  if (/walkthrough|contact|talk|book|demo|quote|advisor/.test(t)) {
    return {
      text:
        "The fastest next step is a 45-minute working session covering your storefront, stock, invoices, departments, connectors and cross-border trade. You can also launch a 24-hour sandbox first.",
      actions: [
        { label: "Book a walkthrough", route: "#contact" },
        { label: "Launch 24h sandbox", route: "sandbox" }
      ],
      suggestions: ["What happens in the walkthrough?", "Can I try a sandbox first?", "Do you work outside Bangladesh?"]
    };
  }
  return {
    text:
      "I can help with plans and pricing, the 4-layer platform, Layer 3 connectors, multi-currency storefronts, the 5 roles, the Merchant Club and the live demo. Pick a prompt below or ask in your own words.",
    actions: [
      { label: "View plans", route: "#plans" },
      { label: "Explore the platform", route: "#platform" },
      { label: "Book a walkthrough", route: "#contact" }
    ],
    suggestions: ["What plans do you offer?", "How does Layer 3 sync work?", "Explain the Merchant Club", "Book a walkthrough"]
  };
}
