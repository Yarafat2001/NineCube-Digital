import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Globe2,
  Layers,
  Lock,
  Play,
  ShieldCheck
} from "lucide-react";
import { api, cachedApi, CURRENCIES, CurrencyCode, formatMoney, getCachedData } from "../lib/api";
import { CubeMark } from "./CubeMark";
import { CorporateShowcaseReel } from "./CorporateShowcaseReel";
import { CorporateNavbar, NavSectionId } from "./CorporateNavbar";
import {
  GovernancePolicySection,
  PolicyBriefModal,
  PolicyDocKey
} from "./GovernancePolicySection";

type LayerKey = "l1" | "l2" | "l3" | "l4";

interface CatalogModule {
  id: string;
  cat: string;
  name: string;
  type?: string;
  model?: string;
  priceBDT?: number;
  price?: string;
  desc: string;
}

interface BundledTier {
  id: string;
  name: string;
  tagline: string;
  monthlyMinorBDT: number;
  limits: string;
  includes: string[];
}

const OBSERVED_SECTIONS: NavSectionId[] = [
  "how-it-works",
  "platform",
  "solutions",
  "club",
  "plans",
  "governance",
  "contact"
];

const HERO_SCENES = [
  {
    id: "studio",
    num: "01",
    label: "Operations",
    caption: "Unified Operations & Multi-Department Teams",
    sub: "Storefronts, orders, billing & team budgets",
    image: "/images/enabler-omnichannel-studio.jpg",
    alt: "Enterprise commerce operations team reviewing channel performance"
  },
  {
    id: "fulfillment",
    num: "02",
    label: "Fulfillment",
    caption: "Warehouse Stock Control & Delivery Tracking",
    sub: "Live inventory locks & courier handoff",
    image: "/images/enabler-fulfillment-hub.jpg",
    alt: "Modern enterprise e-commerce fulfillment center with parcel sorting conveyor"
  },
  {
    id: "brand",
    num: "03",
    label: "Demo Shop",
    caption: "Dhaka Thread & Co. — Live Demo Storefront",
    sub: "Interactive reference storefront · 6 currencies",
    image: "/images/story-boutique.jpg",
    alt: "Brand merchandiser organizing leather bags on boutique shelving"
  }
];

const PLATFORM_LAYERS: {
  id: LayerKey;
  code: string;
  name: string;
  headline: string;
  summary: string;
  points: string[];
  image: string;
  imageAlt: string;
  rows: { capability: string; scope: string; access: string }[];
  isDark?: boolean;
}[] = [
  {
    id: "l1",
    code: "Layer 01",
    name: "Storefront & Teams",
    headline: "Sell across currencies and coordinate seven departments.",
    summary: "Run your customer storefront, order processing, help desk, and departmental budgets in one organized workspace.",
    points: [
      "Multi-currency customer storefront (6 currencies)",
      "Department budgets, projects, and team KPIs",
      "Separated access permissions for staff and leadership"
    ],
    image: "/images/enabler-omnichannel-studio.jpg",
    imageAlt: "Commerce operations team coordinating departments",
    rows: [
      { capability: "Online Storefront", scope: "Catalog, cart & multi-currency checkout", access: "Public & Staff" },
      { capability: "Orders & Support", scope: "Order pipeline & customer help desk", access: "Operations Staff" },
      { capability: "Teams & Budgets", scope: "7 department workspaces & spend limits", access: "Department Leads" },
      { capability: "Role Permissions", scope: "Separated duties across 5 user roles", access: "Owner Managed" }
    ]
  },
  {
    id: "l2",
    code: "Layer 02",
    name: "Inventory & Billing",
    headline: "Keep stock counts and customer invoices accurate.",
    summary: "Prevent overselling with automatic checkout stock locks and collect payments through shareable invoice links.",
    points: [
      "Chronological stock movement history with reorder alerts",
      "Shareable online invoice payment links and PDF receipts",
      "Exact currency accounting across every transaction"
    ],
    image: "/images/enabler-fulfillment-hub.jpg",
    imageAlt: "Enterprise fulfillment center scanning outbound parcels",
    rows: [
      { capability: "Stock Control", scope: "Automatic checkout reservation & restocks", access: "Warehouse & Owner" },
      { capability: "Reorder Thresholds", scope: "Low-stock warnings before stockout", access: "Warehouse & Owner" },
      { capability: "Billing & Invoices", scope: "Hosted payment links & printable PDFs", access: "Staff & Finance" },
      { capability: "Audit History", scope: "Timestamped record of every critical edit", access: "Owner Review" }
    ]
  },
  {
    id: "l3",
    code: "Layer 03",
    name: "Channel Connectors",
    headline: "Connect existing tools without migrating.",
    summary: "Keep your current online shop, payment gateways, and couriers while synchronizing activity into NineCube.",
    points: [
      "Connect WooCommerce and Shopify storefronts",
      "Sync SSLCommerz, bKash, and Stripe payment settlements",
      "Book Steadfast courier dispatches and track deliveries"
    ],
    image: "/images/corp-layer-connectors.jpg",
    imageAlt: "Payment terminal, delivery tablet, and operations desk",
    rows: [
      { capability: "Storefront Sync", scope: "WooCommerce & Shopify order ingestion", access: "Owner Configured" },
      { capability: "Payment Gateways", scope: "SSLCommerz, bKash & Stripe settlements", access: "Finance & Owner" },
      { capability: "Courier Dispatch", scope: "Steadfast parcel booking & status updates", access: "Ops & Warehouse" },
      { capability: "Zero Lock-In", scope: "One-click disconnect & clean data exports", access: "Owner Control" }
    ]
  },
  {
    id: "l4",
    code: "Layer 04",
    name: "Executive Dashboard",
    headline: "Owner-only visibility over margins, settlements, and alerts.",
    summary: "A dedicated dark executive surface uniting revenue trends, order-to-payout checks, and priority alerts.",
    points: [
      "Cross-check orders, courier scans, and payment payouts",
      "Live alerts for low stock, overdue bills, and budget variance",
      "Send tracked executive instructions directly to teams"
    ],
    image: "/images/corp-cmp-executive.jpg",
    imageAlt: "Executive boardroom displaying revenue growth trends",
    rows: [
      { capability: "Consolidated Overview", scope: "Multi-currency revenue, orders & net margin", access: "Owner Only" },
      { capability: "3-Way Settlement Check", scope: "Matches orders, couriers & payment payouts", access: "Owner Only" },
      { capability: "Attention Queue", scope: "Flags stockouts, overdue bills & COD delays", access: "Owner Only" },
      { capability: "Executive Directives", scope: "Assigns tracked actions to department leads", access: "Owner Only" }
    ],
    isDark: true
  }
];

const FALLBACK_SAAS: CatalogModule[] = [
  { id: "store", cat: "sell", name: "Online Shop", type: "Storefront", priceBDT: 5000, desc: "Multi-currency storefront with stock-locked checkout and order tracking." },
  { id: "inventory", cat: "stock", name: "Stock Tracker", type: "Inventory", priceBDT: 3000, desc: "Chronological SKU stock log with reorder alerts and warehouse controls." },
  { id: "businesscore", cat: "team", name: "Team & Task Manager", type: "Operations", priceBDT: 4500, desc: "Seven department workspaces with budgets, tasks, and role permissions." },
  { id: "reports", cat: "money", name: "Owner's Dashboard (CMP)", type: "Executive", priceBDT: 2500, desc: "Owner-only margin overview, settlement checks, and priority alerts." }
];

const FALLBACK_CUSTOM: CatalogModule[] = [
  { id: "strategy", cat: "grow", name: "Business Growth Plan", model: "Advisory", price: "Scoped quote", desc: "Operational diagnostic and 90-day commerce rollout plan aligned to margins." },
  { id: "brand", cat: "grow", name: "Brand & Logo Design", model: "Identity", price: "From ৳20,000", desc: "Cohesive brand identity, guidelines, and packaging direction for global trade." },
  { id: "integration", cat: "sell", name: "Payments & Delivery Setup", model: "Integration", price: "Scoped quote", desc: "End-to-end onboarding for Stripe, SSLCommerz, Steadfast, and WooCommerce." },
  { id: "erp", cat: "team", name: "ERP & System Integration", model: "Engineering", price: "Scoped quote", desc: "Connect existing warehouse, POS, and accounting tools into one unified system." }
];

const FALLBACK_BUNDLES: BundledTier[] = [
  {
    id: "Starter",
    name: "Starter",
    tagline: "For early-stage merchants",
    monthlyMinorBDT: 5000,
    limits: "1 storefront · 100 SKUs · 3 seats",
    includes: ["Online Shop & Stock Tracker", "Sales & Orders pipeline", "Hosted Billing & Invoices", "BDT & USD checkout"]
  },
  {
    id: "Growth",
    name: "Growth",
    tagline: "For multi-channel teams",
    monthlyMinorBDT: 12500,
    limits: "2 storefronts · 1,000 SKUs · 10 seats",
    includes: ["Everything in Starter", "7-Department Teams & Budgets", "Customer Help Desk", "WooCommerce + Steadfast sync"]
  },
  {
    id: "Professional",
    name: "Professional",
    tagline: "For scaling enterprises",
    monthlyMinorBDT: 24000,
    limits: "5 storefronts · 10,000 SKUs · Unlimited seats",
    includes: ["Everything in Growth", "Executive CMP Dashboard", "3-Way Settlement Checks", "Merchant Club included"]
  },
  {
    id: "Enterprise",
    name: "Enterprise",
    tagline: "For multi-entity groups",
    monthlyMinorBDT: 48000,
    limits: "Unlimited entities · Dedicated SLA",
    includes: ["Everything in Professional", "Custom ERP & API workflows", "Full Accounting Books", "Dedicated enablement lead"]
  }
];

const PLAN_SUMMARY = [
  { capability: "Storefronts & SKUs", starter: "1 / 100 SKUs", growth: "2 / 1,000 SKUs", pro: "5 / 10,000 SKUs", enterprise: "Unlimited" },
  { capability: "Team & Departments", starter: "3 seats", growth: "10 seats · 7 depts", pro: "Unlimited · 5 roles", enterprise: "Multi-entity" },
  { capability: "Channel Integrations", starter: "Invoice links", growth: "Woo + Steadfast", pro: "Full gateway & courier", enterprise: "Custom ERP" },
  { capability: "Executive CMP & Club", starter: "Summary", growth: "Dept view", pro: "Full CMP + Club", enterprise: "Group + Priority" }
];

const TRADE_CORRIDORS = [
  { region: "Bangladesh & South Asia", categories: "Manufacturers & Apparel Exporters", access: "Verified Portal" },
  { region: "UAE & Middle East (GCC)", categories: "Wholesalers & Packaging Suppliers", access: "Verified Portal" },
  { region: "Europe & United Kingdom", categories: "Distributors & Retail Importers", access: "Verified Portal" },
  { region: "North America & ASEAN", categories: "Cross-Border Buyers & Trade Advisors", access: "Verified Portal" }
];

const SAMPLE_SAAS_IDS = ["store", "inventory", "businesscore", "reports"];
const SAMPLE_CUSTOM_IDS = ["strategy", "brand", "integration", "erp"];

export function PublicLanding({
  onGoLogin,
  onTrySandbox,
  onToast
}: {
  onGoLogin: () => void;
  onTrySandbox: () => void;
  onToast: (msg: string) => void;
}) {
  const [currency, setCurrency] = useState<CurrencyCode>("BDT");
  const [heroSceneIdx, setHeroSceneIdx] = useState(0);
  const [activeLayer, setActiveLayer] = useState<LayerKey>("l1");
  const [catalogTab, setCatalogTab] = useState<"saas" | "custom">("saas");
  const [activeSection, setActiveSection] = useState<NavSectionId | null>(null);
  const [policyDoc, setPolicyDoc] = useState<PolicyDocKey>(null);
  const [reelPlaySignal, setReelPlaySignal] = useState(0);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  const cachedSolutions = getCachedData<{ saas?: CatalogModule[]; custom?: CatalogModule[]; bundles?: BundledTier[] }>("/api/solutions");
  const [saasAll, setSaasAll] = useState<CatalogModule[]>(() => cachedSolutions?.saas?.length ? cachedSolutions.saas : FALLBACK_SAAS);
  const [customAll, setCustomAll] = useState<CatalogModule[]>(() => cachedSolutions?.custom?.length ? cachedSolutions.custom : FALLBACK_CUSTOM);
  const [bundles, setBundles] = useState<BundledTier[]>(() => cachedSolutions?.bundles?.length ? cachedSolutions.bundles : FALLBACK_BUNDLES);

  const [lead, setLead] = useState({
    name: "",
    email: "",
    phone: "",
    businessName: "",
    planTier: "Professional",
    notes: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [briefEmail, setBriefEmail] = useState("");

  useEffect(() => {
    const applySolutions = (res: { saas?: CatalogModule[]; custom?: CatalogModule[]; bundles?: BundledTier[] }) => {
      if (Array.isArray(res.saas) && res.saas.length) setSaasAll(res.saas);
      if (Array.isArray(res.custom) && res.custom.length) setCustomAll(res.custom);
      if (Array.isArray(res.bundles) && res.bundles.length) setBundles(res.bundles);
    };
    cachedApi<{ saas?: CatalogModule[]; custom?: CatalogModule[]; bundles?: BundledTier[] }>("/api/solutions", {
      ttlMs: 300_000,
      onUpdate: applySolutions
    })
      .then(applySolutions)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroSceneIdx((i) => (i + 1) % HERO_SCENES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as NavSectionId);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );
    OBSERVED_SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const sampleItems = useMemo(() => {
    if (catalogTab === "saas") {
      const picked = saasAll.filter((m) => SAMPLE_SAAS_IDS.includes(m.id));
      return picked.length === 4 ? picked : saasAll.slice(0, 4);
    }
    const picked = customAll.filter((m) => SAMPLE_CUSTOM_IDS.includes(m.id));
    return picked.length === 4 ? picked : customAll.slice(0, 4);
  }, [catalogTab, saasAll, customAll]);

  const currentHero = HERO_SCENES[heroSceneIdx];
  const currentLayer = PLATFORM_LAYERS.find((l) => l.id === activeLayer) || PLATFORM_LAYERS[0];
  const saasTotalCount = Math.max(saasAll.length, 8);
  const customTotalCount = Math.max(customAll.length, 14);

  function markFailed(src: string) {
    setFailedImgs((prev) => ({ ...prev, [src]: true }));
  }

  function jumpToContact(planTier?: string, notePrefix?: string) {
    if (planTier) setLead((prev) => ({ ...prev, planTier }));
    if (notePrefix) {
      setLead((prev) => ({ ...prev, notes: prev.notes ? prev.notes : notePrefix }));
    }
    setSubmitted(false);
    const el = document.getElementById("contact");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  function jumpToShowcase() {
    setReelPlaySignal((n) => n + 1);
    const el = document.getElementById("how-it-works");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  async function submitLead(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api("/api/contact", {
        method: "POST",
        body: JSON.stringify(lead)
      });
      setSubmitted(true);
      onToast("Walkthrough request received. Our advisory desk will follow up shortly.");
    } catch (err: any) {
      onToast(err.message || "Could not submit your request.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleFooterBrief(e: React.FormEvent) {
    e.preventDefault();
    if (!briefEmail.trim()) return;
    setLead((prev) => ({ ...prev, email: briefEmail.trim() }));
    setBriefEmail("");
    jumpToContact("Professional", "Requesting executive overview brief and platform walkthrough. ");
    onToast("Email prefilled in the consultation form below.");
  }

  return (
    <div className="nc-landing min-h-screen bg-[#E7E3DC] text-[#141213]">
      {/* Business & Policy Aligned Corporate Navigation */}
      <CorporateNavbar
        currency={currency}
        onCurrencyChange={setCurrency}
        activeSection={activeSection}
        onSelectSolutionTab={setCatalogTab}
        onSelectPlatformLayer={setActiveLayer}
        onGoLogin={onGoLogin}
        onTrySandbox={onTrySandbox}
        onBookWalkthrough={jumpToContact}
      />

      <main id="top">
        {/* Executive Hero */}
        <section className="nc-section">
          <div className="nc-container nc-gutter">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="nc-eyebrow text-[#9E5700]">
                  Business Enablement · Commerce Management · B2B Trade
                </p>
                <h1 className="font-display nc-h1 mt-3.5 text-[#141213]">
                  Enable, manage, and scale your commerce from one platform.
                </h1>
                <p className="nc-lead mt-4 max-w-[58ch] text-[#504C4A]">
                  NineCube brings together ready-made commerce software, scoped services, channel integrations, and executive visibility — built for growing brands.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
                  <button
                    type="button"
                    onClick={() => jumpToContact()}
                    className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 font-semibold text-[#141213] sm:w-auto"
                  >
                    Talk to NineCube
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={onTrySandbox}
                    className="nc-neu-btn nc-transition nc-btn-press nc-text-sm inline-flex min-h-12 flex-1 items-center justify-center whitespace-nowrap rounded-xl px-5 font-medium text-[#141213] sm:flex-initial"
                  >
                    Explore 24h sandbox
                  </button>
                  <button
                    type="button"
                    onClick={jumpToShowcase}
                    className="nc-transition nc-text-sm inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap px-2 font-medium text-[#504C4A] hover:text-[#141213]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current text-[#9E5700]" />
                    <span>See how it works</span>
                  </button>
                </div>
              </div>

              {/* Dynamic 3-Scene Corporate Visual Frame */}
              <div className="lg:col-span-6">
                <figure className="nc-neu-card flex h-full flex-col overflow-hidden rounded-2xl p-2.5 sm:p-3">
                  <div className="relative aspect-[4/3] min-h-[250px] w-full flex-1 overflow-hidden rounded-xl bg-[#1C1819] sm:aspect-[16/10] lg:max-h-[540px]">
                    {HERO_SCENES.map((scene, idx) => {
                      const active = idx === heroSceneIdx;
                      return (
                        <div
                          key={scene.id}
                          aria-hidden={!active}
                          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                            active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
                          }`}
                        >
                          {!failedImgs[scene.image] ? (
                            <img
                              src={scene.image}
                              alt={scene.alt}
                              width={1408}
                              height={768}
                              referrerPolicy="no-referrer"
                              fetchPriority={idx === 0 ? "high" : "auto"}
                              loading={idx === 0 ? "eager" : "lazy"}
                              decoding="async"
                              onError={() => markFailed(scene.image)}
                              className={`h-full w-full object-cover object-center ${active ? "nc-kb-zoom-in" : ""}`}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#211D1E] to-[#3B2E22] p-6 text-[#F3EFEA]">
                              <span className="font-display nc-h3">{scene.label}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#120F10]/85 via-[#120F10]/15 to-transparent" />

                    <div className="absolute inset-x-3 bottom-3 z-30 flex flex-col items-start justify-between gap-2.5 sm:inset-x-4 sm:bottom-4 sm:flex-row sm:flex-wrap sm:items-end">
                      <button
                        type="button"
                        onClick={jumpToShowcase}
                        aria-label="Play 5-stage NineCube platform tour"
                        className="nc-transition nc-text-xs inline-flex min-h-9 items-center gap-2 whitespace-nowrap rounded-xl border border-white/25 bg-[#141112]/80 px-3 font-medium text-[#F8F5F0] backdrop-blur-md hover:border-[#F59626] hover:text-[#F59626]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current text-[#F59626]" />
                        <span>Watch 5-stage tour</span>
                      </button>

                      <div
                        className="nc-no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-white/15 bg-[#141112]/75 p-1 backdrop-blur-md"
                        role="tablist"
                        aria-label="Hero scenes"
                      >
                        {HERO_SCENES.map((scene, idx) => (
                          <button
                            key={scene.id}
                            type="button"
                            role="tab"
                            aria-selected={idx === heroSceneIdx}
                            onClick={() => setHeroSceneIdx(idx)}
                            className={`font-mono-num shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors sm:text-[11.5px] ${
                              idx === heroSceneIdx
                                ? "bg-[#F59626] text-[#141213]"
                                : "text-[#D8D2CA] hover:text-white"
                            }`}
                          >
                            {scene.num} {scene.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <figcaption className="flex flex-wrap items-center justify-between gap-3 px-2 pt-3.5 pb-1">
                    <div className="min-w-0 flex-1">
                      <div className="nc-text-xs font-medium text-[#6E6966]">{currentHero.sub}</div>
                      <div className="nc-text-sm mt-0.5 truncate font-semibold text-[#141213]">
                        {currentHero.caption}
                      </div>
                    </div>
                    <a
                      href="/shop/dhaka-thread"
                      target="_blank"
                      rel="noreferrer"
                      className="nc-neu-btn nc-transition nc-text-xs inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-3.5 font-medium text-[#141213]"
                    >
                      Demo shop
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* 4-Column High-Level Capability Summary */}
            <div className="mt-8 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 lg:mt-10 lg:grid-cols-4">
              {(
                [
                  {
                    label: "Commerce Software",
                    val: "8 Modules",
                    sub: "Storefront, stock & billing",
                    onClick: () => {
                      setCatalogTab("saas");
                      document.getElementById("solutions")?.scrollIntoView({ behavior: "smooth" });
                    }
                  },
                  {
                    label: "Enablement Services",
                    val: "14 Offerings",
                    sub: "Advisory, brand & setup",
                    onClick: () => {
                      setCatalogTab("custom");
                      document.getElementById("solutions")?.scrollIntoView({ behavior: "smooth" });
                    }
                  },
                  {
                    label: "Unified Platform",
                    val: "4 Layers",
                    sub: "Operations to executive view",
                    onClick: () => {
                      document.getElementById("platform")?.scrollIntoView({ behavior: "smooth" });
                    }
                  },
                  {
                    label: "Multi-Currency",
                    val: "6 Currencies",
                    sub: "BDT · USD · AED · GBP · EUR · SGD",
                    onClick: () => {
                      document.getElementById("plans")?.scrollIntoView({ behavior: "smooth" });
                    }
                  }
                ] as const
              ).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="nc-neu-card nc-neu-card-hover nc-btn-press nc-card-pad-sm group flex flex-col justify-between rounded-2xl text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="nc-text-xs font-medium text-[#66605C] transition-colors group-hover:text-[#9A5200]">
                      {item.label}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#8A837D] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#9A5200]" />
                  </div>
                  <div className="nc-kpi-value mt-1.5 text-[#141213]">
                    {item.val}
                  </div>
                  <div className="nc-text-xs mt-1 text-[#4B4644]">{item.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Quiet Connected Ecosystem Bar */}
        <section className="border-y border-[#CFC9BE] bg-[#DFDAD1]">
          <div className="nc-container nc-gutter flex flex-col items-start justify-between gap-3 py-4 md:flex-row md:items-center">
            <span className="nc-eyebrow text-[#5C5652]">Built to connect with</span>
            <div className="nc-text-xs flex flex-wrap items-center gap-x-6 gap-y-2 font-semibold tracking-[0.08em] text-[#4B4644] sm:gap-x-8">
              <span>SSLCOMMERZ</span>
              <span>STRIPE</span>
              <span>bKash</span>
              <span>STEADFAST</span>
              <span>WOOCOMMERCE</span>
              <span>SHOPIFY</span>
            </div>
          </div>
        </section>

        {/* Section 1: Unified 5-Stage Enablement Sequence (How It Works) */}
        <section id="how-it-works" className="nc-section">
          <div className="nc-container nc-gutter">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-[56ch]">
                <p className="nc-eyebrow text-[#9E5700]">How It Works</p>
                <h2 className="font-display nc-h2 mt-2 text-[#141213]">
                  Five connected stages from product craft to executive clarity.
                </h2>
                <p className="nc-body mt-2 text-[#504C4A]">
                  A single visual walkthrough showing how NineCube connects your catalog, storefront, channels, fulfillment, and leadership reporting.
                </p>
              </div>
              <button
                type="button"
                onClick={onTrySandbox}
                className="nc-neu-btn nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 font-medium text-[#141213]"
              >
                Try interactive sandbox
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-8">
              <CorporateShowcaseReel autoPlaySignal={reelPlaySignal} />
            </div>
          </div>
        </section>

        {/* Section 2: 4-Layer Platform Architecture (Structured Capability Scope — No Mock Metrics) */}
        <section id="platform" className="border-t border-[#CFC9BE] bg-[#DFDAD1] nc-section">
          <div className="nc-container nc-gutter">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-[54ch]">
                <p className="nc-eyebrow text-[#9E5700]">Commerce Management Platform</p>
                <h2 className="font-display nc-h2 mt-2 text-[#141213]">
                  Four layers built to work as one system.
                </h2>
              </div>
              <button
                type="button"
                onClick={onGoLogin}
                className="nc-neu-btn nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 font-medium text-[#141213]"
              >
                Sign in to workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3.5 min-[440px]:grid-cols-2 lg:grid-cols-4 lg:gap-4" role="tablist" aria-label="Platform layers">
              {PLATFORM_LAYERS.map((layer) => {
                const selected = layer.id === activeLayer;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveLayer(layer.id)}
                    className={`nc-transition nc-card-pad-sm flex min-h-[76px] flex-col justify-center rounded-2xl text-left ${
                      selected
                        ? layer.isDark
                          ? "nc-glass-dark text-[#F3EFEA]"
                          : "nc-neu-card-featured nc-neu-card-hover text-[#141213]"
                        : "nc-neu-card nc-neu-card-hover text-[#4B4644] hover:text-[#141213]"
                    }`}
                  >
                    <span className={`font-mono-num nc-text-xs font-semibold ${selected ? "text-[#F59626]" : "text-[#6E6966]"}`}>
                      {layer.code}
                    </span>
                    <span className="nc-text-sm mt-0.5 font-semibold leading-snug">{layer.name}</span>
                  </button>
                );
              })}
            </div>

            <div
              className={`nc-card-pad mt-5 grid grid-cols-1 items-center gap-7 rounded-2xl lg:grid-cols-12 lg:gap-8 ${
                currentLayer.isDark ? "nc-glass-dark text-[#F3EFEA]" : "nc-neu-card text-[#141213]"
              }`}
            >
              <div className="lg:col-span-5">
                <div className="nc-eyebrow flex items-center gap-2 text-[#F59626]">
                  <Layers className="h-3.5 w-3.5" />
                  <span>{currentLayer.code} · {currentLayer.name}</span>
                </div>
                <h3 className="font-display nc-card-title mt-3">
                  {currentLayer.headline}
                </h3>
                <p className={`nc-body mt-2.5 ${currentLayer.isDark ? "text-[#B5AEA7]" : "text-[#504C4A]"}`}>
                  {currentLayer.summary}
                </p>

                <ul className="nc-text-sm mt-5 space-y-2.5">
                  {currentLayer.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${currentLayer.isDark ? "text-[#F59626]" : "text-[#1E8A5C]"}`}
                        strokeWidth={2}
                      />
                      <span className={currentLayer.isDark ? "text-[#E6E0D8]" : "text-[#2A2627]"}>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 overflow-hidden rounded-xl border border-black/10">
                  {!failedImgs[currentLayer.image] ? (
                    <img
                      key={currentLayer.image}
                      src={currentLayer.image}
                      alt={currentLayer.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      onError={() => markFailed(currentLayer.image)}
                      className="nc-stage-fade aspect-[16/9] w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex aspect-[16/9] w-full items-center justify-center bg-[#231F20] text-[#F3EFEA]">
                      {currentLayer.name}
                    </div>
                  )}
                </div>
              </div>

              {/* Honest Capability Scope Table — Zero Fictional Financial Claims */}
              <div className="lg:col-span-7">
                <div className="nc-text-xs mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className={`font-semibold ${currentLayer.isDark ? "text-[#F3EFEA]" : "text-[#141213]"}`}>
                    Layer capabilities &amp; access scope
                  </span>
                  <span className={currentLayer.isDark ? "text-[#9E9790]" : "text-[#6E6966]"}>
                    Live dashboards inside portal
                  </span>
                </div>

                <div className={currentLayer.isDark ? "nc-neu-table-dark-wrap" : "nc-neu-table-wrap"}>
                  <table className={currentLayer.isDark ? "nc-neu-table-dark nc-text-sm" : "nc-neu-table nc-text-sm"}>
                    <thead>
                      <tr>
                        <th>Capability</th>
                        <th>What It Covers</th>
                        <th className="text-right">Access Scope</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentLayer.rows.map((row) => (
                        <tr key={row.capability}>
                          <td className={`font-medium ${currentLayer.isDark ? "text-[#F3EFEA]" : "text-[#141213]"}`}>
                            {row.capability}
                          </td>
                          <td className={currentLayer.isDark ? "text-[#B5AEA7]" : "text-[#504C4A]"}>
                            {row.scope}
                          </td>
                          <td className={`font-mono-num nc-text-xs text-right font-medium ${currentLayer.isDark ? "text-[#F59626]" : "text-[#9E5700]"}`}>
                            {row.access}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className={`nc-text-xs flex items-center gap-1.5 ${currentLayer.isDark ? "text-[#9E9790]" : "text-[#6E6966]"}`}>
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    <span>Explore real interactive dashboards by signing in or launching the 24-hour sandbox.</span>
                  </p>
                  <button
                    type="button"
                    onClick={onTrySandbox}
                    className={`nc-transition nc-text-xs inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 font-semibold ${
                      currentLayer.isDark
                        ? "bg-[#F59626] text-[#141213] hover:bg-[#DF7F0E]"
                        : "nc-neu-btn text-[#141213]"
                    }`}
                  >
                    <span>Test in sandbox</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Curated Solutions Sample (Sample-First Disclosure) */}
        <section id="solutions" className="border-t border-[#CFC9BE] nc-section">
          <div className="nc-container nc-gutter">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-[54ch]">
                <p className="nc-eyebrow text-[#9E5700]">Selected Capabilities</p>
                <h2 className="font-display nc-h2 mt-2 text-[#141213]">
                  Modular software and scoped services.
                </h2>
                <p className="nc-body mt-2 text-[#504C4A]">
                  A brief sample below. Registered clients access all {saasTotalCount} modules and {customTotalCount} services inside the portal.
                </p>
              </div>

              <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
                <div className="nc-neu-inset inline-flex w-full rounded-xl p-1 sm:w-auto" role="tablist" aria-label="Sample solutions">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={catalogTab === "saas"}
                    onClick={() => setCatalogTab("saas")}
                    className={`nc-text-xs min-h-9 flex-1 whitespace-nowrap rounded-lg px-3.5 font-medium transition-all sm:flex-initial ${
                      catalogTab === "saas" ? "nc-neu-card text-[#141213]" : "text-[#504C4A]"
                    }`}
                  >
                    Software (4 of {saasTotalCount})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={catalogTab === "custom"}
                    onClick={() => setCatalogTab("custom")}
                    className={`nc-text-xs min-h-9 flex-1 whitespace-nowrap rounded-lg px-3.5 font-medium transition-all sm:flex-initial ${
                      catalogTab === "custom" ? "nc-neu-card text-[#141213]" : "text-[#504C4A]"
                    }`}
                  >
                    Services (4 of {customTotalCount})
                  </button>
                </div>

                <label className="sr-only" htmlFor="sol-currency">Display currency</label>
                <select
                  id="sol-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="nc-neu-input font-mono-num nc-text-xs min-h-10 rounded-xl px-3 font-medium text-[#141213]"
                >
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                    <option key={code} value={code}>{code}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {sampleItems.map((item) => (
                <article
                  key={item.id}
                  className="nc-neu-card nc-neu-card-hover nc-card-pad flex flex-col justify-between rounded-2xl"
                >
                  <div>
                    <div className="nc-text-xs font-medium text-[#6E6966]">{item.type || item.model}</div>
                    <h3 className="font-display nc-card-title mt-2 text-[#141213]">
                      {item.name}
                    </h3>
                    <p className="nc-text-sm mt-2 leading-relaxed text-[#504C4A]">
                      {item.desc}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[#E0DCD4] pt-4">
                    <span className="font-mono-num nc-text-sm font-semibold text-[#141213]">
                      {item.priceBDT ? `${formatMoney(item.priceBDT, currency)}/mo` : item.price}
                    </span>
                    <button
                      type="button"
                      onClick={() => jumpToContact(undefined, `Interested in: ${item.name}. `)}
                      className="nc-text-xs font-semibold text-[#9E5700] hover:underline"
                    >
                      Inquire
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <div className="nc-neu-card nc-card-pad-sm mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl sm:flex-row sm:items-center">
              <div className="nc-text-sm flex items-center gap-3 text-[#504C4A]">
                <Lock className="h-4 w-4 shrink-0 text-[#9E5700]" />
                <span>
                  Full module specifications, service deliverables, and workspace configuration are reserved for registered clients.
                </span>
              </div>
              <div className="flex w-full shrink-0 items-center gap-2.5 sm:w-auto">
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="nc-neu-btn nc-transition nc-text-xs min-h-10 flex-1 whitespace-nowrap rounded-xl px-4 font-medium text-[#141213] sm:flex-initial"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={onTrySandbox}
                  className="nc-neu-accent nc-transition nc-text-xs min-h-10 flex-1 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213] sm:flex-initial"
                >
                  Open sandbox
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Verified B2B Merchant Club & Live Reference Storefront */}
        <section id="club" className="border-t border-[#CFC9BE] bg-[#DFDAD1] nc-section">
          <div className="nc-container nc-gutter">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <div className="nc-eyebrow flex items-center gap-2 text-[#9E5700]">
                    <Globe2 className="h-3.5 w-3.5" />
                    <span>NineCube Merchant Club</span>
                  </div>
                  <h2 className="font-display nc-h2 mt-2.5 text-[#141213]">
                    Verified cross-border B2B network.
                  </h2>
                  <p className="nc-body mt-3 text-[#504C4A]">
                    A members-only trade network connecting verified manufacturers, wholesalers, distributors, exporters, and advisors. Directory contacts stay private until business verification is complete.
                  </p>

                  <div className="nc-neu-card mt-5 overflow-hidden rounded-2xl p-2.5">
                    {!failedImgs["/images/enabler-crossborder-logistics.jpg"] ? (
                      <img
                        src="/images/enabler-crossborder-logistics.jpg"
                        alt="Cross-border express freight logistics hub at golden hour"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        onError={() => markFailed("/images/enabler-crossborder-logistics.jpg")}
                        className="aspect-[16/10] w-full rounded-xl object-cover object-center"
                      />
                    ) : (
                      <div className="flex aspect-[16/10] w-full items-center justify-center rounded-xl bg-[#EAE6DF] text-[#504C4A]">
                        Cross-Border Logistics Gateway
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <div className="nc-text-sm flex flex-wrap items-baseline justify-between gap-2 border-t border-[#DFDBD3] pt-4">
                    <span className="text-[#504C4A]">Membership fee</span>
                    <span className="font-mono-num font-semibold text-[#141213]">
                      {formatMoney(2500, currency)}/mo* <span className="nc-text-xs font-sans font-normal text-[#6E6966]">(included in Pro)</span>
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => jumpToContact("Professional", "Applying for Merchant Club business verification. ")}
                      className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213] sm:flex-initial"
                    >
                      Apply for verification
                    </button>
                    <button
                      type="button"
                      onClick={onGoLogin}
                      className="nc-neu-btn nc-transition nc-text-sm inline-flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl px-4 font-medium text-[#141213] sm:flex-initial"
                    >
                      Member login
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-5 lg:col-span-7">
                {/* Honest Trade Corridors Overview — Zero Fictional Company Listings */}
                <div className="nc-neu-card nc-card-pad rounded-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                    <div>
                      <h3 className="font-display nc-card-title text-[#141213]">
                        Active Trade Corridors &amp; Member Categories
                      </h3>
                      <p className="nc-text-xs text-[#6E6966]">
                        Individual member contacts are protected and accessible only inside the verified portal
                      </p>
                    </div>
                    <span className="font-mono-num nc-text-xs shrink-0 font-medium text-[#1E8A5C]">Manual KYC</span>
                  </div>

                  <div className="nc-neu-table-wrap">
                    <table className="nc-neu-table nc-text-sm">
                      <thead>
                        <tr>
                          <th>Trade Corridor</th>
                          <th>Eligible Member Types</th>
                          <th className="text-right">Directory Access</th>
                        </tr>
                      </thead>
                      <tbody>
                        {TRADE_CORRIDORS.map((row) => (
                          <tr key={row.region}>
                            <td className="font-medium text-[#141213]">{row.region}</td>
                            <td className="text-[#504C4A]">{row.categories}</td>
                            <td className="font-mono-num nc-text-xs text-right text-[#1E8A5C]">
                              <span className="inline-flex items-center gap-1">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                {row.access}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Live Interactive Reference Storefront Card */}
                <div className="nc-neu-card nc-neu-card-hover nc-card-pad-sm flex flex-col gap-4 rounded-2xl sm:flex-row sm:items-center">
                  <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-[#201C1D] sm:w-48">
                    {!failedImgs["/images/collection-shelf.jpg"] ? (
                      <img
                        src="/images/collection-shelf.jpg"
                        alt="Dhaka Thread & Co. reference demo storefront catalog"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        onError={() => markFailed("/images/collection-shelf.jpg")}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="nc-text-xs flex h-full w-full items-center justify-center text-[#F3EFEA]">
                        Reference Storefront
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <div>
                      <div className="nc-eyebrow text-[#9E5700]">
                        Interactive Demo Storefront
                      </div>
                      <h3 className="font-display nc-card-title mt-1 text-[#141213]">
                        Dhaka Thread &amp; Co.
                      </h3>
                      <p className="nc-text-sm mt-1 leading-relaxed text-[#504C4A]">
                        Test a live multi-currency storefront running on NineCube — browse SKUs, switch currencies, and experience stock-locked checkout firsthand.
                      </p>
                    </div>
                    <div>
                      <a
                        href="/shop/dhaka-thread"
                        target="_blank"
                        rel="noreferrer"
                        className="nc-neu-btn nc-transition nc-text-xs inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 font-semibold text-[#141213]"
                      >
                        <span>Open live demo shop</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Bundled Plans */}
        <section id="plans" className="border-t border-[#CFC9BE] nc-section">
          <div className="nc-container nc-gutter">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-[54ch]">
                <p className="nc-eyebrow text-[#9E5700]">Bundled Plans</p>
                <h2 className="font-display nc-h2 mt-2 text-[#141213]">
                  Transparent monthly tiers.
                </h2>
                <p className="nc-body mt-2 text-[#504C4A]">
                  Indicative starting tiers across six currencies. Final enablement scopes are confirmed during your walkthrough.
                </p>
              </div>

              <div className="nc-neu-inset grid w-full grid-cols-3 gap-1 rounded-xl p-1 sm:inline-flex sm:w-auto" role="group" aria-label="Plan currency">
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`font-mono-num nc-text-xs min-h-9 rounded-lg px-2.5 font-medium transition-all ${
                      currency === code ? "nc-neu-card text-[#141213]" : "text-[#504C4A] hover:text-[#141213]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {bundles.map((tier) => {
                const featured = tier.id === "Professional";
                return (
                  <article
                    key={tier.id}
                    className={`nc-card-pad flex flex-col justify-between rounded-2xl ${
                      featured ? "nc-neu-card-featured nc-neu-card-hover" : "nc-neu-card nc-neu-card-hover"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display nc-card-title text-[#141213]">{tier.name}</h3>
                        {featured && (
                          <span className="nc-eyebrow text-[#9E5700]">
                            Recommended
                          </span>
                        )}
                      </div>
                      <p className="nc-text-xs mt-1 text-[#6E6966]">{tier.tagline}</p>

                      <div className="mt-5 flex items-baseline gap-1">
                        <span className="font-mono-num text-[clamp(1.375rem,1.1rem+0.9vw,1.75rem)] font-semibold tracking-[-0.02em] text-[#141213]">
                          {formatMoney(tier.monthlyMinorBDT, currency)}
                        </span>
                        <span className="nc-text-xs text-[#6E6966]">/month</span>
                      </div>
                      <p className="nc-text-xs mt-2 border-b border-[#E0DCD4] pb-3.5 text-[#504C4A] md:min-h-[40px]">
                        {tier.limits}
                      </p>

                      <ul className="nc-text-sm mt-4 space-y-2.5 text-[#2A2627]">
                        {tier.includes.map((inc) => (
                          <li key={inc} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" strokeWidth={2} />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => jumpToContact(tier.name)}
                      className={`nc-transition nc-btn-press nc-text-sm mt-6 min-h-11 w-full rounded-xl font-semibold ${
                        featured ? "nc-neu-accent text-[#141213]" : "nc-neu-btn text-[#141213]"
                      }`}
                    >
                      Discuss {tier.name}
                    </button>
                  </article>
                );
              })}
            </div>

            {/* Concise 4-Row Plan Comparison Table */}
            <div className="nc-neu-card nc-card-pad mt-8 rounded-2xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display nc-card-title text-[#141213]">
                  Tier Comparison Summary
                </h3>
                <span className="nc-text-xs text-[#6E6966]">All tiers include SSL, automated backups, and audit history</span>
              </div>
              <div className="nc-neu-table-wrap">
                <table className="nc-neu-table nc-text-sm">
                  <thead>
                    <tr>
                      <th>Scope</th>
                      <th>Starter</th>
                      <th>Growth</th>
                      <th>Professional</th>
                      <th>Enterprise</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PLAN_SUMMARY.map((row) => (
                      <tr key={row.capability}>
                        <td className="font-medium text-[#141213]">{row.capability}</td>
                        <td className="font-mono-num nc-text-xs text-[#504C4A]">{row.starter}</td>
                        <td className="font-mono-num nc-text-xs text-[#504C4A]">{row.growth}</td>
                        <td className="font-mono-num nc-text-xs font-semibold text-[#9E5700]">{row.pro}</td>
                        <td className="font-mono-num nc-text-xs text-[#141213]">{row.enterprise}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Concise Governance & Trust Band */}
        <GovernancePolicySection onOpenPolicy={(doc) => setPolicyDoc(doc)} />

        {/* Section 7: Advisory Desk Walkthrough Form */}
        <section id="contact" className="border-t border-[#CFC9BE] bg-[#DFDAD1] nc-section">
          <div className="nc-container nc-gutter">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <p className="nc-eyebrow text-[#9E5700]">Advisory Desk</p>
                <h2 className="font-display nc-h2 mt-2 text-[#141213]">
                  Schedule an executive walkthrough.
                </h2>
                <p className="nc-body mt-3 text-[#504C4A]">
                  Review your current sales channels, operations workflow, and rollout goals in a focused 45-minute working session.
                </p>

                <ul className="nc-text-sm mt-6 space-y-2.5 border-t border-[#DFDBD3] pt-5 text-[#2A2627]">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#1E8A5C]" />
                    <span>Tailored software and enablement scope</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#1E8A5C]" />
                    <span>Live review of storefront, payment, and courier connectors</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#1E8A5C]" />
                    <span>Immediate access to an isolated 24-hour trial sandbox</span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-7">
                {submitted ? (
                  <div className="nc-neu-card nc-card-pad rounded-2xl">
                    <div className="nc-eyebrow text-[#1E8A5C]">Request confirmed</div>
                    <h3 className="font-display nc-card-title mt-2 text-[#141213]">
                      Thank you, {lead.name}. Your walkthrough request is logged.
                    </h3>
                    <p className="nc-body mt-2 text-[#504C4A]">
                      Our advisory team will follow up at <strong className="text-[#141213]">{lead.email}</strong> regarding the <strong className="text-[#141213]">{lead.planTier}</strong> tier.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button type="button" onClick={onTrySandbox} className="nc-neu-accent nc-text-sm min-h-11 rounded-xl px-4 font-semibold text-[#141213]">
                        Explore 24h sandbox
                      </button>
                      <button type="button" onClick={() => setSubmitted(false)} className="nc-neu-btn nc-text-sm min-h-11 rounded-xl px-4 font-medium text-[#141213]">
                        Submit another request
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={submitLead} className="nc-neu-card nc-card-pad space-y-4 rounded-2xl">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="c-name" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Full name *</label>
                        <input
                          id="c-name"
                          required
                          value={lead.name}
                          onChange={(e) => setLead({ ...lead, name: e.target.value })}
                          placeholder="Tariqul Islam"
                          className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
                        />
                      </div>
                      <div>
                        <label htmlFor="c-email" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Work email *</label>
                        <input
                          id="c-email"
                          type="email"
                          required
                          value={lead.email}
                          onChange={(e) => setLead({ ...lead, email: e.target.value })}
                          placeholder="founder@company.com"
                          className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <label htmlFor="c-phone" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Phone / WhatsApp *</label>
                        <input
                          id="c-phone"
                          required
                          value={lead.phone}
                          onChange={(e) => setLead({ ...lead, phone: e.target.value })}
                          placeholder="+880 17XX XXXXXX"
                          className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
                        />
                      </div>
                      <div>
                        <label htmlFor="c-biz" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Organization *</label>
                        <input
                          id="c-biz"
                          required
                          minLength={2}
                          value={lead.businessName}
                          onChange={(e) => setLead({ ...lead, businessName: e.target.value })}
                          placeholder="Company name"
                          className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-1">
                        <label htmlFor="c-tier" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Primary interest</label>
                        <select
                          id="c-tier"
                          value={lead.planTier}
                          onChange={(e) => setLead({ ...lead, planTier: e.target.value })}
                          className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3"
                        >
                          <option value="Starter">Starter</option>
                          <option value="Growth">Growth</option>
                          <option value="Professional">Professional</option>
                          <option value="Enterprise">Enterprise</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="c-notes" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">
                        Brief notes
                      </label>
                      <textarea
                        id="c-notes"
                        rows={3}
                        required
                        value={lead.notes}
                        onChange={(e) => setLead({ ...lead, notes: e.target.value })}
                        placeholder="Share your target markets, sales channels, or enablement goals..."
                        className="nc-neu-input nc-body w-full rounded-xl p-3.5"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="nc-text-xs text-[#6E6966]">Direct advisory response · No spam.</span>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-6 font-semibold text-[#141213] disabled:opacity-60 sm:w-auto"
                      >
                        {submitting ? "Submitting..." : "Request walkthrough"}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Multi-Column Corporate Footer */}
      <footer className="border-t border-white/10 bg-[#141112] text-[#F3EFEA]">
        <div className="nc-container nc-gutter py-12 lg:py-14">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
            {/* Column 1: Brand & Executive Brief */}
            <div className="sm:col-span-2 lg:col-span-4">
              <div className="flex items-center gap-2.5">
                <CubeMark size={26} darkPanel />
                <div>
                  <div className="font-display nc-text-sm font-semibold tracking-[-0.02em] text-[#F3EFEA]">
                    NineCube Digital
                  </div>
                  <div className="nc-text-xs text-[#8E8780]">
                    Business Enablement · CMP · Merchant Club
                  </div>
                </div>
              </div>
              <p className="nc-text-sm mt-4 max-w-[38ch] leading-relaxed text-[#B5AEA7]">
                Unified commerce software, scoped enablement services, and verified cross-border B2B trade for growing businesses.
              </p>

              <form onSubmit={handleFooterBrief} className="mt-5 flex max-w-[360px] flex-col gap-2 min-[380px]:flex-row">
                <label htmlFor="footer-brief-email" className="sr-only">Work email for executive brief</label>
                <input
                  id="footer-brief-email"
                  type="email"
                  required
                  value={briefEmail}
                  onChange={(e) => setBriefEmail(e.target.value)}
                  placeholder="Work email for brief"
                  className="nc-neu-dark-inset nc-text-xs min-h-10 flex-1 rounded-xl px-3 text-[#F3EFEA] placeholder:text-[#8E8780]"
                />
                <button
                  type="submit"
                  className="nc-neu-accent nc-transition nc-text-xs min-h-10 shrink-0 rounded-xl px-4 font-semibold text-[#141112]"
                >
                  Request
                </button>
              </form>
            </div>

            {/* Column 2: Platform */}
            <div className="lg:col-span-2">
              <h3 className="nc-eyebrow text-[#8E8780]">Platform</h3>
              <ul className="nc-text-sm mt-4 space-y-2.5 text-[#B5AEA7]">
                <li><a href="#how-it-works" className="nc-transition hover:text-[#F3EFEA]">How It Works</a></li>
                <li><a href="#platform" className="nc-transition hover:text-[#F3EFEA]">4-Layer Platform</a></li>
                <li><a href="#governance" className="nc-transition hover:text-[#F3EFEA]">Governance &amp; Trust</a></li>
                <li>
                  <a href="/shop/dhaka-thread" target="_blank" rel="noreferrer" className="nc-transition hover:text-[#F3EFEA]">
                    Live Demo Shop
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Solutions */}
            <div className="lg:col-span-2">
              <h3 className="nc-eyebrow text-[#8E8780]">Solutions</h3>
              <ul className="nc-text-sm mt-4 space-y-2.5 text-[#B5AEA7]">
                <li><a href="#solutions" className="nc-transition hover:text-[#F3EFEA]">8 Software Modules</a></li>
                <li><a href="#solutions" className="nc-transition hover:text-[#F3EFEA]">14 Enablement Services</a></li>
                <li><a href="#club" className="nc-transition hover:text-[#F3EFEA]">Merchant Club</a></li>
                <li><a href="#plans" className="nc-transition hover:text-[#F3EFEA]">Bundled Plans</a></li>
              </ul>
            </div>

            {/* Column 4: Client Access */}
            <div className="lg:col-span-2">
              <h3 className="nc-eyebrow text-[#8E8780]">Client Access</h3>
              <ul className="nc-text-sm mt-4 space-y-2.5 text-[#B5AEA7]">
                <li>
                  <button type="button" onClick={onGoLogin} className="nc-transition text-left hover:text-[#F3EFEA]">
                    Workspace Login
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onTrySandbox} className="nc-transition text-left hover:text-[#F3EFEA]">
                    24-Hour Sandbox
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => jumpToContact()} className="nc-transition text-left hover:text-[#F3EFEA]">
                    Talk to NineCube
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => jumpToContact("Professional", "Applying for Merchant Club verification. ")} className="nc-transition text-left hover:text-[#F3EFEA]">
                    Apply to Club
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 5: Policy & Trust */}
            <div className="lg:col-span-2">
              <h3 className="nc-eyebrow text-[#8E8780]">Policy &amp; Trust</h3>
              <ul className="nc-text-sm mt-4 space-y-2.5 text-[#B5AEA7]">
                <li>
                  <button type="button" onClick={() => setPolicyDoc("rbac")} className="nc-transition text-left hover:text-[#F3EFEA]">
                    Access &amp; Roles Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setPolicyDoc("ledger")} className="nc-transition text-left hover:text-[#F3EFEA]">
                    Records &amp; Currency
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setPolicyDoc("privacy")} className="nc-transition text-left hover:text-[#F3EFEA]">
                    Data &amp; Trade Policy
                  </button>
                </li>
                <li><a href="#governance" className="nc-transition hover:text-[#F3EFEA]">Trust Overview</a></li>
              </ul>
            </div>
          </div>

          <div className="nc-text-xs mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-[#8E8780] sm:flex-row sm:items-center">
            <div>© {new Date().getFullYear()} NineCube Digital. South Asia · GCC · Europe · North America · ASEAN.</div>
            <div className="font-mono-num text-[#B5AEA7]">
              BDT · USD · AED · GBP · EUR · SGD
            </div>
          </div>
        </div>
      </footer>

      <PolicyBriefModal
        activeDoc={policyDoc}
        onClose={() => setPolicyDoc(null)}
        onSwitchDoc={(doc) => setPolicyDoc(doc)}
      />
    </div>
  );
}