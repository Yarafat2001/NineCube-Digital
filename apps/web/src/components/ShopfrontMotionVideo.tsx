import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Globe,
  Lock,
  Maximize2,
  Minimize2,
  MousePointer,
  Package,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
  Store,
  TrendingUp,
  Truck,
  Volume2,
  VolumeX
} from "lucide-react";

export type VisualActionKind =
  | "storefront-tag"
  | "buyer-cart"
  | "team-pack"
  | "courier-dispatch"
  | "restock-count"
  | "pay-link"
  | "return-check"
  | "history-stamp"
  | "channel-bridge"
  | "profit-chart";

export interface MotionVideoStep {
  id: string;
  label: string;
  shortTag: string;
  voiceOver: string;
  photoSrc: string;
  photoAlt: string;
  actionKind: VisualActionKind;
  zoomTarget: "left" | "center" | "right" | "top";
  diagramNodes: [string, string, string];
  themeCard: {
    storeTitle: string;
    itemLabel: string;
    primaryMetric: string;
    statusLabel: string;
  };
}

interface ShopfrontMotionVideoProps {
  mode: "merchant" | "current-state" | "iq";
  steps: MotionVideoStep[];
  titleLabel: string;
  darkSurface?: boolean;
  stepDurationMs?: number;
}

function MerchantGuideBadge({ speaking }: { speaking: boolean }) {
  return (
    <div className="relative h-11 w-11 shrink-0 sm:h-12 sm:w-12">
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full drop-shadow"
        role="img"
        aria-label="Shopfront merchant presenter"
      >
        <circle cx="32" cy="32" r="30" fill="#FAF6EE" stroke="#F59626" strokeWidth="2.2" />
        <path d="M12 56c2.5-10 9.5-15 20-15s17.5 5 20 15" fill="#1E3A5F" />
        <path d="M25 41l7 10 7-10" fill="#FFFFFF" />
        <rect x="28" y="34" width="8" height="8" rx="3" fill="#E3B087" />
        <circle cx="32" cy="25" r="11" fill="#ECC09B" />
        <path d="M21 23c0-7 5-12 11-12s11 5 11 12c-2-4-5.5-5.5-11-5.5s-9 1.5-11 5.5Z" fill="#231D1E" />
        <circle cx="28" cy="25" r="2.7" fill="none" stroke="#231D1E" strokeWidth="1.2" />
        <circle cx="36" cy="25" r="2.7" fill="none" stroke="#231D1E" strokeWidth="1.2" />
        <path d="M30.7 25h2.6" stroke="#231D1E" strokeWidth="1.1" />
        <circle cx="28" cy="25" r="0.9" fill="#231D1E" />
        <circle cx="36" cy="25" r="0.9" fill="#231D1E" />
        <path d="M28.5 30c2 1.8 5 1.8 7 0" fill="none" stroke="#6A341C" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      {speaking && (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1E8A5C] text-white ring-2 ring-[#141112]"
        >
          <Volume2 className="h-2.5 w-2.5" />
        </span>
      )}
    </div>
  );
}

function getShowroomBadgeMetric(step: MotionVideoStep, triggered: boolean): {
  counterLabel: string;
  counterValue: string;
  tone: "amber" | "green";
} {
  switch (step.actionKind) {
    case "buyer-cart":
      return {
        counterLabel: "Showroom Shelf Stock",
        counterValue: triggered ? "11 left (1 reserved)" : "12 available",
        tone: triggered ? "green" : "amber"
      };
    case "restock-count":
      return {
        counterLabel: "Showroom Shelf Stock",
        counterValue: triggered ? "44 in stock (+40)" : "4 left (low)",
        tone: triggered ? "green" : "amber"
      };
    case "return-check":
      return {
        counterLabel: "Returned Item Inspection",
        counterValue: triggered ? "Restored (+1 shelf)" : "Checking condition",
        tone: triggered ? "green" : "amber"
      };
    case "team-pack":
      return {
        counterLabel: "Packing Desk Queue",
        counterValue: triggered ? "8 parcels ready" : "Packing in progress",
        tone: triggered ? "green" : "amber"
      };
    case "courier-dispatch":
      return {
        counterLabel: "Courier Handover",
        counterValue: triggered ? "Steadfast Picked Up" : "Waiting at desk",
        tone: triggered ? "green" : "amber"
      };
    case "pay-link":
      return {
        counterLabel: "Counter & Online Pay",
        counterValue: triggered ? "Payment Verified" : "Awaiting buyer pay",
        tone: triggered ? "green" : "amber"
      };
    case "profit-chart":
      return {
        counterLabel: "Closing Cash Drawer",
        counterValue: triggered ? "৳42,800 Net" : "Tallying sales",
        tone: triggered ? "green" : "amber"
      };
    default:
      return {
        counterLabel: "Showroom Shelf",
        counterValue: triggered ? "24 synced online" : "Updating price tag",
        tone: triggered ? "green" : "amber"
      };
  }
}

function ShopfrontThemeViewport({
  step,
  phase,
  playing
}: {
  step: MotionVideoStep;
  phase: 0 | 1 | 2;
  playing: boolean;
}) {
  const triggered = phase >= 1;
  const completed = phase === 2;

  const focusScaleClass =
    phase === 1
      ? step.zoomTarget === "left"
        ? "scale-[1.06] -translate-x-[1%]"
        : step.zoomTarget === "right"
          ? "scale-[1.06] translate-x-[1%]"
          : "scale-[1.07]"
      : "scale-100 translate-x-0";

  // Dedicated real Website Theme Simulation based on visual action kind
  const renderThemeBody = () => {
    switch (step.actionKind) {
      case "storefront-tag":
      case "channel-bridge":
        return (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            {/* Storefront Product Card Grid */}
            <div className="sm:col-span-7">
              <div className="overflow-hidden rounded-xl border border-[#DFDBD3] bg-white p-2.5 shadow-sm">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="overflow-hidden rounded-lg border border-[#ECE7DE] bg-[#F7F4EE]">
                    <img
                      src="/images/product-satchel.jpg"
                      alt="Heritage Leather Satchel product photo"
                      decoding="async"
                      className="h-24 w-full object-cover sm:h-28"
                      referrerPolicy="no-referrer"
                    />
                    <div className="p-2">
                      <div className="truncate text-[11px] font-semibold text-[#141213]">
                        Heritage Satchel
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px]">
                        <span className="font-mono-num font-bold text-[#9A5200]">৳4,200</span>
                        <span
                          className={`font-semibold transition-colors duration-300 ${
                            triggered ? "text-[#197A50]" : "text-[#6E6966]"
                          }`}
                        >
                          {triggered ? "24 live" : "Syncing..."}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-[#ECE7DE] bg-[#F7F4EE]">
                    <img
                      src="/images/product-shawl.jpg"
                      alt="Handwoven Merino Shawl product photo"
                      decoding="async"
                      className="h-24 w-full object-cover sm:h-28"
                      referrerPolicy="no-referrer"
                    />
                    <div className="p-2">
                      <div className="truncate text-[11px] font-semibold text-[#141213]">
                        Handwoven Shawl
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px]">
                        <span className="font-mono-num font-bold text-[#9A5200]">৳2,450</span>
                        <span className="font-semibold text-[#197A50]">18 live</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Action Update Panel */}
            <div className="flex flex-col justify-between rounded-xl border border-[#DFDBD3] bg-[#FBF9F5] p-3 sm:col-span-5">
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#504C4A]">
                  <span>Webshop Shelf Edit</span>
                  <Globe className="h-3.5 w-3.5 text-[#9A5200]" />
                </div>
                <div className="mt-2 rounded-lg border border-[#E5DFD5] bg-white px-2.5 py-2">
                  <div className="text-[10.5px] text-[#6E6966]">Active item</div>
                  <div className="truncate text-xs font-semibold text-[#141213]">
                    {step.themeCard.itemLabel}
                  </div>
                  <div className="mt-1 flex items-center justify-between border-t border-[#F0ECE4] pt-1 text-xs">
                    <span className="font-mono-num font-bold text-[#141213]">
                      {step.themeCard.primaryMetric}
                    </span>
                    <span className="font-semibold text-[#197A50]">
                      {triggered ? step.themeCard.statusLabel : "Pending"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative mt-2.5">
                <div
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-300 ${
                    triggered
                      ? "bg-[#197A50] text-white shadow-sm"
                      : "bg-[#F59626] text-[#141213]"
                  }`}
                >
                  {triggered ? <Check className="h-3.5 w-3.5" /> : <Store className="h-3.5 w-3.5" />}
                  <span>{triggered ? "Live on Website" : "Publish to Store"}</span>
                </div>
                {phase === 1 && (
                  <MousePointer className="nc-demo-pointer-click pointer-events-none absolute -bottom-2 right-3 h-4 w-4 fill-[#141213] text-white drop-shadow" />
                )}
              </div>
            </div>
          </div>
        );

      case "buyer-cart":
        return (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            {/* Customer Product Gallery + Buy Button */}
            <div className="rounded-xl border border-[#DFDBD3] bg-white p-2.5 sm:col-span-7">
              <div className="flex gap-3">
                <img
                  src="/images/product-tote.jpg"
                  alt="Classic Tan Tote leather handbag"
                  decoding="async"
                  className="h-28 w-24 shrink-0 rounded-lg object-cover sm:h-32 sm:w-28"
                  referrerPolicy="no-referrer"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="text-[10.5px] font-medium text-[#9A5200]">
                      Signature Leather Collection
                    </div>
                    <div className="truncate text-sm font-semibold text-[#141213]">
                      Classic Tan Tote
                    </div>
                    <div className="font-mono-num mt-0.5 text-sm font-bold text-[#141213]">
                      ৳3,650
                    </div>
                    <div className="mt-1 text-[11px] font-medium text-[#197A50]">
                      {triggered ? "11 left at Dhaka Showroom" : "12 in stock · Ships today"}
                    </div>
                  </div>

                  <div className="relative mt-2">
                    <div
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-300 ${
                        triggered
                          ? "bg-[#197A50] text-white"
                          : "bg-[#141213] text-[#F8F5F0]"
                      }`}
                    >
                      {triggered ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <ShoppingBag className="h-3.5 w-3.5" />
                      )}
                      <span>{triggered ? "Added · 1 Held" : "Add to Bag"}</span>
                    </div>
                    {phase === 1 && (
                      <MousePointer className="nc-demo-pointer-click pointer-events-none absolute -bottom-2 right-4 h-4 w-4 fill-[#F59626] text-[#141213] drop-shadow" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Slide-in Shopping Bag & Packing Slip */}
            <div className="flex flex-col justify-between rounded-xl border border-[#DFDBD3] bg-[#FBF9F5] p-3 sm:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-1.5 text-[11px] font-semibold text-[#141213]">
                  <span>Shopping Bag</span>
                  <span className="font-mono-num text-[#9A5200]">{triggered ? "1 item" : "0 items"}</span>
                </div>
                {triggered ? (
                  <div className="nc-demo-row-enter mt-2 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between font-medium text-[#141213]">
                      <span>Classic Tan Tote × 1</span>
                      <span className="font-mono-num">৳3,650</span>
                    </div>
                    <div className="rounded-md bg-[#E3F3EA] px-2 py-1 font-semibold text-[#197A50]">
                      Showroom unit reserved for packing
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 text-center text-[11px] text-[#6E6966]">
                    Customer browsing store...
                  </div>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-[#E5DFD5] pt-2 text-[11px] font-semibold">
                <span className="text-[#504C4A]">Order Slip</span>
                <span className="text-[#141213]">{completed ? "#ORD-4821 Printed" : "Auto-sync"}</span>
              </div>
            </div>
          </div>
        );

      case "pay-link":
        return (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="rounded-xl border border-[#DFDBD3] bg-white p-3 sm:col-span-7">
              <div className="flex items-center justify-between border-b border-[#ECE7DE] pb-2 text-xs font-semibold text-[#141213]">
                <span>{step.themeCard.storeTitle}</span>
                <span className="font-mono-num text-[#9A5200]">{step.themeCard.primaryMetric}</span>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {["bKash", "Visa / Card", "Bank Link"].map((method, i) => {
                  const selected = (triggered && i === 0) || (!triggered && i === 1);
                  return (
                    <div
                      key={method}
                      className={`rounded-lg border px-2 py-2 text-center text-[11px] font-semibold transition-all duration-300 ${
                        selected
                          ? "border-[#F59626] bg-[#FFF4E4] text-[#9A5200]"
                          : "border-[#E5DFD5] bg-[#FAF8F4] text-[#504C4A]"
                      }`}
                    >
                      <CreditCard className="mx-auto mb-1 h-3.5 w-3.5" />
                      <span>{method}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#DFDBD3] bg-[#FBF9F5] p-3 sm:col-span-5">
              <div>
                <div className="text-[11px] font-semibold text-[#504C4A]">
                  {step.themeCard.itemLabel}
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#197A50]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{triggered ? "Receipt Verified & Matched" : "Waiting confirmation"}</span>
                </div>
              </div>

              <div className="relative mt-2.5">
                <div
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-300 ${
                    triggered ? "bg-[#197A50] text-white" : "bg-[#F59626] text-[#141213]"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{triggered ? "Paid & Recorded" : "Pay & Verify"}</span>
                </div>
                {phase === 1 && (
                  <MousePointer className="nc-demo-pointer-click pointer-events-none absolute -bottom-2 right-3 h-4 w-4 fill-[#141213] text-white drop-shadow" />
                )}
              </div>
            </div>
          </div>
        );

      case "team-pack":
      case "courier-dispatch":
        return (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            {/* Parcel Scan Box */}
            <div className="relative overflow-hidden rounded-xl border border-[#DFDBD3] bg-white p-3 sm:col-span-6">
              <div className="flex items-center justify-between text-xs font-semibold text-[#141213]">
                <span>Parcel #PKG-482</span>
                <span className="text-[11px] text-[#197A50]">
                  {triggered ? "Scanned Ready" : "Checking item"}
                </span>
              </div>

              <div className="relative mt-2.5 flex items-center gap-2.5 overflow-hidden rounded-lg border border-[#E5DFD5] bg-[#FAF8F4] p-2">
                <img
                  src="/images/product-satchel.jpg"
                  alt="Packed item preview"
                  decoding="async"
                  className="h-14 w-14 shrink-0 rounded-md object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1 text-[11px]">
                  <div className="truncate font-semibold text-[#141213]">
                    {step.themeCard.itemLabel}
                  </div>
                  <div className="mt-0.5 text-[#504C4A]">Slip matched to showroom order</div>
                  <div className="font-mono-num mt-0.5 font-semibold text-[#9A5200]">
                    {step.themeCard.primaryMetric}
                  </div>
                </div>
                {playing && (
                  <div
                    aria-hidden="true"
                    className="nc-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#F59626] to-transparent"
                  />
                )}
              </div>
            </div>

            {/* Live Delivery Track */}
            <div className="flex flex-col justify-between rounded-xl border border-[#DFDBD3] bg-[#FBF9F5] p-3 sm:col-span-6">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#141213]">
                <span>Courier Handover Flow</span>
                <Truck className="h-3.5 w-3.5 text-[#9A5200]" />
              </div>

              <div className="my-2.5 space-y-2">
                <div className="relative h-2 overflow-hidden rounded-full bg-[#E5DFD5]">
                  <div
                    className={`h-full rounded-full bg-[#197A50] transition-all duration-700 ${
                      completed ? "w-full" : triggered ? "w-2/3" : "w-1/3"
                    }`}
                  />
                </div>
                <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#504C4A]">
                  <span>Showroom</span>
                  <span className={triggered ? "text-[#9A5200]" : ""}>Steadfast</span>
                  <span className={completed ? "text-[#197A50]" : ""}>Buyer Paid</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E5DFD5] pt-1.5 text-[11px] font-semibold">
                <span className="text-[#504C4A]">Live Status</span>
                <span className="text-[#197A50]">{step.themeCard.statusLabel}</span>
              </div>
            </div>
          </div>
        );

      case "restock-count":
      case "return-check":
      case "history-stamp":
        return (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="rounded-xl border border-[#DFDBD3] bg-white p-3 sm:col-span-7">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/product-weekender.jpg"
                  alt="Weekender Leather Bag shelf item"
                  decoding="async"
                  className="h-16 w-16 shrink-0 rounded-lg object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-[#9A5200]">
                    {step.themeCard.storeTitle}
                  </div>
                  <div className="truncate text-sm font-semibold text-[#141213]">
                    {step.themeCard.itemLabel}
                  </div>
                  <div className="font-mono-num mt-0.5 text-xs font-bold text-[#197A50]">
                    {triggered ? step.themeCard.primaryMetric : "Checking stock"}
                  </div>
                </div>
              </div>

              {/* Animated Shelf Availability Meter */}
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[10.5px] font-semibold text-[#504C4A]">
                  <span>Showroom & Website Availability</span>
                  <span className={triggered ? "text-[#197A50]" : "text-[#9A5200]"}>
                    {triggered ? "Healthy Stock" : "Low Alert"}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#ECE7DE]">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      triggered ? "w-[88%] bg-[#197A50]" : "w-[22%] bg-[#F59626]"
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#DFDBD3] bg-[#FBF9F5] p-3 sm:col-span-5">
              <div className="space-y-1 text-[11px]">
                <div className="font-semibold text-[#141213]">Live Ledger Entry</div>
                <div className="text-[#504C4A]">1. Batch checked at counter</div>
                <div className="text-[#504C4A]">2. Website availability updated</div>
              </div>
              <div className="relative mt-2">
                <div
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-300 ${
                    triggered ? "bg-[#197A50] text-white" : "bg-[#F59626] text-[#141213]"
                  }`}
                >
                  <Package className="h-3.5 w-3.5" />
                  <span>{triggered ? step.themeCard.statusLabel : "Confirm Shelf Update"}</span>
                </div>
                {phase === 1 && (
                  <MousePointer className="nc-demo-pointer-click pointer-events-none absolute -bottom-2 right-3 h-4 w-4 fill-[#141213] text-white drop-shadow" />
                )}
              </div>
            </div>
          </div>
        );

      case "profit-chart":
      default:
        return (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            {/* Animated Closing Bars */}
            <div className="rounded-xl border border-[#DFDBD3] bg-white p-3 sm:col-span-7">
              <div className="flex items-center justify-between text-xs font-semibold text-[#141213]">
                <span>Closing Summary</span>
                <span className="text-[#197A50]">Live Match</span>
              </div>

              <div className="mt-3 flex h-24 items-end gap-2.5 border-b border-[#ECE7DE] pb-1.5">
                {[
                  { label: "Showroom", h: triggered ? "h-16" : "h-8", color: "bg-[#141213]" },
                  { label: "Online", h: triggered ? "h-20" : "h-10", color: "bg-[#F59626]" },
                  { label: "COD Paid", h: triggered ? "h-14" : "h-6", color: "bg-[#9A5200]" },
                  { label: "Net Profit", h: triggered ? "h-[84px]" : "h-10", color: "bg-[#197A50]" }
                ].map((bar) => (
                  <div key={bar.label} className="flex flex-1 flex-col items-center justify-end gap-1">
                    <div
                      className={`w-full rounded-t-md transition-all duration-700 ${bar.h} ${bar.color}`}
                    />
                    <span className="truncate text-[10px] font-medium text-[#504C4A]">
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Clean Daily Profit Book */}
            <div className="flex flex-col justify-between rounded-xl border border-[#DFDBD3] bg-[#FBF9F5] p-3 sm:col-span-5">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#504C4A]">
                  <TrendingUp className="h-3.5 w-3.5 text-[#197A50]" />
                  <span>{step.themeCard.storeTitle}</span>
                </div>
                <div className="font-mono-num mt-1.5 text-xl font-bold text-[#141213]">
                  {step.themeCard.primaryMetric}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-[#197A50]">
                  {triggered ? "After product & delivery costs" : "Calculating daily tally..."}
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-[#E5DFD5] pt-2 text-[11px] font-semibold text-[#141213]">
                <span>{step.themeCard.itemLabel}</span>
                <span className="text-[#197A50]">{step.themeCard.statusLabel}</span>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-[#CFC9BE] bg-[#F5F2EB] text-[#141213] shadow-2xl transition-transform duration-[1100ms] ease-in-out ${focusScaleClass}`}
    >
      {/* Realistic Customer Storefront Website Browser Top Chrome */}
      <div className="flex items-center justify-between border-b border-[#DFDBD3] bg-[#E9E4DA] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#D96B5C]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#E5A93B]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3DA368]" />
        </div>

        <div className="mx-2 flex max-w-xs flex-1 items-center justify-center gap-1.5 rounded-md border border-[#D4CEC3] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#504C4A]">
          <Lock className="h-3 w-3 text-[#197A50]" />
          <span className="truncate">shop.dhakacraft.com</span>
        </div>

        <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#141213]">
          <ShoppingBag className="h-3.5 w-3.5 text-[#9A5200]" />
          <span className="font-mono-num">
            {step.actionKind === "buyer-cart" && triggered ? "Bag (1)" : "Store"}
          </span>
        </div>
      </div>

      {/* Storefront Website Navigation Row */}
      <div className="flex items-center justify-between border-b border-[#ECE7DE] bg-white px-3.5 py-2 text-[11px]">
        <span className="font-display font-bold tracking-tight text-[#141213]">
          DHAKA CRAFT HOUSE
        </span>
        <div className="hidden items-center gap-3 text-[#6E6966] sm:flex">
          <span className="font-medium text-[#141213]">Shop</span>
          <span>New Arrivals</span>
          <span>Showroom Locator</span>
        </div>
        <span className="inline-flex items-center gap-1 font-semibold text-[#197A50]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#197A50]" />
          Live Sync
        </span>
      </div>

      {/* Live Website Operation Content */}
      <div className="p-3 sm:p-4">{renderThemeBody()}</div>
    </div>
  );
}

export function ShopfrontMotionVideo({
  mode,
  steps,
  titleLabel,
  darkSurface = false,
  stepDurationMs = 5800
}: ShopfrontMotionVideoProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const timerRef = useRef<number | null>(null);

  const safeIdx = Math.min(activeIdx, Math.max(0, steps.length - 1));
  const current = steps[safeIdx];

  const firstId = steps[0]?.id ?? "";
  useEffect(() => {
    setActiveIdx(0);
    setPlaying(true);
  }, [firstId]);

  // Animated 3-phase sequence per step:
  // phase 0: Full Showroom + Website overview (pointer glides in)
  // phase 1: Zoom In onto live Storefront Website Theme operation & state update
  // phase 2: Smooth Zoom Out showing full Showroom + Storefront synchronized result
  useEffect(() => {
    setPhase(0);
    if (!playing) {
      setPhase(1);
      return;
    }
    const t1 = window.setTimeout(() => setPhase(1), Math.floor(stepDurationMs * 0.24));
    const t2 = window.setTimeout(() => setPhase(2), Math.floor(stepDurationMs * 0.68));
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [safeIdx, playing, stepDurationMs, firstId]);

  const speakCue = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.97;
      u.pitch = 1.02;
      u.lang = "en-US";
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore browser speech block
    }
  }, []);

  useEffect(() => {
    if (!voiceOn || !current) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // noop
        }
      }
      return;
    }
    speakCue(current.voiceOver);
  }, [voiceOn, current, speakCue]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // noop
        }
      }
    };
  }, []);

  useEffect(() => {
    if (!playing || steps.length <= 1) return;
    timerRef.current = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % steps.length);
    }, stepDurationMs);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [playing, safeIdx, steps.length, stepDurationMs]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [expanded]);

  const progressPct = useMemo(
    () => Math.round(((safeIdx + 1) / Math.max(1, steps.length)) * 100),
    [safeIdx, steps.length]
  );

  if (!current) return null;

  const showroomBadge = getShowroomBadgeMetric(current, phase >= 1);

  const renderPlayer = (isModal = false) => (
    <div
      className={`overflow-hidden rounded-2xl ${
        darkSurface ? "nc-neu-dark-card text-[#F3EFEA]" : "nc-neu-card text-[#141213]"
      } ${isModal ? "w-full max-w-6xl shadow-2xl" : ""}`}
    >
      {/* Top Theater Control Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 sm:px-5 ${
          darkSurface ? "border-white/10 bg-[#1B1718]" : "border-[#DFDBD3] bg-[#EFECE5]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#197A50]" />
          <span
            className={`truncate text-xs font-semibold ${
              darkSurface ? "text-[#F3EFEA]" : "text-[#141213]"
            }`}
          >
            {titleLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause" : "Play"}
            className={`nc-transition inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium ${
              darkSurface
                ? "border-white/15 bg-white/5 text-[#F3EFEA] hover:border-[#F59626]/60"
                : "border-[#CFC9BE] bg-white text-[#141213] hover:border-[#9E5700]"
            }`}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveIdx(0);
              setPhase(0);
              setPlaying(true);
            }}
            aria-label="Restart"
            className={`nc-transition inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
              darkSurface
                ? "border-white/15 bg-white/5 text-[#D8D2CA] hover:text-white"
                : "border-[#CFC9BE] bg-white text-[#504C4A] hover:text-[#141213]"
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setVoiceOn((v) => !v)}
            aria-pressed={voiceOn}
            className={`nc-transition inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium ${
              voiceOn
                ? "border-[#F59626] bg-[#F59626] text-[#141213]"
                : darkSurface
                  ? "border-white/15 bg-white/5 text-[#F3EFEA] hover:border-[#F59626]/60"
                  : "border-[#CFC9BE] bg-white text-[#141213] hover:border-[#9E5700]"
            }`}
          >
            {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{voiceOn ? "Voice On" : "Voice"}</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-label={isModal ? "Close fullscreen" : "Expand"}
            className={`nc-transition inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
              darkSurface
                ? "border-white/15 bg-white/5 text-[#D8D2CA] hover:text-white"
                : "border-[#CFC9BE] bg-white text-[#504C4A] hover:text-[#141213]"
            }`}
          >
            {isModal ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Animated Showroom + Live Storefront Website Theme Theater */}
      <div className="relative overflow-hidden bg-[#161314] p-4 sm:p-6">
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          {/* Left Stage: Physical Showroom Environment + Real-Time Shelf Counter */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#221D1F] lg:col-span-4">
            <div className="relative h-44 w-full overflow-hidden lg:h-full lg:min-h-[270px]">
              {!imgFailed[current.photoSrc] ? (
                <img
                  key={current.id}
                  src={current.photoSrc}
                  alt={current.photoAlt}
                  width={1200}
                  height={800}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgFailed((prev) => ({ ...prev, [current.photoSrc]: true }))
                  }
                  className={`h-full w-full object-cover object-center transition-transform duration-[2200ms] ease-in-out ${
                    phase === 1 ? "scale-[1.10]" : "scale-100"
                  }`}
                />
              ) : (
                <div className="h-full w-full bg-[#242021]" />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120F10] via-[#120F10]/25 to-transparent" />

              {/* Showroom Counter Readout */}
              <div className="absolute inset-x-3 bottom-3 rounded-xl border border-white/15 bg-[#141112]/88 px-3 py-2.5 text-white backdrop-blur-md">
                <div className="flex items-center justify-between text-[10.5px] uppercase tracking-[0.12em] text-[#D8D2CA]">
                  <span>{showroomBadge.counterLabel}</span>
                  <Store className="h-3.5 w-3.5 text-[#F59626]" />
                </div>
                <div
                  className={`mt-1 text-sm font-semibold transition-colors duration-300 ${
                    showroomBadge.tone === "green" ? "text-[#58D69B]" : "text-[#F59626]"
                  }`}
                >
                  {showroomBadge.counterValue}
                </div>
              </div>
            </div>
          </div>

          {/* Right Stage: Real Operating Customer Storefront Website Theme + Flow */}
          <div className="flex flex-col justify-between gap-3.5 lg:col-span-8">
            <ShopfrontThemeViewport step={current} phase={phase} playing={playing} />

            {/* Live Connected Flow Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2.5 text-white">
              {current.diagramNodes.map((node, i) => {
                const nodeDone = phase > i || phase === 2;
                return (
                  <React.Fragment key={node}>
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold transition-colors duration-300 ${
                          nodeDone
                            ? "bg-[#197A50] text-white"
                            : "bg-[#F59626] text-[#141213]"
                        }`}
                      >
                        {nodeDone ? <Check className="h-3 w-3" /> : i + 1}
                      </span>
                      <span className="text-[#F8F5F0]">{node}</span>
                    </div>
                    {i < current.diagramNodes.length - 1 && (
                      <ArrowRight className="hidden h-3.5 w-3.5 text-[#B5AEA7] sm:block" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Clean Activity Overview Caption & Presenter */}
        <div className="mt-4 rounded-2xl border border-white/12 bg-[#1D191B] px-3.5 py-2.5 text-white sm:px-4 sm:py-3">
          <div className="flex items-center gap-3">
            {mode === "merchant" && <MerchantGuideBadge speaking={voiceOn} />}

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#F59626]">
                <span>
                  {current.label} · {current.shortTag}
                </span>
                <span className="text-[#B5AEA7]">
                  {phase === 1 ? "Zoomed Focus" : "Showroom Overview"}
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-snug text-[#F8F5F0] sm:text-sm">
                {current.voiceOver}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Slim Progress Indicator */}
      <div className={darkSurface ? "h-1 w-full bg-white/10" : "h-1 w-full bg-[#DFDBD3]"}>
        <div
          className="h-full bg-[#F59626] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Step Tabs */}
      <div
        className={`grid grid-cols-2 gap-1.5 p-2.5 sm:gap-2 sm:p-3 ${
          steps.length === 5 ? "sm:grid-cols-5" : steps.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-4"
        } ${darkSurface ? "bg-[#181415]" : "bg-[#F3EFE8]"}`}
      >
        {steps.map((step, idx) => {
          const isCurrent = idx === safeIdx;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                setActiveIdx(idx);
                setPhase(0);
                setPlaying(true);
              }}
              className={`nc-transition flex items-center gap-2 rounded-xl px-3 py-2 text-left ${
                isCurrent
                  ? darkSurface
                    ? "bg-[#F59626] text-[#141213]"
                    : "bg-[#141213] text-[#F8F5F0]"
                  : darkSurface
                    ? "bg-white/[0.04] text-[#D8D2CA] hover:bg-white/[0.09]"
                    : "bg-white/75 text-[#4B4644] hover:bg-white hover:text-[#141213]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  isCurrent ? (darkSurface ? "bg-[#141213]" : "bg-[#F59626]") : "bg-[#B8B0A4]"
                }`}
              />
              <span className="truncate text-xs font-semibold">{step.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      <div className="mt-6">{renderPlayer(false)}</div>

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={titleLabel}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120F10]/85 p-4 backdrop-blur-sm"
          onClick={() => setExpanded(false)}
        >
          <div className="w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
            {renderPlayer(true)}
          </div>
        </div>
      )}
    </>
  );
}
