import React from "react";
import { CurrencyCode } from "../lib/api";
import { FeatureSpotlightReel, SpotlightStep } from "./FeatureSpotlightReel";

export type WorkflowStageKey =
  | "catalog"
  | "storefront"
  | "channels"
  | "fulfillment"
  | "oversight";

const END_TO_END_STEPS: SpotlightStep[] = [
  {
    id: "flow-catalog",
    stageTag: "Catalog & Stock",
    label: "1. Shared Catalog",
    headline: "Start with one clean product and price list for every sales channel.",
    uspLine: "Showrooms and online buyers read from the exact same live shelf count.",
    voiceOver:
      "Your working day begins with one shared catalog, so showroom counters and online buyers always see real availability.",
    photoSrc: "/images/sa-corp-commerce.jpg",
    photoAlt: "Merchants managing product catalog and showroom pricing together",
    zoomTarget: "left",
    diagramNodes: ["Catalog Ready", "Stock Shared", "Channels Live"],
    featureZoom: {
      caption: "Unified product list",
      metricLabel: "Shelf accuracy",
      metricValue: "100% live",
      outcomeLabel: "Single source",
      tone: "amber"
    }
  },
  {
    id: "flow-checkout",
    stageTag: "Online Storefront",
    label: "2. Customer Order",
    headline: "Buyers order in BDT or USD while stock reserves automatically.",
    uspLine: "Express checkout sends verified orders straight to packing without manual typing.",
    voiceOver:
      "When a customer completes checkout in BDT or USD, stock locks immediately and the packing slip opens automatically.",
    photoSrc: "/images/story-boutique.jpg",
    photoAlt: "Boutique team fulfilling customer storefront order",
    zoomTarget: "center",
    diagramNodes: ["Buyer Checkout", "Units Reserved", "Payment Verified"],
    featureZoom: {
      caption: "Checkout confirmed",
      metricLabel: "Currency support",
      metricValue: "BDT & USD",
      outcomeLabel: "Stock locked",
      tone: "emerald"
    }
  },
  {
    id: "flow-payments",
    stageTag: "Payments & Sync",
    label: "3. Payment & Courier Sync",
    headline: "Existing webshops, mobile wallets, and delivery partners stay connected.",
    uspLine: "No site rebuild required — bKash, cards, and Steadfast sync automatically.",
    voiceOver:
      "Your webshop, mobile wallets, card gateways, and courier deliveries connect together without duplicate orders.",
    photoSrc: "/images/corp-layer-connectors.jpg",
    photoAlt: "Operations specialist verifying synced payment and courier channels",
    zoomTarget: "right",
    diagramNodes: ["bKash & Cards", "Auto Sync", "Steadfast Booked"],
    featureZoom: {
      caption: "Zero double entry",
      metricLabel: "Sync status",
      metricValue: "Connected",
      outcomeLabel: "Courier ready",
      tone: "amber"
    }
  },
  {
    id: "flow-delivery",
    stageTag: "Packing & Delivery",
    label: "4. Courier Delivery",
    headline: "Pack faster, track every parcel, and log customer returns cleanly.",
    uspLine: "Every dispatch and cash-on-delivery payout is recorded with clear history.",
    voiceOver:
      "Warehouse teams print courier labels cleanly, track delivery progress, and reconcile cash-on-delivery collections.",
    photoSrc: "/images/sa-corp-fulfillment.jpg",
    photoAlt: "Fulfillment staff scanning and dispatching courier parcels",
    zoomTarget: "left",
    diagramNodes: ["Packed & Scanned", "In Transit", "Delivered & Paid"],
    featureZoom: {
      caption: "Parcel tracked",
      metricLabel: "Dispatch trail",
      metricValue: "Verified",
      outcomeLabel: "COD matched",
      tone: "emerald"
    }
  },
  {
    id: "flow-profit",
    stageTag: "Owner Profit",
    label: "5. Daily Owner Profit",
    headline: "See what the business truly earned across sales, stock, and costs.",
    uspLine: "Review net profit in BDT & USD and assign clear priorities to your team.",
    voiceOver:
      "At the end of the day, business owners see confirmed revenue, matched courier cash, and true net profit in one view.",
    photoSrc: "/images/sa-corp-executive.jpg",
    photoAlt: "Business leadership reviewing clear daily owner profit",
    zoomTarget: "top",
    diagramNodes: ["Sales & COD", "Costs Deducted", "Net Profit Clear"],
    featureZoom: {
      caption: "Executive summary",
      metricLabel: "Daily books",
      metricValue: "Matched",
      outcomeLabel: "Clear margin",
      tone: "amber"
    }
  }
];

const END_TO_END_USPS = [
  "One flow from product catalog to customer checkout and courier delivery",
  "Human-friendly daily screens — built for business teams, not engineers",
  "Clear BDT & USD profit visibility without month-end spreadsheets"
];

export function InteractiveDemo({
  onTrySandbox
}: {
  currency: CurrencyCode;
  onTrySandbox: () => void;
}) {
  return (
    <FeatureSpotlightReel
      steps={END_TO_END_STEPS}
      uspPoints={END_TO_END_USPS}
      routeLabel="End-to-End Business Flow · Catalog to Owner Profit"
      stepDurationMs={5400}
      onStartTrial={onTrySandbox}
    />
  );
}

export default InteractiveDemo;
