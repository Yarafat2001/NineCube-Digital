import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  Globe2,
  Layers,
  Package,
  ShoppingBag,
  X
} from "lucide-react";

export type PrototypeSystemId =
  | "textile-export"
  | "dhakathread"
  | "wholesale"
  | "multibranch";

export interface PrototypeSystem {
  id: PrototypeSystemId;
  name: string;
  sector: string;
  systemType: string;
  summary: string;
  heroHeadline: string;
  heroSub: string;
  heroImage: string;
  heroImageAlt: string;
  highlights: string[];
  catalogSample: {
    sku: string;
    name: string;
    spec: string;
    unitLabel: string;
    unit: string;
  }[];
  portalWorkflow: { stage: string; owner: string; outcome: string }[];
}

export const PROTOTYPE_SYSTEMS: PrototypeSystem[] = [
  {
    id: "textile-export",
    name: "Bangladesh Textile Export",
    sector: "Textile and garment export",
    systemType: "Buyer catalogue and export workflow",
    summary:
      "A sample textile site for fabric enquiries, pro-forma orders and shipment milestones.",
    heroHeadline: "Fabric specifications and sample requests for export buyers.",
    heroSub:
      "A Bangladesh textile exporter can present fabrics, collect sample requests and keep each buyer's order milestones together.",
    heroImage: "/images/sa-corp-trade.jpg",
    heroImageAlt: "Bangladeshi textile professionals reviewing fabric samples",
    highlights: [
      "Fabric catalogue with GSM, composition and MOQ",
      "Sample requests with buyer details",
      "Pro-forma invoices in BDT or USD",
      "Shipment milestones for export teams"
    ],
    catalogSample: [
      { sku: "TXT-TWL-280", name: "Organic cotton twill", spec: "280 GSM · 100% combed cotton", unitLabel: "Minimum order", unit: "500 yds" },
      { sku: "TXT-FLC-340", name: "Brushed heavy fleece", spec: "340 GSM · 80/20 cotton-poly", unitLabel: "Minimum order", unit: "800 kg" },
      { sku: "TXT-JRS-190", name: "Single jersey stretch", spec: "190 GSM · 95/5 cotton-elastane", unitLabel: "Minimum order", unit: "600 kg" }
    ],
    portalWorkflow: [
      { stage: "Buyer sample request", owner: "Export team", outcome: "Buyer, swatch and requested quantity logged for follow-up" },
      { stage: "Quote and pro-forma", owner: "Commercial team", outcome: "Quote and agreed currency attached to the buyer's order" },
      { stage: "Dispatch update", owner: "Warehouse team", outcome: "Packing list and shipment status shared with the buyer" }
    ]
  },
  {
    id: "dhakathread",
    name: "Dhaka Showroom & Webstore",
    sector: "Showroom retail in Bangladesh",
    systemType: "Website storefront example",
    summary: "A sample Dhaka webstore for discovering local products and the brand.",
    heroHeadline: "A clear webstore for Dhaka shoppers.",
    heroSub:
      "A mobile-first website for leather goods and artisan textiles, with clear product pages and local checkout options.",
    heroImage: "/images/sa-corp-commerce.jpg",
    heroImageAlt: "Bangladeshi retail team reviewing an online storefront",
    highlights: [
      "Mobile-first storefront for local shoppers",
      "Clear product pages and details",
      "BDT pricing with local payment options",
      "Delivery details before checkout"
    ],
    catalogSample: [
      { sku: "DT-101", name: "Leather tote bag", spec: "Full-grain vegetable-tanned leather", unitLabel: "Order unit", unit: "1 item" },
      { sku: "DT-103", name: "Crossbody messenger", spec: "Brass clasp · water-resistant lining", unitLabel: "Order unit", unit: "1 item" },
      { sku: "DT-104", name: "Jamdani heritage shawl", spec: "Handloom cotton-silk blend", unitLabel: "Order unit", unit: "1 item" }
    ],
    portalWorkflow: [
      { stage: "Showroom or web checkout", owner: "Sales team", outcome: "The order reserves shared stock across channels" },
      { stage: "Payment confirmation", owner: "Accounts team", outcome: "bKash or Nagad settlement is matched to the order" },
      { stage: "Courier handoff", owner: "Fulfillment desk", outcome: "Pathao or Steadfast booking is recorded with the order" }
    ]
  },
  {
    id: "wholesale",
    name: "Bangladesh Wholesale Distribution",
    sector: "Wholesale and regional distribution",
    systemType: "Dealer orders and dispatch example",
    summary:
      "A sample dealer portal for repeat orders, dispatch tracking and cash reconciliation.",
    heroHeadline: "Dealer restocks and regional dispatch in one workflow.",
    heroSub:
      "Dealers can repeat orders while warehouse and finance teams track stock, VAT invoices and delivery status.",
    heroImage: "/images/sa-corp-fulfillment.jpg",
    heroImageAlt: "Bangladeshi warehouse team preparing wholesale orders for dispatch",
    highlights: [
      "Wholesale pricing and credit checks",
      "Repeat bulk orders",
      "Regional delivery tracking",
      "Receivables and margin review"
    ],
    catalogSample: [
      { sku: "BWD-CS-40", name: "Everyday staples carton", spec: "40 units per carton · barcode labelled", unitLabel: "Minimum order", unit: "10 cartons" },
      { sku: "BWD-CS-24", name: "Retail counter display pack", spec: "24 assorted units · POS ready", unitLabel: "Minimum order", unit: "5 packs" },
      { sku: "BWD-BULK-01", name: "Regional warehouse pallet", spec: "Mixed SKU replenishment lot", unitLabel: "Minimum order", unit: "1 pallet" }
    ],
    portalWorkflow: [
      { stage: "Dealer reorder", owner: "Regional buyer", outcome: "Cart checked against credit terms and available stock" },
      { stage: "Hub allocation", owner: "Warehouse team", outcome: "Pick list, VAT invoice and delivery route prepared" },
      { stage: "Delivery and payment", owner: "Finance team", outcome: "Delivery status and deposit notes kept with the dealer account" }
    ]
  },
  {
    id: "multibranch",
    name: "Multi-branch Retail Operations",
    sector: "Multi-branch retail in Bangladesh",
    systemType: "Branch stock and customer follow-up example",
    summary:
      "A sample branch dashboard for stock transfers, customer follow-ups and daily totals.",
    heroHeadline: "A clearer view of branch stock, customer follow-ups and sales.",
    heroSub:
      "Give managers a shared view of branch stock and customer activity, while head office reviews transfers and daily totals.",
    heroImage: "/images/sa-corp-executive.jpg",
    heroImageAlt: "Bangladeshi retail managers reviewing branch operations",
    highlights: [
      "Customer profiles and follow-up reminders",
      "Inter-branch stock transfer approvals",
      "Daily cash and gateway reconciliation",
      "Branch sales and margin review"
    ],
    catalogSample: [
      { sku: "DHK-01", name: "Dhaka showroom", spec: "Showroom + click-and-collect", unitLabel: "Example record", unit: "Location" },
      { sku: "CTG-01", name: "Chattogram store", spec: "Retail + regional dispatch", unitLabel: "Example record", unit: "Location" },
      { sku: "WEB-01", name: "Online store", spec: "BDT and USD checkout", unitLabel: "Example record", unit: "Channel" }
    ],
    portalWorkflow: [
      { stage: "Customer enquiry", owner: "Showroom team", outcome: "Contact, branch and next follow-up date stored together" },
      { stage: "Stock transfer", owner: "Store managers", outcome: "Request, approval and receiving count visible to each branch" },
      { stage: "Daily close", owner: "Head office", outcome: "Review branch orders and cash or gateway totals together" }
    ]
  }
];

export function CorporatePrototypeModal({
  prototype,
  onClose,
  onEnlist
}: {
  prototype: PrototypeSystem | null;
  onClose: () => void;
  onEnlist: (planTier?: string, note?: string) => void;
}) {
  const [protoTab, setProtoTab] = useState<"website" | "catalog" | "portal">("website");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setProtoTab("website");
  }, [prototype?.id]);

  useEffect(() => {
    if (!prototype) return;
    const previousFocus = document.activeElement;
    closeButtonRef.current?.focus();
    return () => {
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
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

  const websiteOnly = prototype.id === "dhakathread";
  const requestNote = websiteOnly
    ? `Requesting a website similar to ${prototype.name}.`
    : `Requesting a corporate website and operations system like ${prototype.name} (${prototype.systemType}).`;
  const tabs = [
    { id: "website", label: "Website", icon: Globe2 },
    { id: "catalog", label: "Catalogue", icon: ShoppingBag },
    { id: "portal", label: "Workflow", icon: Layers }
  ];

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
              Illustrative Bangladesh example · not a live site · {prototype.sector}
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
            ref={closeButtonRef}
            aria-label="Close example preview"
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
                  <span>Concept preview · sample data</span>
                </span>
              </div>

              {/* Interactive Prototype Navigation Switcher */}
              <div className="flex items-center gap-1 rounded-lg bg-[#E4DFD6] p-1" role="tablist">
                {(websiteOnly ? tabs.slice(0, 1) : tabs).map((tab) => {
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
                  About
                </button>
                {!websiteOnly && (
                  <>
                    <button type="button" onClick={() => setProtoTab("catalog")} className="hover:text-white">
                      Sample catalogue
                    </button>
                    <button type="button" onClick={() => setProtoTab("portal")} className="hover:text-white">
                      Workflow
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEnlist("Enterprise", requestNote);
                  }}
                  className="rounded-md bg-[#F59626] px-2.5 py-1 font-semibold text-[#141112]"
                >
                  Ask about this
                </button>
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

                  {!websiteOnly && (
                    <div className="mt-6 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setProtoTab("catalog")}
                        className="nc-neu-accent inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-[#141213]"
                      >
                        <span>View sample catalogue</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setProtoTab("portal")}
                        className="nc-neu-btn inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-medium text-[#141213]"
                      >
                        <span>View order workflow</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="relative min-h-[240px] bg-[#1C1819] lg:col-span-5">
                  <img
                    src={prototype.heroImage}
                    alt={prototype.heroImageAlt}
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141112]/80 via-transparent to-transparent" />
                  <div className="absolute inset-x-5 bottom-4 text-white">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F59626]">
                      Example build
                    </p>
                    <p className="mt-0.5 text-xs text-white/90">
                      Illustrative screens and sample data
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Sample catalog */}
            {protoTab === "catalog" && (
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE7DF] pb-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#141213]">
                      Sample product catalogue
                    </h3>
                    <p className="mt-0.5 text-xs text-[#504C4A]">
                      Example items only; stock, payments and invoicing are not connected.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E3F3EA] px-2.5 py-1 text-xs font-semibold text-[#197A50]">
                    <Package className="h-3.5 w-3.5" />
                    <span>Sample data</span>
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
                        <span className="text-[#6E6966]">
                          {item.unitLabel}: <strong className="text-[#141213]">{item.unit}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setProtoTab("portal")}
                          className="font-semibold text-[#9A5200] hover:underline"
                        >
                          View order flow
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Example workflow */}
            {protoTab === "portal" && (
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE7DF] pb-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#141213]">
                      Example workflow for {prototype.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#504C4A]">
                      Example responsibilities and handoffs; no live orders or integrations are connected.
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
            These screens are illustrative; project integrations depend on your business requirements.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEnlist("Enterprise", requestNote);
              }}
              className="nc-neu-accent inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-[#141213]"
            >
              <span>{websiteOnly ? "Discuss a similar website" : "Discuss a similar workflow"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
