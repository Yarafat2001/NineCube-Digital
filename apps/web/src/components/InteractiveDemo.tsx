import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Globe2,
  Lock,
  MousePointer2,
  PackageCheck,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  Volume2,
  VolumeX
} from "lucide-react";
import { CurrencyCode, formatMoney } from "../lib/api";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";
import {
  PartnerBrandLogo,
  PartnerVectorStrip,
  PeopleConnectionFlow,
  PeopleFlowNode
} from "./LayerSvgVisuals";

export type LifecycleStageKey =
  | "catalog"
  | "storefront"
  | "channels"
  | "fulfillment"
  | "oversight";

interface LifecycleStageSpec {
  id: LifecycleStageKey;
  stageTag: string;
  label: string;
  outcome: string;
  image: string;
  imageAlt: string;
  motionClass: string;
  durationSec: number;
  peopleFlow: PeopleFlowNode[];
  beats: {
    stepLabel: string;
    actionLabel: string;
    voiceOver: string;
  }[];
}

const LIFECYCLE_STAGES: LifecycleStageSpec[] = [
  {
    id: "catalog",
    stageTag: "Stage 01",
    label: "Brand & Catalog",
    outcome: "Unified SKU Master",
    image: "/images/atelier.jpg",
    imageAlt: "Workshop team preparing handcrafted leather products and master SKU catalog",
    motionClass: "nc-kb-pan-left",
    durationSec: 15,
    peopleFlow: [
      { role: "Merchandiser", action: "Sets SKU DT-101", icon: "warehouse" },
      { role: "Finance", action: "BDT & USD Pricing", icon: "finance" },
      { role: "Catalog Live", action: "Stock Rules Active", icon: "audit" }
    ],
    beats: [
      {
        stepLabel: "01 · SKU Master",
        actionLabel: "Add SKU DT-101",
        voiceOver:
          "Stage one starts with your product catalog: workshop batches, variant SKUs, and opening warehouse counts enter one master record."
      },
      {
        stepLabel: "02 · BDT & USD Rules",
        actionLabel: "Set BDT & USD Price",
        voiceOver:
          "Set exact BDT and USD pricing once with automatic reorder alerts before fast-moving items run out."
      },
      {
        stepLabel: "03 · Retail & B2B Ready",
        actionLabel: "Publish Catalog",
        voiceOver:
          "One unified catalog powers both direct online buyers and wholesale invoices without maintaining duplicate spreadsheets."
      }
    ]
  },
  {
    id: "storefront",
    stageTag: "Stage 02",
    label: "Online Storefront",
    outcome: "BDT & USD Checkout",
    image: "/images/story-boutique.jpg",
    imageAlt: "Brand merchandiser curating leather merchandise on retail shelving",
    motionClass: "nc-kb-zoom-in",
    durationSec: 15,
    peopleFlow: [
      { role: "Online Buyer", action: "Adds to Cart", icon: "buyer" },
      { role: "Stock Lock", action: "Reserves 2 Units", icon: "warehouse" },
      { role: "Order #NC-1042", action: "Confirmed Live", icon: "ops" }
    ],
    beats: [
      {
        stepLabel: "01 · Storefront Browse",
        actionLabel: "Select Tote · BDT/USD",
        voiceOver:
          "Stage two: shoppers browse your direct NineCube storefront in BDT or USD backed by real-time warehouse availability."
      },
      {
        stepLabel: "02 · Oversell Guard",
        actionLabel: "Lock 2 Units",
        voiceOver:
          "The moment checkout begins, NineCube reserves stock atomically so two buyers can never claim the same final item."
      },
      {
        stepLabel: "03 · Order Captured",
        actionLabel: "Issue Receipt #1042",
        voiceOver:
          "Order #NC-1042 lands directly inside your packing queue while customer history and daily sales update automatically."
      }
    ]
  },
  {
    id: "channels",
    stageTag: "Stage 03",
    label: "Channels & Payments",
    outcome: "Zero Replatforming",
    image: "/images/corp-layer-connectors.jpg",
    imageAlt: "Payment card terminal and live dispatch route tablet on merchant desk",
    motionClass: "nc-kb-pan-right",
    durationSec: 15,
    peopleFlow: [
      { role: "Existing Store", action: "Woo / Shopify", icon: "store" },
      { role: "Pay Gateways", action: "bKash · Nagad · Stripe", icon: "owner" },
      { role: "Ledger Match", action: "Zero Duplicates", icon: "audit" }
    ],
    beats: [
      {
        stepLabel: "01 · External Shops",
        actionLabel: "Sync Woo & Shopify",
        voiceOver:
          "Stage three keeps your existing WooCommerce or Shopify shop running untouched while pulling every order into NineCube."
      },
      {
        stepLabel: "02 · Gateway Settlements",
        actionLabel: "Verify bKash & Nagad",
        voiceOver:
          "bKash, Nagad, SSLCommerz, and Stripe payments verify automatically with duplicate protection and exact minor-unit totals."
      },
      {
        stepLabel: "03 · Hosted Pay Links",
        actionLabel: "Share Invoice Link",
        voiceOver:
          "Wholesale and B2B buyers can also pay any bill in seconds through signed BDT or USD payment links."
      }
    ]
  },
  {
    id: "fulfillment",
    stageTag: "Stage 04",
    label: "Fulfillment & Delivery",
    outcome: "Live Delivery SLA",
    image: "/images/enabler-fulfillment-hub.jpg",
    imageAlt: "Warehouse specialist scanning outbound parcels along fulfillment conveyor",
    motionClass: "nc-kb-zoom-out",
    durationSec: 15,
    peopleFlow: [
      { role: "Warehouse", action: "Scans & Packs", icon: "warehouse" },
      { role: "Steadfast", action: "Books Pickup", icon: "courier" },
      { role: "Finance", action: "Tracks COD Cash", icon: "finance" }
    ],
    beats: [
      {
        stepLabel: "01 · Pick & Pack",
        actionLabel: "Verify Outbound Scan",
        voiceOver:
          "Stage four turns confirmed orders into warehouse packing slips so staff verifies outbound items before dispatch."
      },
      {
        stepLabel: "02 · Courier Booking",
        actionLabel: "Book Steadfast",
        voiceOver:
          "Book Steadfast courier pickup in one click and sync live parcel delivery milestones straight back to the order."
      },
      {
        stepLabel: "03 · COD & Returns",
        actionLabel: "Track Delivery SLA",
        voiceOver:
          "Monitor pending Cash-on-Delivery remittances and log returned parcels cleanly through warehouse quality checks."
      }
    ]
  },
  {
    id: "oversight",
    stageTag: "Stage 05",
    label: "Executive Oversight",
    outcome: "Owner CMP & B2B Trade",
    image: "/images/enabler-crossborder-logistics.jpg",
    imageAlt: "Regional logistics hub and cross-border dispatch operations at sunset",
    motionClass: "nc-kb-drift-up",
    durationSec: 15,
    peopleFlow: [
      { role: "3-Way Audit", action: "Order · Courier · Bank", icon: "audit" },
      { role: "Owner / MD", action: "Checks Profit", icon: "owner" },
      { role: "South Asia Club", action: "Sources Supply", icon: "teams" }
    ],
    beats: [
      {
        stepLabel: "01 · Profit & 3-Way Match",
        actionLabel: "Confirm 99% Match",
        voiceOver:
          "Stage five gives leadership a private Executive Cockpit comparing total orders, courier scans, and bank deposits."
      },
      {
        stepLabel: "02 · Direct Team Actions",
        actionLabel: "Send Team Directive",
        voiceOver:
          "Resolve overdue bills or low-stock warnings immediately by dispatching tracked actions to your seven departments."
      },
      {
        stepLabel: "03 · Regional Expansion",
        actionLabel: "Open Merchant Club",
        voiceOver:
          "Scale sustainably with verified South Asia manufacturers, wholesalers, and cross-border B2B partners inside the Merchant Club."
      }
    ]
  }
];

const STAGE_DURATION_MS = 15000;

function formatTimecode(seconds: number) {
  const sec = Math.max(0, Math.floor(seconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function InteractiveDemo({ currency: currencyProp }: { currency?: CurrencyCode }) {
  const { currency: contextCurrency } = useServiceConfiguration();
  const currency = currencyProp || contextCurrency;

  const [activeTab, setActiveTab] = useState<LifecycleStageKey>("catalog");
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const lastSpokenRef = useRef<string>("");

  const activeIdx = Math.max(0, LIFECYCLE_STAGES.findIndex((d) => d.id === activeTab));
  const stage = LIFECYCLE_STAGES[activeIdx] || LIFECYCLE_STAGES[0];
  const beatIdx = progress < 33.4 ? 0 : progress < 66.7 ? 1 : 2;
  const activeBeat = stage.beats[beatIdx];
  const totalSec = LIFECYCLE_STAGES.reduce((acc, s) => acc + s.durationSec, 0);
  const elapsedTotalSec = activeIdx * 15 + (progress / 100) * stage.durationSec;

  useEffect(() => {
    setProgress(0);
    setPlaying(true);
  }, [activeTab]);

  useEffect(() => {
    if (!playing) return;
    const tickMs = 100;
    const increment = (tickMs / STAGE_DURATION_MS) * 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => Math.min(100, prev + increment));
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (progress < 100 || !playing) return;
    const nextIdx = (activeIdx + 1) % LIFECYCLE_STAGES.length;
    setProgress(0);
    setActiveTab(LIFECYCLE_STAGES[nextIdx].id);
  }, [progress, playing, activeIdx]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!voiceEnabled) {
      window.speechSynthesis.cancel();
      lastSpokenRef.current = "";
      return;
    }
    const key = `${stage.id}-${beatIdx}`;
    if (lastSpokenRef.current === key) return;
    lastSpokenRef.current = key;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(activeBeat.voiceOver);
    utter.rate = 1.0;
    window.speechSynthesis.speak(utter);
  }, [voiceEnabled, stage.id, beatIdx, activeBeat.voiceOver]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function jumpToBeat(idx: number) {
    setProgress(idx === 0 ? 2 : idx === 1 ? 36 : 70);
  }

  return (
    <div className={`space-y-5 ${!playing ? "nc-reel-paused" : ""}`}>
      {/* 5 Chronological Business Lifecycle Card Boxes ABOVE Video (Matching Manage Card-Box Format) */}
      <div
        className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-5"
        role="tablist"
        aria-label="5-stage order and business lifecycle"
      >
        {LIFECYCLE_STAGES.map((item) => {
          const selected = item.id === activeTab;
          const isExecutive = item.id === "oversight";
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(item.id)}
              className={`nc-transition nc-card-pad-sm flex min-h-[76px] flex-col justify-center rounded-2xl text-left ${
                selected
                  ? isExecutive
                    ? "nc-glass-dark text-[#F3EFEA]"
                    : "nc-neu-card-featured text-[#141213]"
                  : "nc-neu-card nc-neu-card-hover text-[#4B4644] hover:text-[#141213]"
              }`}
            >
              <span
                className={`font-mono-num nc-text-xs font-semibold ${
                  selected ? (isExecutive ? "text-[#F59626]" : "text-[#9E5700]") : "text-[#6E6966]"
                }`}
              >
                {item.stageTag}
              </span>
              <span className="nc-text-sm mt-0.5 truncate font-semibold leading-snug">{item.label}</span>
              <span
                className={`nc-text-xs mt-0.5 truncate ${
                  selected && isExecutive ? "text-[#C7C0B8]" : "text-[#6E6966]"
                }`}
              >
                {item.outcome}
              </span>
            </button>
          );
        })}
      </div>

      {/* End-to-End Lifecycle Cinema Player */}
      <div className="overflow-hidden rounded-2xl border border-[#CFC9BE] bg-[#141112] text-[#F3EFEA]">
        <div className="relative flex min-h-[540px] w-full flex-col justify-between gap-4 overflow-hidden p-4 sm:min-h-[560px] sm:p-6">
          {!imgErrors[stage.id] ? (
            <img
              key={stage.id}
              src={stage.image}
              alt={stage.imageAlt}
              width={1408}
              height={768}
              referrerPolicy="no-referrer"
              decoding="async"
              onError={() => setImgErrors((prev) => ({ ...prev, [stage.id]: true }))}
              className={`absolute inset-0 h-full w-full object-cover object-center ${stage.motionClass}`}
            />
          ) : (
            <div className="absolute inset-0 h-full w-full bg-gradient-to-br from-[#241F21] via-[#171314] to-[#2B2016]" />
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0B0C]/95 via-[#0D0B0C]/62 to-[#0D0B0C]/48" />

          {/* Zone 1: 5-Stage Progress Track + Top Transport Bar & Timecode */}
          <div className="relative z-20 space-y-2.5">
            <div className="grid grid-cols-5 gap-2" aria-label="Lifecycle stage progress">
              {LIFECYCLE_STAGES.map((r, idx) => {
                const fill = idx < activeIdx ? 100 : idx === activeIdx ? progress : 0;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setActiveTab(r.id)}
                    aria-label={`Jump to ${r.label}`}
                    className="py-1 text-left"
                  >
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                      <div
                        className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                        style={{ width: `${Math.min(100, Math.max(0, fill))}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono-num flex items-center gap-2 text-xs text-[#F3EFEA]">
                <span className="font-semibold text-[#F59626]">{stage.stageTag} / 05</span>
                <span className="opacity-40" aria-hidden="true">·</span>
                <span className="font-medium">{stage.label}</span>
                <span className="hidden opacity-40 sm:inline" aria-hidden="true">·</span>
                <span className="hidden text-[#D8D2CA] sm:inline">{stage.outcome}</span>
                <span className="opacity-40" aria-hidden="true">·</span>
                <span className="opacity-85">
                  {formatTimecode(elapsedTotalSec)} / {formatTimecode(totalSec)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause lifecycle video" : "Play lifecycle video"}
                className="nc-transition inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#F59626] px-3 text-xs font-semibold text-[#141213] hover:bg-[#DF7F0E]"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? "Pause" : "Play"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProgress(0);
                  setPlaying(true);
                }}
                aria-label="Replay stage"
                className="nc-transition inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-[#141112]/80 text-[#F3EFEA] backdrop-blur-md hover:border-white/40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setVoiceEnabled((v) => !v)}
                aria-label={voiceEnabled ? "Mute narrator" : "Listen to narrator"}
                className={`nc-transition inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium backdrop-blur-md ${
                  voiceEnabled
                    ? "border-[#F59626] bg-[#F59626]/20 text-[#F59626]"
                    : "border-white/20 bg-[#141112]/80 text-[#F3EFEA] hover:border-white/40"
                }`}
              >
                {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{voiceEnabled ? "Narrator on" : "Narrate"}</span>
              </button>
            </div>
            </div>
          </div>

          {/* Zone 2: Real Order & Merchant Lifecycle Card (Tracking Order #NC-1042 End-to-End) */}
          <div className="relative z-20 mx-auto w-full max-w-[920px]">
            <div
              key={`${stage.id}-stage-${beatIdx}`}
              className="overflow-hidden rounded-2xl border border-white/20 bg-[#161214]/90 p-4 shadow-2xl backdrop-blur-md sm:p-5"
            >
              {/* Lifecycle Transaction Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono-num font-semibold text-[#F59626]">
                    {stage.stageTag} · Order #NC-1042 Lifecycle
                  </span>
                  <span className="opacity-35" aria-hidden="true">/</span>
                  <span className="text-[#D8D2CA]">{activeBeat.stepLabel}</span>
                </div>

                <button
                  type="button"
                  onClick={() => jumpToBeat((beatIdx + 1) % 3)}
                  className="nc-demo-btn-click relative inline-flex items-center gap-1.5 rounded-lg bg-[#F59626] px-3 py-1.5 text-xs font-semibold text-[#141213]"
                >
                  <span>{activeBeat.actionLabel}</span>
                  <span
                    aria-hidden="true"
                    className="nc-demo-cursor-tap pointer-events-none absolute inset-0 rounded-lg border-2 border-white/75"
                  />
                  <MousePointer2
                    aria-hidden="true"
                    className="nc-demo-pointer-click pointer-events-none absolute -right-2 -bottom-2.5 h-5 w-5 fill-[#F8F5F0] text-[#141213] drop-shadow"
                  />
                </button>
              </div>

              <div className="mt-3">
                <PeopleConnectionFlow nodes={stage.peopleFlow} activeIndex={beatIdx} />
              </div>

              <div className="mt-3">
                {activeTab === "catalog" && (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-3">
                      <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                        <span>Master SKU</span>
                        <Tag className="h-3.5 w-3.5 text-[#F59626]" />
                      </div>
                      <div className="font-mono-num mt-1 text-sm font-semibold text-white">DT-101 Leather Tote</div>
                      <div className="mt-0.5 text-[11px] text-[#D8D2CA]">Workshop Batch #B4</div>
                    </div>
                    <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-3">
                      <div className="text-[11px] text-[#B5AEA7]">Dual Currency Price</div>
                      <div className="font-mono-num mt-1 text-base font-semibold text-[#F59626]">
                        {formatMoney(4800, currency)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#2FB879]">Exact BDT &amp; USD Ledger</div>
                    </div>
                    <div className="nc-demo-status-pop rounded-xl border border-white/10 bg-white/6 p-3">
                      <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                        <span>Opening Stock</span>
                        <ClipboardCheck className="h-3.5 w-3.5 text-[#2FB879]" />
                      </div>
                      <div className="font-mono-num mt-1 text-base font-semibold text-white">24 Units Ready</div>
                      <div className="mt-0.5 text-[11px] text-[#D8D2CA]">Reorder alert at 8 units</div>
                    </div>
                  </div>
                )}

                {activeTab === "storefront" && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-3">
                        <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                          <span>Cart Checkout</span>
                          <ShoppingBag className="h-3.5 w-3.5 text-[#F59626]" />
                        </div>
                        <div className="font-mono-num mt-1 text-base font-semibold text-white">
                          {formatMoney(9600, currency)}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#D8D2CA]">2 × DT-101 · BDT &amp; USD</div>
                      </div>
                      <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-3">
                        <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                          <span>Stock Reservation</span>
                          <Lock className="h-3.5 w-3.5 text-[#2FB879]" />
                        </div>
                        <div className="font-mono-num mt-1 text-base font-semibold text-[#2FB879]">
                          {beatIdx === 0 ? "24 Available" : "24 -> 22 Locked"}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#D8D2CA]">Oversell-proof checkout</div>
                      </div>
                      <div className="nc-demo-status-pop rounded-xl border border-white/10 bg-white/6 p-3">
                        <div className="text-[11px] text-[#B5AEA7]">Packing Queue</div>
                        <div className="mt-1 text-sm font-semibold text-[#F59626]">
                          {beatIdx === 2 ? "Order #NC-1042 Live" : "Awaiting Confirm"}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#D8D2CA]">Instant staff sync</div>
                      </div>
                    </div>
                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                      <div className="nc-demo-flow-beam h-full w-2/5 rounded-full bg-[#2FB879]" />
                    </div>
                  </div>
                )}

                {activeTab === "channels" && (
                  <div className="space-y-2.5">
                    <PartnerVectorStrip activeStep={beatIdx} />
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                      <div className="flex items-center gap-2 text-[#D8D2CA]">
                        <FileText className="h-3.5 w-3.5 text-[#F59626]" />
                        <span>Order #NC-1042 synced with bKash, Nagad, SSLCommerz &amp; Stripe in BDT / USD</span>
                      </div>
                      <span className="font-mono-num font-semibold text-[#2FB879]">0 Duplicates</span>
                    </div>
                  </div>
                )}

                {activeTab === "fulfillment" && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-3">
                        <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                          <span>Warehouse Scan</span>
                          <PackageCheck className="h-3.5 w-3.5 text-[#2FB879]" />
                        </div>
                        <div className="mt-1 text-sm font-semibold text-white">Parcel #NC-1042 Packed</div>
                        <div className="mt-0.5 text-[11px] text-[#D8D2CA]">2 units verified</div>
                      </div>
                      <div className="nc-demo-status-pop rounded-xl border border-white/10 bg-white/6 p-3">
                        <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                          <span>Courier Dispatch</span>
                          <PartnerBrandLogo brand="steadfast" size={16} />
                        </div>
                        <div className="font-mono-num mt-1 text-sm font-semibold text-[#F59626]">
                          {beatIdx === 0 ? "Ready to Book" : "Steadfast #SF-7718"}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#D8D2CA]">Live tracking active</div>
                      </div>
                      <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-3">
                        <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                          <span>Delivery SLA</span>
                          <Truck className="h-3.5 w-3.5 text-[#2FB879]" />
                        </div>
                        <div className="font-mono-num mt-1 text-base font-semibold text-[#2FB879]">
                          {beatIdx === 2 ? "1.6 Days Avg" : "In Transit"}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#D8D2CA]">COD &amp; RTO tracked</div>
                      </div>
                    </div>
                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                      <div className="nc-demo-flow-beam h-full w-2/5 rounded-full bg-[#F59626]" />
                    </div>
                  </div>
                )}

                {activeTab === "oversight" && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-3">
                        <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                          <span>3-Way Bank Match</span>
                          <ShieldCheck className="h-3.5 w-3.5 text-[#2FB879]" />
                        </div>
                        <div className="font-mono-num mt-1 text-base font-semibold text-[#2FB879]">99% Settled</div>
                        <div className="mt-0.5 text-[11px] text-[#D8D2CA]">Order · Courier · Bank</div>
                      </div>
                      <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-3">
                        <div className="text-[11px] text-[#B5AEA7]">Owner Net Profit</div>
                        <div className="font-mono-num mt-1 text-base font-semibold text-white">25.4% Margin</div>
                        <div className="mt-0.5 text-[11px] text-[#F59626]">BDT &amp; USD Cockpit</div>
                      </div>
                      <div className="nc-demo-status-pop rounded-xl border border-white/10 bg-white/6 p-3">
                        <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                          <span>B2B Trade Expansion</span>
                          <Globe2 className="h-3.5 w-3.5 text-[#F59626]" />
                        </div>
                        <div className="mt-1 text-sm font-semibold text-white">South Asia Club</div>
                        <div className="mt-0.5 text-[11px] text-[#2FB879]">Verified suppliers &amp; buyers</div>
                      </div>
                    </div>
                    <div className="flex h-8 items-end gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5">
                      {[42, 54, 63, 75, 84, beatIdx === 2 ? 96 : 87].map((h, i) => (
                        <div
                          key={`${i}-${beatIdx}`}
                          className="nc-demo-bar-grow flex-1 rounded-t bg-[#F59626]"
                          style={{ height: `${h}%`, animationDelay: `${i * 55}ms` }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Zone 3: Narrated Subtitles */}
          <div className="relative z-20 flex justify-center">
            <div
              key={`${stage.id}-sub-${beatIdx}`}
              aria-live="polite"
              className="nc-demo-caption-rise flex max-w-[820px] items-center gap-2.5 rounded-xl border border-white/15 bg-[#0D0B0C]/92 px-4 py-2.5 text-center shadow-lg backdrop-blur-md"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F59626]" />
              <p className="text-xs leading-snug font-medium text-[#F8F5F0] sm:text-[13.5px]">
                {activeBeat.voiceOver}
              </p>
            </div>
          </div>
        </div>

        {/* Clean Step Scrubber Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#141112] px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {stage.beats.map((bt, idx) => (
              <button
                key={bt.stepLabel}
                type="button"
                onClick={() => jumpToBeat(idx)}
                className={`nc-transition font-mono-num rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold ${
                  idx === beatIdx
                    ? "bg-[#F59626] text-[#141213]"
                    : "bg-white/8 text-[#C7C0B8] hover:bg-white/15 hover:text-white"
                }`}
              >
                {bt.stepLabel}
              </button>
            ))}
          </div>
          <span className="font-mono-num text-[11.5px] text-[#9E9790]">5-Stage Business Lifecycle · 01:15</span>
        </div>
      </div>
    </div>
  );
}

export default InteractiveDemo;
