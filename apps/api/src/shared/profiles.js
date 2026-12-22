// Confirmed Decision Record: commercial portal is strictly Owner-only at launch.
// Flip to true in a future state to grant Finance staff read-only invoice viewing.
export const ALLOW_FINANCE_INVOICE_READONLY = false;

// Dynamic Business-Type Profiles & Entitlement Resolution Engine
// Single source of truth for merchant sidebar labels, default routes & capability gating:
//   Visible Panel = f(business_type, active_subscriptions, role)

export const BUSINESS_TYPE_PROFILES = {
  Manufacturing: {
    profileLabel: "NineCube Services Portal",
    defaultRoute: "merchants",
    groupLabels: {
      Start: "Services",
      "Run my business": "NineCube Dealings & Services",
      "Executive CMP": "Control",
      Account: "Account"
    },
    moduleLabels: {
      merchants: "My Packages & Renewals",
      billing: "Billing & Invoices",
      solutions: "Services & Add-ons",
      tickets: "Support Tickets",
      assistant: "Ask Guide",
      account: "My Account"
    },
    recommendedModules: ["seo", "social", "marketing", "inventory", "orders", "accountingpro", "integration"],
    hiddenModules: ["home", "store", "departments", "cmp", "finance", "connectors", "club", "audit", "activation"]
  },
  "Retail / E-commerce": {
    profileLabel: "Retail & E-commerce",
    defaultRoute: "home",
    moduleLabels: {
      store: "My Online Shop",
      billing: "Billing & Invoices",
      departments: "Teams & Budgets",
      tickets: "Customer Help Desk",
      connectors: "Store & Courier Sync",
      finance: "Money & Profit",
      cmp: "CMP Executive Cockpit",
      solutions: "Find Tools & Services",
      merchants: "My Services & Renewals"
    },
    recommendedModules: ["store", "orders", "inventory", "crm", "marketing", "reports"],
    hiddenModules: []
  },
  "Fashion / Lifestyle": {
    profileLabel: "Fashion & Lifestyle Retail",
    defaultRoute: "home",
    moduleLabels: {
      store: "Shop & Collections",
      billing: "Billing & Invoices",
      departments: "Teams & Budgets",
      tickets: "Customer Help Desk",
      connectors: "Channel Connectors",
      finance: "Money & Profit",
      cmp: "CMP Executive Cockpit",
      solutions: "Find Tools & Services",
      merchants: "My Services & Renewals"
    },
    recommendedModules: ["store", "orders", "inventory", "social", "marketing", "reports"],
    hiddenModules: []
  },
  "Wholesale / Distribution": {
    profileLabel: "Wholesale & Distribution",
    defaultRoute: "store",
    moduleLabels: {
      store: "Dealer Catalog & Stock",
      billing: "Invoices & Receivables",
      departments: "Distribution Teams",
      tickets: "Buyer Help Desk",
      connectors: "ERP & Courier Sync",
      finance: "Money & Margin",
      cmp: "Executive Cockpit",
      solutions: "Find Tools & Services",
      merchants: "My Services & Renewals"
    },
    recommendedModules: ["orders", "inventory", "crm", "accountingpro", "reports"],
    hiddenModules: []
  },
  "Food / Restaurant": {
    profileLabel: "Food & Hospitality",
    defaultRoute: "home",
    moduleLabels: {
      store: "Menu & Kitchen Stock",
      billing: "Billing & Receipts",
      departments: "Kitchen & Staff",
      tickets: "Guest Feedback",
      connectors: "Delivery App Sync",
      finance: "Sales & Food Cost",
      cmp: "Owner Cockpit",
      solutions: "Growth Services",
      merchants: "My Services & Renewals"
    },
    recommendedModules: ["orders", "inventory", "social", "marketing", "reports"],
    hiddenModules: ["club"]
  },
  Healthcare: {
    profileLabel: "Healthcare & Clinic",
    defaultRoute: "tickets",
    moduleLabels: {
      store: "Supplies & Pharmacy Stock",
      billing: "Billing & Receipts",
      departments: "Clinic Teams",
      tickets: "Patient Help Desk",
      connectors: "System Integrations",
      finance: "Revenue & Expenses",
      cmp: "Director Cockpit",
      solutions: "Digital Services",
      merchants: "My Services & Renewals"
    },
    recommendedModules: ["crm", "support", "accountingpro", "seo", "social"],
    hiddenModules: ["club"]
  },
  "Professional Services": {
    profileLabel: "Professional Services",
    defaultRoute: "billing",
    moduleLabels: {
      store: "Service Packages",
      billing: "Proposals & Invoices",
      departments: "Teams & Budgets",
      tickets: "Client Support Desk",
      connectors: "Integrations",
      finance: "Revenue & Margin",
      cmp: "Executive Cockpit",
      solutions: "Add-on Services",
      merchants: "My Services & Renewals"
    },
    recommendedModules: ["crm", "accountingpro", "seo", "social", "marketing"],
    hiddenModules: []
  },
  "Startup / Other": {
    profileLabel: "Growth Workspace",
    defaultRoute: "home",
    moduleLabels: {
      store: "Catalog & Stock",
      billing: "Billing & Invoices",
      departments: "Teams & Budgets",
      tickets: "Support Desk",
      connectors: "Connectors Hub",
      finance: "Money & Profit",
      cmp: "Executive Cockpit",
      solutions: "Find Tools & Services",
      merchants: "My Services & Renewals"
    },
    recommendedModules: ["store", "orders", "inventory", "seo", "social"],
    hiddenModules: []
  }
};

export function extractTenantExternalUrl(tenant) {
  if (!tenant) return null;
  const notes = String(tenant.notes || "");
  const match = notes.match(/https?:\/\/[^\s)]+/i);
  if (match) return match[0];
  if (tenant.id === "ten_rexyl_textile" || tenant.slug === "rexyl-textile") {
    return "https://rexyl-sourcing-desk.onrender.com/";
  }
  return null;
}

/**
 * Pure deterministic entitlement & sidebar resolver.
 * Never hardcodes tenant slugs for module logic — driven strictly by business_type, active subscriptions & role.
 */
export function resolveMerchantEntitlements({ tenant, subscriptions = [], role = "Owner", departmentId = null }) {
  const businessType = tenant?.business_type || tenant?.businessType || "Retail / E-commerce";
  const profile = BUSINESS_TYPE_PROFILES[businessType] || BUSINESS_TYPE_PROFILES["Startup / Other"];
  const storeStatus = tenant?.store_status || tenant?.storeStatus || "Live";
  const externalUrl = extractTenantExternalUrl(tenant);

  const activeSolutionIds = [];
  const pastDueSolutionIds = [];
  for (const s of subscriptions) {
    const id = String(s.solution_id || s.solutionId || "");
    const status = String(s.status || "");
    if (!id) continue;
    if (status === "Active" || status === "Selected") {
      if (!activeSolutionIds.includes(id)) activeSolutionIds.push(id);
    } else if (status === "Pending payment" || status === "Past due") {
      if (!pastDueSolutionIds.includes(id)) pastDueSolutionIds.push(id);
    }
  }

  const isEnterpriseOrPro =
    ["Enterprise", "Professional"].includes(String(tenant?.plan_tier || tenant?.planTier || "")) ||
    activeSolutionIds.some((id) => id === "bundle_Enterprise" || id === "bundle_Professional");

  // Compute service pillar states for aligned business views (SEO, Social, Inventory, Billing)
  const hasAny = (ids) => ids.some((id) => activeSolutionIds.includes(id));
  const pillars = {
    seo: hasAny(["seo"]),
    social: hasAny(["social", "marketing"]),
    inventory: hasAny(["inventory", "orders", "store"]) || isEnterpriseOrPro,
    billing: hasAny(["accountingpro", "integration"]) || isEnterpriseOrPro,
    connectors: hasAny(["integration"]) || isEnterpriseOrPro
  };

  // Department-based dynamic RBAC scoping for Staff (zero hardcoding per tenant!)
  let departmentScope = null;
  let allowedRoutes = null;
  let canManageRenewals = role === "Owner";
  let effectiveDefaultRoute = profile.defaultRoute;

  if (role === "Inventory") {
    departmentScope = "Inventory & Stock";
    effectiveDefaultRoute = "store";
  } else if (role === "Customer") {
    departmentScope = "Customer Portal";
    effectiveDefaultRoute = "home";
  } else if (role === "Staff" && departmentId) {
    if (departmentId === "finance") {
      departmentScope = "Finance & Billing";
      allowedRoutes = ALLOW_FINANCE_INVOICE_READONLY
        ? ["home", "billing", "merchants", "store", "assistant", "account", "activation"]
        : ["home", "billing", "store", "assistant", "account", "activation"];
      effectiveDefaultRoute = "billing";
      canManageRenewals = false;
    } else if (departmentId === "sales") {
      departmentScope = "Coordinator & Queue";
      allowedRoutes = ["home", "tickets", "departments", "store", "assistant", "account", "activation"];
      effectiveDefaultRoute = "tickets";
      canManageRenewals = false;
    } else if (departmentId === "operations") {
      departmentScope = "Operations & Lead";
      allowedRoutes = ["home", "tickets", "departments", "store", "solutions", "assistant", "account", "activation"];
      effectiveDefaultRoute = "departments";
      canManageRenewals = false;
    }
  } else if (role === "Staff") {
    canManageRenewals = false;
  }

  // Core locked / grace-period state
  const accessState =
    storeStatus === "Suspended"
      ? "suspended"
      : storeStatus === "Past Due"
        ? "past_due"
        : "active";

  return {
    businessType,
    profileLabel: profile.profileLabel,
    defaultRoute: effectiveDefaultRoute,
    externalUrl,
    storeStatus,
    accessState,
    departmentScope,
    allowedRoutes,
    canManageRenewals,
    activeSolutionIds,
    pastDueSolutionIds,
    pillars,
    moduleLabels: profile.moduleLabels,
    groupLabels: profile.groupLabels || {},
    hiddenModules: profile.hiddenModules || [],
    recommendedModules: profile.recommendedModules || []
  };
}
