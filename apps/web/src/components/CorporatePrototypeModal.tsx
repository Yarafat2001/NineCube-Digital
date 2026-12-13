import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  Globe2,
  Layers,
  Package,
  ShieldCheck,
  ShoppingBag,
  X
} from "lucide-react";

export interface PrototypeSystem {
  id: string;
  name: string;
  domain: string;
  sector: string;
  systemType: string;
  summary: string;
  heroHeadline: string;
  heroSub: string;
  heroImage: string;
  highlights: string[];
  catalogSample: { sku: string; name: string; spec: string; moq: string }[];
  portalWorkflow: { stage: string; owner: string; outcome: string }[];
}

export const PROTOTYPE_SYSTEMS: PrototypeSystem[] = [
  {
    id: "rexyl",
    name: "Rexyl Textile Limited",
    domain: "rexyltextile.com",
    sector: "Textile & Export Manufacturing",
    systemType: "Corporate Website + Export Buyer Portal",
    summary:
      "Company website with live fabric catalog, sample dispatch tracking, and export invoices.",
    heroHeadline: "Woven & Knit Fabrics Engineered for Global Apparel Brands.",
    heroSub:
      "ISO-aligned textile production from Dhaka to Europe and North America — with direct buyer specification sheets, sample requests, and export order tracking.",
    heroImage: "/images/sa-corp-trade.jpg",
    highlights: [
      "Corporate brand site & sustainability credentials",
      "Digital fabric swatch catalog with GSM & composition specs",
      "Pro-forma invoice generation in BDT & USD",
      "Live sample dispatch & bulk shipment milestone tracking"
    ],
    catalogSample: [
      { sku: "RXL-TWL-280", name: "Organic Cotton Twill", spec: "280 GSM · 100% Combed Cotton", moq: "500 yds" },
      { sku: "RXL-FLC-340", name: "Brushed Heavy Fleece", spec: "340 GSM · 80/20 Cotton-Poly", moq: "800 kg" },
      { sku: "RXL-JRS-190", name: "Single Jersey Stretch", spec: "190 GSM · 95% Cotton 5% Elastane", moq: "600 kg" }
    ],
    portalWorkflow: [
      { stage: "Buyer Sample Request", owner: "Export Merchandising", outcome: "Courier airway bill & spec card auto-logged" },
      { stage: "Pro-Forma & LC Approval", owner: "Commercial & Finance", outcome: "USD invoice link matched with bank realization" },
      { stage: "Container & Mill Dispatch", owner: "Warehouse & Logistics", outcome: "Live carton packing list & port status" }
    ]
  },
  {
    id: "dhakathread",
    name: "Dhaka Thread & Co.",
    domain: "shop.dhakathread.com",
    sector: "Lifestyle & Omnichannel Retail",
    systemType: "Showroom + Online Storefront System",
    summary:
      "Showroom and online shop sharing one stock count, bKash & card checkout, and courier booking.",
    heroHeadline: "Crafted Leather & Heritage Textiles — Direct from Our Showroom.",
    heroSub:
      "Shop online or visit our Dhaka flagship. Every web purchase reserves showroom stock immediately and schedules express courier delivery.",
    heroImage: "/images/sa-corp-commerce.jpg",
    highlights: [
      "Unified showroom counter & online storefront inventory",
      "Instant bKash, Nagad, card & cash-on-delivery checkout",
      "Automated Steadfast & DHL parcel booking",
      "Daily owner profit & settlement matching"
    ],
    catalogSample: [
      { sku: "DT-101", name: "Leather Tote Bag", spec: "Full-grain vegetable-tanned leather", moq: "1 unit" },
      { sku: "DT-103", name: "Crossbody Messenger", spec: "Brass clasp · water-resistant lining", moq: "1 unit" },
      { sku: "DT-104", name: "Jamdani Heritage Shawl", spec: "Handloom cotton-silk blend", moq: "1 unit" }
    ],
    portalWorkflow: [
      { stage: "Showroom or Web Checkout", owner: "Sales Team", outcome: "Shelf count reserved across all channels" },
      { stage: "Payment Confirmation", owner: "Gateway Sync", outcome: "bKash / Stripe payout verified automatically" },
      { stage: "Courier Handover", owner: "Fulfillment Desk", outcome: "Tracking sent to buyer without manual typing" }
    ]
  },
  {
    id: "wholesale",
    name: "Apex Regional Distribution",
    domain: "trade.apexdist.bd",
    sector: "Wholesale & Supply Chain",
    systemType: "Dealer Ordering & Credit Portal",
    summary:
      "Dealer ordering portal with wholesale rates, quick repeat orders, credit balances, and delivery tracking.",
    heroHeadline: "Self-Service Dealer Ordering & Regional Dispatch.",
    heroSub:
      "Empower regional dealers to place restock orders, download VAT invoices, and track route deliveries without phone bottlenecks.",
    heroImage: "/images/enabler-crossborder-logistics.jpg",
    highlights: [
      "Tiered wholesale dealer pricing & approved credit limits",
      "One-click repeat bulk order templates",
      "Automated regional route & courier tracking",
      "Reconciled receivable statements for finance teams"
    ],
    catalogSample: [
      { sku: "APX-CS-40", name: "Master Carton · Everyday Staples", spec: "40 units/carton · Barcode labelled", moq: "10 cartons" },
      { sku: "APX-CS-24", name: "Retail Counter Display Pack", spec: "24 assorted units · POS ready", moq: "5 packs" },
      { sku: "APX-BULK-01", name: "Regional Warehouse Pallet", spec: "Mixed SKU replenishment lot", moq: "1 pallet" }
    ],
    portalWorkflow: [
      { stage: "Dealer Portal Reorder", owner: "Regional Buyer", outcome: "Checked against approved credit & warehouse stock" },
      { stage: "Hub Allocation", owner: "Warehouse Lead", outcome: "Route slip & VAT invoice generated together" },
      { stage: "Bank Deposit Match", owner: "Accounts Team", outcome: "Dealer balance updated immediately on receipt" }
    ]
  },
  {
    id: "multibranch",
    name: "Heritage Multi-Branch Retail",
    domain: "heritagegroup.com.bd",
    sector: "Multi-Branch Retail",
    systemType: "Corporate Site + Multi-Store Operations",
    summary:
      "Connect city showrooms, warehouses, and your online store under one brand site and owner view.",
    heroHeadline: "Every Branch Connected. Every Taka Accounted For.",
    heroSub:
      "Give store managers local stock control while head office sees real-time branch transfers, store cash totals, and consolidated profit.",
    heroImage: "/images/story-boutique.jpg",
    highlights: [
      "Corporate website with store locator & live branch stock",
      "Inter-branch stock transfer requests & approvals",
      "Daily counter closing cash & card reconciliation",
      "Owner-only branch profitability comparison"
    ],
    catalogSample: [
      { sku: "HMG-BR-DHK", name: "Banani Flagship Showroom", spec: "Showroom + Click & Collect Hub", moq: "Live Sync" },
      { sku: "HMG-BR-CTG", name: "Chattogram Regional Store", spec: "Showroom + Port Dispatch Desk", moq: "Live Sync" },
      { sku: "HMG-BR-WEB", name: "National Online Flagship", spec: "24/7 BDT & USD Webstore", moq: "Live Sync" }
    ],
    portalWorkflow: [
      { stage: "Branch Stock Transfer", owner: "Store Manager", outcome: "Central warehouse approves & logs transit" },
      { stage: "Showroom & Web Sales", owner: "Branch Staff", outcome: "Separate drawer & gateway totals tracked" },
      { stage: "Executive Margin View", owner: "Managing Director", outcome: "Consolidated net profit by branch" }
    ]
  }
];

export function CorporatePrototypeModal({
  prototype,
  onClose,
  onTrySandbox,
  onEnlist
}: {
  prototype: PrototypeSystem | null;
  onClose: () => void;
  onTrySandbox: () => void;
  onEnlist: (planTier?: string, note?: string) => void;
}) {
  const [protoTab, setProtoTab] = useState<"website" | "catalog" | "portal">("website");

  useEffect(() => {
    setProtoTab("website");
  }, [prototype?.id]);

  useEffect(() => {
    if (!prototype) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prototype, onClose]);

  if (!prototype) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141112]/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prototype-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#DFDBD3] bg-[#F8F6F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E0D6] bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#9A5200]">
              Live Corporate Website &amp; System Prototype · {prototype.sector}
            </p>
            <h2
              id="prototype-modal-title"
              className="font-display truncate text-base font-semibold text-[#141213] sm:text-lg"
            >
              {prototype.name} — {prototype.systemType}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close prototype preview"
            className="nc-neu-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#141213]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Simulated Corporate Browser Frame */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="overflow-hidden rounded-2xl border border-[#CFC9BE] bg-white shadow-md">
            {/* Browser Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D6] bg-[#EFECE5] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D0C9BE]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#D0C9BE]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#D0C9BE]" />
                <span className="ml-2 inline-flex items-center gap-1.5 rounded-md border border-[#D5D0C6] bg-white px-3 py-1 text-xs font-medium text-[#504C4A]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#197A50]" />
                  <span>https://{prototype.domain}</span>
                </span>
              </div>

              {/* Interactive Prototype Navigation Switcher */}
              <div className="flex items-center gap-1 rounded-lg bg-[#E4DFD6] p-1" role="tablist">
                {[
                  { id: "website", label: "Corporate Home", icon: Globe2 },
                  { id: "catalog", label: "Product & Specs", icon: ShoppingBag },
                  { id: "portal", label: "Operations & Portal", icon: Layers }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = protoTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setProtoTab(tab.id as "website" | "catalog" | "portal")}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? "bg-white text-[#141213] shadow-sm"
                          : "text-[#554F4C] hover:text-[#141213]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 text-[#9A5200]" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prototype Site Header */}
            <div className="flex items-center justify-between border-b border-[#ECE7DF] bg-[#141112] px-6 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#F59626] text-xs font-bold text-[#141112]">
                  {prototype.name.slice(0, 1)}
                </span>
                <span className="font-display text-sm font-semibold tracking-tight">{prototype.name}</span>
              </div>
              <div className="hidden items-center gap-5 text-xs text-[#CFC8C0] sm:flex">
                <button type="button" onClick={() => setProtoTab("website")} className="hover:text-white">
                  About Company
                </button>
                <button type="button" onClick={() => setProtoTab("catalog")} className="hover:text-white">
                  Catalog &amp; Specs
                </button>
                <button type="button" onClick={() => setProtoTab("portal")} className="hover:text-white">
                  Buyer Portal
                </button>
                <span className="rounded-md bg-[#F59626] px-2.5 py-1 font-semibold text-[#141112]">
                  Request Quote
                </span>
              </div>
            </div>

            {/* Tab 1: Corporate Website Home */}
            {protoTab === "website" && (
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-7">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9A5200]">
                    {prototype.sector}
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold leading-tight text-[#141213] sm:text-3xl">
                    {prototype.heroHeadline}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#504C4A]">
                    {prototype.heroSub}
                  </p>

                  <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {prototype.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs text-[#1D1A1B]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#197A50]" strokeWidth={2.25} />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setProtoTab("catalog")}
                      className="nc-neu-accent inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-[#141213]"
                    >
                      <span>Browse Live Catalog</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setProtoTab("portal")}
                      className="nc-neu-btn inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-medium text-[#141213]"
                    >
                      <span>View Operations Sync</span>
                    </button>
                  </div>
                </div>

                <div className="relative min-h-[240px] bg-[#1C1819] lg:col-span-5">
                  <img
                    src={prototype.heroImage}
                    alt={prototype.name}
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141112]/80 via-transparent to-transparent" />
                  <div className="absolute inset-x-5 bottom-4 text-white">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F59626]">
                      Powered by NineCube Enablement
                    </p>
                    <p className="mt-0.5 text-xs text-white/90">
                      Connected website, inventory &amp; billing
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Live Catalog & Specs */}
            {protoTab === "catalog" && (
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE7DF] pb-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#141213]">
                      Structured Product &amp; Specification Catalog
                    </h3>
                    <p className="mt-0.5 text-xs text-[#504C4A]">
                      Every item connects straight to inventory counts, pricing, and buyer invoicing.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E3F3EA] px-2.5 py-1 text-xs font-semibold text-[#197A50]">
                    <Package className="h-3.5 w-3.5" />
                    <span>Live Stock Connected</span>
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {prototype.catalogSample.map((item) => (
                    <div
                      key={item.sku}
                      className="flex flex-col justify-between rounded-xl border border-[#DFDBD3] bg-[#F8F6F2] p-4"
                    >
                      <div>
                        <span className="font-mono-num text-[11px] font-semibold text-[#9A5200]">
                          {item.sku}
                        </span>
                        <h4 className="font-display mt-1 text-sm font-semibold text-[#141213]">
                          {item.name}
                        </h4>
                        <p className="mt-1 text-xs text-[#504C4A]">{item.spec}</p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-[#E5E0D6] pt-3 text-xs">
                        <span className="text-[#6E6966]">Order unit: <strong className="text-[#141213]">{item.moq}</strong></span>
                        <button
                          type="button"
                          onClick={() => setProtoTab("portal")}
                          className="font-semibold text-[#9A5200] hover:underline"
                        >
                          Add to quote →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Back-Office Portal & Workflow */}
            {protoTab === "portal" && (
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE7DF] pb-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#141213]">
                      How {prototype.name} Connects Website Orders to Daily Operations
                    </h3>
                    <p className="mt-0.5 text-xs text-[#504C4A]">
                      No disconnected spreadsheets — every web enquiry, invoice, and dispatch is tracked in one system.
                    </p>
                  </div>
                  <Building2 className="h-5 w-5 text-[#9A5200]" />
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {prototype.portalWorkflow.map((step) => (
                    <div
                      key={step.stage}
                      className="rounded-xl border border-[#DFDBD3] bg-[#F8F6F2] p-4"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9A5200]">
                        {step.owner}
                      </span>
                      <h4 className="font-display mt-1 text-sm font-semibold text-[#141213]">
                        {step.stage}
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed text-[#504C4A]">{step.outcome}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer CTAs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E0D6] bg-white px-5 py-4 sm:px-6">
          <p className="text-xs text-[#504C4A]">
            Ready to launch a system like <strong className="text-[#141213]">{prototype.name}</strong> for your company?
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onTrySandbox();
              }}
              className="nc-neu-btn inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-medium text-[#141213]"
            >
              <span>Explore Live Workspace</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEnlist(
                  "Enterprise",
                  `Requesting a corporate website and operations system like ${prototype.name} (${prototype.systemType}).`
                );
              }}
              className="nc-neu-accent inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-[#141213]"
            >
              <span>Request Similar System</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
