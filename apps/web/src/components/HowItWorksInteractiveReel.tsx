import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Truck,
  Volume2,
  VolumeX
} from "lucide-react";
import { CurrencyCode, formatMoney } from "../lib/api";

export type HowItWorksDemoKey =
  | "storefront-teams"
  | "inventory-billing"
  | "connectors-hub"
  | "executive-cockpit";

interface HowItWorksDemoSpec {
  id: HowItWorksDemoKey;
  num: string;
  label: string;
  title: string;
  caption: string;
  durationSec: number;
  isDark?: boolean;
  steps: {
    badge: string;
    title: string;
    description: string;
    actionLabel: string;
    voiceOver: string;
  }[];
}

const HOW_IT_WORKS_DEMOS: HowItWorksDemoSpec[] = [
  {
    id: "storefront-teams",
    num: "Reel 01",
    label: "Storefront & Teams",
    title: "Customer orders update sales totals and team targets automatically.",
    caption:
      "Run storefronts in BDT & USD while keeping all 7 business departments aligned without spreadsheets.",
    durationSec: 12,
    steps: [
      {
        badge: "Step 01 · Customer Checkout",
        title: "Customer confirms order in BDT or USD",
        description:
          "Available stock is reserved the moment a buyer completes checkout so items never oversell.",
        actionLabel: "Order #4108 Placed",
        voiceOver:
          "Step one: a customer places an order online in BDT or USD, and NineCube reserves stock immediately."
      },
      {
        badge: "Step 02 · Team KPI Movement",
        title: "Sales & Operations targets move automatically",
        description:
          "Monthly department budgets, revenue goals, and packing queues update as soon as the order lands.",
        actionLabel: "Sales Goal +12%",
        voiceOver:
          "Step two: your Sales target meter climbs and the packing task drops straight onto your Operations team's list."
      },
      {
        badge: "Step 03 · Staff Dispatch",
        title: "Staff sends parcel & notifies customer",
        description:
          "Operations marks the order packed, books the courier, and keeps leadership dashboards current.",
        actionLabel: "Dispatched to Courier",
        voiceOver:
          "Step three: staff marks the parcel dispatched, tracking updates go out, and company totals stay synced."
      }
    ]
  },
  {
    id: "inventory-billing",
    num: "Reel 02",
    label: "Inventory & Billing",
    title: "Lock warehouse stock and collect payments with shareable pay links.",
    caption:
      "Get low-stock alerts early and send clean online invoice links buyers pay with one tap.",
    durationSec: 12,
    steps: [
      {
        badge: "Step 01 · Stock Protection",
        title: "Permanent warehouse stock log with reorder warnings",
        description:
          "Every sale, restock, and returned parcel updates stock counts transparently with full history.",
        actionLabel: "4 Units Reserved",
        voiceOver:
          "Step one: every purchase locks warehouse items immediately and warns your team when stock runs low."
      },
      {
        badge: "Step 02 · Online Invoice Link",
        title: "Send BDT or USD invoices with instant payment buttons",
        description:
          "Wholesale buyers open a clean bill link and pay via bKash, Nagad, SSLCommerz, card, or bank transfer.",
        actionLabel: "Pay Link Shared",
        voiceOver:
          "Step two: send a wholesale invoice link over WhatsApp or email with built-in bKash, Nagad, and card payment."
      },
      {
        badge: "Step 03 · Cash Reconciled",
        title: "Paid bills update your cash book automatically",
        description:
          "Payments mark invoices Paid immediately and remove paid balances from overdue lists.",
        actionLabel: "Invoice Marked Paid",
        voiceOver:
          "Step three: as soon as the buyer pays, the invoice clears automatically and updates your cash balance."
      }
    ]
  },
  {
    id: "connectors-hub",
    num: "Reel 03",
    label: "Connectors Hub",
    title: "Keep your existing website while syncing payments and couriers.",
    caption:
      "Connect WooCommerce, Shopify, bKash, Nagad, SSLCommerz, Stripe, and Steadfast without rebuilding your store.",
    durationSec: 12,
    steps: [
      {
        badge: "Step 01 · Keep Current Site",
        title: "Shoppers keep buying on your existing store",
        description:
          "Your WooCommerce or Shopify website stays live with zero design changes or downtime.",
        actionLabel: "Store Connected",
        voiceOver:
          "Step one: your existing WooCommerce or Shopify storefront stays completely untouched for your buyers."
      },
      {
        badge: "Step 02 · Automatic Payment Sync",
        title: "Pull gateway payments without double-counting",
        description:
          "Online orders and SSLCommerz, bKash, Nagad, or Stripe confirmations flow cleanly into one back office.",
        actionLabel: "Payouts Matched",
        voiceOver:
          "Step two: online payments and orders sync straight into NineCube with automatic duplicate protection."
      },
      {
        badge: "Step 03 · Courier Coordination",
        title: "Book Steadfast parcels and track cash-on-delivery",
        description:
          "Dispatch shipments alongside your storefront orders and catch delayed courier payouts quickly.",
        actionLabel: "Steadfast Synced",
        voiceOver:
          "Step three: book Steadfast courier pickups and match delivery status with collected cash automatically."
      }
    ]
  },
  {
    id: "executive-cockpit",
    num: "Reel 04",
    label: "Executive Cockpit",
    title: "Owner-only clarity on net profit, cash checks, and team priorities.",
    caption:
      "Unite profit trends, order-to-bank checks, and staff directives in a private executive screen.",
    isDark: true,
    durationSec: 12,
    steps: [
      {
        badge: "Step 01 · 3-Way Match",
        title: "Compare total orders against couriers and bank deposits",
        description:
          "Catch uncollected Cash-on-Delivery parcels or delayed payouts weeks before month-end closing.",
        actionLabel: "99% Matched",
        voiceOver:
          "Step one: check orders, courier collections, and bank deposits side by side on one owner screen."
      },
      {
        badge: "Step 02 · Urgent Alerts",
        title: "Highlight low stock, overdue bills, and team budget caps",
        description:
          "See only what needs owner attention right now without digging through ten spreadsheets.",
        actionLabel: "Alert Highlighted",
        voiceOver:
          "Step two: NineCube automatically highlights items running low, unpaid invoices, and budget warnings."
      },
      {
        badge: "Step 03 · Owner Directives",
        title: "Assign tracked instructions straight to staff",
        description:
          "Send clear tasks to Operations or Warehouse leads and monitor completion in real time.",
        actionLabel: "Task Sent to Team",
        voiceOver:
          "Step three: send an urgent instruction to any department lead and follow progress cleanly."
      }
    ]
  }
];

const CHAPTER_DURATION_MS = 12000;

export function HowItWorksInteractiveReel({ currency }: { currency: CurrencyCode }) {
  const [activeTab, setActiveTab] = useState<HowItWorksDemoKey>("storefront-teams");
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const lastSpokenRef = useRef<string>("");

  const activeIdx = Math.max(0, HOW_IT_WORKS_DEMOS.findIndex((d) => d.id === activeTab));
  const demo = HOW_IT_WORKS_DEMOS[activeIdx] || HOW_IT_WORKS_DEMOS[0];
  const stepIdx = progress < 33.4 ? 0 : progress < 66.7 ? 1 : 2;
  const activeStep = demo.steps[stepIdx];
  const elapsedSec = Math.min(demo.durationSec, Math.floor((progress / 100) * demo.durationSec));

  useEffect(() => {
    setProgress(0);
    setPlaying(true);
  }, [activeTab]);

  useEffect(() => {
    if (!playing) return;
    const tickMs = 100;
    const increment = (tickMs / CHAPTER_DURATION_MS) * 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => Math.min(100, prev + increment));
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (progress < 100 || !playing) return;
    const nextIdx = (activeIdx + 1) % HOW_IT_WORKS_DEMOS.length;
    setProgress(0);
    setActiveTab(HOW_IT_WORKS_DEMOS[nextIdx].id);
  }, [progress, playing, activeIdx]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!voiceEnabled) {
      window.speechSynthesis.cancel();
      lastSpokenRef.current = "";
      return;
    }
    const key = `${demo.id}-${stepIdx}`;
    if (lastSpokenRef.current === key) return;
    lastSpokenRef.current = key;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(activeStep.voiceOver);
    utter.rate = 1.0;
    window.speechSynthesis.speak(utter);
  }, [voiceEnabled, demo.id, stepIdx, activeStep.voiceOver]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function jumpToStep(idx: number) {
    setProgress(idx === 0 ? 2 : idx === 1 ? 36 : 70);
  }

  function stepReel(delta: number) {
    const nextIdx = (activeIdx + delta + HOW_IT_WORKS_DEMOS.length) % HOW_IT_WORKS_DEMOS.length;
    setActiveTab(HOW_IT_WORKS_DEMOS[nextIdx].id);
    setProgress(0);
    setPlaying(true);
  }

  const isDark = Boolean(demo.isDark);

  return (
    <div className="space-y-4">
      {/* 4 Interactive Reel Playlist Selectors */}
      <div
        className="nc-neu-inset grid grid-cols-2 gap-2 rounded-2xl p-2 sm:grid-cols-4"
        role="tablist"
        aria-label="How it works workflow reels"
      >
        {HOW_IT_WORKS_DEMOS.map((item) => {
          const selected = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(item.id)}
              className={`nc-transition nc-text-xs flex min-h-12 flex-col justify-center rounded-xl px-3.5 text-left font-semibold ${
                selected
                  ? item.isDark
                    ? "bg-[#141112] text-[#F3EFEA] shadow-md"
                    : "nc-neu-card text-[#141213]"
                  : "text-[#504C4A] hover:bg-[#EAE6DF]/70 hover:text-[#141213]"
              }`}
            >
              <span className={`font-mono-num text-[11px] ${selected ? "text-[#F59626]" : "text-[#6E6966]"}`}>
                {item.num}
              </span>
              <span className="mt-0.5 truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Reels-Style Interactive Player */}
      <div
        className={`nc-card-pad overflow-hidden rounded-2xl transition-all duration-300 ${
          isDark ? "nc-glass-dark text-[#F3EFEA]" : "nc-neu-card text-[#141213]"
        }`}
      >
        {/* Top Story-Reel Progress Track */}
        <div className="mb-4 grid grid-cols-4 gap-2" aria-label="Reel sequence progress">
          {HOW_IT_WORKS_DEMOS.map((r, idx) => {
            const pct = idx < activeIdx ? 100 : idx === activeIdx ? progress : 0;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveTab(r.id)}
                aria-label={`Play ${r.label} reel`}
                className="py-1 text-left"
              >
                <div className={`h-1.5 w-full overflow-hidden rounded-full ${isDark ? "bg-white/15" : "bg-[#D5D0C7]"}`}>
                  <div
                    className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                    style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Header Bar + Reel Controls */}
        <div className="flex flex-col justify-between gap-3 border-b border-current/10 pb-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="nc-text-xs flex items-center gap-2 font-mono-num">
              <span className="font-semibold text-[#F59626]">
                {demo.num} of 04 · {demo.label}
              </span>
              <span aria-hidden="true" className="opacity-40">·</span>
              <span className="opacity-75">00:{String(elapsedSec).padStart(2, "0")} / 00:12</span>
            </div>
            <h3 className="font-display nc-card-title mt-1.5 leading-snug">{demo.title}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => stepReel(-1)}
              aria-label="Previous reel"
              className={`nc-transition inline-flex h-9 w-9 items-center justify-center rounded-xl border ${
                isDark ? "border-white/20 bg-white/5 text-[#F3EFEA]" : "border-[#CFC9BE] bg-[#F4F2ED] text-[#141213]"
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className={`nc-transition nc-text-xs inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 font-semibold ${
                isDark ? "bg-[#F59626] text-[#141213] hover:bg-[#DF7F0E]" : "nc-neu-accent text-[#141213]"
              }`}
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? "Pause" : "Play"}</span>
            </button>

            <button
              type="button"
              onClick={() => stepReel(1)}
              aria-label="Next reel"
              className={`nc-transition inline-flex h-9 w-9 items-center justify-center rounded-xl border ${
                isDark ? "border-white/20 bg-white/5 text-[#F3EFEA]" : "border-[#CFC9BE] bg-[#F4F2ED] text-[#141213]"
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setProgress(0);
                setPlaying(true);
              }}
              aria-label="Replay reel"
              className={`nc-transition inline-flex h-9 w-9 items-center justify-center rounded-xl border ${
                isDark ? "border-white/20 bg-white/5 text-[#F3EFEA]" : "border-[#CFC9BE] bg-[#F4F2ED] text-[#141213]"
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`nc-transition nc-text-xs inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 font-medium ${
                voiceEnabled
                  ? "border-[#F59626] bg-[#F59626]/15 text-[#F59626]"
                  : isDark
                  ? "border-white/20 bg-white/5 text-[#D8D2CA]"
                  : "border-[#CFC9BE] bg-[#F4F2ED] text-[#504C4A]"
              }`}
            >
              {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{voiceEnabled ? "Guide voice on" : "Listen to guide"}</span>
            </button>
          </div>
        </div>

        {/* 3 Clickable Beat Scrubbers */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {demo.steps.map((st, idx) => {
            const active = idx === stepIdx;
            const pct = idx < stepIdx ? 100 : active ? ((progress - idx * 33.33) / 33.33) * 100 : 0;
            return (
              <button
                key={st.badge}
                type="button"
                onClick={() => jumpToStep(idx)}
                className={`nc-transition rounded-xl border p-3 text-left ${
                  active
                    ? isDark
                      ? "border-[#F59626] bg-white/10"
                      : "border-[#F59626] bg-[#F4F2ED]"
                    : isDark
                    ? "border-white/10 bg-white/5 opacity-70 hover:opacity-100"
                    : "border-[#DFDBD3] bg-[#EAE6DF]/60 opacity-85 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono-num text-[11px] font-semibold ${active ? "text-[#F59626]" : ""}`}>
                    {st.badge}
                  </span>
                </div>
                <div className={`mt-2 h-1.5 w-full overflow-hidden rounded-full ${isDark ? "bg-white/15" : "bg-[#D5D0C7]"}`}>
                  <div
                    className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                    style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Animated Real-Product Action Display */}
        <div
          className={`mt-4 overflow-hidden rounded-xl border p-5 sm:p-6 ${
            isDark ? "border-white/15 bg-[#1B1718]" : "border-[#CFC9BE] bg-[#F7F5F2]"
          }`}
        >
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              <div className="inline-flex items-center gap-1.5 rounded-md bg-[#F59626]/20 px-2.5 py-1 text-[11.5px] font-mono-num font-semibold text-[#F59626]">
                {activeStep.actionLabel}
              </div>
              <h4 className="font-display text-lg font-semibold sm:text-xl">{activeStep.title}</h4>
              <p className={`nc-text-sm leading-relaxed ${isDark ? "text-[#D8D2CA]" : "text-[#504C4A]"}`}>
                {activeStep.description}
              </p>
            </div>

            {/* Live Simulated Workspace Window */}
            <div
              className={`rounded-xl border p-4 sm:p-5 lg:col-span-6 ${
                isDark ? "border-white/10 bg-[#231E20]" : "border-[#DFDBD3] bg-white shadow-sm"
              }`}
            >
              {activeTab === "storefront-teams" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#EAE6DF] pb-2">
                    <span className="nc-text-xs font-semibold text-[#9E5700]">Live Order &amp; Department Sync</span>
                    <span className="font-mono-num nc-text-xs text-[#1E8A5C]">7 Teams Active</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono-num text-xl font-semibold">
                      {formatMoney(stepIdx === 0 ? 48500 : stepIdx === 1 ? 56900 : 64000, currency)}
                    </span>
                    <span className="nc-text-xs font-medium text-[#1E8A5C]">
                      {stepIdx === 0 ? "Checkout confirmed" : stepIdx === 1 ? "Sales goal updated" : "Parcel dispatched"}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE6DF]">
                    <div
                      className="h-full rounded-full bg-[#1E8A5C] transition-all duration-500"
                      style={{ width: stepIdx === 0 ? "62%" : stepIdx === 1 ? "84%" : "100%" }}
                    />
                  </div>
                  <div className="nc-text-xs flex items-center gap-1.5 text-[#504C4A]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#1E8A5C]" />
                    <span>No manual spreadsheet copying needed</span>
                  </div>
                </div>
              )}

              {activeTab === "inventory-billing" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#EAE6DF] pb-2">
                    <span className="nc-text-xs font-semibold text-[#9E5700]">Warehouse &amp; Customer Billing</span>
                    <span className="font-mono-num nc-text-xs text-[#1E8A5C]">BDT &amp; USD</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono-num text-lg font-semibold">
                      {stepIdx === 0
                        ? "Cotton Polo · 12 left"
                        : stepIdx === 1
                        ? "Invoice #2094 Sent"
                        : "Paid via bKash"}
                    </span>
                    <span className="font-mono-num nc-text-sm font-semibold text-[#141213]">
                      {formatMoney(32400, currency)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE6DF]">
                    <div
                      className="h-full rounded-full bg-[#F59626] transition-all duration-500"
                      style={{ width: stepIdx === 0 ? "38%" : stepIdx === 1 ? "72%" : "100%" }}
                    />
                  </div>
                  <div className="nc-text-xs flex items-center gap-1.5 text-[#1E8A5C]">
                    <Lock className="h-3.5 w-3.5" />
                    <span>Stock locked at checkout · Automatic cash reconciliation</span>
                  </div>
                </div>
              )}

              {activeTab === "connectors-hub" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#EAE6DF] pb-2">
                    <span className="nc-text-xs font-semibold text-[#9E5700]">Store, Payment &amp; Courier Sync</span>
                    <span className="font-mono-num nc-text-xs text-[#1E8A5C]">0 Duplicates</span>
                  </div>
                  <div className="font-mono-num text-lg font-semibold">
                    {stepIdx === 0
                      ? "WooCommerce / Shopify Live"
                      : stepIdx === 1
                      ? "SSLCommerz & Stripe Verified"
                      : "Steadfast Parcel Booked"}
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE6DF]">
                    <div
                      className="h-full rounded-full bg-[#1E8A5C] transition-all duration-500"
                      style={{ width: stepIdx === 0 ? "40%" : stepIdx === 1 ? "75%" : "100%" }}
                    />
                  </div>
                  <div className="nc-text-xs flex items-center gap-1.5 text-[#1E8A5C]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Zero interruption to your existing online store</span>
                  </div>
                </div>
              )}

              {activeTab === "executive-cockpit" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="nc-text-xs font-semibold text-[#F59626]">Private Owner Profit Cockpit</span>
                    <span className="font-mono-num nc-text-xs text-[#2FB879]">Net Margin 24.8%</span>
                  </div>
                  <div className="font-mono-num text-lg font-semibold text-[#F8F5F0]">
                    {stepIdx === 0
                      ? "Order · Courier · Bank 99%"
                      : stepIdx === 1
                      ? "Low Stock Alert Spotlit"
                      : "Task Sent to Stock Team"}
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-[#F59626] transition-all duration-500"
                      style={{ width: stepIdx === 0 ? "50%" : stepIdx === 1 ? "80%" : "100%" }}
                    />
                  </div>
                  <div className="nc-text-xs flex items-center gap-1.5 text-[#2FB879]">
                    <Truck className="h-3.5 w-3.5" />
                    <span>Complete staff activity trail recorded</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Voice-Over Subtitle Caption Strip */}
        <div
          className={`mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs ${
            isDark ? "bg-white/5 text-[#E6E0D8]" : "bg-[#EAE6DF] text-[#504C4A]"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#F59626]">Voice-over subtitles:</span>
            <span className="italic">“{activeStep.voiceOver}”</span>
          </div>
          <span className="font-mono-num shrink-0 opacity-70">12s Product Reel</span>
        </div>
      </div>
    </div>
  );
}
