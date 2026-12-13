import React from "react";
import { ArrowRight, Globe2, Package, ShieldCheck, Store } from "lucide-react";
import { CurrencyCode } from "../lib/api";
import { MotionVideoStep, ShopfrontMotionVideo } from "./ShopfrontMotionVideo";

export type LayerKey = "l1" | "l2" | "l3" | "l4";

export interface ManagePageSpec {
  id: LayerKey;
  slug: "storefront" | "inventory" | "connectors" | "executive";
  eyebrow: string;
  name: string;
  heroTitle: string;
  subtitle: string;
  titleLabel: string;
  isDark?: boolean;
  steps: MotionVideoStep[];
}

export const MANAGE_PAGES: ManagePageSpec[] = [
  {
    id: "l1",
    slug: "storefront",
    eyebrow: "Manage · Storefront & Teams",
    name: "Storefront & Teams",
    heroTitle: "Run your showroom, online shop, and team together.",
    subtitle: "Watch real shopfront actions connect your counter, online store, and staff.",
    titleLabel: "Storefront & Teams · Shopfront Action Flow",
    steps: [
      {
        id: "l1-catalog",
        label: "1. Update Shelf",
        shortTag: "Showroom & Online Sync",
        voiceOver:
          "I update product price and stock once on my shop shelf, and my online store updates immediately.",
        photoSrc: "/images/story-boutique.jpg",
        photoAlt: "Boutique owner checking handbag stock on display shelf",
        actionKind: "storefront-tag",
        zoomTarget: "left",
        diagramNodes: ["Shelf Updated", "Online Live", "Ready for Sale"],
        themeCard: {
          storeTitle: "Shopfront Theme",
          itemLabel: "Heritage Leather Satchel",
          primaryMetric: "৳4,200",
          statusLabel: "24 in stock"
        }
      },
      {
        id: "l1-orders",
        label: "2. Buyer Checkout",
        shortTag: "Instant Stock Hold",
        voiceOver:
          "When an online customer clicks buy, one item locks right away so my counter never oversells.",
        photoSrc: "/images/collection-shelf.jpg",
        photoAlt: "Handcrafted leather handbags displayed on boutique shelf",
        actionKind: "buyer-cart",
        zoomTarget: "center",
        diagramNodes: ["Buyer Pays", "Unit Held", "Slip Ready"],
        themeCard: {
          storeTitle: "Online Bag Confirmed",
          itemLabel: "Classic Tan Tote",
          primaryMetric: "৳3,650",
          statusLabel: "1 unit held"
        }
      },
      {
        id: "l1-teams",
        label: "3. Team Handover",
        shortTag: "Role-Clear Duties",
        voiceOver:
          "Packing staff see the ready order on their desk without needing phone calls or group chats.",
        photoSrc: "/images/corp-layer-operations.jpg",
        photoAlt: "Warehouse team member scanning packed parcel",
        actionKind: "team-pack",
        zoomTarget: "right",
        diagramNodes: ["Order Slip", "Staff Packed", "Courier Ready"],
        themeCard: {
          storeTitle: "Packing Desk",
          itemLabel: "Afternoon Dispatch",
          primaryMetric: "8 parcels",
          statusLabel: "On schedule"
        }
      },
      {
        id: "l1-outcomes",
        label: "4. Customer Delivery",
        shortTag: "Same-Day Handover",
        voiceOver:
          "Walk-in buyers and nationwide shoppers both receive fast service from one unified team.",
        photoSrc: "/images/hero-lifestyle.jpg",
        photoAlt: "Shop owner inspecting finished leather goods before handover",
        actionKind: "courier-dispatch",
        zoomTarget: "top",
        diagramNodes: ["Showroom & Web", "Courier Pickup", "Delivered Safe"],
        themeCard: {
          storeTitle: "Showroom + Delivery",
          itemLabel: "Same-Day Dispatch",
          primaryMetric: "98% on time",
          statusLabel: "Buyer notified"
        }
      }
    ]
  },
  {
    id: "l2",
    slug: "inventory",
    eyebrow: "Manage · Inventory & Billing",
    name: "Inventory & Billing",
    heroTitle: "Keep stock counts, customer bills, and records straight.",
    subtitle: "See how restocks, payment links, and parcel returns stay balanced.",
    titleLabel: "Inventory & Billing · Shopfront Action Flow",
    steps: [
      {
        id: "l2-restock",
        label: "1. Add Stock",
        shortTag: "Workshop Delivery",
        voiceOver:
          "New workshop boxes arrive, we add the count once, and every sales channel sees the fresh stock.",
        photoSrc: "/images/atelier.jpg",
        photoAlt: "Craftsman workbench with finished leather pieces",
        actionKind: "restock-count",
        zoomTarget: "left",
        diagramNodes: ["Batch Arrives", "Count Added", "Shelf Live"],
        themeCard: {
          storeTitle: "Workshop Restock",
          itemLabel: "Leather Card Wallets",
          primaryMetric: "+40 pcs",
          statusLabel: "Count verified"
        }
      },
      {
        id: "l2-billing",
        label: "2. Share Pay Link",
        shortTag: "BDT & USD Billing",
        voiceOver:
          "For wholesale buyers, I send one clean Taka or Dollar pay link and see payment land instantly.",
        photoSrc: "/images/corp-layer-connectors.jpg",
        photoAlt: "Card terminal and order logbook on shop counter",
        actionKind: "pay-link",
        zoomTarget: "center",
        diagramNodes: ["Link Shared", "Buyer Pays", "Receipt Saved"],
        themeCard: {
          storeTitle: "Direct Pay Link",
          itemLabel: "Bulk Order #INV-409",
          primaryMetric: "৳18,500",
          statusLabel: "Paid online"
        }
      },
      {
        id: "l2-returns",
        label: "3. Log Returns",
        shortTag: "Clean Exchanges",
        voiceOver:
          "When a parcel returns for size exchange, we log it cleanly so shelf numbers stay accurate.",
        photoSrc: "/images/enabler-fulfillment-hub.jpg",
        photoAlt: "Fulfillment staff checking parcel inventory row",
        actionKind: "return-check",
        zoomTarget: "right",
        diagramNodes: ["Return Checked", "Shelf Restored", "Zero Loss"],
        themeCard: {
          storeTitle: "Return Inspection",
          itemLabel: "Crossbody Exchange",
          primaryMetric: "+1 unit",
          statusLabel: "Back on shelf"
        }
      },
      {
        id: "l2-history",
        label: "4. Saved History",
        shortTag: "Full Record",
        voiceOver:
          "Every stock move and bill stays recorded safely so I can check any entry in seconds.",
        photoSrc: "/images/collection-shelf.jpg",
        photoAlt: "Showroom display shelf with verified inventory",
        actionKind: "history-stamp",
        zoomTarget: "top",
        diagramNodes: ["Every Change", "Time-Stamped", "Owner Clear"],
        themeCard: {
          storeTitle: "Shop Ledger",
          itemLabel: "Monthly Closing Log",
          primaryMetric: "100% clear",
          statusLabel: "All matched"
        }
      }
    ]
  },
  {
    id: "l3",
    slug: "connectors",
    eyebrow: "Manage · Channel Connectors",
    name: "Channel Connectors",
    heroTitle: "Connect your current website, payments, and couriers cleanly.",
    subtitle: "Keep your active shopfront while syncing payments and parcel pickups automatically.",
    titleLabel: "Channel Connectors · Shopfront Action Flow",
    steps: [
      {
        id: "l3-store",
        label: "1. Link Webshop",
        shortTag: "Zero Rebuilds",
        voiceOver:
          "My existing online shop stays untouched while every web order flows straight into my counter.",
        photoSrc: "/images/story-boutique.jpg",
        photoAlt: "Showroom connected to active online storefront",
        actionKind: "channel-bridge",
        zoomTarget: "left",
        diagramNodes: ["Current Site", "Live Bridge", "Counter Orders"],
        themeCard: {
          storeTitle: "Storefront Bridge",
          itemLabel: "WooCommerce / Shopify",
          primaryMetric: "Connected",
          statusLabel: "Zero rebuild"
        }
      },
      {
        id: "l3-pay",
        label: "2. Match Payments",
        shortTag: "Wallets & Cards",
        voiceOver:
          "bKash, card terminals, and online gateways match orders automatically with no double entries.",
        photoSrc: "/images/corp-layer-connectors.jpg",
        photoAlt: "Card payment reader beside dispatch tablet",
        actionKind: "pay-link",
        zoomTarget: "center",
        diagramNodes: ["bKash & Card", "Auto-Matched", "Order Cleared"],
        themeCard: {
          storeTitle: "Checkout Sync",
          itemLabel: "bKash · SSLCommerz · Card",
          primaryMetric: "৳5,900",
          statusLabel: "Verified pay"
        }
      },
      {
        id: "l3-courier",
        label: "3. Book Courier",
        shortTag: "Live Tracking",
        voiceOver:
          "One click sends parcel pickup details to Steadfast and updates delivery status automatically.",
        photoSrc: "/images/corp-layer-operations.jpg",
        photoAlt: "Warehouse staff scanning courier parcel",
        actionKind: "courier-dispatch",
        zoomTarget: "right",
        diagramNodes: ["Label Printed", "Steadfast Pickup", "COD Tracked"],
        themeCard: {
          storeTitle: "Courier Dispatch",
          itemLabel: "Steadfast Express",
          primaryMetric: "COD ৳2,800",
          statusLabel: "In transit"
        }
      },
      {
        id: "l3-export",
        label: "4. Add Branches",
        shortTag: "Multi-Showroom",
        voiceOver:
          "As new showrooms or export channels open, they connect directly to the same shared stock.",
        photoSrc: "/images/hero-lifestyle.jpg",
        photoAlt: "Showroom goods prepared for multi-branch sales",
        actionKind: "storefront-tag",
        zoomTarget: "top",
        diagramNodes: ["New Branch", "Shared Stock", "Smooth Scale"],
        themeCard: {
          storeTitle: "Multi-Branch Sync",
          itemLabel: "Dhaka + Chattogram",
          primaryMetric: "3 channels",
          statusLabel: "All synced"
        }
      }
    ]
  },
  {
    id: "l4",
    slug: "executive",
    eyebrow: "Manage · Executive Dashboard",
    name: "Executive Dashboard",
    heroTitle: "See what the business really earned every day.",
    subtitle: "Watch clear daily profit, early restock alerts, and team follow-ups in one view.",
    titleLabel: "Executive Dashboard · Shopfront Action Flow",
    isDark: true,
    steps: [
      {
        id: "l4-margin",
        label: "1. Daily Profit",
        shortTag: "Net Earnings",
        voiceOver:
          "At closing time, I check one clear total showing real profit after product and delivery costs.",
        photoSrc: "/images/atelier.jpg",
        photoAlt: "Craft workshop ledger and daily tally",
        actionKind: "profit-chart",
        zoomTarget: "center",
        diagramNodes: ["Shop Sales", "Costs Deducted", "Net Profit"],
        themeCard: {
          storeTitle: "Owner Closing Book",
          itemLabel: "Today's Net Profit",
          primaryMetric: "৳42,800",
          statusLabel: "All matched"
        }
      },
      {
        id: "l4-alerts",
        label: "2. Stock Alerts",
        shortTag: "Catch Lows Early",
        voiceOver:
          "Before popular bags sell out, an early notice tells me which shelf needs restocking.",
        photoSrc: "/images/collection-shelf.jpg",
        photoAlt: "Showroom display shelf monitored for stock levels",
        actionKind: "restock-count",
        zoomTarget: "left",
        diagramNodes: ["Low Count", "Early Alert", "Restock Ordered"],
        themeCard: {
          storeTitle: "Shelf Watch",
          itemLabel: "Weekender Leather Bag",
          primaryMetric: "4 left",
          statusLabel: "Reorder sent"
        }
      },
      {
        id: "l4-assign",
        label: "3. Team Tasks",
        shortTag: "Direct Notes",
        voiceOver:
          "I send clear priorities straight to warehouse or finance leads and see when they finish.",
        photoSrc: "/images/story-boutique.jpg",
        photoAlt: "Store manager coordinating team priority task",
        actionKind: "team-pack",
        zoomTarget: "right",
        diagramNodes: ["Owner Note", "Team Action", "Confirmed Done"],
        themeCard: {
          storeTitle: "Team Follow-Up",
          itemLabel: "Friday Batch Check",
          primaryMetric: "Assigned",
          statusLabel: "Due 4:00 PM"
        }
      },
      {
        id: "l4-b2b",
        label: "4. BDT & USD",
        shortTag: "Dual Currency",
        voiceOver:
          "Local Taka sales and overseas Dollar invoices come together clearly in one owner summary.",
        photoSrc: "/images/corp-layer-connectors.jpg",
        photoAlt: "Payment card reader and order book",
        actionKind: "pay-link",
        zoomTarget: "top",
        diagramNodes: ["Local BDT", "Export USD", "Clean Books"],
        themeCard: {
          storeTitle: "Dual Currency",
          itemLabel: "Local & Export Total",
          primaryMetric: "BDT + USD",
          statusLabel: "Cash matched"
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
              className={`nc-body mt-2 max-w-[52ch] ${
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

        <ShopfrontMotionVideo
          mode="merchant"
          steps={currentSpec.steps}
          titleLabel={currentSpec.titleLabel}
          darkSurface={Boolean(currentSpec.isDark)}
        />
      </div>
    </section>
  );
}
