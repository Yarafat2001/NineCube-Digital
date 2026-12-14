import { useEffect, useState } from "react";
import { cachedApi, CurrencyCode, formatMoney, getCachedData } from "./api";

export interface CatalogModule {
  id: string;
  cat: string;
  name: string;
  alt?: string;
  type?: string;
  model?: string;
  priceBDT?: number;
  price?: string;
  unit?: string;
  desc: string;
  who?: string;
  features?: string[];
  note?: string;
}

export interface BundledTier {
  id: string;
  name: string;
  tagline: string;
  monthlyMinorBDT: number;
  limits: string;
  includes: string[];
}

export interface SampleProduct {
  sector: string;
  title: string;
  outcome: string;
  deliverables: string[];
}

export interface SolutionsCatalogData {
  saas: CatalogModule[];
  custom: CatalogModule[];
  bundles: BundledTier[];
}

export const ALL_8_SAAS_FALLBACK: CatalogModule[] = [
  {
    id: "store",
    cat: "sell",
    name: "Online Shop",
    type: "Selling",
    priceBDT: 5000,
    unit: "/month",
    desc: "Your own BDT & USD online storefront with organized SKUs and oversell-proof checkout.",
    who: "Retailers, fashion brands, and growing merchants selling directly online.",
    features: ["BDT & USD storefront", "Organized SKUs & pricing", "Stock-locked checkout", "Buyer order history", "Sales channel report"]
  },
  {
    id: "website",
    cat: "sell",
    name: "Business Website",
    type: "Website",
    priceBDT: 2500,
    unit: "/month",
    desc: "A clean corporate website that explains your services, builds credibility, and captures enquiries.",
    who: "Businesses needing a trustworthy web presence without long agency delays.",
    features: ["Managed fast hosting", "Mobile-ready corporate layout", "Company & service pages", "Lead capture routed to team", "Visitor overview"]
  },
  {
    id: "inventory",
    cat: "stock",
    name: "Stock Tracker",
    type: "Stock",
    priceBDT: 3000,
    unit: "/month",
    desc: "Keep warehouse counts accurate with reorder alerts and chronological stock logs.",
    who: "Retailers, wholesalers, and manufacturers managing physical inventory.",
    features: ["SKU & reorder alerts", "Chronological stock log", "Low-stock early warnings", "Stock valuation summary", "Returned parcel QC logging"]
  },
  {
    id: "crm",
    cat: "customers",
    name: "Customer List & Follow-ups",
    type: "Customers",
    priceBDT: 2500,
    unit: "/month",
    desc: "Keep every buyer profile, repeat order history, and follow-up reminder in one place.",
    who: "Sales coordinators and wholesale teams focused on repeat orders.",
    features: ["Searchable buyer directory", "Order & enquiry history", "Follow-up reminders", "Repeat buyer view", "Account notes"]
  },
  {
    id: "orders",
    cat: "sell",
    name: "Sales & Orders Tracker",
    type: "Selling",
    priceBDT: 2000,
    unit: "/month",
    desc: "Track every order from confirmation to packing slip, courier dispatch, and payment settlement.",
    who: "Retail, wholesale, food, and multi-channel operations teams.",
    features: ["Order status pipeline", "1-click Steadfast booking", "Daily sales summary", "Return parcel tracking", "Spreadsheet-safe CSV export"]
  },
  {
    id: "businesscore",
    cat: "team",
    name: "Team & Task Manager",
    type: "Team",
    priceBDT: 4500,
    unit: "/month",
    desc: "Run all 7 departments with clear monthly budgets, team KPIs, projects, and staff roles.",
    who: "Business owners wanting clear team accountability without scattered spreadsheets.",
    features: ["7 department workspaces", "Monthly budget vs. spent", "Clear target KPIs", "5 separated user roles", "Tracked owner instructions"]
  },
  {
    id: "support",
    cat: "customers",
    name: "Customer Help Desk",
    type: "Customers",
    priceBDT: 2000,
    unit: "/month",
    desc: "Track every buyer question, return request, and delivery issue cleanly until resolved.",
    who: "Merchants handling active support volume across web and social channels.",
    features: ["Central ticket queue", "Linked order context", "Staff status updates", "Resolution history", "Response time tracking"]
  },
  {
    id: "reports",
    cat: "money",
    name: "Owner Profit Overview",
    type: "Owner",
    priceBDT: 2500,
    unit: "/month",
    desc: "Private owner view showing combined sales, net profit, order-to-bank cash matching, and priority alerts.",
    who: "Owners and managing directors overseeing profit margins, stock risks, and customer payouts.",
    features: ["BDT & USD profit overview", "12-week sales trend", "Priority Needs Attention alerts", "Orders vs. courier vs. bank check", "Complete staff activity record"]
  }
];

export const ALL_14_SERVICES_FALLBACK: CatalogModule[] = [
  { id: "strategy", cat: "grow", name: "Business Growth Plan", model: "One-time advisory", priceBDT: 15000, price: "Scoped quote", desc: "Practical 90-day commerce and operations rollout plan aligned to your profit margins.", features: ["Operational audit", "Channel & pricing review", "90-day rollout plan", "Tool & integration checklist"] },
  { id: "brand", cat: "grow", name: "Brand & Logo Design", model: "Identity project", priceBDT: 20000, price: "From ৳20,000", desc: "Cohesive visual identity, logo suite, typography, and packaging direction built for regional trust.", features: ["Brand positioning", "Vector logo & palette", "Usage guidelines", "Launch graphic kit"] },
  { id: "catalogue", cat: "sell", name: "Product Photos & Descriptions", model: "Catalog project", priceBDT: 12000, price: "Scoped quote", desc: "Clean product photography direction, structured SKUs, and buyer-friendly product descriptions.", features: ["SKU structure setup", "Clear product copy", "Photo standards", "Storefront upload"] },
  { id: "marketing", cat: "grow", name: "Online Ads & Campaigns", model: "Monthly retainer", priceBDT: 10000, price: "From ৳10,000/mo", desc: "Targeted Meta, Google, and TikTok campaigns measured against real orders and return on ad spend.", features: ["Campaign setup", "Ad creative production", "Conversion tracking", "Monthly performance review"] },
  { id: "social", cat: "grow", name: "Social Media Handling", model: "Monthly service", priceBDT: 12000, price: "Scoped quote", desc: "Consistent content calendar, post visuals, and publishing for steady brand authority.", features: ["Monthly calendar", "Post & reel design", "Scheduled publishing", "Engagement summary"] },
  { id: "seo", cat: "grow", name: "SEO & Google Visibility", model: "Growth project", priceBDT: 14000, price: "Scoped quote", desc: "Technical site health, product search keywords, and regional Google visibility improvements.", features: ["Site & speed audit", "Keyword mapping", "On-page updates", "Ranking progress tracking"] },
  { id: "marketplace", cat: "sell", name: "Online Marketplace Setup", model: "Setup + ops", priceBDT: 15000, price: "Scoped quote", desc: "Launch and organize your catalog across regional and international online marketplaces.", features: ["Account readiness", "Catalog formatting", "Order routing workflow", "Ongoing listing hygiene"] },
  { id: "integration", cat: "sell", name: "Payments & Delivery Integration", model: "Setup project", priceBDT: 12000, price: "Scoped quote", desc: "End-to-end setup of SSLCommerz, bKash, Stripe, Steadfast, DHL, and existing WooCommerce stores.", features: ["Gateway onboarding", "Payment notification setup", "Courier automation", "Live test transactions"] },
  { id: "software", cat: "team", name: "Custom Software & Automation", model: "Custom project", priceBDT: 45000, price: "Scoped quote", desc: "Bespoke internal workflows and custom business tools built around your company's exact rules.", features: ["Workflow mapping", "System design", "Full-stack build", "QA & team handover"] },
  { id: "erp", cat: "team", name: "ERP & System Integration", model: "Engineering", priceBDT: 40000, price: "Scoped quote", desc: "Connect existing POS, warehouse, and accounting tools cleanly into one unified workspace.", features: ["Process mapping", "Data bridge setup", "Reliable sync pipeline", "Ongoing monitoring"] },
  { id: "training", cat: "team", name: "Staff Training", model: "Team workshop", priceBDT: 8000, price: "Scoped quote", desc: "Role-specific practical training so sales, warehouse, and finance teams use the workspace properly.", features: ["Training by user role", "Simple SOP guides", "Live practice drills", "Post-launch follow-up"] },
  { id: "consulting", cat: "team", name: "Business Process Consulting", model: "Advisory", priceBDT: 18000, price: "Scoped quote", desc: "Find delivery bottlenecks, return-to-origin leaks, and cost drains with clear practical fixes.", features: ["Process review", "Leakage identification", "Updated team SOPs", "Action roadmap"] },
  { id: "customweb", cat: "sell", name: "Custom-Built Website or Shop", model: "Custom project", priceBDT: 20000, price: "From ৳20,000", desc: "Tailored corporate site or flagship storefront engineered around your brand and checkout needs.", features: ["Discovery brief", "Custom UI design", "Payment & courier wiring", "Launch & handover"] },
  { id: "accountingpro", cat: "money", name: "Full Accounting (Advanced)", model: "Managed books", priceBDT: 18000, price: "Premium quote", desc: "Structured chart of accounts, VAT/tax schedules, bank reconciliation, and financial statements.", features: ["Chart of accounts", "Journals & ledgers", "Receivables & payables", "Bank reconciliation"] }
];

export const FALLBACK_BUNDLES: BundledTier[] = [
  {
    id: "Starter",
    name: "Starter",
    tagline: "For early-stage businesses",
    monthlyMinorBDT: 5000,
    limits: "1 online store · 100 items · 3 staff seats",
    includes: ["Online Shop & Stock Tracker", "Sales & Orders Tracker", "Hosted Payment Links & Bills", "BDT & USD Checkout"]
  },
  {
    id: "Growth",
    name: "Growth",
    tagline: "For multi-channel businesses",
    monthlyMinorBDT: 12500,
    limits: "2 online stores · 1,000 items · 10 staff seats",
    includes: ["Everything in Starter", "7 Department Budgets & Team Goals", "Customer Help Desk", "WooCommerce + Steadfast Sync"]
  },
  {
    id: "Professional",
    name: "Professional",
    tagline: "For growing companies",
    monthlyMinorBDT: 24000,
    limits: "5 online stores · 10,000 items · Unlimited staff seats",
    includes: ["Everything in Growth", "Owner Profit Overview", "Order, Courier & Bank Cash Checks", "Layer 3 Connectors & Outgoing Webhooks"]
  },
  {
    id: "Enterprise",
    name: "Enterprise",
    tagline: "For multi-branch groups",
    monthlyMinorBDT: 48000,
    limits: "Unlimited branches · Priority support",
    includes: ["Everything in Professional", "Custom Accounting & Tool Connections", "Full Financial Books", "Dedicated Onboarding Lead"]
  }
];

export const SERVICE_PRICE_BDT_ESTIMATE: Record<string, number> = {
  strategy: 15000,
  brand: 20000,
  catalogue: 12000,
  marketing: 10000,
  social: 12000,
  seo: 14000,
  marketplace: 15000,
  integration: 12000,
  software: 45000,
  erp: 40000,
  training: 8000,
  consulting: 18000,
  customweb: 20000,
  accountingpro: 18000
};

export const SAMPLE_PRODUCTS: SampleProduct[] = [
  {
    sector: "Apparel & Export Manufacturing",
    title: "Export Order & Buyer Portal",
    outcome: "Replaced 14 buyer spreadsheets with unified SKU sizing, BDT/USD pro-forma invoices, and sample dispatch tracking.",
    deliverables: ["Custom B2B ordering portal", "Multi-stage production milestone tracker", "Automated buyer invoice payment links"]
  },
  {
    sector: "Healthcare & Multi-Branch Retail",
    title: "Multi-Branch Stock & Expiry Control Hub",
    outcome: "Connected 6 store locations to a central warehouse ledger, cutting stockouts and manual reconciliation time.",
    deliverables: ["Branch stock transfer approvals", "Reorder threshold alerting", "Daily store-to-head-office cash settlement"]
  },
  {
    sector: "Wholesale & Distribution",
    title: "Distributor Invoicing & Courier Reconciliation Suite",
    outcome: "Automated Steadfast parcel dispatch and 3-way matching between distributor orders, deliveries, and bank deposits.",
    deliverables: ["Bulk B2B invoicing in BDT & USD", "Automated COD collection ledger", "Role-separated sales rep permissions"]
  }
];

export function getServiceDisplayPrice(item: CatalogModule, currency: CurrencyCode): string {
  if (item.priceBDT) {
    return `${item.id === "brand" || item.id === "customweb" || item.id === "marketing" ? "From " : ""}${formatMoney(item.priceBDT, currency)}${item.id === "marketing" ? "/mo" : ""}`;
  }
  const est = SERVICE_PRICE_BDT_ESTIMATE[item.id];
  if (est) return `From ${formatMoney(est, currency)}`;
  return item.price || "Scoped quote";
}

export function getTierPriceMinor(tier: BundledTier, billingCycle: "monthly" | "yearly"): number {
  if (billingCycle === "yearly") {
    return Math.round(tier.monthlyMinorBDT * 12 * 0.8);
  }
  return tier.monthlyMinorBDT;
}

export function getTierMonthlyEquivalent(tier: BundledTier, billingCycle: "monthly" | "yearly"): number {
  if (billingCycle === "yearly") {
    return Math.round(tier.monthlyMinorBDT * 0.8);
  }
  return tier.monthlyMinorBDT;
}

export function recommendPlanFit(
  fitSetup: "no-site" | "existing-site" | "custom-erp",
  fitPriority: "launch" | "teams" | "executive",
  fitVolume: "early" | "growing" | "scaling",
  bundles: BundledTier[]
) {
  let tierId = "Growth";
  let servicePick = "Payments & Delivery Integration";
  let reason =
    "Your business benefits from unified stock control, 7-department budgets, and ready connectors without paying for enterprise overhead yet.";

  if (fitSetup === "custom-erp" || fitVolume === "scaling") {
    tierId = "Enterprise";
    servicePick = fitSetup === "custom-erp" ? "ERP & System Integration" : "Full Accounting (Advanced)";
    reason =
      "With multi-branch operations or high monthly order volume, Enterprise unlocks unlimited entities, custom ERP/API wiring, full accounting books, and a dedicated enablement lead.";
  } else if (fitPriority === "executive" || fitSetup === "existing-site") {
    tierId = "Professional";
    servicePick = fitSetup === "existing-site" ? "Payments & Delivery Integration" : "Business Growth Plan";
    reason =
      fitSetup === "existing-site"
        ? "Because you already run an external website, Professional gives you Layer 3 channel connectors, outgoing HMAC webhooks, 3-way payment/courier settlement checks, and the Owner Executive Cockpit."
        : "Professional gives leadership complete net margin visibility, priority alert monitoring, 5 storefronts, and Layer 3 connectors with outgoing webhooks.";
  } else if (fitVolume === "early" && fitPriority === "launch" && fitSetup === "no-site") {
    tierId = "Starter";
    servicePick = "Brand & Logo Design";
    reason =
      "You are launching fresh and need a fast, dependable storefront, stock tracking, and hosted invoicing in BDT & USD without complex department overhead.";
  }

  const tierObj = bundles.find((b) => b.id === tierId) || bundles[1] || bundles[0];
  return { tier: tierObj, servicePick, reason };
}

export function useSolutionsConfig() {
  const cached = getCachedData<Partial<SolutionsCatalogData>>("/api/solutions");
  const [saas, setSaas] = useState<CatalogModule[]>(() =>
    Array.isArray(cached?.saas) && cached.saas.length >= 8 ? cached.saas : ALL_8_SAAS_FALLBACK
  );
  const [custom, setCustom] = useState<CatalogModule[]>(() =>
    Array.isArray(cached?.custom) && cached.custom.length >= 14 ? cached.custom : ALL_14_SERVICES_FALLBACK
  );
  const [bundles, setBundles] = useState<BundledTier[]>(() =>
    Array.isArray(cached?.bundles) && cached.bundles.length >= 4 ? cached.bundles : FALLBACK_BUNDLES
  );
  const [loading, setLoading] = useState<boolean>(() => !cached);

  useEffect(() => {
    const apply = (res: Partial<SolutionsCatalogData>) => {
      if (Array.isArray(res?.saas) && res.saas.length) setSaas(res.saas);
      if (Array.isArray(res?.custom) && res.custom.length) setCustom(res.custom);
      if (Array.isArray(res?.bundles) && res.bundles.length) setBundles(res.bundles);
    };
    cachedApi<Partial<SolutionsCatalogData>>("/api/solutions", {
      ttlMs: 300_000,
      onUpdate: apply
    })
      .then(apply)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { saas, custom, bundles, loading };
}
