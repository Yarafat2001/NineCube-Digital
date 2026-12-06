import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Building2,
  Calculator,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Code,
  Compass,
  CreditCard,
  Globe2,
  GraduationCap,
  LifeBuoy,
  Megaphone,
  Menu,
  Package,
  Palette,
  Plug,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  User,
  Users,
  X
} from "lucide-react";
import { api, CURRENCIES, CurrencyCode, formatMoney } from "../lib/api";
import { CubeMark } from "./CubeMark";

const PUBLIC_NAV_ITEMS = [
  { id: "solutions", label: "Solutions" },
  { id: "platform", label: "Platform" },
  { id: "demo", label: "Live demo" },
  { id: "club", label: "Merchant Club" },
  { id: "plans", label: "Plans" }
] as const;

const LAYER_CONTENT = {
  ops: {
    label: "Layer 1 · Operations",
    title: "Run the day-to-day",
    description: "Storefront, atomic stock ledger, orders, invoices, seven department budgets and the help desk — one recordable operating core.",
    points: ["Atomic stock locks", "Hosted invoice links", "7 department budgets", "5-role RBAC"]
  },
  connectors: {
    label: "Layer 3 · Connectors",
    title: "Connect what you already run",
    description: "Connect WooCommerce, Stripe, SSLCommerz and Steadfast with signed webhooks and 15-minute syncs — without a risky migration.",
    points: ["Signed webhook ingestion", "15-minute scheduled sync", "AES-256-GCM token vault", "Idempotent dedup"]
  },
  cmp: {
    label: "Layer 4 · Executive CMP",
    title: "See and audit the whole business",
    description: "Consolidate revenue, orders, AOV, channel share, the 12-week trend, net margin and reconciliation alerts.",
    points: ["12-week revenue trend", "3-way settlement check", "Needs Attention alerts", "Immutable audit log"]
  }
} as const;

const PILLARS = [
  {
    icon: Store,
    metric: "8 modules",
    title: "Ready-made SaaS",
    description: "Storefront, website, stock, CRM, orders, teams, help desk and the owner’s dashboard — live on day one."
  },
  {
    icon: Palette,
    metric: "14 offerings",
    title: "Done-for-you services",
    description: "Branding, photography, ads, SEO, payments, couriers, custom builds, ERP integration, training and accounting."
  },
  {
    icon: Calculator,
    metric: "4 layers",
    title: "Unified workspace + CMP",
    description: "Operations, connectors and the executive cockpit reconcile every number, with a recordable ledger underneath."
  },
  {
    icon: Globe2,
    metric: "Merchant Club",
    title: "A verified B2B network",
    description: "A directory of manufacturers, suppliers, distributors and service providers across six regions."
  }
] as const;

const BUSINESS_TYPES = [
  "Retail / E-commerce",
  "Fashion / Lifestyle",
  "Wholesale / Distribution",
  "Food / Restaurant",
  "Healthcare",
  "Professional Services",
  "Manufacturing",
  "Startup / Other"
];

const SAAS_MODULES = [
  {
    name: "Online Shop",
    category: "Selling",
    icon: ShoppingBag,
    description: "Your own multi-currency storefront. Customers browse, order and pay, and you manage everything from one ledger.",
    features: ["Multi-currency SSR storefront", "Atomic stock-locked checkout", "Customer order history"]
  },
  {
    name: "Business Website",
    category: "Website",
    icon: Globe2,
    description: "A fast, credible website that explains your offer, builds trust and captures qualified enquiries.",
    features: ["Managed fast hosting", "Mobile-first layout", "CRM-routed enquiries"]
  },
  {
    name: "Stock Tracker",
    category: "Stock",
    icon: Package,
    description: "An append-only stock ledger that locks inventory on checkout and flags SKUs before they run out.",
    features: ["SKU & reorder thresholds", "Append-only movement ledger", "Low-stock alerts"]
  },
  {
    name: "Customer List & Follow-ups",
    category: "Customers",
    icon: Users,
    description: "Keep every buyer, repeat order and follow-up reminder in one searchable directory.",
    features: ["Customer profiles", "Enquiry history", "Cohort retention view"]
  },
  {
    name: "Sales & Orders Tracker",
    category: "Selling",
    icon: ClipboardList,
    description: "Track every order from checkout to packing slip, courier booking and final settlement.",
    features: ["Order status pipeline", "Order-to-invoice links", "Courier booking"]
  },
  {
    name: "Team & Task Manager",
    category: "Team",
    icon: Building2,
    description: "Run seven departments with clear budgets, projects, KPI targets and executive instructions.",
    features: ["7 department workspaces", "Task ownership", "KPI tracking"]
  },
  {
    name: "Customer Help Desk",
    category: "Customers",
    icon: LifeBuoy,
    description: "Keep every customer question, return request and complaint tracked until it is resolved.",
    features: ["Ticket queue & status", "Customer history", "Return tracking"]
  },
  {
    name: "Owner’s Dashboard (CMP)",
    category: "Reports",
    icon: Calculator,
    description: "Layer 4 executive intelligence: consolidated revenue, channel share, trends and Needs Attention alerts.",
    features: ["Multi-currency KPI overview", "3-way reconciliation", "Immutable audit logs"]
  }
] as const;

const SERVICE_OFFERINGS = [
  { name: "Business Growth Plan", category: "Strategy", icon: Compass, description: "A tailored operational and digital commerce roadmap, with a clear path from diagnosis to rollout.", features: ["Operational diagnostic", "Market & channel sizing", "90-day rollout plan"] },
  { name: "Brand & Logo Design", category: "Brand", icon: Palette, description: "A cohesive visual identity, logo mark, typography and packaging direction built to travel internationally.", features: ["Brand positioning", "Vector logo & palette", "Brand guidelines"] },
  { name: "Product Photos & Descriptions", category: "Content", icon: Camera, description: "Studio photography, SKU taxonomy and conversion-focused descriptions ready for checkout.", features: ["SKU structure", "Copywriting", "Storefront upload"] },
  { name: "Online Ads & Campaigns", category: "Growth", icon: Megaphone, description: "Targeted Meta, Google and TikTok campaigns measured against real return on ad spend.", features: ["Campaign architecture", "Creative production", "Monthly ROAS review"] },
  { name: "Social Media Handling", category: "Growth", icon: Users, description: "A consistent editorial calendar, design and publishing rhythm that builds brand authority.", features: ["Content calendar", "Post & reel design", "Engagement reporting"] },
  { name: "SEO & Google Visibility", category: "Growth", icon: Search, description: "Technical SEO, structured product data and local or international search visibility.", features: ["Technical audit", "On-page optimization", "Ranking telemetry"] },
  { name: "Online Marketplace Setup", category: "Selling", icon: Store, description: "Launch and synchronize catalogues across regional and global marketplaces.", features: ["Readiness check", "Catalogue onboarding", "Order routing"] },
  { name: "Payments & Delivery Integration", category: "Integrations", icon: CreditCard, description: "Connect payment gateways, courier providers and existing WooCommerce stores.", features: ["Gateway onboarding", "Signed webhooks", "Courier automation"] },
  { name: "Custom Software & Automation", category: "Automation", icon: Code, description: "Bespoke automation and internal tools engineered around your operational rules.", features: ["Workflow mapping", "Full-stack build", "QA & handover"] },
  { name: "ERP & System Integration", category: "Integrations", icon: Plug, description: "Unify warehouse, POS, accounting and storefront data through verified pipelines.", features: ["Process mapping", "Schema translation", "Monitoring & SLA"] },
  { name: "Staff Training", category: "Team", icon: GraduationCap, description: "Role-specific hands-on training so sales, warehouse and finance teams adopt the system cleanly.", features: ["Role-based sessions", "SOP playbooks", "Post-launch check-in"] },
  { name: "Business Process Consulting", category: "Strategy", icon: BookOpen, description: "Identify operational bottlenecks, return leakage and margin drags with practical fixes.", features: ["Process audit", "SOP redesign", "Prioritised action plan"] },
  { name: "Custom-Built Website or Shop", category: "Selling", icon: ShoppingBag, description: "A tailored storefront or brand flagship beyond standard templates, built around your brief.", features: ["Discovery & brief", "Custom UI/UX build", "Production cutover"] },
  { name: "Full Accounting (Advanced)", category: "Money", icon: Calculator, description: "Advanced accounting with chart of accounts, tax schedules, bank reconciliation and statements.", features: ["Journals & ledgers", "AP/AR controls", "Financial statements"] }
] as const;

const LAYER_PREVIEWS = {
  ops: {
    layer: "layer 1",
    status: "Recordable",
    rows: [
      { title: "Order NC-1023 · Amina Chowdhury", detail: "Steadfast Parcel #SF-882495 · Chattogram route", badge: "Shipped", tone: "orange" },
      { title: "INV-1002 · Dhaka Fashion Hub", detail: "Hosted payment link · Stripe / SSLCommerz / bank", amount: 70000 },
      { title: "DT-103 · Crossbody Messenger", detail: "7 units left · reorder point 10 · replenishment flagged", badge: "Low stock", tone: "orange" }
    ],
    notice: "Stock lock released after checkout; every movement written to the append-only inventory ledger.",
    audit: "Every transition writes an immutable record to audit_logs"
  },
  connectors: {
    layer: "layer 3",
    status: "Connected",
    rows: [
      { title: "WooCommerce · Order sync", detail: "Scheduled sync completed · 15-minute window", badge: "Synced", tone: "green" },
      { title: "Stripe · Payment event", detail: "Signed webhook accepted · duplicate event ignored", badge: "Verified", tone: "green" },
      { title: "Steadfast · Shipment update", detail: "Tracking event matched to order NC-1023", badge: "Current", tone: "orange" }
    ],
    notice: "Signed events and scheduled syncs keep connected systems aligned without duplicate records.",
    audit: "Connector runs retain their source, status and sync history"
  },
  cmp: {
    layer: "layer 4",
    status: "Recordable",
    rows: [
      { title: "Revenue · 30 days", detail: "12-week trend · all connected channels", amount: 4812400 },
      { title: "Settlement check", detail: "Gateway, invoice and bank records", badge: "Matched", tone: "green" },
      { title: "Crossbody Messenger", detail: "7 units left · reorder point 10", badge: "Review", tone: "orange" }
    ],
    notice: "Revenue, settlement and stock signals come together for executive review.",
    audit: "Each view links to source records and the immutable audit log"
  }
} as const;

const PLANS = [
  {
    name: "Starter",
    price: 5000,
    limits: "1 storefront · 100 SKUs · 3 staff seats · BDT/USD checkout",
    tagline: "Single-storefront launch + core recordable ledger",
    includes: ["Online Shop", "Stock Tracker", "Sales & Orders Tracker", "Billing & Invoices"]
  },
  {
    name: "Growth",
    price: 12500,
    limits: "2 storefronts · 1,000 SKUs · 10 staff seats · Steadfast + WooCommerce",
    tagline: "Multi-channel ops + 7-department budgets + courier sync",
    includes: ["Everything in Starter", "Teams & Budgets (7 depts)", "Customer Help Desk", "Layer 3 Connectors (2)"]
  },
  {
    name: "Professional",
    price: 24000,
    limits: "5 storefronts · 10,000 SKUs · Unlimited staff · 6 currencies",
    tagline: "Full Layer 4 CMP Executive Cockpit + multi-currency",
    includes: ["Everything in Growth", "Layer 4 Dark CMP Cockpit", "3-Way Settlement Reconciliation", "Merchant Club included"]
  },
  {
    name: "Enterprise",
    price: 48000,
    limits: "Unlimited entities · Dedicated SLA · Custom APIs & training",
    tagline: "Custom ERP/POS integrations + dedicated enablement",
    includes: ["Everything in Professional", "Custom ERP & Automation", "Full Accounting Books", "Dedicated Enablement Lead"]
  }
];

/* ------------------------------------------------------------------ */
/* PublicLanding component                                              */
/* ------------------------------------------------------------------ */

export function PublicLanding({
  onGoLogin,
  onTrySandbox,
  onToast
}: {
  onGoLogin: () => void;
  onTrySandbox: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [currency, setCurrency] = useState<CurrencyCode>("BDT");
  const [activeLayer, setActiveLayer] = useState<"ops" | "connectors" | "cmp">("ops");
  const [capTab, setCapTab] = useState<"saas" | "services">("saas");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [contactDone, setContactDone] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    businessName: "",
    planTier: "Growth",
    notes: ""
  });
  const [activeNav, setActiveNav] = useState("");

  useEffect(() => {
    const sections = PUBLIC_NAV_ITEMS
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => section !== null);
    let frame = 0;
    const syncActiveSection = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const headerBottom = document.querySelector(".nc-landing header")?.getBoundingClientRect().bottom ?? 0;
        const activationLine = Math.max(120, headerBottom + 12);
        let activeSection: HTMLElement | null = null;
        let activeTop = Number.NEGATIVE_INFINITY;

        for (const section of sections) {
          const top = section.getBoundingClientRect().top;
          if (top <= activationLine && top > activeTop) {
            activeSection = section;
            activeTop = top;
          }
        }

        setActiveNav(activeSection?.id ?? "");
      });
    };
    const initialTarget = sections.find((section) => section.id === window.location.hash.slice(1));
    const scrollFrame = initialTarget
      ? requestAnimationFrame(() => initialTarget.scrollIntoView({ block: "start" }))
      : 0;

    syncActiveSection();
    window.addEventListener("scroll", syncActiveSection, { passive: true });
    window.addEventListener("resize", syncActiveSection);
    window.addEventListener("hashchange", syncActiveSection);
    return () => {
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", syncActiveSection);
      window.removeEventListener("resize", syncActiveSection);
      window.removeEventListener("hashchange", syncActiveSection);
    };
  }, []);

  async function submitContact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await api<{ referenceId: string; message: string }>("/api/contact", {
        method: "POST",
        body: JSON.stringify(form)
      });
      setContactDone(result.referenceId);
      onToast(result.message);
      setForm({ name: "", email: "", phone: "", businessName: "", planTier: "Growth", notes: "" });
    } catch (error) {
      onToast(error instanceof Error ? error.message : "Could not submit the walkthrough request.");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedLayer = LAYER_CONTENT[activeLayer];

  return (
    <div className="nc-landing min-h-screen bg-[#F3F0EA] text-[#1E1B1C]">
      <div className="bg-[#141112] text-[#EFE9DE]">
        <div className="mx-auto flex nc-container items-center justify-between gap-4 px-5 py-2 nc-text-xs tracking-[0.01em] lg:px-8">
          <p className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-[#F59626]" strokeWidth={1.6} />
            Now onboarding founding brands — book a 45-minute walkthrough
          </p>
          <div className="hidden items-center gap-5 text-[#B5AEA7] sm:flex">
            <span>24-hour sandbox</span>
            <span className="h-3 w-px bg-white/15" />
            <span>6 currencies</span>
            <span className="h-3 w-px bg-white/15" />
            <span>5-role RBAC</span>
          </div>
        </div>
      </div>

      <header className="nc-glass-light sticky top-0 z-40 rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex nc-header-row nc-container items-center justify-between gap-4 px-5 lg:px-8">
          <a href="#top" className="flex items-center gap-2 text-[#1E1B1C] no-underline">
            <CubeMark size={28} />
            <span className="flex flex-col leading-none">
              <span className="nc-brand font-semibold tracking-[-0.02em]">NineCube Digital</span>
              <span className="mt-0.5 nc-brand-sub font-medium uppercase tracking-[0.16em] text-[#8E8780]">
                Enablement · CMP · Club
              </span>
            </span>
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-6 nc-nav text-[#55514F] xl:flex">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const active = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={active ? "location" : undefined}
                  onClick={() => setActiveNav(item.id)}
                  className={active ? "nc-transition nc-nav-active" : "nc-transition hover:text-[#1E1B1C]"}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 xl:flex">
            <CurrencyPicker id="nav-currency" value={currency} onChange={setCurrency} />
            <button type="button" onClick={onGoLogin} aria-label="Sign in or switch roles" className="nc-transition nc-icon-btn flex items-center justify-center rounded-lg text-[#55514F] hover:bg-[#EAE5DC]/70 hover:text-[#1E1B1C]">
              <User className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <button type="button" onClick={onGoLogin} className="nc-transition nc-nav-control rounded-lg px-3 nc-btn-label font-medium text-[#55514F] hover:bg-[#EAE5DC]/70 hover:text-[#1E1B1C]">
              Sign in
            </button>
            <a href="#contact" className="nc-neu-accent nc-transition inline-flex nc-nav-control items-center whitespace-nowrap rounded-lg px-4 nc-btn-label font-semibold text-[#1E1B1C]">
              Book a walkthrough
            </a>
          </div>

          <button type="button" aria-label="Toggle menu" aria-expanded={mobileMenu} onClick={() => setMobileMenu(!mobileMenu)} className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E3E0DB] bg-white xl:hidden">
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="border-t border-[#E3E0DB] bg-white px-5 py-4 xl:hidden">
            <div className="flex flex-col gap-1">
              {PUBLIC_NAV_ITEMS.map((item) => {
                const active = activeNav === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={active ? "location" : undefined}
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenu(false);
                    }}
                    className={`flex nc-control-h items-center rounded-lg px-3 nc-body ${
                      active ? "nc-nav-active bg-[#FFF3E3]" : "text-[#55514F] hover:bg-[#F7F5F2]"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <a href="/shop/dhaka-thread" onClick={() => { setMobileMenu(false); }} className="flex nc-control-h items-center nc-body">Open demo storefront</a>
              <div className="my-2 flex items-center gap-2 rounded-lg border border-[#E3E0DB] p-1">
                <span className="pl-2 nc-text-xs text-[#8E8780]">Currency</span>
                <CurrencyPicker id="mobile-currency" value={currency} onChange={setCurrency} />
              </div>
              <button type="button" onClick={onGoLogin} className="mt-1 nc-control-h rounded-lg border border-[#E3E0DB] bg-[#F7F5F2] font-medium">
                Sign in &amp; switch roles
              </button>
              <a href="#contact" onClick={() => { setMobileMenu(false); }} className="flex nc-control-h items-center justify-center rounded-lg bg-[#F59626] font-semibold text-[#1E1B1C]">
                Book a walkthrough
              </a>
            </div>
          </div>
        )}
      </header>

      <section id="top" className="mx-auto nc-container scroll-mt-24 px-5 pb-14 pt-10 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6 xl:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E3E0DB] bg-white/80 px-3 py-1.5 nc-text-xs font-semibold uppercase tracking-[0.14em] text-[#55514F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F59626]" />
              International business enablement · CMP · B2B
            </div>

            <h1 className="font-display nc-h1 mt-5 text-[#1E1B1C]">
              Run the whole business.
              <br />
              <span className="italic text-[#8A5A3B]">Record every number.</span>
            </h1>

            <p className="nc-lead mt-5 max-w-[48ch] text-[#55514F]">
              NineCube unites your storefront, stock ledger, invoices, seven departments and executive cockpit — then connects you to a verified cross-border merchant network. Every sale, settlement and stock movement lands in one auditable ledger.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#contact" className="nc-neu-accent nc-transition nc-btn-press inline-flex nc-control-h-lg items-center justify-center gap-2 rounded-xl px-5 nc-btn-label font-semibold text-[#1E1B1C]">
                Book a walkthrough <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </a>
              <button type="button" onClick={onTrySandbox} className="nc-neu-btn nc-transition nc-btn-press inline-flex nc-control-h-lg items-center justify-center rounded-xl px-5 nc-btn-label font-medium text-[#1E1B1C]">
                Launch 24-hour sandbox
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 nc-body-sm text-[#55514F]">
              <a href="/shop/dhaka-thread" className="inline-flex items-center gap-1 font-medium text-[#A85F00] hover:underline">
                Explore a live storefront <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </a>
              <span className="hidden h-3 w-px bg-[#D9D5D0] sm:block" />
              <span className="flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-[#1E8A5C]" strokeWidth={1.6} /> 5 roles · 6 currencies · zero oversells
              </span>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-[#E3E0DB] pt-6 nc-body-sm sm:grid-cols-4">
              {[
                { k: "8", v: "SaaS modules" },
                { k: "14", v: "Services" },
                { k: "7", v: "Departments" },
                { k: "6", v: "Currencies" }
              ].map((s) => (
                <div key={s.v}>
                  <dt className="font-display nc-stat leading-none text-[#1E1B1C]">{s.k}</dt>
                  <dd className="mt-1 nc-text-xs uppercase tracking-[0.12em] text-[#8E8780]">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-6 xl:col-span-7">
            <div className="relative overflow-hidden rounded-[26px] bg-[#EAE5DC] shadow-[0_30px_70px_-30px_rgba(30,27,28,0.35)]">
              <img src="/images/hero-lifestyle.jpg" alt="A merchant operating a NineCube-powered storefront in Dhaka" className="aspect-[5/6] w-full object-cover object-center sm:aspect-[6/5] lg:aspect-[6/5] lg:max-h-[640px] xl:max-h-[700px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141112]/75 via-[#141112]/10 to-transparent" />

              <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-2 rounded-full bg-white/92 px-3 py-1.5 nc-text-xs font-semibold text-[#1E1B1C] shadow-sm backdrop-blur">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1E8A5C] opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#1E8A5C]" />
                  </span>
                  Live demo tenant · Dhaka Thread &amp; Co.
                </span>
                <span className="rounded-full bg-[#141112]/75 px-3 py-1.5 nc-text-xs font-medium text-[#F3EFEA] backdrop-blur">
                  Verified NineCube storefront
                </span>
              </div>

              <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-[#141112]/88 nc-card-sm text-[#F3EFEA] shadow-lg backdrop-blur">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="nc-eyebrow text-[#F59626]">CMP preview · owner's overview</span>
                  <span className="font-mono-num nc-text-xs text-[#4CC38A]">● Live SQL</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    { label: "Revenue · 30d", value: formatMoney(4812400, currency) },
                    { label: "Orders", value: "3,146" },
                    { label: "Avg order value", value: formatMoney(1529, currency) },
                    { label: "Net margin", value: "26.4%" }
                  ].map((k) => (
                    <div key={k.label} className="nc-neu-dark-card rounded-lg p-2.5">
                      <div className="nc-text-xs text-[#8E8780]">{k.label}</div>
                      <div className="font-mono-num mt-1 nc-body font-medium text-[#F3EFEA]">{k.value}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-3 rounded-lg bg-white/[0.04] px-3 py-2">
                  <span className="nc-text-xs text-[#B5AEA7]">12-week revenue trend</span>
                  <svg viewBox="0 0 220 36" className="h-8 w-[52%]" role="img" aria-label="Twelve week revenue trend">
                    <polyline fill="none" stroke="#F59626" strokeWidth="2" strokeLinejoin="round" points="4,30 24,27 44,26 64,22 84,24 104,18 124,15 144,16 164,10 184,7 204,5 216,2" />
                    <circle cx="216" cy="2" r="2.6" fill="#F59626" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#E3E0DB] bg-white/55">
        <div className="mx-auto flex nc-container flex-col items-center gap-4 px-5 py-5 xl:flex-row xl:justify-between lg:px-8">
          <span className="nc-eyebrow text-[#8E8780]">Payments &amp; logistics partners</span>
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 nc-body-sm font-semibold tracking-[0.06em] text-[#55514F]">
            <span>SSLCOMMERZ</span> <span>STRIPE</span> <span>bKash</span> <span>STEADFAST</span> <span>WOOCOMMERCE</span>
          </div>
        </div>
      </section>

      <section id="solutions" className="mx-auto nc-container nc-section scroll-mt-24 lg:px-8">
          <div className="mx-auto max-w-[780px] text-center">
            <div className="nc-eyebrow text-[#A85F00]">One platform, four pillars</div>
            <h2 className="font-display nc-h2 mt-3">Software, services, intelligence and trade.</h2>
            <p className="mx-auto mt-4 max-w-[70ch] nc-lead text-[#55514F]">
              NineCube is not a storefront-only tool or a collection of disconnected agencies. The four pillars share one recordable ledger, so a sale in the shop becomes a stock movement, an invoice, a department result and an executive metric without re-keying.
            </p>
        </div>
          <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article key={pillar.title} className="nc-neu-card rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3E3] text-[#A85F00]">
                      <Icon className="h-5 w-5" strokeWidth={1.7} />
                    </span>
                    <span className="font-mono-num nc-text-xs font-semibold text-[#A85F00]">{pillar.metric}</span>
                  </div>
                  <h3 className="font-display nc-card-title mt-4 text-[#1E1B1C]">{pillar.title}</h3>
                  <p className="mt-2 nc-body-sm text-[#55514F]">{pillar.description}</p>
                </article>
              );
            })}
          </div>
        <div data-guide-avoid className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <span className="mr-1 nc-eyebrow text-[#8E8780]">Built for</span>
          {BUSINESS_TYPES.map((type) => (
            <span key={type} className="rounded-full border border-[#E3E0DB] bg-white/75 px-3 py-1.5 nc-text-xs font-medium text-[#55514F]">{type}</span>
          ))}
        </div>
      </section>

      <section id="platform" className="mx-auto nc-container nc-section scroll-mt-24 lg:px-8">
        <div>
          <div className="mb-7 max-w-[740px]">
            <div className="nc-eyebrow text-[#A85F00]">Platform · one connected record</div>
            <h2 className="font-display nc-h2 mt-2">A storefront is only the beginning.</h2>
            <p className="mt-3 nc-lead text-[#55514F]">Choose a layer to see how an order moves from checkout to settlement to the executive cockpit — with one source of truth at every stage.</p>
          </div>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)]">
            <div role="group" aria-label="Commerce layers" className="grid content-start gap-3">
              {(["ops", "connectors", "cmp"] as const).map((id) => {
                const layer = LAYER_CONTENT[id];
                const active = activeLayer === id;
                const ExpandIcon = active ? ChevronDown : ChevronRight;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveLayer(id)}
                    className={`rounded-2xl border p-5 text-left transition duration-200 ${
                      active
                        ? "nc-neu-card border-white/90"
                        : "border-[#E3E0DB] bg-white/45 hover:bg-white/75"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="nc-eyebrow text-[#A85F00]">{layer.label}</span>
                      <ExpandIcon className="h-4 w-4 shrink-0 text-[#A85F00]" />
                    </div>
                    <h3 className="mt-2 text-[17px] font-semibold text-[#1E1B1C]">{layer.title}</h3>
                    <p className="mt-1 nc-body-sm text-[#55514F]">{layer.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {layer.points.map((point) => (
                        <span key={point} className="rounded-md bg-[#EAE5DC] px-2 py-1 text-[11px] font-medium text-[#55514F]">
                          {point}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {(() => {
              const preview = LAYER_PREVIEWS[activeLayer];
              return (
                <div aria-live="polite" className="nc-neu-card flex flex-col rounded-2xl p-5 sm:p-7">
                  <div className="flex items-center justify-between gap-3 border-b border-[#E3E0DB] pb-4">
                    <span className="font-mono-num nc-text-xs text-[#55514F]">app.ninecubedigital.online · {preview.layer}</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F5ED] px-2.5 py-1 nc-text-xs font-semibold text-[#1E8A5C]">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#1E8A5C]" />
                      {preview.status}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-3">
                    {preview.rows.map((row) => (
                      <div key={row.title} className="flex items-center justify-between gap-4 rounded-xl border border-[#E3E0DB] bg-[#FAF8F5] p-4">
                        <div className="min-w-0">
                          <h3 className="font-mono-num nc-body-sm font-semibold text-[#1E1B1C]">{row.title}</h3>
                          <p className="mt-1 nc-body-sm text-[#55514F]">{row.detail}</p>
                        </div>
                        {"amount" in row ? (
                          <span className="shrink-0 font-mono-num font-semibold text-[#1E8A5C]">{formatMoney(row.amount, currency)}</span>
                        ) : (
                          <span className={`shrink-0 rounded-md px-2.5 py-1 nc-text-xs font-medium ${
                            row.tone === "green" ? "bg-[#E6F5ED] text-[#1E8A5C]" : "bg-[#FFF3E3] text-[#A85F00]"
                          }`}>{row.badge}</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#BFE8D1] bg-[#E6F5ED] px-3.5 py-3 nc-body-sm text-[#1E8A5C]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{preview.notice}</span>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3E0DB] pt-4">
                    <span className="flex items-center gap-2 nc-body-sm text-[#55514F]">
                      <Check className="h-4 w-4 shrink-0 text-[#A85F00]" />
                      {preview.audit}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={onTrySandbox} className="nc-neu-btn nc-transition min-h-10 rounded-lg px-3 nc-btn-label font-medium text-[#1E1B1C]">
                        Launch 24h sandbox
                      </button>
                      <a href="#contact" className="nc-neu-accent nc-transition inline-flex min-h-10 items-center gap-2 rounded-lg px-3 nc-btn-label font-semibold text-[#1E1B1C]">
                        Book a walkthrough <ArrowRight className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      <section id="demo" className="mx-auto nc-container nc-section scroll-mt-24 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[740px]">
            <div className="nc-eyebrow text-[#A85F00]">Solutions catalogue</div>
            <h2 className="font-display nc-h2 mt-2">Eight modules. Fourteen services.</h2>
            <p className="mt-3 nc-lead text-[#55514F]">
              Start with ready-made modules, bring in NineCube’s team for a done-for-you build, or combine both. Everything lives inside the same workspace and is recorded in the same ledger.
            </p>
          </div>
          <a href="/shop/dhaka-thread" className="nc-neu-btn nc-transition inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg px-4 nc-btn-label font-semibold text-[#1E1B1C] lg:self-auto">
            Open live storefront <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div role="group" aria-label="Solutions catalogue" className="nc-neu-inset inline-flex w-fit gap-1 rounded-xl p-1.5">
            {([
              ["saas", "SaaS modules", "8"],
              ["services", "Done-for-you services", "14"]
            ] as const).map(([id, label, count]) => {
              const active = capTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCapTab(id)}
                  className={`min-h-10 rounded-lg px-4 text-[13px] transition-colors ${
                    active ? "nc-neu-card font-semibold text-[#A85F00]" : "font-medium text-[#55514F] hover:text-[#1E1B1C]"
                  }`}
                >
                  {label} <span className="ml-1 font-mono-num text-[11px]">{count}</span>
                </button>
              );
            })}
          </div>
          <span className="nc-text-xs text-[#8E8780]">One workspace · one auditable record</span>
        </div>

        <div aria-live="polite" className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {(capTab === "saas" ? SAAS_MODULES : SERVICE_OFFERINGS).map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.name} className="nc-neu-card flex flex-col rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3E3] text-[#A85F00]">
                    <Icon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <span className="nc-eyebrow text-[#8E8780]">{item.category}</span>
                </div>
                <h3 className="font-display nc-card-title mt-4 text-[#1E1B1C]">{item.name}</h3>
                <p className="mt-2 flex-1 nc-body-sm text-[#55514F]">{item.description}</p>
                <ul className="mt-4 grid gap-2 border-t border-[#E3E0DB] pt-4 nc-text-xs text-[#55514F]">
                  {item.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E8A5C]" strokeWidth={2} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section id="club" className="scroll-mt-24 bg-[#141112] text-[#F3EFEA]">
        <div className="mx-auto nc-container nc-section px-5 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="nc-eyebrow text-[#F59626]">Pillar 4 · Merchant Club</div>
            <h2 className="font-display nc-h2 mt-2">Trade beyond your own four walls.</h2>
            <p className="nc-lead mt-4 text-[#B5AEA7]">A members-only B2B network connecting verified manufacturers, suppliers, distributors, importers/exporters and service providers — with market intelligence briefs and cross-border sourcing introductions.</p>
            <div className="mt-6 flex flex-wrap items-end gap-6">
              <div>
                <div className="font-mono-num nc-price font-semibold text-[#F3EFEA]">
                  {formatMoney(2500, currency)}
                </div>
                <div className="mt-2 text-[13px] text-[#B5AEA7]">Verified B2B introductions and market intelligence.</div>
              </div>
              <a href="#contact" className="nc-neu-accent nc-transition inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-[13px] font-semibold text-[#1E1B1C]">
                Apply to the Club <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
            {[
              ["Verified network", "Connect with manufacturers, suppliers and distributors."],
              ["Cross-border reach", "Explore trade opportunities across six regions."],
              ["Market intelligence", "Get practical briefs for sourcing and selling."],
              ["Trusted introductions", "Build relationships with verified businesses."]
            ].map(([title, detail]) => (
              <div key={title} className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <Globe2 className="h-4 w-4 text-[#F59626]" />
                <h3 className="mt-2 font-semibold text-[#F3EFEA]">{title}</h3>
                <p className="mt-1 text-[13px] text-[#B5AEA7]">{detail}</p>
              </div>
            ))}
          </div>
          </div>
        </div>
      </section>

      <section id="plans" className="mx-auto nc-container nc-section scroll-mt-24 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[720px]">
            <div className="nc-eyebrow text-[#A85F00]">Plans &amp; pricing</div>
            <h2 className="font-display nc-h2 mt-2">The right operating layer for your next stage.</h2>
            <p className="mt-3 nc-lead text-[#55514F]">Start with the plan that fits today. Add modules and services as your operation grows.</p>
          </div>
          <div className="flex items-center gap-3 self-start rounded-xl border border-[#E3E0DB] bg-white/70 px-3 py-2 md:self-auto">
            <span className="nc-text-xs font-medium text-[#55514F]">Show prices in</span>
            <CurrencyPicker id="plans-currency" value={currency} onChange={setCurrency} />
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              className={`flex flex-col rounded-2xl border p-5 ${
                plan.name === "Professional"
                  ? "border-[#2D2829] bg-[#1C1819] text-[#F3EFEA] shadow-[0_18px_40px_-24px_rgba(20,17,18,0.65)]"
                  : "border-[#E3E0DB] bg-white/80 text-[#1E1B1C]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-[20px] font-semibold">{plan.name}</h3>
                {plan.name === "Professional" && (
                  <span className="rounded-full bg-[#F59626] px-2.5 py-1 nc-text-xs font-semibold text-[#1E1B1C]">Recommended</span>
                )}
              </div>
              <div className={`mt-4 font-mono-num text-[25px] font-semibold ${plan.name === "Professional" ? "text-[#F59626]" : "text-[#A85F00]"}`}>
                {formatMoney(plan.price, currency)}
                <span className={`ml-1 text-[12px] font-medium ${plan.name === "Professional" ? "text-[#B5AEA7]" : "text-[#6B6C6E]"}`}>/mo</span>
              </div>
              <p className={`mt-1 nc-text-xs ${plan.name === "Professional" ? "text-[#B5AEA7]" : "text-[#8E8780]"}`}>Billed monthly · cancel anytime</p>
              <p className={`mt-4 min-h-[3.5rem] nc-body-sm ${plan.name === "Professional" ? "text-[#D4CEC8]" : "text-[#55514F]"}`}>{plan.limits}</p>
              <p className={`mt-3 border-t pt-3 nc-text-xs ${plan.name === "Professional" ? "border-white/10 text-[#D4CEC8]" : "border-[#E3E0DB] text-[#6B6C6E]"}`}>{plan.tagline}</p>
              <ul className={`mt-4 grid flex-1 content-start gap-2.5 border-t pt-4 nc-body-sm ${plan.name === "Professional" ? "border-white/10 text-[#E8E1DB]" : "border-[#E3E0DB] text-[#55514F]"}`}>
                {plan.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 ${plan.name === "Professional" ? "text-[#F59626]" : "text-[#1E8A5C]"}`} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                onClick={() => setForm((current) => ({ ...current, planTier: plan.name }))}
                className={`nc-transition mt-5 inline-flex min-h-11 items-center justify-center rounded-lg px-3 nc-btn-label font-semibold ${
                  plan.name === "Professional"
                    ? "bg-[#F59626] text-[#1E1B1C] hover:bg-[#FFAA43]"
                    : "nc-neu-btn text-[#1E1B1C]"
                }`}
              >
                Request this plan <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </article>
          ))}
        </div>
        <p className="mt-5 nc-text-xs text-[#8E8780]">
          All prices are in BDT per month and converted for display. Merchant Club membership is ৳2,500/month or regional equivalent; included with Professional.
        </p>
      </section>

      <section id="contact" className="scroll-mt-24 bg-[#FAF8F5] text-[#1E1B1C]">
        <div className="mx-auto grid nc-container gap-10 px-5 py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14 lg:px-8 lg:py-16">
          <div>
            <div className="nc-eyebrow text-[#A85F00]">Talk to a NineCube advisor</div>
            <h2 className="font-display nc-h2 mt-2">Let’s map your commerce stack.</h2>
            <p className="mt-4 max-w-[54ch] nc-lead text-[#55514F]">
              Tell us what you want to connect, launch or fix. We’ll shape a practical next step with a clear scope and honest pricing.
            </p>
            <ul className="mt-6 grid gap-3 nc-body-sm text-[#55514F]">
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" /> 45-minute live architecture and pricing walkthrough</li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" /> Connects WooCommerce, SSLCommerz, Stripe and Steadfast</li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" /> Every submission recorded in service_requests and audit_logs</li>
              <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" /> 24-hour sandbox available before you commit</li>
            </ul>
            <div className="mt-7 rounded-xl border border-[#E3E0DB] bg-white/80 p-4">
              <div className="nc-eyebrow text-[#8E8780]">Prefer to talk now?</div>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 nc-body-sm font-medium text-[#1E1B1C]">
                <a className="hover:text-[#A85F00]" href="mailto:hello@ninecubedigital.com">hello@ninecubedigital.com</a>
                <a className="font-mono-num hover:text-[#A85F00]" href="tel:+8809610000000">+880 9610 000 000</a>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-[#E3E0DB] bg-white p-5 shadow-[0_18px_42px_-30px_rgba(30,27,28,0.35)] sm:p-7">
            {contactDone ? (
              <div role="status" aria-live="polite">
                <h3 className="text-[20px] font-semibold">Request received.</h3>
                <p className="mt-2 text-[14px] text-[#55514F]">
                  Reference: <span className="font-mono-num text-[#A85F00]">{contactDone}</span>
                </p>
                <button type="button" onClick={() => setContactDone(null)} className="nc-neu-accent nc-transition mt-5 min-h-11 rounded-lg px-4 font-semibold text-[#1E1B1C]">
                  Send another request
                </button>
              </div>
            ) : (
              <form onSubmit={submitContact} className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-[12px] font-medium text-[#55514F]">
                  Your name
                  <input required minLength={2} autoComplete="name" placeholder="Amina Chowdhury" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="nc-field rounded-lg border border-[#D9D5D0] bg-white text-[#1E1B1C] placeholder:text-[#8E8780]" />
                </label>
                <label className="grid gap-1 text-[12px] font-medium text-[#55514F]">
                  Business name
                  <input required minLength={2} autoComplete="organization" placeholder="Your business" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="nc-field rounded-lg border border-[#D9D5D0] bg-white text-[#1E1B1C] placeholder:text-[#8E8780]" />
                </label>
                <label className="grid gap-1 text-[12px] font-medium text-[#55514F]">
                  Email
                  <input required type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="nc-field rounded-lg border border-[#D9D5D0] bg-white text-[#1E1B1C] placeholder:text-[#8E8780]" />
                </label>
                <label className="grid gap-1 text-[12px] font-medium text-[#55514F]">
                  Phone / WhatsApp
                  <input required minLength={5} autoComplete="tel" placeholder="+880 1711 000000" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="nc-field rounded-lg border border-[#D9D5D0] bg-white text-[#1E1B1C] placeholder:text-[#8E8780]" />
                </label>
                <label className="grid gap-1 text-[12px] font-medium text-[#55514F]">
                  Interested tier
                  <select value={form.planTier} onChange={(e) => setForm({ ...form, planTier: e.target.value })} className="nc-field rounded-lg border border-[#D9D5D0] bg-white text-[#1E1B1C]">
                    {PLANS.map((plan) => <option key={plan.name}>{plan.name}</option>)}
                  </select>
                  <span className="nc-text-xs text-[#8E8780]">Merchant Club applications: choose Professional and note “Merchant Club” below.</span>
                </label>
                <label className="grid gap-1 text-[12px] font-medium text-[#55514F] sm:col-span-2">
                  What do you want to connect, launch or fix?
                  <textarea required minLength={4} rows={4} placeholder="e.g. Connect WooCommerce and Steadfast, add the Layer 4 cockpit, and set up Merchant Club sourcing." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="rounded-lg border border-[#D9D5D0] bg-white px-3 py-2 text-[14px] text-[#1E1B1C] placeholder:text-[#8E8780]" />
                </label>
                <div className="flex flex-col-reverse items-start justify-between gap-3 pt-1 sm:col-span-2 sm:flex-row sm:items-center">
                  <span className="nc-body-sm text-[#55514F]">Zero obligation. Response within one business day.</span>
                  <button type="submit" disabled={submitting} className="nc-neu-accent nc-transition min-h-11 w-full rounded-lg px-4 font-semibold text-[#1E1B1C] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                    {submitting ? "Sending request..." : "Submit walkthrough request"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
      <footer className="border-t border-white/10 bg-[#141112] text-[#F3EFEA]">
        <div className="mx-auto grid nc-container gap-9 px-5 py-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] lg:gap-8 lg:px-8 lg:py-10">
          <div>
            <a href="#top" className="inline-flex items-center gap-2 text-[#F3EFEA] no-underline">
              <CubeMark size={30} />
              <span className="flex flex-col leading-none">
                <span className="nc-brand font-semibold tracking-[-0.02em]">NineCube Digital</span>
                <span className="mt-1 nc-brand-sub font-medium uppercase tracking-[0.16em] text-[#B5AEA7]">Enablement · CMP · Club</span>
              </span>
            </a>
            <p className="mt-3 max-w-[42ch] nc-body-sm text-[#B5AEA7]">
              International business enablement, a 4-layer Commerce Management Platform, and a verified B2B Merchant Club across six regions.
            </p>
            <form action="mailto:hello@ninecubedigital.com" method="post" encType="text/plain" className="mt-4 flex max-w-[340px] gap-1.5">
              <label htmlFor="operator-brief-email" className="sr-only">Email for operator briefs</label>
              <input id="operator-brief-email" name="Email" type="email" required placeholder="Email for operator briefs" className="nc-field-sm min-w-0 flex-1 rounded-lg border border-white/10 bg-[#211C1D] text-[#F3EFEA] placeholder:text-[#8E8780]" />
              <button type="submit" aria-label="Request operator briefs by email" className="nc-neu-accent nc-transition inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#1E1B1C]">
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
          <div>
            <h2 className="nc-eyebrow text-[#F59626]">Solutions</h2>
            <nav aria-label="Solutions footer navigation" className="mt-3 grid gap-2 nc-body-sm text-[#D4CEC8]">
              <a className="hover:text-[#F59626]" href="#demo">8 SaaS modules</a>
              <a className="hover:text-[#F59626]" href="#demo">14 done-for-you services</a>
              <a className="hover:text-[#F59626]" href="#platform">4-layer CMP</a>
              <a className="hover:text-[#F59626]" href="#plans">Bundled plans</a>
            </nav>
          </div>
          <div>
            <h2 className="nc-eyebrow text-[#F59626]">Platform</h2>
            <nav aria-label="Platform footer navigation" className="mt-3 grid gap-2 nc-body-sm text-[#D4CEC8]">
              <a className="hover:text-[#F59626]" href="#platform">Commerce flow</a>
              <a className="hover:text-[#F59626]" href="#platform">Layer 3 connectors</a>
              <a className="hover:text-[#F59626]" href="#platform">5-role RBAC gate</a>
              <a className="hover:text-[#F59626]" href="#platform">24-hour sandbox</a>
            </nav>
          </div>
          <div>
            <h2 className="nc-eyebrow text-[#F59626]">Network</h2>
            <nav aria-label="Network footer navigation" className="mt-3 grid gap-2 nc-body-sm text-[#D4CEC8]">
              <a className="hover:text-[#F59626]" href="#club">Merchant Club</a>
              <a className="hover:text-[#F59626]" href="/shop/dhaka-thread">Live demo storefront</a>
              <a className="hover:text-[#F59626]" href="/shop/dhaka-thread">Open the shop</a>
              <a className="hover:text-[#F59626]" href="#contact">Book a walkthrough</a>
            </nav>
          </div>
          <div>
            <h2 className="nc-eyebrow text-[#F59626]">Markets</h2>
            <p className="mt-3 nc-body-sm text-[#D4CEC8]">Bangladesh · UAE / GCC · South Asia · Europe · North America · Singapore</p>
            <p className="mt-2 font-mono-num nc-text-xs font-semibold tracking-[0.03em] text-[#F59626]">BDT · USD · AED · GBP · EUR · SGD</p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex nc-container flex-col gap-3 px-5 py-4 nc-text-xs text-[#8E8780] sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <span>© {new Date().getFullYear()} NineCube Digital. All rights reserved.</span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Privacy</span>
              <span>Terms</span>
              <span>Shipping &amp; returns</span>
              <span className="inline-flex items-center gap-1 text-[#4CC38A]"><Check className="h-3.5 w-3.5" /> Secure checkout</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function CurrencyPicker({
  id,
  value,
  onChange
}: {
  id: string;
  value: CurrencyCode;
  onChange: (currency: CurrencyCode) => void;
}) {
  return (
    <>
      <label htmlFor={id} className="sr-only">Display currency</label>
      <select
        id={id}
        aria-label="Display currency"
        value={value}
        onChange={(e) => onChange(e.target.value as CurrencyCode)}
        className="nc-neu-inset nc-nav-control cursor-pointer rounded-lg bg-transparent px-2.5 nc-btn-label font-semibold text-[#1E1B1C]"
      >
        {Object.keys(CURRENCIES).map((currency) => (
          <option key={currency} value={currency}>{currency}</option>
        ))}
      </select>
    </>
  );
}