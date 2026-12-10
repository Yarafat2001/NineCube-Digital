import React from "react";
import { ArrowRight, Globe2, Package, ShieldCheck, Store } from "lucide-react";
import { CurrencyCode } from "../lib/api";
import { FeatureSpotlightReel, SpotlightStep } from "./FeatureSpotlightReel";

export type LayerKey = "l1" | "l2" | "l3" | "l4";

export interface ManagePageSpec {
  id: LayerKey;
  slug: "storefront" | "inventory" | "connectors" | "executive";
  eyebrow: string;
  name: string;
  shortDesc: string;
  heroTitle: string;
  subtitle: string;
  routeAddress: string;
  isDark?: boolean;
  uspPoints: string[];
  steps: SpotlightStep[];
}

export const MANAGE_PAGES: ManagePageSpec[] = [
  {
    id: "l1",
    slug: "storefront",
    eyebrow: "Manage · Storefront & Teams",
    name: "Storefront & Teams",
    shortDesc: "Showroom, online shop & team roles",
    heroTitle: "Run your showroom, online shop, and team together.",
    subtitle: "Keep counter bills, web orders, and staff responsibilities aligned without switching apps.",
    routeAddress: "Storefront & Teams",
    uspPoints: [
      "One shared catalog for walk-in and online buyers",
      "Instant stock lock when an order is placed",
      "Clear budgets and tasks per department"
    ],
    steps: [
      {
        id: "l1-catalog",
        stageTag: "Live Catalog",
        label: "Shared Catalog",
        headline: "One product list across your counter and website.",
        uspLine: "Update prices and availability once — every channel shows the same count.",
        voiceOver:
          "Your team updates products and prices once, keeping walk-in counters and online stores aligned.",
        photoSrc: "/images/sa-corp-commerce.jpg",
        photoAlt: "Retail showroom team coordinating online and physical store catalog",
        zoomTarget: "left",
        diagramNodes: ["Showroom Counter", "Shared Stock Lock", "Web Store Updated"],
        featureZoom: {
          caption: "Catalog item synced",
          metricLabel: "Available stock",
          metricValue: "148 units",
          outcomeLabel: "Zero overselling",
          tone: "amber"
        }
      },
      {
        id: "l1-orders",
        stageTag: "Instant Reservation",
        label: "Order Confirmation",
        headline: "Every incoming order reserves stock before packing starts.",
        uspLine: "Staff see buyer details, payment confirmation, and courier readiness at a glance.",
        voiceOver:
          "As soon as a buyer confirms an order, stock reserves immediately for the packing desk.",
        photoSrc: "/images/story-boutique.jpg",
        photoAlt: "Showroom specialist preparing customer order",
        zoomTarget: "center",
        diagramNodes: ["Customer Checkout", "Units Reserved", "Ready to Pack"],
        featureZoom: {
          caption: "Order #NC-1022",
          metricLabel: "Stock status",
          metricValue: "Reserved",
          outcomeLabel: "Courier ready",
          tone: "emerald"
        }
      },
      {
        id: "l1-teams",
        stageTag: "Team Budgets",
        label: "Department Clarity",
        headline: "Each team sees only what they need to do their job.",
        uspLine: "Sales, warehouse, support, and finance follow clear budgets without clutter.",
        voiceOver:
          "Sales, warehouse, and finance teams track clear department targets without scattered chats.",
        photoSrc: "/images/sa-corp-executive.jpg",
        photoAlt: "Department managers reviewing daily operations targets",
        zoomTarget: "right",
        diagramNodes: ["Sales & Support", "Role-Based Access", "Monthly Goals Met"],
        featureZoom: {
          caption: "7 departments active",
          metricLabel: "Team clarity",
          metricValue: "Role-scoped",
          outcomeLabel: "On target",
          tone: "amber"
        }
      },
      {
        id: "l1-outcomes",
        stageTag: "Daily Sync",
        label: "One Connected Shop",
        headline: "Keep walk-in trust while serving buyers anywhere.",
        uspLine: "Customers get quick delivery whether they buy in person or online.",
        voiceOver:
          "Showroom trust meets nationwide online reach through one calm daily workflow.",
        photoSrc: "/images/corp-hero-commerce.jpg",
        photoAlt: "Business leader overseeing integrated showroom and online delivery",
        zoomTarget: "top",
        diagramNodes: ["Walk-In Buyer", "Unified Orders", "Same-Day Dispatch"],
        featureZoom: {
          caption: "Showroom + Web",
          metricLabel: "Dispatch speed",
          metricValue: "Same day",
          outcomeLabel: "Verified flow",
          tone: "emerald"
        }
      }
    ]
  },
  {
    id: "l2",
    slug: "inventory",
    eyebrow: "Manage · Inventory & Billing",
    name: "Inventory & Billing",
    shortDesc: "Shelf counts, invoices & clear records",
    heroTitle: "Keep stock counts, customer bills, and records straight.",
    subtitle: "Receive batches, generate payment links, and protect every BDT and USD entry.",
    routeAddress: "Inventory & Billing",
    uspPoints: [
      "Clean stock additions and customer return logs",
      "Shareable payment links in BDT & USD",
      "Permanent record of every change and receipt"
    ],
    steps: [
      {
        id: "l2-restock",
        stageTag: "Warehouse Receipt",
        label: "Update Stock",
        headline: "Log new factory batches or returns in seconds.",
        uspLine: "Every added unit records who verified the shelf count and when.",
        voiceOver:
          "When shipments arrive, staff add units once and the live shelf count updates everywhere.",
        photoSrc: "/images/sa-corp-fulfillment.jpg",
        photoAlt: "Warehouse specialist checking incoming inventory stock",
        zoomTarget: "left",
        diagramNodes: ["Factory Batch In", "Shelf Verified", "Live Count Ready"],
        featureZoom: {
          caption: "Restock verified",
          metricLabel: "Batch received",
          metricValue: "+240 units",
          outcomeLabel: "Balance matched",
          tone: "emerald"
        }
      },
      {
        id: "l2-billing",
        stageTag: "Customer Payment",
        label: "Share Pay Links",
        headline: "Send clean BDT or USD payment links right from an order.",
        uspLine: "Track paid, pending, and overdue bills without spreadsheet hunting.",
        voiceOver:
          "Finance teams share direct online payment links and see confirmed collections immediately.",
        photoSrc: "/images/sa-corp-commerce.jpg",
        photoAlt: "Billing specialist issuing customer invoice link",
        zoomTarget: "center",
        diagramNodes: ["Invoice Issued", "Pay Link Sent", "Payment Cleared"],
        featureZoom: {
          caption: "Customer pay link",
          metricLabel: "Settlement status",
          metricValue: "Paid in full",
          outcomeLabel: "Receipt sent",
          tone: "amber"
        }
      },
      {
        id: "l2-returns",
        stageTag: "Clean Adjustments",
        label: "Handle Returns",
        headline: "Process exchanges and damaged returns without losing track.",
        uspLine: "Keep sellable stock accurate while separating damaged items cleanly.",
        voiceOver:
          "Returned parcels are inspected and logged cleanly so available stock stays accurate.",
        photoSrc: "/images/enabler-fulfillment-hub.jpg",
        photoAlt: "Fulfillment supervisor inspecting parcel return status",
        zoomTarget: "right",
        diagramNodes: ["Parcel Returned", "Quality Check", "Ledger Balanced"],
        featureZoom: {
          caption: "Return inspected",
          metricLabel: "Sellable units",
          metricValue: "Re-stocked",
          outcomeLabel: "Zero leakage",
          tone: "emerald"
        }
      },
      {
        id: "l2-history",
        stageTag: "Full Accountability",
        label: "Permanent Trail",
        headline: "Know who updated any price, stock item, or receipt.",
        uspLine: "Owners can check every historical change at a glance anytime.",
        voiceOver:
          "Every stock move and billing update stays saved in a clean, searchable company history.",
        photoSrc: "/images/corp-layer-operations.jpg",
        photoAlt: "Operations supervisor verifying inventory audit records",
        zoomTarget: "top",
        diagramNodes: ["Staff Action", "Time-Stamped Entry", "Owner Verified"],
        featureZoom: {
          caption: "Activity trail",
          metricLabel: "Record integrity",
          metricValue: "100% logged",
          outcomeLabel: "Audit ready",
          tone: "amber"
        }
      }
    ]
  },
  {
    id: "l3",
    slug: "connectors",
    eyebrow: "Manage · Channel Connectors",
    name: "Channel Connectors",
    shortDesc: "Webshops, payments & delivery sync",
    heroTitle: "Connect your current website, payments, and couriers cleanly.",
    subtitle: "Keep your existing tools and eliminate manual copy-pasting between apps.",
    routeAddress: "Channel Connectors",
    uspPoints: [
      "Keep Shopify or WooCommerce — zero site rebuilds needed",
      "Unify bKash, SSLCommerz, cards, and Steadfast courier",
      "Automatic check stops duplicate orders"
    ],
    steps: [
      {
        id: "l3-store",
        stageTag: "Zero Rebuilding",
        label: "Connect Store",
        headline: "Link your active online shop without changing your storefront.",
        uspLine: "Existing WooCommerce and Shopify sites connect in minutes.",
        voiceOver:
          "Keep the storefront customers already visit while NineCube connects orders and stock behind the scenes.",
        photoSrc: "/images/corp-layer-connectors.jpg",
        photoAlt: "Operations specialist connecting storefront channels",
        zoomTarget: "left",
        diagramNodes: ["Your Webshop", "Live Bridge", "Central Orders"],
        featureZoom: {
          caption: "Storefront synced",
          metricLabel: "Active channels",
          metricValue: "Connected",
          outcomeLabel: "Zero rebuild",
          tone: "emerald"
        }
      },
      {
        id: "l3-pay",
        stageTag: "Payment Match",
        label: "Match Payments",
        headline: "Confirm mobile wallet, card, and bank payments automatically.",
        uspLine: "bKash, SSLCommerz, and Stripe payouts match directly to orders.",
        voiceOver:
          "Incoming mobile wallet and card settlements are matched cleanly with zero duplicate entries.",
        photoSrc: "/images/sa-corp-trade.jpg",
        photoAlt: "Trade finance specialists checking cross-border payment settlements",
        zoomTarget: "center",
        diagramNodes: ["Buyer Pays", "Gateway Verified", "Order Cleared"],
        featureZoom: {
          caption: "BDT & USD gateways",
          metricLabel: "Duplicate protection",
          metricValue: "Active",
          outcomeLabel: "Instant match",
          tone: "amber"
        }
      },
      {
        id: "l3-courier",
        stageTag: "Live Courier Sync",
        label: "Book Delivery",
        headline: "Send parcels to Steadfast and local couriers in one click.",
        uspLine: "Tracking numbers and cash-on-delivery statuses update automatically.",
        voiceOver:
          "Orders flow directly to courier pickup with automatic delivery status updates for staff and buyers.",
        photoSrc: "/images/enabler-crossborder-logistics.jpg",
        photoAlt: "Courier dispatch team coordinating nationwide parcel delivery",
        zoomTarget: "right",
        diagramNodes: ["Label Printed", "Courier Pickup", "Delivery Tracked"],
        featureZoom: {
          caption: "Steadfast & delivery",
          metricLabel: "Tracking updates",
          metricValue: "Live sync",
          outcomeLabel: "No manual entry",
          tone: "emerald"
        }
      },
      {
        id: "l3-export",
        stageTag: "Regional Scale",
        label: "Expand Smoothly",
        headline: "Add new branches or sales channels whenever you grow.",
        uspLine: "One central record powers showrooms, webshops, and B2B buyers.",
        voiceOver:
          "As new sales channels launch, orders and courier updates continue flowing into one organized center.",
        photoSrc: "/images/corp-merchant-trade.jpg",
        photoAlt: "Merchants expanding cross-border trade channels",
        zoomTarget: "top",
        diagramNodes: ["New Branch Added", "Unified Channels", "Seamless Scale"],
        featureZoom: {
          caption: "Multi-channel hub",
          metricLabel: "Manual typing",
          metricValue: "Eliminated",
          outcomeLabel: "Always synced",
          tone: "amber"
        }
      }
    ]
  },
  {
    id: "l4",
    slug: "executive",
    eyebrow: "Manage · Executive Dashboard",
    name: "Executive Dashboard",
    shortDesc: "Owner profit, early alerts & team tasks",
    heroTitle: "See what the business really earned every day.",
    subtitle: "Private owner view combining sales, courier payouts, expenses, and clear team follow-ups.",
    routeAddress: "Executive Dashboard",
    isDark: true,
    uspPoints: [
      "Daily net margin in BDT and USD side by side",
      "Cash matching across counter, bank, and courier COD",
      "Send clear tracked instructions straight to team leads"
    ],
    steps: [
      {
        id: "l4-margin",
        stageTag: "Owner Summary",
        label: "Net Profit View",
        headline: "See true daily profit after cost, delivery, and expenses.",
        uspLine: "Know margin clearly without waiting until month-end accounting.",
        voiceOver:
          "Business owners see daily sales, operating costs, and net profit clearly in one private view.",
        photoSrc: "/images/sa-corp-executive.jpg",
        photoAlt: "Executive leadership reviewing daily company profit margin",
        zoomTarget: "center",
        diagramNodes: ["Daily Sales", "Costs Deducted", "True Net Profit"],
        featureZoom: {
          caption: "Owner profit check",
          metricLabel: "Order-to-cash match",
          metricValue: "BDT & USD",
          outcomeLabel: "Real-time margin",
          tone: "amber"
        }
      },
      {
        id: "l4-alerts",
        stageTag: "Early Warning",
        label: "Priority Alerts",
        headline: "Catch low stock, delayed deliveries, and unpaid bills early.",
        uspLine: "Spot bottlenecks before they cost a customer order.",
        voiceOver:
          "Early alerts bring low inventory, courier delays, and overdue invoices directly to your attention.",
        photoSrc: "/images/corp-cmp-executive.jpg",
        photoAlt: "Operations director checking early business alerts",
        zoomTarget: "left",
        diagramNodes: ["Low Stock Alert", "Restock Triggered", "Sales Protected"],
        featureZoom: {
          caption: "Early warnings",
          metricLabel: "Attention items",
          metricValue: "Flagged early",
          outcomeLabel: "Zero surprises",
          tone: "emerald"
        }
      },
      {
        id: "l4-assign",
        stageTag: "Direct Action",
        label: "Assign Team Task",
        headline: "Send clear, tracked instructions directly to department heads.",
        uspLine: "Follow up on warehouse, finance, or sales priorities without lost messages.",
        voiceOver:
          "Send a direct instruction to your warehouse or finance lead and watch completion in real time.",
        photoSrc: "/images/sa-corp-trade.jpg",
        photoAlt: "Leadership aligning directly with operations leads",
        zoomTarget: "right",
        diagramNodes: ["Owner Directive", "Lead Assigned", "Task Completed"],
        featureZoom: {
          caption: "Tracked follow-ups",
          metricLabel: "Accountability",
          metricValue: "Department-wide",
          outcomeLabel: "Confirmed done",
          tone: "amber"
        }
      },
      {
        id: "l4-b2b",
        stageTag: "Dual Currency",
        label: "BDT & USD Clarity",
        headline: "Manage domestic showroom cash and export USD invoices cleanly.",
        uspLine: "Keep one reliable financial picture across regional and cross-border operations.",
        voiceOver:
          "Domestic BDT revenue and cross-border USD invoices roll up into one clean owner report.",
        photoSrc: "/images/corp-hero-commerce.jpg",
        photoAlt: "Regional business executive checking domestic and export books",
        zoomTarget: "top",
        diagramNodes: ["Domestic BDT", "Export USD", "Unified Books"],
        featureZoom: {
          caption: "Cross-border books",
          metricLabel: "Currencies aligned",
          metricValue: "BDT + USD",
          outcomeLabel: "Owner ready",
          tone: "emerald"
        }
      }
    ]
  }
];

function getLayerIcon(id: LayerKey) {
  switch (id) {
    case "l1":
      return Store;
    case "l2":
      return Package;
    case "l3":
      return Globe2;
    case "l4":
      return ShieldCheck;
  }
}

export function FourLayerInteractiveDemos({
  activeLayer,
  onSelectLayer,
  onTrySandbox,
  onEnlist
}: {
  activeLayer: LayerKey;
  onSelectLayer: (layer: LayerKey) => void;
  currency: CurrencyCode;
  onTrySandbox: () => void;
  onEnlist: (planTier?: string, note?: string) => void;
}) {
  const currentSpec = MANAGE_PAGES.find((p) => p.id === activeLayer) || MANAGE_PAGES[0];

  return (
    <section
      id="platform"
      className={`nc-section border-t transition-colors duration-300 ${
        currentSpec.isDark
          ? "border-[#2D2729] bg-[#141112] text-[#F3EFEA]"
          : "border-[#CFC9BE] bg-[#E7E3DC] text-[#141213]"
      }`}
    >
      <div className="nc-container nc-gutter">
        {/* Clean Sibling Page Navigation across the 4 Dedicated Manage Pages */}
        <nav
          aria-label="Manage pages"
          className={`mb-7 flex flex-wrap items-center gap-2 border-b pb-5 ${
            currentSpec.isDark ? "border-white/10" : "border-[#D5CFC6]"
          }`}
        >
          {MANAGE_PAGES.map((page) => {
            const Icon = getLayerIcon(page.id);
            const active = page.id === currentSpec.id;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => onSelectLayer(page.id)}
                className={`nc-transition inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                  active
                    ? currentSpec.isDark
                      ? "border-[#F59626] bg-[#F59626] text-[#141213]"
                      : "border-[#141213] bg-[#141213] text-[#F8F5F0]"
                    : currentSpec.isDark
                      ? "border-white/12 bg-white/[0.04] text-[#D8D2CA] hover:border-white/25 hover:text-white"
                      : "nc-neu-card border-[#CFC9BE] text-[#4B4644] hover:text-[#141213]"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${
                    active
                      ? currentSpec.isDark
                        ? "text-[#141213]"
                        : "text-[#F59626]"
                      : "text-[#9E5700]"
                  }`}
                />
                <span>{page.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Dedicated Page Header */}
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[62ch]">
            <p className="nc-eyebrow text-[#F59626]">{currentSpec.eyebrow}</p>
            <h1
              className={`font-display nc-h2 mt-2 ${
                currentSpec.isDark ? "text-white" : "text-[#141213]"
              }`}
            >
              {currentSpec.heroTitle}
            </h1>
            <p
              className={`nc-body mt-2.5 max-w-[54ch] ${
                currentSpec.isDark ? "text-[#CFC8C0]" : "text-[#4B4644]"
              }`}
            >
              {currentSpec.subtitle}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onTrySandbox}
              className={`nc-transition nc-btn-press inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border px-4 text-xs font-semibold ${
                currentSpec.isDark
                  ? "border-white/20 text-[#F3EFEA] hover:bg-white/5"
                  : "nc-neu-btn border-[#CFC9BE] text-[#141213]"
              }`}
            >
              <ShieldCheck className="h-4 w-4 text-[#1E8A5C]" />
              <span>Start free trial</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onEnlist(
                  "Professional",
                  `Interested in ${currentSpec.name} setup on NineCube Digital.`
                )
              }
              className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141213]"
            >
              <span>Enlist your business</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Dedicated Zoom-In Feature & Diagrammatic Showcase */}
        <FeatureSpotlightReel
          steps={currentSpec.steps}
          uspPoints={currentSpec.uspPoints}
          routeLabel={currentSpec.routeAddress}
          darkSurface={Boolean(currentSpec.isDark)}
          onStartTrial={onTrySandbox}
          onEnlist={() =>
            onEnlist(
              "Professional",
              `Interested in ${currentSpec.name} onboarding on NineCube Digital.`
            )
          }
        />
      </div>
    </section>
  );
}
