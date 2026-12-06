// Shared business catalog, multi-currency conversion rates, departments, glossary & tour data
// Derived from NineCube Digital Blueprint + Prototype B (v2)

export const CURRENCIES = {
  BDT: { code: "BDT", symbol: "৳", name: "Bangladeshi Taka", decimals: 0, rateFromBDT: 1 },
  USD: { code: "USD", symbol: "$", name: "US Dollar", decimals: 2, rateFromBDT: 1 / 120 },
  AED: { code: "AED", symbol: "AED ", name: "UAE Dirham", decimals: 2, rateFromBDT: 3.67 / 120 },
  GBP: { code: "GBP", symbol: "£", name: "British Pound", decimals: 2, rateFromBDT: 0.79 / 120 },
  EUR: { code: "EUR", symbol: "€", name: "Euro", decimals: 2, rateFromBDT: 0.92 / 120 },
  SGD: { code: "SGD", symbol: "S$", name: "Singapore Dollar", decimals: 2, rateFromBDT: 1.34 / 120 }
};

export const BUNDLED_TIERS = [
  {
    id: "Starter",
    name: "Starter",
    tagline: "Single-storefront launch + core recordable ledger",
    monthlyMinorBDT: 5000,
    limits: "1 storefront · 100 SKUs · 3 staff seats · BDT/USD checkout",
    includes: ["Online Shop", "Stock Tracker", "Sales & Orders Tracker", "Billing & Invoices"]
  },
  {
    id: "Growth",
    name: "Growth",
    tagline: "Multi-channel ops + 7-department budgets + courier sync",
    monthlyMinorBDT: 12500,
    limits: "2 storefronts · 1,000 SKUs · 10 staff seats · Steadfast + WooCommerce",
    includes: ["Everything in Starter", "Teams & Budgets (7 depts)", "Customer Help Desk", "Layer 3 Connectors (2)"]
  },
  {
    id: "Professional",
    name: "Professional",
    tagline: "Full Layer 4 CMP Executive Cockpit + multi-currency",
    monthlyMinorBDT: 24000,
    limits: "5 storefronts · 10,000 SKUs · Unlimited staff · 6 currencies",
    includes: ["Everything in Growth", "Layer 4 Dark CMP Cockpit", "3-Way Settlement Reconciliation", "Merchant Club Included"]
  },
  {
    id: "Enterprise",
    name: "Enterprise",
    tagline: "Custom ERP/POS integrations + dedicated enablement",
    monthlyMinorBDT: 48000,
    limits: "Unlimited entities · Dedicated SLA · Custom APIs & training",
    includes: ["Everything in Professional", "Custom ERP & Automation", "Full Accounting Books", "Dedicated Enablement Lead"]
  }
];

export const SAAS_MODULES = [
  {
    id: "store", cat: "sell", name: "Online Shop", alt: "E-commerce Store Platform",
    type: "Selling", priceBDT: 5000, unit: "/month", model: "Monthly subscription",
    desc: "Your own multi-currency online shop. Customers browse, order and pay, and you manage everything from one ledger.",
    who: "Shops, fashion brands and cross-border merchants selling online.",
    features: ["Multi-currency SSR storefront", "Organised products & SKUs", "Atomic stock-locked checkout", "Customer order history", "Sales & channel summary"],
    plans: [
      { name: "Starter", price: 5000, features: ["Up to 100 products", "Hosted SSR shop", "Basic order tracking", "Sales summary", "Email support"] },
      { name: "Growth", price: 9500, features: ["Up to 1,000 products", "Custom storefront theme", "Offers and discounts", "Customer records", "Priority support"] },
      { name: "Business", price: 15000, features: ["Very large product list", "Unlimited team members", "Detailed CMP reports", "Custom workflow setup", "Priority setup help"] }
    ],
    note: "Bundled inside Starter–Enterprise plans or selectable as a standalone module."
  },
  {
    id: "website", cat: "sell", name: "Business Website", alt: "Hosted Business Website",
    type: "Website", priceBDT: 2500, unit: "/month", model: "Monthly subscription",
    desc: "A fast, credible website that explains your offer, builds trust and captures qualified enquiries.",
    who: "Businesses that want international digital credibility without a long agency cycle.",
    features: ["Managed fast hosting", "Mobile-first responsive layout", "Company & service pages", "CRM-routed enquiry form", "Visitor & conversion report"],
    note: "Need custom architecture? See Custom-Built Website or Shop under Done-For-You Services."
  },
  {
    id: "inventory", cat: "stock", name: "Stock Tracker", alt: "Inventory Management",
    type: "Stock", priceBDT: 3000, unit: "/month", model: "Monthly subscription",
    desc: "Append-only stock ledger that locks inventory on checkout and alerts you before SKUs run out.",
    who: "Retailers, wholesalers and manufacturers managing physical inventory.",
    features: ["SKU & reorder thresholds", "Append-only stock movement ledger", "Low-stock anomaly alerts", "Stock valuation", "RTO return QC write-offs"],
    note: "Multi-warehouse transfers supported in Growth and above."
  },
  {
    id: "crm", cat: "customers", name: "Customer List & Follow-ups", alt: "CRM",
    type: "Customers", priceBDT: 2500, unit: "/month", model: "Monthly subscription",
    desc: "Keep every buyer, repeat order and follow-up reminder in one searchable directory.",
    who: "Sales teams and B2B/B2C brands focused on repeat revenue.",
    features: ["Customer profiles", "Enquiry history", "Follow-up reminders", "Cohort retention view", "Account notes"],
    note: "Included in Growth and Professional bundles."
  },
  {
    id: "orders", cat: "sell", name: "Sales & Orders Tracker", alt: "Orders & Sales Management",
    type: "Selling", priceBDT: 2000, unit: "/month", model: "Monthly subscription",
    desc: "Track every order from checkout to packing slip, courier booking and final settlement.",
    who: "Retail, wholesale and food/service operations.",
    features: ["Order status pipeline", "1-click Steadfast parcel booking", "Daily sales summary", "Returns & RTO tracking", "Formula-safe CSV export"],
    note: "Syncs seamlessly with WooCommerce via CCE v1."
  },
  {
    id: "businesscore", cat: "team", name: "Team & Task Manager", alt: "Business Management Core",
    type: "Team", priceBDT: 4500, unit: "/month", model: "Monthly subscription",
    desc: "Run all 7 departments with clear budgets, projects, KPI targets and executive instructions.",
    who: "Founders who want accountable teams without chasing spreadsheets.",
    features: ["7 department workspaces", "Budget vs. spent controls", "Direction-aware KPI tracking", "Role-based access (5 roles)", "Executive instruction feed"],
    note: "Pairs directly with Layer 4 Owner's Dashboard (CMP)."
  },
  {
    id: "support", cat: "customers", name: "Customer Help Desk", alt: "Customer Support Desk",
    type: "Customers", priceBDT: 2000, unit: "/month", model: "Monthly subscription",
    desc: "Keep every customer question, return request and complaint tracked until resolved.",
    who: "Merchants handling high inquiry volume across web and social.",
    features: ["Ticket queue & status", "Order-linked context", "Staff assignment", "Resolution audit trail", "First-reply SLA tracking"],
    note: "WhatsApp/Messenger connectors scoped in Growth+."
  },
  {
    id: "reports", cat: "money", name: "Owner's Dashboard (CMP)", alt: "Reporting & Executive Cockpit",
    type: "Reports", priceBDT: 2500, unit: "/month", model: "Monthly subscription",
    desc: "Layer 4 executive intelligence: consolidated revenue, channel share, 12-week trend and Needs Attention alerts.",
    who: "Owners and MDs accountable for margins, stockouts and delivery SLAs.",
    features: ["Multi-currency KPI overview", "12-week revenue trend", "Needs Attention anomaly engine", "3-way settlement check", "Immutable audit log viewer"],
    note: "Live SQL aggregation across all modules and Layer 3 connectors."
  }
];

export const CUSTOM_SERVICES = [
  { id: "strategy", cat: "grow", name: "Business Growth Plan", alt: "Strategy & Digital Roadmap", model: "One-time project", price: "Request a quote", desc: "A clear, step-by-step operational and digital commerce roadmap tailored to your margins.", features: ["Operational diagnostic", "Market & channel sizing", "90-day rollout plan", "Tool & integration spec"] },
  { id: "brand", cat: "grow", name: "Brand & Logo Design", alt: "Brand Strategy & Identity", model: "One-time project", price: "From ৳20,000", desc: "A cohesive visual identity, logo mark, typography and packaging direction built to travel internationally.", features: ["Brand positioning", "Vector logo & palette", "Brand guidelines", "Launch asset kit"] },
  { id: "catalogue", cat: "sell", name: "Product Photos & Descriptions", alt: "Product Catalogue & Content", model: "Project or monthly", price: "Request a quote", desc: "Clean studio photography, SKU taxonomy and conversion-focused descriptions ready for checkout.", features: ["SKU structure", "Copywriting", "Visual direction", "Storefront upload"] },
  { id: "marketing", cat: "grow", name: "Online Ads & Campaigns", alt: "Digital Marketing", model: "Monthly service", price: "From ৳10,000/month", desc: "Targeted Meta, Google and TikTok acquisition campaigns tracked against real ROAS.", features: ["Campaign architecture", "Creative production", "Attribution tracking", "Monthly ROAS review"], note: "Ad spend billed directly to your ad accounts." },
  { id: "social", cat: "grow", name: "Social Media Handling", alt: "Social Media Management", model: "Monthly service", price: "Request a quote", desc: "Consistent editorial calendar, design and publishing for brand authority.", features: ["Content calendar", "Post & reel design", "Publishing schedule", "Monthly engagement report"] },
  { id: "seo", cat: "grow", name: "SEO & Google Visibility", alt: "SEO & Website Growth", model: "Project or monthly", price: "Request a quote", desc: "Technical SEO, structured product schema and local/international search visibility.", features: ["Technical audit", "Keyword architecture", "On-page optimization", "Ranking telemetry"] },
  { id: "marketplace", cat: "sell", name: "Online Marketplace Setup", alt: "Marketplace Setup & Management", model: "Setup + monthly", price: "Request a quote", desc: "Launch and sync catalogues across regional and global marketplaces.", features: ["Readiness check", "Catalogue onboarding", "Order routing", "Ongoing account ops"] },
  { id: "integration", cat: "sell", name: "Payments & Delivery Integration", alt: "Payment & Delivery Integration", model: "Setup project", price: "Request a quote", desc: "Connect Stripe, SSLCommerz, bKash, Steadfast, DHL or existing WooCommerce stores.", features: ["Gateway onboarding", "Webhook signing", "Courier automation", "Live IPN testing"], note: "Gateway fees confirmed with provider." },
  { id: "software", cat: "team", name: "Custom Software & Automation", alt: "Custom Software & Workflow Automation", model: "One-time project", price: "Request a quote", desc: "Bespoke automation and internal tools engineered around your exact operational rules.", features: ["Workflow mapping", "System architecture", "Full-stack build", "QA & handover"] },
  { id: "erp", cat: "team", name: "ERP & System Integration", alt: "ERP & Industry System Integration", model: "One-time project", price: "Request a quote", desc: "Unify warehouse, POS, accounting and storefront data through verified Layer 3 pipelines.", features: ["Process mapping", "Schema translation", "CCE v1 pipeline", "Monitoring & SLA"] },
  { id: "training", cat: "team", name: "Staff Training", alt: "Training & Adoption", model: "Workshop or project", price: "Request a quote", desc: "Role-specific hands-on training so sales, warehouse and finance teams adopt the system cleanly.", features: ["Training by RBAC role", "SOP playbooks", "Live drills", "Post-launch check-in"] },
  { id: "consulting", cat: "team", name: "Business Process Consulting", alt: "Business Process Consulting", model: "Consultation or project", price: "Request a quote", desc: "Identify operational bottlenecks, RTO leakage and margin drags with practical fixes.", features: ["Process audit", "Bottleneck isolation", "SOP redesign", "Prioritised action plan"] },
  { id: "customweb", cat: "sell", name: "Custom-Built Website or Shop", alt: "Custom Website / E-commerce Build", model: "One-time project", price: "From ৳20,000", desc: "A tailored storefront or brand flagship designed and engineered beyond standard templates.", features: ["Discovery & brief", "Custom UI/UX build", "Payment & courier wiring", "QA & production cutover"] },
  { id: "accountingpro", cat: "money", name: "Full Accounting (Advanced)", alt: "Advanced Accounting & Finance", model: "Premium", price: "Premium quote", desc: "Double-entry chart of accounts, VAT/tax schedules, bank reconciliation and audited statements.", features: ["Chart of accounts", "Journals & ledgers", "AP/AR controls", "Tax & VAT schedules", "Bank reconciliation", "Financial statements"] }
];

export const DEPARTMENTS_BASE = [
  { id: "sales", name: "Sales", summary: "Finding customers and closing orders", budgetMinor: 250000, baselineSpentMinor: 168000, kpis: [["New qualified leads", 42, 50, false], ["Checkout conversion (%)", 18, 20, false], ["Monthly sales (BDT)", 640000, 700000, false]], related: ["crm", "orders"] },
  { id: "operations", name: "Operations", summary: "Fulfillment speed and courier SLAs", budgetMinor: 300000, baselineSpentMinor: 214000, kpis: [["On-time delivery (%)", 92, 95, false], ["Tasks finished (%)", 76, 85, false], ["Open operational issues", 8, 5, true]], related: ["businesscore", "orders"] },
  { id: "inventory", name: "Stock", summary: "Warehouse counts and reorder health", budgetMinor: 180000, baselineSpentMinor: 126000, kpis: [["Stock count accuracy (%)", 96, 98, false], ["Low-stock SKUs", 8, 4, true], ["Inventory turnover (x/yr)", 4.2, 5, false]], related: ["inventory", "orders"] },
  { id: "finance", name: "Money", summary: "Settlements, expenses and margin", budgetMinor: 150000, baselineSpentMinor: 97000, kpis: [["Expenses recorded (%)", 100, 100, false], ["Invoices collected (%)", 72, 85, false], ["Bank settlement match (%)", 88, 100, false]], related: ["reports", "accountingpro"] },
  { id: "marketing", name: "Marketing", summary: "Campaigns, ROAS and brand reach", budgetMinor: 220000, baselineSpentMinor: 154000, kpis: [["Campaign reach", 82000, 100000, false], ["Customer enquiries", 118, 140, false], ["Cost per enquiry (BDT)", 420, 350, true]], related: ["marketing", "brand"] },
  { id: "support", name: "Customer Help", summary: "Tickets, returns and buyer SLA", budgetMinor: 120000, baselineSpentMinor: 74000, kpis: [["Tickets resolved (%)", 91, 95, false], ["Hours to first reply", 2.4, 2, true], ["Customer satisfaction (%)", 89, 92, false]], related: ["support", "crm"] },
  { id: "team", name: "People", summary: "Staffing, training and accountability", budgetMinor: 160000, baselineSpentMinor: 102000, kpis: [["Training completed (%)", 78, 90, false], ["Staff attendance (%)", 96, 98, false], ["Open job positions", 2, 1, true]], related: ["businesscore", "training"] }
];

export const GLOSSARY = [
  ["Profit", "What remains after subtracting recorded operating expenses from settled sales."],
  ["Net margin", "Percentage of sales kept as profit after team expenses and delivery costs."],
  ["Receivables (Money owed)", "Sent or overdue invoices not yet settled by customers."],
  ["Inventory ledger", "Append-only record of every SKU restock, order lock, and RTO write-off."],
  ["3-way reconciliation", "Matching each order against courier delivery status and payment gateway settlement."],
  ["Minor units", "Storing money as exact integers (e.g. paisa or cents) so multi-currency totals never suffer rounding drift."],
  ["CCE v1 (Layer 3)", "NineCube's Commerce Connector Engine pulling webhooks and 15-minute syncs from WooCommerce, Stripe, SSLCommerz and Steadfast."],
  ["SKU", "Stock Keeping Unit — unique product code used across warehouse, storefront and invoices."],
  ["RTO", "Return to Origin — courier parcel returned undelivered, requiring warehouse QC inspection."],
  ["Audit log", "Immutable timestamped record showing who changed a price, stock count, invoice, or permission."]
];

export const MERCHANT_CLUB_DIRECTORY = [
  { id: "mc-1", name: "Bengal Loom Exports", role: "Manufacturer", country: "Bangladesh", market: "EU & UK Apparel", category: "Textiles & Fashion", verified: true },
  { id: "mc-2", name: "Al-Noor Packaging LLC", role: "Supplier / Wholesaler", country: "UAE (Dubai)", market: "GCC & South Asia", category: "Packaging & Fulfillment", verified: true },
  { id: "mc-3", name: "Chattogram Leather Craft", role: "Manufacturer", country: "Bangladesh", market: "North America & Japan", category: "Leather Goods", verified: true },
  { id: "mc-4", name: "Crescent Cold Chain", role: "Distributor / Logistics", country: "Bangladesh", market: "Domestic & Cross-Border", category: "Food & Healthcare Logistics", verified: true },
  { id: "mc-5", name: "Veritas Trade Advisory", role: "Service Provider", country: "Singapore", market: "ASEAN & MENA", category: "Customs & Cross-Border Tax", verified: true },
  { id: "mc-6", name: "Dhaka Thread & Co.", role: "Importer / Exporter", country: "Bangladesh", market: "South Asia & Middle East", category: "Fashion & Lifestyle", verified: true }
];

export const BUSINESS_TYPES = [
  "Retail / E-commerce",
  "Fashion / Lifestyle",
  "Wholesale / Distribution",
  "Food / Restaurant",
  "Healthcare",
  "Professional Services",
  "Manufacturing",
  "Startup / Other"
];
