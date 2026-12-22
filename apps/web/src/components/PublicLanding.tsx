import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Boxes,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Code2,
  CreditCard,
  Globe2,
  Layers,
  PackageCheck,
  Plug,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  TrendingUp,
  Truck,
  Users
} from "lucide-react";
import { api, ApiError } from "../lib/api";
import {
  FieldErrors,
  fieldErrorsFromApi,
  saveEnlistDraft,
  validateEnlist
} from "../lib/businessProfile";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";
import { PublicPlansRoute } from "../pages/PublicPlansRoute";
import { CorporateNavbar, PublicPageId } from "./CorporateNavbar";
import { CubeMark } from "./CubeMark";
import { ClientPortfolioSection } from "./ClientPortfolioSection";
import {
  CorporatePrototypeModal,
  PROTOTYPE_SYSTEMS,
  PrototypeSystem,
  PrototypeSystemId
} from "./CorporatePrototypeModal";
import { HowItWorksHeroVisual } from "./HowItWorksHeroVisual";
import { HeroParticleCanvas } from "./HeroParticleCanvas";
import { AboutHeroVisual, ContactHeroVisual, InsightsHeroVisual } from "./PublicHeroVisuals";
import { ProcessStages } from "./ProcessStages";
import { PublicFooter } from "./PublicFooter";

const VALID_PAGES: PublicPageId[] = [
  "home",
  "enablement",
  "platform",
  "plans",
  "how",
  "insights",
  "about",
  "contact"
];

type HeroWorkflowStep = {
  label: string;
  icon: typeof Store;
};

type HeroOrbitService = {
  label: string;
  description: string;
  tasks: [string, string, string];
  workflow: [HeroWorkflowStep, HeroWorkflowStep, HeroWorkflowStep];
};

const HERO_ORBIT_SERVICES: HeroOrbitService[] = [
  {
    label: "Enablement",
    description: "Storefronts, payments and local delivery connections.",
    tasks: ["Storefront", "Checkout", "Delivery"],
    workflow: [
      { label: "Online store", icon: Store },
      { label: "BDT checkout", icon: CreditCard },
      { label: "Local delivery", icon: Truck }
    ]
  },
  {
    label: "Management",
    description: "See products, orders and inventory in one connected view.",
    tasks: ["Products", "Orders", "Inventory"],
    workflow: [
      { label: "Order Confirmed", icon: CheckCircle2 },
      { label: "Shelf Reserved", icon: PackageCheck },
      { label: "Courier Out", icon: Truck }
    ]
  },
  {
    label: "Ecosystem",
    description: "Connect local gateways, couriers and business partners.",
    tasks: ["Payments", "Couriers", "Partners"],
    workflow: [
      { label: "Factory & Mill", icon: Briefcase },
      { label: "Wholesale Hubs", icon: Layers },
      { label: "Export Buyers", icon: Globe2 }
    ]
  }
];

const HERO_SERVICE_DWELL_MS = 6200;

const ENABLEMENT_CAPABILITIES = [
  {
    num: "01 / DIGITAL INFRASTRUCTURE",
    title: "Business websites & e-commerce",
    desc: "Business websites, online stores and digital experiences designed around your customers, products and operating needs."
  },
  {
    num: "02 / COMMERCE IMPLEMENTATION",
    title: "Commerce setup & integration",
    desc: "Store configuration, catalogue structure, payment and courier connections, and essential commerce workflows."
  },
  {
    num: "03 / BUSINESS TECHNOLOGY",
    title: "Platforms, CRM & automation",
    desc: "Custom web platforms, customer management systems, workflow automation and AI-assisted customer support."
  },
  {
    num: "04 / GROWTH & OPTIMIZATION",
    title: "Performance & improvement",
    desc: "SEO foundations, analytics, conversion improvements and practical recommendations for ongoing development."
  }
];

const ENABLEMENT_SERVICES = [
  {
    num: "WEBSITES & ONLINE STORES",
    title: "Websites & online stores",
    desc: "Give customers a clear, mobile-friendly place to browse products and place orders.",
    tag: "Sell online",
    deliverables: ["Mobile storefront", "Product catalogue", "Domain setup"],
    previewSteps: ["Product catalogue", "BDT checkout", "Order confirmation"],
    previewText: "Customers browse products, pay in BDT, and place orders online.",
    previewImage: "/images/sa-corp-commerce.jpg",
    prototypeId: "dhakathread" as const,
    icon: Store
  },
  {
    num: "PAYMENTS & DELIVERY",
    title: "Payments & delivery",
    desc: "Accept bKash, Nagad or SSLCommerz payments and arrange delivery through local couriers.",
    tag: "Accept payments",
    deliverables: ["bKash / Nagad / SSLCommerz", "Pathao / Steadfast", "Order updates"],
    previewSteps: ["Payment received", "Stock reserved", "Courier booked"],
    previewText: "Accept bKash or Nagad payments, then arrange local courier delivery.",
    previewImage: "/images/sa-corp-fulfillment.jpg",
    prototypeId: "dhakathread" as const,
    icon: Truck
  },
  {
    num: "CUSTOMER FOLLOW-UP",
    title: "Customer enquiries & follow-up",
    desc: "Keep customer details, enquiries and follow-ups organised in one place.",
    tag: "Stay on top of enquiries",
    deliverables: ["Customer records", "Follow-up reminders", "Enquiry routing"],
    previewSteps: ["Enquiry logged", "Owner assigned", "Follow-up tracked"],
    previewText: "Track new enquiries and see who should follow up next.",
    previewImage: "/images/sa-corp-executive.jpg",
    prototypeId: "multibranch" as const,
    icon: Code2
  },
  {
    num: "SALES & OPERATIONS",
    title: "Sales & operations review",
    desc: "Review orders, deliveries and payments to spot what needs attention next.",
    tag: "Improve day-to-day work",
    deliverables: ["Order & stock review", "Cash-to-bank checks", "Monthly action plan"],
    previewSteps: ["Orders & dispatch", "Cash matched", "Next fix prioritised"],
    previewText: "Review orders, deliveries and payments to find what needs attention.",
    previewImage: "/images/sa-corp-trade.jpg",
    prototypeId: "wholesale" as const,
    icon: TrendingUp
  }
];

const ENABLEMENT_PROCESS_PATH =
  "M77 310C150 310 160 160 243 160s96 150 179 150 98-105 154-105";

const ENABLEMENT_PROCESS_STEPS = [
  { label: "Order placed", icon: ShoppingBag, left: "12%", top: "64.6%" },
  { label: "Payment received", icon: CreditCard, left: "38%", top: "33.3%" },
  { label: "Stock reserved", icon: PackageCheck, left: "66%", top: "64.6%" },
  { label: "Courier booked", icon: Truck, left: "90%", top: "42.7%" }
];

const PLATFORM_SIDEBAR_VIEWS: Record<
  string,
  { heading: string; bars: number[]; metrics: [string, string, string] }
> = {
  Overview: {
    heading: "Business overview",
    bars: [32, 48, 41, 70, 58, 86, 74, 96],
    metrics: ["ORDERS", "PRODUCTS", "REVENUE"]
  },
  Dashboard: {
    heading: "Business overview",
    bars: [32, 48, 41, 70, 58, 86, 74, 96],
    metrics: ["ORDERS", "PRODUCTS", "REVENUE"]
  },
  Products: {
    heading: "Catalogue & SKU view",
    bars: [54, 62, 78, 68, 82, 91, 84, 72],
    metrics: ["ACTIVE SKUS", "CATEGORIES", "READY"]
  },
  Orders: {
    heading: "Order flow",
    bars: [40, 56, 65, 74, 88, 79, 92, 95],
    metrics: ["INCOMING", "PACKED", "DISPATCHED"]
  },
  Inventory: {
    heading: "Stock availability",
    bars: [85, 72, 64, 58, 80, 90, 76, 68],
    metrics: ["ON SHELF", "RESERVED", "REORDER"]
  },
  Customers: {
    heading: "Customer activity",
    bars: [36, 44, 52, 64, 71, 78, 85, 92],
    metrics: ["RETAIL", "WHOLESALE", "REPEAT"]
  },
  Courier: {
    heading: "Delivery & dispatch",
    bars: [48, 60, 72, 66, 84, 88, 79, 94],
    metrics: ["BOOKED", "IN TRANSIT", "DELIVERED"]
  },
  Payments: {
    heading: "Payment workflows",
    bars: [42, 55, 68, 75, 81, 89, 86, 97],
    metrics: ["ONLINE PAY", "COD MATCHED", "SETTLED"]
  },
  Reports: {
    heading: "Performance view",
    bars: [38, 52, 60, 73, 69, 84, 91, 98],
    metrics: ["SALES", "COSTS", "NET CLEAR"]
  }
};

const PLATFORM_MODULES = [
  {
    title: "Online Store",
    desc: "Storefront and content",
    icon: Store,
    category: "Channel",
    summary: "Run a branded web storefront synced directly with your showroom catalogue and stock.",
    features: ["Mobile-ready product pages", "Live stock availability", "Banner & collection manager"]
  },
  {
    title: "Products",
    desc: "Catalogue and product data",
    icon: ShoppingBag,
    category: "Catalogue",
    summary: "Centralize SKUs, variants, pricing tiers, and media in one structured product master.",
    features: ["Size, color & variant matrix", "BDT & USD pricing rules", "Bulk import & updates"]
  },
  {
    title: "Orders",
    desc: "Order processing and status",
    icon: PackageCheck,
    category: "Operations",
    summary: "Track every showroom, social, and web order from confirmation through delivery.",
    features: ["Unified order queue", "Instant stock reservation", "Invoice & packing slips"]
  },
  {
    title: "Inventory",
    desc: "Stock and availability",
    icon: Boxes,
    category: "Stock",
    summary: "Prevent overselling with one shared inventory count across physical shelves and online.",
    features: ["Multi-location stock levels", "Low-stock alerts", "Return & restock logs"]
  },
  {
    title: "Customers",
    desc: "Customer records",
    icon: Users,
    category: "CRM",
    summary: "Keep buyer profiles, purchase history, and repeat order notes in one searchable view.",
    features: ["Full order & return history", "Retail & wholesale segments", "Delivery address book"]
  },
  {
    title: "Courier",
    desc: "Delivery integrations",
    icon: Truck,
    category: "Logistics",
    summary: "Book parcels and track dispatch status with local Bangladesh couriers without re-typing.",
    features: ["Steadfast, Pathao & RedX sync", "One-click consignment ID", "Live transit & return status"]
  },
  {
    title: "Payments",
    desc: "Payment workflows",
    icon: CreditCard,
    category: "Payments",
    summary: "Accept online gateways and match Cash-on-Delivery collections cleanly against orders.",
    features: ["bKash, Nagad & SSLCommerz", "COD collection matching", "Shareable payment links"]
  },
  {
    title: "Finance",
    desc: "Accounting and financial view",
    icon: Layers,
    category: "Ledger",
    summary: "See daily revenue, courier fees, operating expenses, and net margin in one ledger.",
    features: ["Courier payout reconciliation", "Expense & COGS tracking", "BDT & USD summary"]
  },
  {
    title: "Reports",
    desc: "Sales and performance insight",
    icon: BarChart3,
    category: "Analytics",
    summary: "Turn daily transactions into clear owner-ready reports on products, channels, and margin.",
    features: ["Channel-by-channel sales", "Top & slow-moving SKUs", "Exportable daily summaries"]
  },
  {
    title: "Staff & Roles",
    desc: "Team access and permissions",
    icon: ShieldCheck,
    category: "Governance",
    summary: "Control who can edit prices, approve refunds, pack parcels, or view financial totals.",
    features: ["Role-based permissions", "Branch & desk assignment", "Activity audit trail"]
  },
  {
    title: "Integrations",
    desc: "Connected business services",
    icon: Plug,
    category: "Ecosystem",
    summary: "Connect messaging, analytics, accounting, and external commerce tools into one hub.",
    features: ["Webhook & API connectors", "Pixel & analytics sync", "Third-party ERP bridge"]
  },
  {
    title: "Administration",
    desc: "Workspace configuration",
    icon: Settings,
    category: "System",
    summary: "Configure business details, tax rules, currency formats, and notification preferences.",
    features: ["Store & branch settings", "Tax & invoice templates", "Domain & security controls"]
  }
];

const INTEREST_OPTIONS = [
  "Website & e-commerce",
  "Business platform",
  "Automation & CRM",
  "Growth & optimization",
  "Partnership",
  "Not sure yet"
];

export function PublicLanding({
  onGoLogin,
  onGoSignUp,
  onTrySandbox,
  onToast
}: {
  onGoLogin: () => void;
  onGoSignUp: () => void;
  onTrySandbox: () => void;
  onToast: (msg: string) => void;
}) {
  const { setCatalogTab } = useServiceConfiguration();

  const [publicPage, setPublicPage] = useState<PublicPageId>("home");
  const [heroServiceIdx, setHeroServiceIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroHovered, setHeroHovered] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [heroReducedMotion, setHeroReducedMotion] = useState(false);
  const heroCardRef = useRef<HTMLDivElement>(null);
  const heroPointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false
  });
  const [enablementActiveIdx, setEnablementActiveIdx] = useState(0);
  const [activePrototype, setActivePrototype] = useState<PrototypeSystem | null>(null);
  const [hoveredModuleTitle, setHoveredModuleTitle] = useState<string | null>(null);
  const [homeWorkspaceTab, setHomeWorkspaceTab] = useState("Dashboard");
  const [platformWorkspaceTab, setPlatformWorkspaceTab] = useState("Overview");

  const [lead, setLead] = useState({
    name: "",
    businessName: "",
    email: "",
    phone: "",
    businessType: "Retail / E-commerce",
    stage: "Already selling",
    planTier: "Professional",
    interestArea: "",
    notes: ""
  });
  const [leadErrors, setLeadErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Sync URL hash to prototype page ids
  useEffect(() => {
    const syncFromHash = () => {
      const raw = window.location.hash.replace(/^#\/?/, "").trim();
      if (!raw || raw === "top") {
        setPublicPage("home");
        return;
      }
      if (raw === "how-it-works") {
        setPublicPage("how");
        return;
      }
      if (raw === "solutions") {
        setPublicPage("enablement");
        return;
      }
      if (VALID_PAGES.includes(raw as PublicPageId)) {
        setPublicPage(raw as PublicPageId);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  // Quietly warm route hero backdrops & first showcase poster after initial paint
  // so switching between Home, Platform, Plans, How It Works, Insights, and Contact renders instantly.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ((navigator as any).connection?.saveData) return;
    const urls = [
      "/images/platform_hero_dhaka_1797242390346.jpg",
      "/images/plans_hero_dhaka_1797242389970.jpg",
      "/images/sa-corp-fulfillment.jpg",
      "/images/bd-insights-playbook.jpg",
      "/images/sa-corp-commerce.jpg",
      "/images/enablement-foundations-field.svg",
      "/demos/stage-02-poster.webp"
    ];
    let cancelled = false;
    const warmAll = () => {
      if (cancelled) return;
      for (const src of urls) {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
      }
    };
    const ric = (window as any).requestIdleCallback;
    const handle = typeof ric === "function"
      ? ric(warmAll, { timeout: 1500 })
      : window.setTimeout(warmAll, 700);
    return () => {
      cancelled = true;
      if (typeof ric === "function" && typeof (window as any).cancelIdleCallback === "function") {
        (window as any).cancelIdleCallback(handle);
      } else {
        window.clearTimeout(handle as number);
      }
    };
  }, []);

  useEffect(() => {
    const node = heroCardRef.current;
    if (!node) return;

    const updateVisibility = () => {
      const bounds = node.getBoundingClientRect();
      const inViewport = bounds.bottom > 0 && bounds.top < window.innerHeight;
      setHeroInView(!document.hidden && inViewport);
    };

    const observer = new IntersectionObserver(([entry]) => {
      setHeroInView(!document.hidden && entry.isIntersecting);
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, [publicPage]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setHeroReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (
      publicPage !== "home" ||
      heroPaused ||
      heroHovered ||
      !heroInView ||
      heroReducedMotion
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setHeroServiceIdx((previous) => (previous + 1) % HERO_ORBIT_SERVICES.length);
    }, HERO_SERVICE_DWELL_MS);
    return () => window.clearInterval(timer);
  }, [publicPage, heroPaused, heroHovered, heroInView, heroReducedMotion]);

  function go(page: PublicPageId) {
    setPublicPage(page);
    window.location.hash = page === "home" ? "#home" : `#${page}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function jumpToEnlist(planTier?: string, notePrefix?: string) {
    setLead((prev) => ({
      ...prev,
      ...(planTier ? { planTier } : {}),
      ...(notePrefix ? { notes: notePrefix } : {})
    }));
    setSubmitted(false);
    setLeadErrors({});
    go("contact");
  }

  function openPrototype(id: PrototypeSystemId) {
    const example = PROTOTYPE_SYSTEMS.find((item) => item.id === id);
    if (!example) {
      throw new Error(`Unknown system example: ${id}`);
    }
    setActivePrototype(example);
  }

  async function submitLead(e: React.FormEvent) {
    e.preventDefault();
    const trimmedNotes = lead.notes.trim();
    const combinedNotes = [
      lead.interestArea ? `Area of interest: ${lead.interestArea}` : "",
      trimmedNotes
    ]
      .filter(Boolean)
      .join(" — ");

    const payload = {
      name: lead.name.trim(),
      email: lead.email.trim(),
      phone: lead.phone.trim() || "+880 1700 000000",
      businessName: lead.businessName.trim() || "Prospective Business",
      businessType: lead.businessType,
      stage: lead.stage,
      planTier: lead.planTier,
      notes: combinedNotes || "Prototype contact inquiry"
    };

    const validation = validateEnlist({
      ...payload,
      businessName: payload.businessName
    });

    if (Object.keys(validation).length > 0) {
      setLeadErrors(validation);
      onToast("Please provide your name, valid email address, and inquiry notes.");
      return;
    }

    setSubmitting(true);
    setLeadErrors({});
    try {
      await api("/api/contact", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      saveEnlistDraft({
        fullName: payload.name,
        businessName: payload.businessName,
        email: payload.email,
        phone: payload.phone,
        businessType: "Retail / E-commerce",
        stage: "Already selling",
        planTier: "Professional"
      });
      setSubmitted(true);
      onToast("Inquiry received. Our team in Dhaka will follow up shortly.");
    } catch (err: any) {
      if (err instanceof ApiError) {
        setLeadErrors(fieldErrorsFromApi(err));
      }
      onToast(err?.message || "Could not send inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  const activeHeroService = HERO_ORBIT_SERVICES[heroServiceIdx];
  const homeUi = PLATFORM_SIDEBAR_VIEWS[homeWorkspaceTab] || PLATFORM_SIDEBAR_VIEWS.Dashboard;
  const platUi =
    PLATFORM_SIDEBAR_VIEWS[platformWorkspaceTab] || PLATFORM_SIDEBAR_VIEWS.Overview;

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f1e9] text-[#22231f]">
      <CorporateNavbar
        currentPublicPage={publicPage}
        onNavigatePublicPage={go}
        onSelectSolutionTab={setCatalogTab}
        onGoLogin={onGoLogin}
        onGoSignUp={onGoSignUp}
        onBookWalkthrough={jumpToEnlist}
      />

      <main className="flex-1">
        {/* ================= HOME PAGE ================= */}
        {publicPage === "home" && (
          <div>
            <section
              className="relative min-h-[calc(100svh-76px)] overflow-hidden bg-[#242520] text-white"
              onMouseMove={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                heroPointerRef.current = {
                  x: event.clientX - rect.left,
                  y: event.clientY - rect.top,
                  active: true
                };
              }}
              onMouseLeave={() => {
                heroPointerRef.current.active = false;
              }}
            >
              <img
                src="/images/ninecube-system-abstract.svg"
                alt=""
                aria-hidden="true"
                decoding="async"
                fetchPriority="high"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#181915]/95 via-[#22231f]/78 to-[#22231f]/42"
              />
              <div className="pointer-events-none absolute inset-0 opacity-55">
                <HeroParticleCanvas
                  activeIndex={heroServiceIdx}
                  paused={heroPaused || heroHovered}
                  inView={heroInView}
                  reducedMotion={heroReducedMotion}
                  pointerRef={heroPointerRef}
                />
              </div>

              <div className="relative z-10 mx-auto grid min-h-[calc(100svh-66px)] w-full max-w-[1840px] grid-cols-1 items-center gap-8 px-4 py-10 sm:gap-10 sm:px-8 sm:py-12 lg:min-h-[calc(100svh-76px)] lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-12 lg:px-12 lg:py-14 xl:px-16">
                <div className="w-full max-w-[590px]">
                  <div
                    className="nc-hero-copy-enter font-sans text-[11px] font-[750] uppercase tracking-[0.17em] text-[#f6b23d]"
                    style={{ animationDelay: "0ms" }}
                  >
                    Digital business enablement
                  </div>
                  <h1
                    className="font-display nc-prototype-home-title nc-hero-copy-enter text-white [text-wrap:balance]"
                    style={{ animationDelay: "60ms" }}
                  >
                    Build. Manage.
                    <br />
                    <span className="text-[#f6b23d]">Grow.</span> With clarity.
                  </h1>

                  <p
                    className="nc-hero-copy-enter font-sans max-w-[520px] text-[17px] leading-[1.75] text-[#d5d4cb]"
                    style={{ animationDelay: "120ms" }}
                  >
                    We connect digital infrastructure, commerce management and business operations to help businesses move forward with confidence.
                  </p>

                  <div
                    className="nc-hero-copy-enter mt-[26px] flex flex-col gap-3 sm:mt-[30px] sm:flex-row sm:flex-wrap sm:items-center"
                    style={{ animationDelay: "180ms" }}
                  >
                    <button
                      type="button"
                      onClick={() => go("enablement")}
                      className="nc-neu-accent-dark nc-transition nc-btn-press inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 font-sans text-[13px] font-semibold text-[#141213] sm:w-auto"
                    >
                      <span>Explore enablement</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => go("platform")}
                      className="nc-transition nc-btn-press inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#e7e2d7] bg-[#f6f4ee] px-5 py-3.5 font-sans text-[13px] font-semibold text-[#141213] shadow-[0_8px_22px_-12px_rgba(0,0,0,0.55)] hover:-translate-y-0.5 hover:border-[#f59e0b] hover:bg-white sm:w-auto"
                    >
                      <span>Explore the platform</span>
                    </button>
                  </div>

                  <div
                    className="nc-hero-copy-enter mt-[35px] flex items-center gap-3 font-sans text-[11px] font-medium text-[#c7c5bb]"
                    style={{ animationDelay: "230ms" }}
                  >
                    <span aria-hidden="true" className="h-[7px] w-[7px] rounded-full bg-[#f59e0b]" />
                    <span>Turning Complexity into Clarity</span>
                  </div>
                </div>

                <div className="w-full">
                  <div
                    ref={heroCardRef}
                    className={`nc-home-hero-card nc-reel-frame rounded-2xl border border-[#e7e2d7] bg-[#f6f4ee] p-2 shadow-[0_28px_70px_-28px_rgba(0,0,0,0.7)] sm:p-2.5 ${
                      heroPaused || heroHovered || !heroInView ? "is-paused" : ""
                    }`}
                    onMouseEnter={() => setHeroHovered(true)}
                    onMouseLeave={() => setHeroHovered(false)}
                    onFocusCapture={() => setHeroHovered(true)}
                    onBlurCapture={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                        setHeroHovered(false);
                      }
                    }}
                  >
                    <div className="relative flex min-h-[380px] w-full flex-col overflow-hidden rounded-xl border border-[#2f302a] bg-[#1e1f1b] p-4 text-white sm:min-h-[450px] sm:p-7">
                      <div
                        role="group"
                        aria-label="Choose a service area"
                        className="relative z-10 grid w-full max-w-[420px] grid-cols-3 gap-2"
                      >
                        {HERO_ORBIT_SERVICES.map((service, index) => {
                          const isActive = heroServiceIdx === index;
                          return (
                            <button
                              key={service.label}
                              type="button"
                              onClick={() => setHeroServiceIdx(index)}
                              aria-label={`Show ${service.label} services`}
                              aria-pressed={isActive}
                              className={`nc-home-service-tab relative min-h-10 overflow-hidden rounded-xl px-2 font-sans text-[12px] font-semibold sm:px-3 ${
                                isActive
                                  ? "is-active nc-neu-accent-dark text-[#141213]"
                                  : "border border-[#3f4038] bg-[#2a2b25] text-[#f3efea]"
                              }`}
                            >
                              <span className="relative z-10">{service.label}</span>
                              {isActive && !heroReducedMotion && (
                                <span
                                  key={`${service.label}-${heroServiceIdx}`}
                                  aria-hidden="true"
                                  className={`nc-reel-progress ${
                                    heroPaused || heroHovered || !heroInView
                                      ? "nc-reel-progress-paused"
                                      : ""
                                  }`}
                                  style={{ animationDuration: `${HERO_SERVICE_DWELL_MS}ms` }}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="relative z-10 grid flex-1 items-center gap-6 py-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(280px,1.1fr)]">
                        <div
                          className="max-w-[330px]"
                          aria-live={
                            heroPaused || heroHovered || heroReducedMotion || !heroInView
                              ? "polite"
                              : "off"
                          }
                          aria-atomic="true"
                        >
                          <div key={activeHeroService.label} className="nc-hero-copy-enter">
                            <h2 className="font-display mt-0 text-[clamp(28px,2.8vw,34px)] font-[650] leading-[1.06] tracking-[-0.04em] text-white">
                              {activeHeroService.label}
                            </h2>
                            <p className="mt-3 max-w-[300px] font-sans text-[13px] leading-[1.6] text-[#d5d4cb]">
                              {activeHeroService.description}
                            </p>
                          </div>
                        </div>

                        <div
                          className="nc-home-orbit relative mx-auto aspect-square w-full max-w-[305px] opacity-90"
                          aria-hidden="true"
                        >
                          <svg
                            aria-hidden="true"
                            className="absolute inset-0 h-full w-full"
                            viewBox="0 0 360 360"
                            fill="none"
                          >
                            <path d="M180 64 180 296M80 238 280 122" stroke="#8d8a7e" strokeOpacity=".16" />
                          </svg>

                          {HERO_ORBIT_SERVICES.map((service, layerIndex) => (
                            <div
                              key={service.label}
                              className={`nc-home-orbit-layer nc-home-orbit-layer-${layerIndex} ${
                                heroServiceIdx === layerIndex ? "is-active" : ""
                              }`}
                            >
                              {[0, 1, 2].map((cubeIndex) => (
                                <span
                                  key={cubeIndex}
                                  className={`nc-home-orbit-cube-position nc-home-orbit-cube-position-${cubeIndex}`}
                                >
                                  <svg className="nc-home-orbit-cube" viewBox="0 0 50 50" fill="none">
                                    <path
                                      d="M25 3 45 14 25 25 5 14 25 3Z"
                                      fill="var(--cube-top)"
                                      stroke="var(--cube-edge)"
                                      strokeWidth="1.5"
                                    />
                                    <path
                                      d="M5 14 25 25V48L5 37V14Z"
                                      fill="var(--cube-left)"
                                      stroke="var(--cube-edge)"
                                      strokeWidth="1.5"
                                    />
                                    <path
                                      d="M45 14 25 25V48L45 37V14Z"
                                      fill="var(--cube-right)"
                                      stroke="var(--cube-edge)"
                                      strokeWidth="1.5"
                                    />
                                  </svg>
                                  <span
                                    className={`nc-home-orbit-cube-label nc-home-orbit-cube-label-${cubeIndex}`}
                                  >
                                    <span className="nc-home-orbit-cube-label-text font-sans">
                                      {service.tasks[cubeIndex]}
                                    </span>
                                  </span>
                                </span>
                              ))}
                            </div>
                          ))}
                          <div className="nc-home-orbit-center-mark">
                            <CubeMark size={24} darkPanel />
                          </div>
                        </div>
                      </div>

                      <div
                        role="group"
                        aria-label={`${activeHeroService.label} example flow`}
                        key={activeHeroService.label}
                        className="nc-home-workflow nc-home-workflow-enter relative z-10 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 rounded-xl border border-white/15 bg-[#141213]/75 px-2 py-2 sm:gap-3 sm:px-3"
                      >
                        {activeHeroService.workflow.map((step, index) => {
                          const StepIcon = step.icon;

                          return (
                            <React.Fragment key={step.label}>
                              <div
                                className="nc-home-workflow-step flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-1.5 py-1.5 text-center sm:flex-row sm:gap-2 sm:px-2"
                                style={{ animationDelay: `${((3 - index) % 3) * -1600}ms` }}
                              >
                                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#f6b23d]">
                                  <StepIcon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
                                </span>
                                <span className="nc-home-workflow-label font-sans text-[10px] font-semibold leading-tight text-[#e2e0d8] sm:text-[11px]">
                                  {step.label}
                                </span>
                              </div>
                              {index < activeHeroService.workflow.length - 1 && (
                                <span
                                  aria-hidden="true"
                                  className="nc-home-workflow-connector h-px w-3 bg-white/25 sm:w-6"
                                  style={{ animationDelay: `${index * 100 + 80}ms` }}
                                />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. White Section — Connected Pillars */}
            <section className="bg-[#fffefa] py-16 lg:py-24">
              <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
                <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-8">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#66605C]">
                      What we bring together
                    </div>
                    <h2 className="font-display mt-3 max-w-[680px] text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#141213]">
                      More than a digital service.
                      <br />
                      A connected business approach.
                    </h2>
                  </div>
                  <p className="max-w-[400px] text-[15px] leading-[1.7] text-[#4B4644]">
                    Businesses rarely need technology in isolation. They need the right infrastructure, practical management and connections that work together.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                  <article className="nc-neu-card nc-neu-card-hover flex h-full min-h-[260px] flex-col rounded-2xl p-7 lg:min-h-[280px] lg:p-8">
                    <div className="nc-eyebrow text-[#9E5700]">BUILD</div>
                    <div className="nc-neu-inset mb-4 mt-6 grid h-11 w-11 place-items-center rounded-xl text-[#141213]">
                      <svg className="h-5 w-5 text-[#9E5700]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    </div>
                    <h3 className="font-display mb-2 text-[22px] font-semibold tracking-[-0.015em] text-[#141213]">
                      Enablement
                    </h3>
                    <p className="nc-text-sm max-w-[44ch] leading-relaxed text-[#504C4A]">
                      Design and implement the digital foundations your business needs to launch, operate and grow.
                    </p>
                    <button
                      type="button"
                      onClick={() => go("enablement")}
                      className="nc-transition mt-auto flex items-center gap-1.5 pt-6 text-left text-xs font-semibold text-[#141213] hover:text-[#9E5700]"
                    >
                      <span>Explore enablement</span>
                      <span className="text-[#9E5700]">→</span>
                    </button>
                  </article>

                  <article className="nc-neu-card nc-neu-card-hover flex h-full min-h-[260px] flex-col rounded-2xl p-7 lg:min-h-[280px] lg:p-8">
                    <div className="nc-eyebrow text-[#9E5700]">MANAGE</div>
                    <div className="nc-neu-inset mb-4 mt-6 grid h-11 w-11 place-items-center rounded-xl text-[#141213]">
                      <svg className="h-5 w-5 text-[#9E5700]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                    </div>
                    <h3 className="font-display mb-2 text-[22px] font-semibold tracking-[-0.015em] text-[#141213]">
                      Management
                    </h3>
                    <p className="nc-text-sm max-w-[44ch] leading-relaxed text-[#504C4A]">
                      Bring sales, orders, inventory, customers and performance into a more connected view.
                    </p>
                    <button
                      type="button"
                      onClick={() => go("platform")}
                      className="nc-transition mt-auto flex items-center gap-1.5 pt-6 text-left text-xs font-semibold text-[#141213] hover:text-[#9E5700]"
                    >
                      <span>Explore the platform</span>
                      <span className="text-[#9E5700]">→</span>
                    </button>
                  </article>

                  <article className="nc-neu-card nc-neu-card-hover flex h-full min-h-[260px] flex-col rounded-2xl p-7 lg:min-h-[280px] lg:p-8">
                    <div className="nc-eyebrow text-[#9E5700]">CONNECT</div>
                    <div className="nc-neu-inset mb-4 mt-6 grid h-11 w-11 place-items-center rounded-xl text-[#141213]">
                      <svg className="h-5 w-5 text-[#9E5700]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <h3 className="font-display mb-2 text-[22px] font-semibold tracking-[-0.015em] text-[#141213]">
                      Ecosystem
                    </h3>
                    <p className="nc-text-sm max-w-[44ch] leading-relaxed text-[#504C4A]">
                      Build stronger connections across suppliers, service partners, logistics and commerce.
                    </p>
                    <button
                      type="button"
                      onClick={() => go("about")}
                      className="nc-transition mt-auto flex items-center gap-1.5 pt-6 text-left text-xs font-semibold text-[#141213] hover:text-[#9E5700]"
                    >
                      <span>Our approach</span>
                      <span className="text-[#9E5700]">→</span>
                    </button>
                  </article>
                </div>
              </div>
            </section>

            {/* 3. Dark Section — The Business Reality */}
            <section className="bg-[#242520] py-16 text-white lg:py-24">
              <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-12">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#e5ad48]">
                    The business reality
                  </div>
                  <h2 className="font-display mt-3 max-w-[650px] text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.08] tracking-[-0.025em] text-white">
                    Growth gets harder when everything works separately.
                  </h2>
                  <p className="mt-4 max-w-[420px] text-[15px] leading-[1.7] text-[#b8b8ad]">
                    Disconnected tools and processes create friction. We help bring the moving parts into a clearer operating picture.
                  </p>
                </div>

                <div className="grid gap-3">
                  {[
                    {
                      id: "channels",
                      title: "Sales happen across disconnected channels.",
                      desc: "Customer conversations, orders and transactions are difficult to reconcile."
                    },
                    {
                      id: "operations",
                      title: "Operations depend on manual coordination.",
                      desc: "Inventory, fulfilment and team activities become harder to manage."
                    },
                    {
                      id: "decisions",
                      title: "Decisions lack a connected view.",
                      desc: "Business owners need timely visibility into performance and priorities."
                    }
                  ].map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-4 border-b border-[#484941] py-4"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f3b13e]"
                      />
                      <div>
                        <strong className="block text-[15px] font-semibold text-white">
                          {item.title}
                        </strong>
                        <small className="mt-1 block text-xs leading-relaxed text-[#b8b8ad]">
                          {item.desc}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. Paper Section — A Practical Journey */}
            <section className="py-16 lg:py-24">
              <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
                <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-8">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#66605C]">
                      A practical journey
                    </div>
                    <h2 className="font-display mt-3 max-w-[780px] text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#141213]">
                      From understanding the challenge
                      <br />
                      to improving the outcome.
                    </h2>
                  </div>
                  <p className="max-w-[400px] text-[15px] leading-[1.7] text-[#4B4644]">
                    Every engagement starts with the business context. Technology follows the requirement—not the other way around.
                  </p>
                </div>

                <ProcessStages />
              </div>
            </section>

            {/* 5. Dark Section — Connected Commerce Management + Platform Preview */}
            <section className="bg-[#242520] py-16 text-white lg:py-24">
              <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-4 sm:px-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14 lg:px-12">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#e5ad48]">
                    Connected commerce management
                  </div>
                  <h2 className="font-display mb-5 mt-3 text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.08] tracking-[-0.025em] text-white">
                    See the business beyond the transaction.
                  </h2>
                  <p className="text-[15px] leading-[1.7] text-[#b8b8ad]">
                    A connected workspace for the everyday moving parts of digital commerce—from products and orders to inventory, customers and performance.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => go("platform")}
                      className="nc-neu-accent-dark nc-transition nc-btn-press inline-flex items-center gap-2.5 rounded-xl px-5 py-3.5 text-[13px] font-semibold text-[#141213]"
                    >
                      <span>Explore platform</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => go("plans")}
                      className="nc-transition nc-btn-press inline-flex items-center rounded-xl border border-[#e7e2d7] bg-[#f6f4ee] px-5 py-3.5 text-[13px] font-semibold text-[#141213] hover:border-[#f59e0b] hover:bg-white"
                    >
                      View plans
                    </button>
                  </div>
                </div>

                {/* Prototype .platform-ui Card */}
                <div className="nc-neu-card rounded-2xl p-4 text-[#141213] shadow-[0_24px_60px_rgba(0,0,0,0.32)]">
                  <div className="flex justify-between px-2 pb-4 pt-1 text-[11px] font-semibold tracking-[0.04em]">
                    <span>NINECUBE / MERCHANT WORKSPACE</span>
                    <span className="inline-flex items-center gap-1.5 text-[#141213]">
                      <span className="h-2 w-2 rounded-full bg-[#141213]" />
                      Workspace
                    </span>
                  </div>

                  <div className="grid grid-cols-[90px_1fr] gap-3 sm:grid-cols-[120px_1fr]">
                    <aside className="nc-neu-inset grid content-start gap-1 rounded-xl p-1.5 text-[11px] text-[#504C4A]">
                      <b className="px-2 py-1 text-[10px] tracking-[0.06em] text-[#141213]">
                        OVERVIEW
                      </b>
                      {["Dashboard", "Products", "Orders", "Inventory", "Customers", "Reports"].map(
                        (tab) => (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setHomeWorkspaceTab(tab)}
                            className={`nc-transition rounded-lg px-2.5 py-1.5 text-left font-medium ${
                              homeWorkspaceTab === tab
                                ? "nc-neu-card font-semibold text-[#141213] shadow-sm"
                                : "text-[#504C4A] hover:text-[#141213]"
                            }`}
                          >
                            {tab}
                          </button>
                        )
                      )}
                    </aside>

                    <div className="p-2">
                      <h4 className="font-display mb-3 text-base font-semibold tracking-[-0.015em] text-[#141213]">
                        {homeUi.heading}
                      </h4>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {homeUi.metrics.map((m, idx) => (
                          <div
                            key={m}
                            className={`nc-neu-card rounded-xl px-3 py-3 ${
                              idx === 2 ? "hidden sm:block" : ""
                            }`}
                          >
                            <small className="nc-text-xs block text-[#66605C]">{m}</small>
                            <strong className="font-mono-num mt-1 block text-[17px] text-[#141213]">—</strong>
                          </div>
                        ))}
                      </div>

                      <div className="nc-neu-inset mt-3 flex h-[108px] items-end gap-2 rounded-xl p-3">
                        {homeUi.bars.map((pct, idx) => (
                          <div
                            key={idx}
                            style={{
                              height: `${pct}%`,
                              transitionDelay: `${idx * 40}ms`
                            }}
                            className={`nc-proto-bar min-h-[15%] flex-1 rounded-t-[3px] ${
                              idx % 2 === 1 ? "bg-[#aeb89f]" : "bg-[#e4a63a]"
                            }`}
                          />
                        ))}
                      </div>

                      <div className="mt-2 text-[10px] text-[#66605C]">
                        Illustrative interface preview · sample layout, not live business data
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 6. White Section — Insights */}
            <section className="bg-[#fffefa] py-16 lg:py-24">
              <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
                <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-8">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#66605C]">
                      Ideas for better business
                    </div>
                    <h2 className="font-display mt-3 max-w-[680px] text-[clamp(32px,3.6vw,48px)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#141213]">
                      Useful perspectives.
                      <br />
                      Practical intelligence.
                    </h2>
                  </div>
                  <p className="max-w-[400px] text-[15px] leading-[1.7] text-[#4B4644]">
                    Explore thinking on digital commerce, business technology and the changing operating landscape.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                  {/* Featured Bangladesh Article with Visible Animated Corporate Photography */}
                  <article className="relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-2xl border border-[#3B3934] bg-[#22231f] p-8 text-white shadow-[0_20px_50px_-24px_rgba(20,17,18,0.4)]">
                    <img
                      src="/images/bd-insights-playbook.jpg"
                      alt="Bangladeshi commerce team reviewing a digital operations plan"
                      referrerPolicy="no-referrer"
                      className="nc-proto-kb pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-65"
                      loading="lazy"
                      decoding="async"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#161714]/94 via-[#1B1C18]/72 to-[#1B1C18]/20"
                    />
                    <div className="relative z-10 text-xs font-semibold tracking-[0.08em] text-[#f6b23d]">
                      E-commerce IQ / Bangladesh edition
                    </div>
                    <h3 className="font-display relative z-10 my-4 max-w-[480px] text-[28px] font-semibold leading-[1.12] tracking-[-0.02em] text-white sm:text-[32px]">
                      The digital business playbook: building a more connected operation.
                    </h3>
                    <button
                      type="button"
                      onClick={() => go("insights")}
                      className="nc-neu-accent-dark nc-transition nc-btn-press relative z-10 inline-flex w-max items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold text-[#141213]"
                    >
                      Explore insights ↗
                    </button>
                  </article>

                  <div className="grid gap-4">
                    <article
                      onClick={() => go("insights")}
                      className="nc-neu-card nc-neu-card-hover cursor-pointer rounded-2xl p-6"
                    >
                      <div className="nc-eyebrow text-[#9E5700]">
                        Digital commerce
                      </div>
                      <h4 className="font-display my-2 text-[17px] font-semibold tracking-[-0.015em] text-[#141213]">
                        What a connected commerce operation needs to manage.
                      </h4>
                      <p className="nc-text-sm m-0 text-[#504C4A]">
                        A practical look at the systems behind daily commerce.
                      </p>
                    </article>

                    <article
                      onClick={() => go("insights")}
                      className="nc-neu-card nc-neu-card-hover cursor-pointer rounded-2xl p-6"
                    >
                      <div className="nc-eyebrow text-[#9E5700]">
                        Business technology
                      </div>
                      <h4 className="font-display my-2 text-[17px] font-semibold tracking-[-0.015em] text-[#141213]">
                        Choosing technology around the way your business works.
                      </h4>
                      <p className="nc-text-sm m-0 text-[#504C4A]">
                        Start with the operating challenge, then select the tools.
                      </p>
                    </article>
                  </div>
                </div>
              </div>
            </section>

            {/* 7. Orange CTA Band */}
            <section className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-8 lg:px-12">
              <div className="nc-neu-card-featured flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#af5e04]/35 bg-[#F59626] p-8 shadow-sm sm:flex-row sm:items-center sm:p-12">
                <h2 className="font-display m-0 max-w-[580px] text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#141213] sm:text-[40px]">
                  Let&apos;s make your next stage of business clearer.
                </h2>
                <button
                  type="button"
                  onClick={() => go("contact")}
                  className="nc-transition nc-btn-press inline-flex items-center whitespace-nowrap rounded-xl bg-[#141213] px-6 py-4 text-[13px] font-semibold text-[#F8F5F0] hover:bg-[#272224]"
                >
                  Start a conversation ↗
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ================= ENABLEMENT PAGE ================= */}
        {publicPage === "enablement" && (
          <div>
            <section className="relative min-h-[min(680px,calc(100svh-76px))] overflow-hidden bg-[#242520] text-white">
              <img
                src="/images/enablement-foundations-field.svg"
                alt=""
                aria-hidden="true"
                decoding="async"
                fetchPriority="high"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#18211f]/95 via-[#1d2825]/82 to-[#1d2825]/48"
              />
              <div className="relative z-10 mx-auto grid min-h-[min(680px,calc(100svh-76px))] w-full max-w-[1840px] grid-cols-1 items-center gap-8 px-4 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-12 xl:px-16">
                <div className="nc-fade-swap max-w-[820px]">
                  <div className="text-xs font-semibold tracking-[0.04em] text-[#f6b23d]">
                    Enablement
                  </div>
                  <h1 className="font-display nc-prototype-inner-title text-white">
                    Build the digital foundations your business needs.
                  </h1>
                  <p className="max-w-[640px] text-base leading-[1.7] text-[#d5d4cb]">
                    From your first business website to connected commerce operations, NineCube helps plan, implement and improve the technology that supports your business.
                  </p>
                  <button
                    type="button"
                    onClick={() => go("contact")}
                    className="nc-neu-accent-dark nc-transition nc-btn-press mt-7 inline-flex items-center gap-2.5 rounded-xl px-5 py-3.5 text-[13px] font-semibold text-[#141213]"
                  >
                    <span>Discuss a project</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div
                  role="img"
                  aria-label="Commerce flow: order placed, payment received, stock reserved, courier booked."
                  style={{
                    position: "relative",
                    width: "100%",
                    maxWidth: 740,
                    aspectRatio: "4 / 3",
                    marginInline: "auto"
                  }}
                >
                  <svg
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      overflow: "visible"
                    }}
                    viewBox="0 0 640 480"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d={ENABLEMENT_PROCESS_PATH}
                      stroke="#D8E0D9"
                      strokeOpacity="0.3"
                      strokeWidth="1.5"
                    />
                    <path
                      d={ENABLEMENT_PROCESS_PATH}
                      stroke="#F59626"
                      strokeOpacity="0.72"
                      strokeWidth="2"
                      strokeDasharray="5 12"
                      strokeLinecap="round"
                    >
                      {!heroReducedMotion && (
                        <animate
                          attributeName="stroke-dashoffset"
                          from="0"
                          to="-68"
                          dur="2.8s"
                          repeatCount="indefinite"
                        />
                      )}
                    </path>
                    <circle
                      r="5"
                      fill="#F59626"
                      stroke="#F3EFEA"
                      strokeWidth="2"
                    >
                      {!heroReducedMotion && (
                        <animateMotion
                          dur="7.2s"
                          repeatCount="indefinite"
                          path={ENABLEMENT_PROCESS_PATH}
                        />
                      )}
                    </circle>
                  </svg>

                  {ENABLEMENT_PROCESS_STEPS.map(({ label, icon: Icon, left, top }) => (
                    <div
                      key={label}
                      style={{
                        position: "absolute",
                        zIndex: 1,
                        left,
                        top,
                        width: "clamp(44px, 5vw, 56px)",
                        transform: "translate(-50%, -50%)"
                      }}
                    >
                      <span
                        style={{
                          position: "relative",
                          display: "grid",
                          width: "100%",
                          aspectRatio: "1",
                          placeItems: "center",
                          border: "1px solid rgba(223, 231, 222, 0.32)",
                          borderRadius: "50%",
                          background: "#1D2824",
                          color: "#F6B23D",
                          boxShadow: "0 10px 24px rgba(0, 0, 0, 0.24)"
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            position: "absolute",
                            inset: "-7px",
                            border: "1px solid rgba(246, 178, 61, 0.3)",
                            borderRadius: "50%"
                          }}
                        />
                        <Icon size={24} strokeWidth={1.7} />
                      </span>
                      <span
                        style={{
                          position: "absolute",
                          top: "calc(100% + 10px)",
                          left: "50%",
                          width: "clamp(72px, 11vw, 112px)",
                          transform: "translateX(-50%)",
                          color: "#E1E7E0",
                          fontFamily: "var(--font-sans)",
                          fontSize: "clamp(9px, 1vw, 12px)",
                          fontWeight: 500,
                          lineHeight: 1.35,
                          textAlign: "center"
                        }}
                      >
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* What we deliver */}
            <section className="bg-[#fffefa] py-[65px] lg:py-[92px]">
              <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
                <div className="mb-[42px] flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-[30px]">
                  <div>
                    <div className="text-[11px] font-[750] uppercase tracking-[0.17em] text-[#77786f]">
                      What we deliver
                    </div>
                    <h2 className="mt-3 max-w-[650px] text-[clamp(34px,4vw,52px)] font-[620] leading-[1.04] tracking-[-0.065em] text-[#22231f]">
                      Practical capabilities.
                      <br />
                      Connected outcomes.
                    </h2>
                  </div>
                  <p className="max-w-[390px] text-[14px] leading-[1.8] text-[#686a63]">
                    Engagements can be focused projects or part of a wider digital operating plan.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {ENABLEMENT_CAPABILITIES.map((capability, idx) => {
                    const srv = ENABLEMENT_SERVICES[idx];
                    const SrvIcon = srv.icon;
                    const active = idx === enablementActiveIdx;
                    return (
                      <article
                        key={capability.num}
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") setEnablementActiveIdx(idx);
                        }}
                        onFocus={() => setEnablementActiveIdx(idx)}
                        onClick={() => setEnablementActiveIdx(idx)}
                        className={`nc-neu-card nc-neu-card-hover flex min-h-[240px] cursor-pointer flex-col justify-between rounded-2xl p-6 sm:p-7 lg:p-8 ${
                          active ? "nc-neu-card-featured" : ""
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-3">
                            <small className="nc-eyebrow text-[#9E5700]">{capability.num}</small>
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors duration-200 ${
                                active ? "bg-[#f59e0b] text-[#141213]" : "bg-[#f0ece3] text-[#9A5200]"
                              }`}
                            >
                              <SrvIcon className="h-4 w-4" strokeWidth={1.75} />
                            </span>
                          </div>
                          <h3 className="mt-4 mb-2 text-[22px] font-semibold tracking-[-0.02em] text-[#141213]">
                            {capability.title}
                          </h3>
                          <p className="nc-text-sm max-w-[52ch] leading-relaxed text-[#504C4A]">
                            {capability.desc}
                          </p>
                          {active && (
                            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#e7e2d7] bg-[#f8f6f2] px-3 py-2.5">
                              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9A5200]">
                                Example flow
                              </span>
                              <span className="text-xs leading-relaxed text-[#504C4A]">
                                {srv.previewSteps.join(" → ")}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#e7e2d7] pt-4">
                          <div className="flex flex-wrap gap-1.5">
                            {srv.deliverables.map((item) => (
                              <span
                                key={item}
                                className="rounded-md border border-[#dedbd2] bg-[#f8f6f2] px-2.5 py-1 text-[11px] font-medium text-[#4B4644]"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                          <div className="flex shrink-0 flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openPrototype(srv.prototypeId)}
                              onFocus={() => setEnablementActiveIdx(idx)}
                              aria-haspopup="dialog"
                              className="nc-transition text-xs font-semibold text-[#9E5700] hover:text-[#141213]"
                            >
                              Preview example
                            </button>
                            <button
                              type="button"
                              onClick={() => jumpToEnlist(undefined, `Interested in: ${capability.title}`)}
                              onFocus={() => setEnablementActiveIdx(idx)}
                              className="nc-transition text-xs font-semibold text-[#141213] hover:text-[#9E5700]"
                            >
                              Discuss scope
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Client & solution portfolio below the enablement services */}
            <ClientPortfolioSection
              onEnlist={jumpToEnlist}
              onPreviewPrototype={openPrototype}
            />

            {/* How we approach a project */}
            <section className="py-[65px] lg:py-[92px]">
              <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
                <div className="text-[11px] font-[750] uppercase tracking-[0.17em] text-[#77786f]">
                  How we approach a project
                </div>
                <h2 className="mt-3 max-w-[650px] text-[34px] font-[620] leading-[1.04] tracking-[-0.06em] text-[#22231f] sm:text-[42px]">
                  Understand first. Design around the business. Implement with purpose.
                </h2>

                <ProcessStages />
              </div>
            </section>
          </div>
        )}

        {/* ================= PLATFORM PAGE ================= */}
        {publicPage === "platform" && (
          <div>
            <section className="relative min-h-[min(660px,calc(100svh-76px))] overflow-hidden bg-[#242520] text-white">
              <img
                src="/images/sa-corp-commerce.jpg"
                alt="Bangladeshi corporate team reviewing commerce performance in a modern Dhaka office"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="nc-plans-photo-drift pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_42%] opacity-28"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#191A16]/96 via-[#22231F]/90 to-[#22231F]/76"
              />
              <div className="relative z-10 mx-auto grid min-h-[min(660px,calc(100svh-76px))] w-full max-w-[1840px] grid-cols-1 items-center gap-6 px-4 py-12 sm:px-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(360px,1.05fr)] lg:gap-10 lg:px-12 lg:py-14 xl:px-16">
                <div className="max-w-[760px]">
                  <div
                    className="nc-hero-copy-enter font-sans text-xs font-semibold uppercase tracking-[0.1em] text-[#f6b23d]"
                    style={{ animationDelay: "0ms" }}
                  >
                    Platform
                  </div>
                  <h1
                    className="font-display nc-prototype-inner-title nc-hero-copy-enter text-white"
                    style={{ animationDelay: "70ms" }}
                  >
                    A clearer view of your commerce operation.
                  </h1>
                  <p
                    className="nc-hero-copy-enter font-sans max-w-[600px] text-base leading-[1.7] text-[#d5d4cb]"
                    style={{ animationDelay: "140ms" }}
                  >
                    A connected business workspace designed to bring essential commerce activities into one place. Explore the proposed module structure below.
                  </p>
                  <div
                    className="nc-hero-copy-enter mt-7 flex flex-wrap gap-3"
                    style={{ animationDelay: "210ms" }}
                  >
                    <button
                      type="button"
                      onClick={() => go("contact")}
                      className="nc-neu-accent-dark nc-transition nc-btn-press inline-flex min-h-[46px] items-center gap-2.5 rounded-xl px-5 py-3.5 font-sans text-[13px] font-semibold text-[#141213]"
                    >
                      <span>Request a platform discussion</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => go("plans")}
                      className="nc-transition nc-btn-press inline-flex min-h-[46px] items-center gap-2.5 rounded-xl border border-[#e7e2d7] bg-[#f6f4ee] px-5 py-3.5 font-sans text-[13px] font-semibold text-[#141213] shadow-[0_8px_22px_-12px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 hover:border-[#f59e0b] hover:bg-white"
                    >
                      View plans →
                    </button>
                  </div>
                </div>
                <div
                  role="img"
                  aria-label="Commerce workspace connecting sales and orders, products and stock, and reports and insights."
                  className="relative mx-auto flex aspect-[1.22] w-full max-w-[580px] items-center justify-center lg:aspect-[1.15]"
                >
                  <img
                    src={new URL("../assets/platform-commerce-architecture.svg", import.meta.url).href}
                    alt=""
                    aria-hidden="true"
                    className="nc-platform-process-visual pointer-events-none h-full w-full object-contain"
                  />
                </div>
              </div>
            </section>

            {/* Dark Merchant Workspace Preview */}
            <section className="bg-[#242520] py-[65px] text-white lg:py-[92px]">
              <div className="mx-auto grid w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16 grid-cols-1 items-center gap-9 lg:grid-cols-[0.8fr_1.2fr] lg:gap-[50px]">
                <div>
                  <div className="text-[11px] font-[750] uppercase tracking-[0.17em] text-[#e5ad48]">
                    Merchant workspace
                  </div>
                  <h2 className="mb-5 mt-3 text-[clamp(34px,4vw,52px)] font-[620] leading-[1.04] tracking-[-0.065em] text-white">
                    From products to performance.
                  </h2>
                  <p className="text-[14px] leading-[1.8] text-[#b8b8ad]">
                    Organize everyday commerce workflows with a shared view of products, orders, stock, customers and business activity.
                  </p>
                  <p className="mt-4 text-[11px] text-[#e5ad48]">
                    Prototype presentation — module availability and implementation status must be confirmed before public launch.
                  </p>
                </div>

                <div className="nc-neu-card rounded-2xl p-4 text-[#141213] shadow-[0_25px_60px_rgba(0,0,0,0.35)]">
                  <div className="flex justify-between px-2 pb-[15px] pt-1 text-[11px] font-bold">
                    <span>NINECUBE / MERCHANT WORKSPACE</span>
                    <span className="inline-flex items-center gap-1.5 text-[#141213]">
                      <span className="h-2 w-2 rounded-full bg-[#141213]" />
                      Workspace
                    </span>
                  </div>

                  <div className="grid grid-cols-[85px_1fr] gap-3 sm:grid-cols-[115px_1fr]">
                    <aside className="nc-neu-inset grid content-start gap-1 rounded-xl p-1.5 text-[10px] text-[#504C4A]">
                      <b className="px-2 py-1 text-[#141213]">WORKSPACE</b>
                      {[
                        "Overview",
                        "Products",
                        "Orders",
                        "Inventory",
                        "Customers",
                        "Courier",
                        "Payments",
                        "Reports"
                      ].map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setPlatformWorkspaceTab(tab)}
                          className={`nc-transition rounded-lg px-2.5 py-1.5 text-left font-semibold ${
                            platformWorkspaceTab === tab
                              ? "nc-neu-card text-[#141213] shadow-sm"
                              : "text-[#504C4A] hover:text-[#141213]"
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </aside>

                    <div className="p-2">
                      <h4 className="font-display mb-3 text-base font-semibold tracking-[-0.04em] text-[#141213]">
                        {platUi.heading}
                      </h4>
                      <div className="grid grid-cols-2 gap-[7px] sm:grid-cols-3">
                        {platUi.metrics.map((m, idx) => (
                          <div
                            key={m}
                            className={`nc-neu-card rounded-xl px-3 py-3 ${
                              idx === 2 ? "hidden sm:block" : ""
                            }`}
                          >
                            <small className="nc-text-xs block text-[#77786f]">{m}</small>
                            <strong className="font-mono-num mt-1 block text-[17px] text-[#141213]">—</strong>
                          </div>
                        ))}
                      </div>

                      <div className="nc-neu-inset mt-2.5 flex h-[105px] items-end gap-[9px] rounded-xl p-3">
                        {platUi.bars.map((pct, idx) => (
                          <div
                            key={idx}
                            style={{
                              height: `${pct}%`,
                              transitionDelay: `${idx * 40}ms`
                            }}
                            className={`nc-proto-bar min-h-[15%] flex-1 rounded-t-[3px] ${
                              idx % 2 === 1 ? "bg-[#aeb89f]" : "bg-[#e4a63a]"
                            }`}
                          />
                        ))}
                      </div>

                      <div className="mt-2 text-[8.5px] text-[#777777]">
                        Illustrative UI — no live data connected
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Module Architecture 12 Grid */}
            <section className="bg-[#fffefa] py-[65px] lg:py-[92px]">
              <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
                <div className="mb-[42px] flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-[30px]">
                  <div>
                    <div className="text-[11px] font-[750] uppercase tracking-[0.17em] text-[#77786f]">
                      Module architecture
                    </div>
                    <h2 className="mt-3 max-w-[650px] text-[clamp(34px,4vw,52px)] font-[620] leading-[1.04] tracking-[-0.065em] text-[#22231f]">
                      Core business activities,
                      <br />
                      organized in one workspace.
                    </h2>
                  </div>
                  <p className="max-w-[390px] text-[14px] leading-[1.8] text-[#686a63]">
                    The following is a proposed presentation of the Merchant Panel modules, not a claim that every module is currently live.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {PLATFORM_MODULES.map((m, idx) => {
                    const ModIcon = m.icon;
                    const isOpen = hoveredModuleTitle === m.title;
                    const alignRight = idx % 4 >= 2 ? "lg:right-0 lg:left-auto" : "lg:left-0";
                    return (
                      <div
                        key={m.title}
                        className="relative"
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") setHoveredModuleTitle(m.title);
                        }}
                        onPointerLeave={(e) => {
                          if (e.pointerType === "mouse") setHoveredModuleTitle(null);
                        }}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() =>
                            setHoveredModuleTitle((prev) => (prev === m.title ? null : m.title))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Escape") setHoveredModuleTitle(null);
                          }}
                          className={`nc-neu-card nc-neu-card-hover flex h-full w-full cursor-pointer items-start gap-3.5 rounded-xl p-5 text-left outline-none transition-all duration-200 active:scale-[0.99] ${
                            isOpen ? "nc-neu-card-featured ring-1 ring-[#f59e0b]/40" : ""
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-200 ${
                              isOpen ? "bg-[#f59e0b] text-[#141213]" : "bg-[#f0ece3] text-[#9A5200]"
                            }`}
                          >
                            <ModIcon className="h-4 w-4" strokeWidth={1.75} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <b className="block truncate text-sm font-semibold text-[#141213]">
                                {m.title}
                              </b>
                              <span className="font-mono-num shrink-0 text-[10px] font-medium text-[#9A5200]">
                                {m.category}
                              </span>
                            </div>
                            <p className="nc-text-xs mt-1 text-[#504C4A]">{m.desc}</p>
                            <span className="mt-2 inline-block text-[10.5px] font-semibold text-[#9A5200] sm:hidden">
                              {isOpen ? "Tap to hide details ▲" : "Tap for details ▼"}
                            </span>
                          </div>
                        </button>

                        {/* Hover (desktop) / One-Tap Inline Expand (mobile) Module Detail */}
                        {isOpen && (
                          <div
                            role="region"
                            aria-label={`${m.title} details`}
                            className={`nc-fade-swap relative mt-2 z-30 w-full rounded-xl border border-[#3B3934] bg-[#242520] p-4 text-white shadow-[0_18px_40px_rgba(20,17,18,0.28)] sm:absolute sm:top-[calc(100%+8px)] sm:mt-0 sm:w-[310px] sm:min-w-[260px] ${alignRight}`}
                          >
                            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                              <span className="inline-flex items-center gap-2 text-xs font-semibold text-white">
                                <ModIcon className="h-3.5 w-3.5 text-[#f59e0b]" strokeWidth={1.75} />
                                {m.title}
                              </span>
                              <span className="font-mono-num rounded-md bg-[#f59e0b]/15 px-2 py-0.5 text-[10px] font-medium text-[#f6b23d]">
                                {m.category}
                              </span>
                            </div>
                            <p className="mt-2.5 text-xs leading-relaxed text-[#d5d1c8]">
                              {m.summary}
                            </p>
                            <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5">
                              {m.features.map((feat) => (
                                <li
                                  key={feat}
                                  className="flex items-start gap-2 text-[11.5px] text-[#f3efea]"
                                >
                                  <CheckCircle2
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f59e0b]"
                                    strokeWidth={1.75}
                                  />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================= PLANS PAGE (Positioned directly after Platform) ================= */}
        {publicPage === "plans" && (
          <PublicPlansRoute
            onNavigateSolutions={(tab) => {
              if (tab) setCatalogTab(tab);
              go("enablement");
            }}
            onTrySandbox={onTrySandbox}
            onGoSignUp={onGoSignUp}
            onEnlist={jumpToEnlist}
            onToast={onToast}
          />
        )}

        {/* ================= HOW IT WORKS PAGE ================= */}
        {publicPage === "how" && (
          <div>
            <section className="relative overflow-hidden bg-[#242520] text-white">
              <img
                src="/images/sa-corp-fulfillment.jpg"
                alt="Bangladeshi warehouse worker scanning orders before dispatch"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#191A16]/95 via-[#22231F]/84 to-[#22231F]/55"
              />
              <div className="relative z-10 mx-auto grid w-full max-w-[1840px] grid-cols-1 items-center gap-10 px-4 py-14 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:px-12 lg:py-20 xl:px-16">
                <div className="nc-fade-swap max-w-[780px]" data-guide-avoid>
                  <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#f6b23d]">
                    How it works
                  </div>
                  <h1 className="font-display nc-prototype-inner-title text-white">
                    A business-first approach to digital progress.
                  </h1>
                  <p className="max-w-[640px] text-base leading-[1.7] text-[#d5d4cb]">
                    We start by understanding how your business works today, then shape a practical path to where it needs to go.
                  </p>
                </div>

                <HowItWorksHeroVisual />
              </div>
            </section>

            <section className="py-[65px] lg:py-[92px]">
              <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
                <div className="max-w-[760px]">
                  <div className="text-[11px] font-[750] uppercase tracking-[0.17em] text-[#77786f]">
                    A flexible engagement
                  </div>
                  <h2 className="mt-3 text-[34px] font-semibold leading-[1.04] tracking-[-0.06em] text-[#22231f] sm:text-[42px]">
                    Start with one clear business priority.
                  </h2>
                  <p className="mt-4 max-w-[650px] text-[14px] leading-[1.8] text-[#686a63]">
                    Not every business needs a complete transformation at once. A focused website project, a commerce implementation or an operational improvement can be the right first step. The scope should match the business need and available resources.
                  </p>
                  <button
                    type="button"
                    onClick={() => go("contact")}
                    className="nc-neu-accent nc-transition nc-btn-press mt-6 inline-flex items-center gap-2.5 rounded-xl px-5 py-3.5 font-sans text-[13px] font-semibold text-[#141213]"
                  >
                    <span>Discuss your requirements</span>
                    <span>↗</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================= INSIGHTS PAGE ================= */}
        {publicPage === "insights" && (
          <div>
            <section className="relative overflow-hidden bg-[#242520] text-white">
              <img
                src="/images/bd-insights-playbook.jpg"
                alt=""
                aria-hidden="true"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#191A16]/95 via-[#22231F]/84 to-[#22231F]/68"
              />
              <div className="relative z-10 mx-auto grid w-full max-w-[1840px] grid-cols-1 items-center gap-10 px-4 py-14 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:px-12 lg:py-20 xl:px-16">
                <div className="nc-fade-swap max-w-[780px]" data-guide-avoid>
                  <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#f6b23d]">
                    Insights
                  </div>
                  <h1 id="insights-hero-title" className="font-display nc-prototype-inner-title text-white">
                    Ideas and intelligence for a changing business landscape.
                  </h1>
                  <p className="max-w-[660px] text-base leading-[1.7] text-[#d5d4cb]">
                    Perspectives on digital commerce, business technology and the systems that help companies operate with greater clarity.
                  </p>
                </div>
                <InsightsHeroVisual />
              </div>
            </section>

            <section className="bg-[#fffefa] py-14 lg:py-20">
              <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr]">
                  <article data-guide-avoid className="nc-neu-card nc-neu-card-hover flex min-h-[340px] flex-col justify-between rounded-2xl p-7 sm:p-8">
                    <div className="nc-eyebrow text-[#9E5700]">
                      Featured / E-commerce IQ
                    </div>
                    <div className="my-6">
                      <h3 className="font-display mb-3 max-w-[480px] text-[28px] font-semibold leading-[1.12] tracking-[-0.02em] text-[#141213] sm:text-[32px]">
                        The Digital Business Playbook — Bangladesh Edition.
                      </h3>
                      <p className="max-w-[440px] text-sm leading-relaxed text-[#504C4A]">
                        A practical perspective on digital commerce and business operations in Bangladesh.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => go("contact")}
                      className="nc-neu-accent nc-transition nc-btn-press inline-flex w-max items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold text-[#141213]"
                    >
                      Discuss the report ↗
                    </button>
                  </article>

                  <div className="grid gap-4">
                    <article data-guide-avoid className="nc-neu-card nc-neu-card-hover flex flex-col justify-center rounded-2xl p-6 lg:p-7">
                      <div className="nc-eyebrow text-[#9E5700]">
                        Digital commerce
                      </div>
                      <h4 className="font-display my-2 text-[18px] font-semibold tracking-[-0.015em] text-[#141213]">
                        Building a connected commerce operation
                      </h4>
                      <p className="nc-text-sm m-0 max-w-[48ch] leading-relaxed text-[#504C4A]">
                        How customer channels, orders, inventory and fulfilment fit together.
                      </p>
                    </article>

                    <article data-guide-avoid className="nc-neu-card nc-neu-card-hover flex flex-col justify-center rounded-2xl p-6 lg:p-7">
                      <div className="nc-eyebrow text-[#9E5700]">
                        Business technology
                      </div>
                      <h4 className="font-display my-2 text-[18px] font-semibold tracking-[-0.015em] text-[#141213]">
                        Technology decisions should begin with workflows
                      </h4>
                      <p className="nc-text-sm m-0 max-w-[48ch] leading-relaxed text-[#504C4A]">
                        A business-first way to think about software and automation.
                      </p>
                    </article>
                  </div>
                </div>

                <p className="mt-5 text-xs text-[#66605C]">
                  Editorial concepts shown for prototype purposes. Replace with published research and verified data before launch.
                </p>
              </div>
            </section>
          </div>
        )}

        {/* ================= ABOUT PAGE ================= */}
        {publicPage === "about" && (
          <div>
            <section className="relative overflow-hidden bg-[#242520] text-white">
              <img
                src="/images/sa-corp-commerce.jpg"
                alt=""
                aria-hidden="true"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#191A16]/95 via-[#22231F]/84 to-[#22231F]/68"
              />
              <div className="relative z-10 mx-auto grid w-full max-w-[1840px] grid-cols-1 items-center gap-10 px-4 py-14 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:px-12 lg:py-20 xl:px-16">
                <div className="nc-fade-swap max-w-[780px]" data-guide-avoid>
                  <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#f6b23d]">
                    About NineCube
                  </div>
                  <h1 id="about-hero-title" className="font-display nc-prototype-inner-title text-white">
                    Technology should make business clearer, not more complicated.
                  </h1>
                  <p className="max-w-[650px] text-base leading-[1.7] text-[#d5d4cb]">
                    NineCube Digital works at the intersection of digital infrastructure, commerce management and business operations.
                  </p>
                </div>
                <AboutHeroVisual />
              </div>
            </section>

            <section className="bg-[#fffefa] py-[65px] lg:py-[92px]">
              <div className="mx-auto grid w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16 grid-cols-1 items-center gap-9 lg:grid-cols-2 lg:gap-[70px]">
                <div>
                  <div className="text-[11px] font-[750] uppercase tracking-[0.17em] text-[#77786f]">
                    Our philosophy
                  </div>
                  <h2 className="mt-3 text-[clamp(34px,4vw,52px)] font-[620] leading-[1.04] tracking-[-0.065em] text-[#22231f]">
                    Turning Complexity into Clarity.
                  </h2>
                </div>

                <div className="space-y-4">
                  <p className="text-[14px] leading-[1.8] text-[#686a63]">
                    We believe useful digital transformation starts with understanding the business—not choosing technology first. Our approach connects the right tools, workflows and operational context to help businesses make progress with purpose.
                  </p>
                  <p className="text-[14px] leading-[1.8] text-[#686a63]">
                    Our initial focus is supporting businesses in Bangladesh as they build stronger digital foundations, with a longer-term ambition to help connect local businesses to wider markets and opportunities.
                  </p>
                </div>
              </div>
            </section>

            <section className="py-[65px] lg:py-[92px]">
              <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
                <div className="text-[11px] font-[750] uppercase tracking-[0.17em] text-[#77786f]">
                  Our connected model
                </div>
                <div className="mt-[25px] grid grid-cols-1 gap-3.5 lg:grid-cols-3">
                  {[
                    {
                      id: "enablement",
                      tag: "BUILD",
                      title: "Enablement",
                      desc: "Build the digital infrastructure."
                    },
                    {
                      id: "management",
                      tag: "MANAGE",
                      title: "Management",
                      desc: "Operate with a clearer view."
                    },
                    {
                      id: "ecosystem",
                      tag: "CONNECT",
                      title: "Ecosystem",
                      desc: "Connect services and opportunities."
                    }
                  ].map((item) => (
                    <article
                      key={item.id}
                      className="nc-neu-card nc-neu-card-hover flex min-h-[220px] flex-col rounded-2xl p-7"
                    >
                      <div className="nc-eyebrow text-[#9E5700]">{item.tag}</div>
                      <h3 className="font-display mb-2 mt-7 text-[23px] font-semibold tracking-[-0.05em] text-[#141213]">
                        {item.title}
                      </h3>
                      <p className="nc-text-sm text-[#504C4A]">{item.desc}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================= CONTACT PAGE ================= */}
        {publicPage === "contact" && (
          <div>
            <section className="relative overflow-hidden bg-[#242520] text-white">
              <img
                src="/images/sa-corp-commerce.jpg"
                alt="Bangladeshi commerce team planning a connected customer experience"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="nc-proto-kb pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#191A16]/95 via-[#22231F]/84 to-[#22231F]/62"
              />
              <div className="relative z-10 mx-auto grid w-full max-w-[1840px] grid-cols-1 items-center gap-10 px-4 py-14 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:px-12 lg:py-20 xl:px-16">
                <div className="nc-fade-swap max-w-[780px]" data-guide-avoid>
                  <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#f6b23d]">
                    Let&apos;s talk
                  </div>
                  <h1 className="font-display nc-prototype-inner-title text-white">
                    Tell us what you&apos;re trying to make possible.
                  </h1>
                  <p className="max-w-[650px] text-base leading-[1.7] text-[#d5d4cb]">
                    Share a little about your business and what you want to improve. We&apos;ll use that context to start a more useful conversation.
                  </p>
                </div>

                <ContactHeroVisual />
              </div>
            </section>

            <section className="bg-[#fffefa] py-14 lg:py-20">
              <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
                <div className="nc-neu-card mx-auto w-full max-w-[1040px] rounded-2xl p-6 sm:p-10 lg:p-12" data-guide-avoid>
                  <form
                    onSubmit={submitLead}
                    noValidate
                    className="nc-glass-form grid grid-cols-1 gap-5 sm:grid-cols-2"
                  >
                    <div className="grid gap-1.5">
                      <label htmlFor="p-name" className="text-[11px] font-bold text-[#22231f]">
                        Your name
                      </label>
                      <input
                        id="p-name"
                        required
                        value={lead.name}
                        onChange={(e) => {
                          setLead({ ...lead, name: e.target.value });
                          if (leadErrors.name) setLeadErrors((p) => ({ ...p, name: "" }));
                        }}
                        placeholder="Name"
                        className={`nc-corp-input w-full rounded-lg px-3.5 py-3 text-[13px] ${
                          leadErrors.name ? "border-[#b83a3a]" : ""
                        }`}
                      />
                      {leadErrors.name && (
                        <span className="text-[11px] text-[#b83a3a]">{leadErrors.name}</span>
                      )}
                    </div>

                    <div className="grid gap-1.5">
                      <label htmlFor="p-biz" className="text-[11px] font-bold text-[#22231f]">
                        Business name
                      </label>
                      <input
                        id="p-biz"
                        value={lead.businessName}
                        onChange={(e) => setLead({ ...lead, businessName: e.target.value })}
                        placeholder="Company or brand"
                        className="nc-corp-input w-full rounded-lg px-3.5 py-3 text-[13px]"
                      />
                    </div>

                    <div className="grid gap-1.5">
                      <label htmlFor="p-email" className="text-[11px] font-bold text-[#22231f]">
                        Email address
                      </label>
                      <input
                        id="p-email"
                        type="email"
                        required
                        value={lead.email}
                        onChange={(e) => {
                          setLead({ ...lead, email: e.target.value });
                          if (leadErrors.email) setLeadErrors((p) => ({ ...p, email: "" }));
                        }}
                        placeholder="you@company.com"
                        className={`nc-corp-input w-full rounded-lg px-3.5 py-3 text-[13px] ${
                          leadErrors.email ? "border-[#b83a3a]" : ""
                        }`}
                      />
                      {leadErrors.email && (
                        <span className="text-[11px] text-[#b83a3a]">{leadErrors.email}</span>
                      )}
                    </div>

                    <div className="grid gap-1.5">
                      <label htmlFor="p-interest" className="text-[11px] font-bold text-[#22231f]">
                        Area of interest
                      </label>
                      <div className="relative">
                        <select
                          id="p-interest"
                          required
                          value={lead.interestArea}
                          onChange={(e) => setLead({ ...lead, interestArea: e.target.value })}
                          className="nc-corp-input w-full appearance-none rounded-lg py-3 pl-3.5 pr-10 text-[13px]"
                        >
                          <option value="">Select an area</option>
                          {INTEREST_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#686a63]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div className="grid gap-1.5 sm:col-span-2">
                      <label htmlFor="p-notes" className="text-[11px] font-bold text-[#22231f]">
                        What would you like to improve?
                      </label>
                      <textarea
                        id="p-notes"
                        value={lead.notes}
                        onChange={(e) => {
                          setLead({ ...lead, notes: e.target.value });
                          if (leadErrors.notes) setLeadErrors((p) => ({ ...p, notes: "" }));
                        }}
                        placeholder="Briefly describe your business challenge or project"
                        className={`nc-corp-input min-h-[140px] w-full resize-y rounded-lg px-3.5 py-3 text-[13px] ${
                          leadErrors.notes ? "border-[#b83a3a]" : ""
                        }`}
                      />
                      {leadErrors.notes && (
                        <span className="text-[11px] text-[#b83a3a]">{leadErrors.notes}</span>
                      )}
                    </div>

                    <div className="pt-1 sm:col-span-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="nc-neu-accent nc-transition nc-btn-press inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-xl px-7 py-3.5 text-[13px] font-semibold text-[#141213] disabled:opacity-60"
                      >
                        <span>{submitting ? "Sending..." : "Send inquiry ↗"}</span>
                      </button>

                      {submitted && (
                        <div className="mt-4 rounded-xl border border-[#687c60]/30 bg-[#E3F3EA] px-4 py-3 text-xs font-medium text-[#197A50]">
                          Thank you — your inquiry has been logged for our team in Dhaka. We will respond shortly.
                        </div>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      <PublicFooter
        onNavigatePage={go}
        onGoLogin={onGoLogin}
        onGoSignUp={onGoSignUp}
        onTrySandbox={onTrySandbox}
      />
      <CorporatePrototypeModal
        prototype={activePrototype}
        onClose={() => setActivePrototype(null)}
        onEnlist={jumpToEnlist}
      />
    </div>
  );
}
