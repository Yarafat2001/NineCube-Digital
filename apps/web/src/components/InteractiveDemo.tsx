import React from "react";
import { CurrencyCode } from "../lib/api";
import { MotionVideoStep, ShopfrontMotionVideo } from "./ShopfrontMotionVideo";

export type WorkflowStageKey =
  | "catalog"
  | "storefront"
  | "channels"
  | "fulfillment"
  | "oversight";

const HOW_IT_WORKS_STEPS: MotionVideoStep[] = [
  {
    id: "flow-catalog",
    label: "1. Stock Ready",
    shortTag: "Showroom & Online Catalog",
    voiceOver:
      "Count products once on your shelf — both your physical showroom and online store share the same live count.",
    photoSrc: "/images/collection-shelf.jpg",
    photoAlt: "Leather bags neatly arranged on a physical showroom shelf",
    actionKind: "storefront-tag",
    zoomTarget: "left",
    diagramNodes: ["Shelf Checked", "Stock Shared", "Online Ready"],
    themeCard: {
      storeTitle: "Showroom Shelf",
      itemLabel: "Heritage Collection",
      primaryMetric: "Live Count",
      statusLabel: "Synced everywhere"
    }
  },
  {
    id: "flow-checkout",
    label: "2. Buyer Orders",
    shortTag: "In-Store or Web Checkout",
    voiceOver:
      "When a buyer orders in BDT or USD, the unit reserves right away and prints straight for packing.",
    photoSrc: "/images/story-boutique.jpg",
    photoAlt: "Boutique specialist picking an ordered handbag from the shelf",
    actionKind: "buyer-cart",
    zoomTarget: "center",
    diagramNodes: ["Buyer Orders", "Unit Reserved", "Slip Printed"],
    themeCard: {
      storeTitle: "Customer Checkout",
      itemLabel: "Order Reserved",
      primaryMetric: "BDT & USD",
      statusLabel: "Ready to pack"
    }
  },
  {
    id: "flow-payments",
    label: "3. Payment Match",
    shortTag: "Cards, Wallets & Desk Book",
    voiceOver:
      "Card machines, bKash, and website payments match your order log automatically without manual typing.",
    photoSrc: "/images/corp-layer-connectors.jpg",
    photoAlt: "Card payment reader beside physical notebook and dispatch tablet",
    actionKind: "pay-link",
    zoomTarget: "right",
    diagramNodes: ["Card & Wallet", "Order Matched", "Receipt Clear"],
    themeCard: {
      storeTitle: "Payment Desk",
      itemLabel: "bKash · Card · Transfer",
      primaryMetric: "Confirmed",
      statusLabel: "Zero double entry"
    }
  },
  {
    id: "flow-delivery",
    label: "4. Parcel Delivery",
    shortTag: "Packed & Handed to Courier",
    voiceOver:
      "Warehouse staff scan the packed box, hand it to courier pickup, and track delivery through cash collection.",
    photoSrc: "/images/corp-layer-operations.jpg",
    photoAlt: "Warehouse specialist scanning a cardboard parcel box",
    actionKind: "courier-dispatch",
    zoomTarget: "left",
    diagramNodes: ["Box Scanned", "Courier Pickup", "Buyer Paid"],
    themeCard: {
      storeTitle: "Dispatch Counter",
      itemLabel: "Courier Handover",
      primaryMetric: "Tracked",
      statusLabel: "COD matched"
    }
  },
  {
    id: "flow-profit",
    label: "5. Owner Profit",
    shortTag: "Daily Closing Summary",
    voiceOver:
      "At closing time, see confirmed sales, delivery payouts, and true daily profit clearly in one place.",
    photoSrc: "/images/atelier.jpg",
    photoAlt: "Leather artisan workshop table and shop finishing bench",
    actionKind: "profit-chart",
    zoomTarget: "top",
    diagramNodes: ["Sales Matched", "Costs Deducted", "Clear Profit"],
    themeCard: {
      storeTitle: "Owner Closing",
      itemLabel: "Daily Net Margin",
      primaryMetric: "Matched",
      statusLabel: "Clear daily book"
    }
  }
];

const END_TO_END_USPS = [
  "One flow from product catalog to customer checkout and courier delivery",
  "Human-friendly daily screens — built for business teams, not engineers",
  "Clear BDT & USD profit visibility without month-end spreadsheets"
];

export function InteractiveDemo({
  currency: _currency,
  onTrySandbox: _onTrySandbox
}: {
  currency: CurrencyCode;
  onTrySandbox: () => void;
}) {
  return (
    <ShopfrontMotionVideo
      mode="current-state"
      steps={HOW_IT_WORKS_STEPS}
      titleLabel="End-to-End Business Flow · Shelf to Owner Profit"
    />
  );
}

export default InteractiveDemo;
