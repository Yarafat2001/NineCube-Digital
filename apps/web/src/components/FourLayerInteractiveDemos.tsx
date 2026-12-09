import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Maximize2,
  MousePointerClick,
  ShieldCheck
} from "lucide-react";
import { CurrencyCode } from "../lib/api";

export type LayerKey = "l1" | "l2" | "l3" | "l4";

interface RecordedChapter {
  label: string;
  seekSec: number;
  detail: string;
  voiceOver: string;
}

interface LayerDemoSpec {
  id: LayerKey;
  layerNum: string;
  name: string;
  shortDesc: string;
  heroTitle: string;
  subtitle: string;
  videoSrc: string;
  posterSrc: string;
  routeAddress: string;
  durationSec: number;
  isDark?: boolean;
  ocrFeatures: string[];
  chapters: RecordedChapter[];
}

const LAYER_DEMOS: LayerDemoSpec[] = [
  {
    id: "l1",
    layerNum: "Layer 01",
    name: "Storefront & Teams",
    shortDesc: "Online shop · Orders · 7 teams",
    heroTitle: "Run your online shop, orders, and 7 teams in one screen.",
    subtitle:
      "See products, incoming orders, and team budgets together without switching tools.",
    videoSrc: "/demos/layer-01-storefront-teams.mp4",
    posterSrc: "/demos/layer-01-poster.png",
    routeAddress: "Online Shop  →  Teams & Budgets",
    durationSec: 12.36,
    ocrFeatures: [
      "Active products, daily orders, and sales total",
      "Add product and update stock buttons",
      "Order #NC-1022 stock, courier, and payment view",
      "7-department budget and goal tracker"
    ],
    chapters: [
      {
        label: "View Products & Stock",
        seekSec: 0,
        detail: "Check live item counts, prices, and incoming customer orders.",
        voiceOver:
          "Layer one shows your online shop products, stock counts, and incoming orders in one view."
      },
      {
        label: "Check Order Details",
        seekSec: 1.4,
        detail: "Open Order #NC-1022 to confirm stock lock, courier, and payment.",
        voiceOver:
          "Clicking any order shows reserved stock, courier status, and payment confirmation."
      },
      {
        label: "Open Team Budgets",
        seekSec: 7.1,
        detail: "Track spending and tasks across all 7 business departments.",
        voiceOver:
          "Next, Teams and Budgets tracks monthly spend and projects across seven departments."
      },
      {
        label: "Review Team Goals",
        seekSec: 10.9,
        detail: "Select a department to inspect expenses and active targets.",
        voiceOver:
          "Clicking a team row opens its remaining budget, expenses, and performance goals."
      }
    ]
  },
  {
    id: "l2",
    layerNum: "Layer 02",
    name: "Inventory & Billing",
    shortDesc: "Stock updates · Invoices · History",
    heroTitle: "Control stock levels, send invoices, and keep clear records.",
    subtitle:
      "Update warehouse stock safely, share customer payment links, and track every change.",
    videoSrc: "/demos/layer-02-inventory-billing.mp4",
    posterSrc: "/demos/layer-02-poster.png",
    routeAddress: "Stock Ledger  →  Billing  →  Activity",
    durationSec: 17.28,
    ocrFeatures: [
      "Quick restock and return adjustment controls",
      "Complete stock change history per product",
      "Paid, overdue, and draft invoice filters",
      "Shareable payment links and full activity log"
    ],
    chapters: [
      {
        label: "Update Stock Count",
        seekSec: 0,
        detail: "Click Adjust on any product to add incoming stock units.",
        voiceOver:
          "Layer two lets warehouse staff click Adjust to add restocks or log returned units cleanly."
      },
      {
        label: "Check Stock History",
        seekSec: 6.15,
        detail: "Verify exact quantities added, time, and updated shelf balance.",
        voiceOver:
          "The Stock Ledger records every quantity change and the exact remaining balance."
      },
      {
        label: "Send Invoice Links",
        seekSec: 8.35,
        detail: "Filter customer bills, export CSVs, and create payment links.",
        voiceOver:
          "In Billing and Invoices, finance teams filter overdue bills and share customer payment links."
      },
      {
        label: "View Activity Log",
        seekSec: 15.0,
        detail: "Confirm who updated stock or invoices and when it happened.",
        voiceOver:
          "Every stock move and invoice update is saved permanently inside the Activity Log."
      }
    ]
  },
  {
    id: "l3",
    layerNum: "Layer 03",
    name: "Channel Connectors",
    shortDesc: "Websites · Payments · Couriers",
    heroTitle: "Connect your current shop, payment apps, and courier.",
    subtitle:
      "Sync WooCommerce, Shopify, bKash, SSLCommerz, Stripe, and Steadfast without rebuilding.",
    videoSrc: "/demos/layer-03-channel-connectors.mp4",
    posterSrc: "/demos/layer-03-poster.png",
    routeAddress: "Connectors Hub",
    durationSec: 8.44,
    ocrFeatures: [
      "SSLCommerz, Steadfast, Stripe, WooCommerce & Shopify",
      "1-click live order and payment sync",
      "Automatic protection against duplicate orders",
      "Live courier tracking and sync status history"
    ],
    chapters: [
      {
        label: "See Connected Apps",
        seekSec: 0,
        detail: "Monitor active storefronts, payment gateways, and Steadfast courier.",
        voiceOver:
          "Layer three brings your existing storefront, mobile wallets, card gateways, and courier together."
      },
      {
        label: "Sync Live Orders",
        seekSec: 1.0,
        detail: "Pull new payments and orders immediately with one click.",
        voiceOver:
          "Clicking Sync now brings in confirmed orders and payments with zero duplicate entries."
      },
      {
        label: "Receive Instant Updates",
        seekSec: 3.3,
        detail: "Queue incoming store and payment alerts reliably in the background.",
        voiceOver:
          "Incoming checkout notifications are queued safely so no customer payment update is missed."
      },
      {
        label: "Complete Delivery Sync",
        seekSec: 6.1,
        detail: "Check recent sync logs and deliver queued updates across pages.",
        voiceOver:
          "Teams can review recent sync history and update connected stock and billing records anytime."
      }
    ]
  },
  {
    id: "l4",
    layerNum: "Layer 04",
    name: "Executive Dashboard",
    shortDesc: "Owner profit · Alerts · Directives",
    heroTitle: "See total revenue, net profit, and team alerts at a glance.",
    subtitle:
      "Compare BDT and USD earnings, catch low stock early, and assign tasks to team leads.",
    videoSrc: "/demos/layer-04-executive-dashboard.mp4",
    posterSrc: "/demos/layer-04-poster.png",
    routeAddress: "Executive Cockpit  →  Money & Profit",
    durationSec: 13.32,
    isDark: true,
    ocrFeatures: [
      "Total revenue, order count, and net margin",
      "12-week sales chart and channel share",
      "Early alerts for low stock or missed goals",
      "Owner task box and BDT/USD profit ledger"
    ],
    chapters: [
      {
        label: "View Profit Summary",
        seekSec: 0,
        detail: "Check total sales, net margin, and order-to-bank match rate.",
        voiceOver:
          "Layer four gives business owners a private view of total sales, net margin, and cash matching."
      },
      {
        label: "Refresh Live Totals",
        seekSec: 1.0,
        detail: "Update the 12-week trend, sales channels, and priority alerts.",
        voiceOver:
          "Refreshing updates the twelve-week sales chart, channel split, and items needing attention."
      },
      {
        label: "Assign Team Task",
        seekSec: 5.4,
        detail: "Send a clear instruction directly to any department lead.",
        voiceOver:
          "Owners can send a tracked instruction straight to warehouse, sales, or finance leads."
      },
      {
        label: "Check Cash & Profit",
        seekSec: 10.6,
        detail: "Open Money & profit for BDT and USD income and expense rows.",
        voiceOver:
          "Money and Profit lists every BDT and USD income entry and department expense clearly."
      }
    ]
  }
];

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
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [, setPlaying] = useState(true);
  const autoAdvance = true;
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(12.3);

  const activeIdx = Math.max(0, LAYER_DEMOS.findIndex((l) => l.id === activeLayer));
  const layer = LAYER_DEMOS[activeIdx] || LAYER_DEMOS[0];

  // Determine current chapter matching video playhead
  let chapterIdx = 0;
  for (let i = 0; i < layer.chapters.length; i += 1) {
    if (currentTime + 0.15 >= layer.chapters[i].seekSec) {
      chapterIdx = i;
    }
  }
  const activeChapter = layer.chapters[chapterIdx] || layer.chapters[0];
  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  useEffect(() => {
    setCurrentTime(0);
    setDuration(layer.durationSec);
    setPlaying(true);
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      const p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => setPlaying(false));
      }
    }
  }, [activeLayer]);

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) {
      if (v.ended) v.currentTime = 0;
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  }

  function seekToChapter(sec: number) {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = sec;
    setCurrentTime(sec);
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
    setPlaying(true);
  }

  function scrubProgressBar(e: React.MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const targetSec = ratio * (duration || layer.durationSec);
    seekToChapter(targetSec);
  }

  function openFullscreen() {
    const v = videoRef.current;
    if (v && typeof v.requestFullscreen === "function") {
      v.requestFullscreen().catch(() => {});
    }
  }

  function handleVideoEnded() {
    if (!autoAdvance) return;
    const nextIdx = (activeIdx + 1) % LAYER_DEMOS.length;
    onSelectLayer(LAYER_DEMOS[nextIdx].id);
  }

  const isDark = Boolean(layer.isDark);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const previewChapter =
    hoveredIdx !== null ? layer.chapters[hoveredIdx] || activeChapter : activeChapter;

  return (
    <section id="platform" className="border-t border-[#CFC9BE] bg-[#E7E3DC] nc-section">
      <div className="nc-container nc-gutter mx-auto max-w-[1360px]">
        {/* Section Header */}
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[60ch]">
            <p className="nc-eyebrow text-[#9E5700]">
              Manage · {layer.layerNum} · {layer.name}
            </p>
            <h1 className="font-display nc-h2 mt-2 text-balance text-[#141213]">{layer.heroTitle}</h1>
            <p className="nc-body mt-2 max-w-[56ch] text-[#4B4644]">{layer.subtitle}</p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onTrySandbox}
              className="nc-neu-btn nc-transition nc-btn-press nc-text-xs inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213]"
            >
              <ShieldCheck className="h-4 w-4 text-[#1E8A5C]" />
              <span>Start free trial</span>
            </button>
            <button
              type="button"
              onClick={() => onEnlist("Professional", `Interested in ${layer.layerNum} — ${layer.name} on NineCube Digital.`)}
              className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-5 font-semibold text-[#141213]"
            >
              <span>Enlist your business</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Exact 4 Manage Pillars — Preserved Verbatim */}
        <div
          className="mt-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-4"
          role="tablist"
          aria-label="Four-layer platform architecture"
        >
          {LAYER_DEMOS.map((item, idx) => {
            const selected = item.id === activeLayer;
            const fillPct = selected ? progressPct : idx < activeIdx && autoAdvance ? 100 : 0;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectLayer(item.id)}
                className={`nc-transition nc-card-pad-sm relative flex min-h-[82px] flex-col justify-between overflow-hidden rounded-2xl text-left ${
                  selected
                    ? item.isDark
                      ? "nc-glass-dark text-[#F3EFEA]"
                      : "nc-neu-card-featured text-[#141213]"
                    : "nc-neu-card nc-neu-card-hover text-[#4B4644] hover:text-[#141213]"
                }`}
              >
                <div className="flex flex-col">
                  <span
                    className={`font-mono-num nc-text-xs font-semibold ${
                      selected ? (item.isDark ? "text-[#F59626]" : "text-[#9E5700]") : "text-[#6E6966]"
                    }`}
                  >
                    {item.layerNum}
                  </span>
                  <span className="nc-text-sm mt-0.5 font-semibold leading-snug">{item.name}</span>
                  <span
                    className={`nc-text-xs mt-0.5 line-clamp-1 ${
                      selected && item.isDark ? "text-[#C7C0B8]" : "text-[#6E6966]"
                    }`}
                  >
                    {item.shortDesc}
                  </span>
                </div>
                <div
                  className={`mt-2 h-1 w-full overflow-hidden rounded-full ${
                    selected && item.isDark ? "bg-white/15" : "bg-[#141213]/10"
                  }`}
                >
                  <div
                    className="h-full rounded-full bg-[#F59626] transition-[width] duration-150 ease-linear"
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean Unobstructed Video Viewport + Bottom Subtitle & Control Deck + Hover-Only Live Actions */}
        <div
          className={`mt-5 overflow-hidden rounded-2xl border transition-colors duration-200 ${
            isDark
              ? "border-white/15 bg-[#151213] text-[#F3EFEA] shadow-xl"
              : "border-[#CFC9BE] bg-[#F8F6F2] text-[#141213] shadow-[0_12px_32px_rgba(32,27,24,0.08)]"
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left 8 Columns: Video with Only Screen Resize in Header & Subtitle Below */}
            <div className="flex flex-col bg-[#100D0E] lg:col-span-8">
              {/* Video Header: Only screen resize */}
              <div className="flex items-center justify-end border-b border-white/10 bg-[#161314] px-3.5 py-1.5">
                <button
                  type="button"
                  onClick={openFullscreen}
                  aria-label="Expand video fullscreen"
                  title="Expand video fullscreen"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#F3EFEA] transition-colors hover:border-white/35 hover:bg-white/10"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="relative aspect-video w-full overflow-hidden bg-[#100D0E]">
                <video
                  ref={videoRef}
                  key={layer.id}
                  src={layer.videoSrc}
                  poster={layer.posterSrc}
                  playsInline
                  muted
                  autoPlay
                  loop={!autoAdvance}
                  preload="metadata"
                  onLoadedMetadata={(e) => {
                    const d = e.currentTarget.duration;
                    if (Number.isFinite(d) && d > 0) setDuration(d);
                  }}
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                  onEnded={handleVideoEnded}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onClick={togglePlay}
                  aria-label={`${layer.name} real workspace screen recording`}
                  className="h-full w-full cursor-pointer object-contain object-center"
                />
              </div>

              {/* Subtitle Deck Below Video: Clean Scrubber & Subtitle */}
              <div className="border-t border-white/10 bg-[#161314] px-4 pt-2.5 pb-3.5 text-[#F3EFEA]">
                <button
                  type="button"
                  onClick={scrubProgressBar}
                  aria-label="Seek recording timeline"
                  className="group block w-full py-1 text-left"
                >
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/18">
                    <div
                      className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </button>

                {/* Subtitle: Clean concise 1-line caption */}
                <p
                  aria-live="polite"
                  className="mt-2 truncate text-[13px] font-medium text-[#F5F1EC]"
                >
                  <span className="font-semibold text-[#F59626]">{activeChapter.label}</span>
                  <span className="mx-2 text-white/35" aria-hidden="true">·</span>
                  <span>{activeChapter.detail}</span>
                </p>
              </div>
            </div>

            {/* Right 4 Columns: Minimalist Action Names with Dynamic Hover Reveal (No Timestamps) */}
            <aside
              className={`flex flex-col justify-between border-t p-5 lg:col-span-4 lg:border-t-0 lg:border-l ${
                isDark ? "border-white/12 bg-[#1A1618]" : "border-[#DFDBD3] bg-[#F5F2EC]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2
                    className={`font-display text-sm font-semibold ${
                      isDark ? "text-white" : "text-[#141213]"
                    }`}
                  >
                    Live Actions
                  </h2>
                  <span
                    className={`font-mono-num text-[11px] ${
                      isDark ? "text-[#B5AEA7]" : "text-[#6E6966]"
                    }`}
                  >
                    Hover · Jump
                  </span>
                </div>

                {/* Light single-line action names without timestamps */}
                <div
                  className="mt-3 space-y-1.5"
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {layer.chapters.map((chap, idx) => {
                    const active = idx === chapterIdx;
                    return (
                      <button
                        key={chap.label}
                        type="button"
                        onClick={() => seekToChapter(chap.seekSec)}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onFocus={() => setHoveredIdx(idx)}
                        onBlur={() => setHoveredIdx(null)}
                        className={`nc-transition group relative flex min-h-11 w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 text-left ${
                          active
                            ? isDark
                              ? "border-[#F59626]/70 bg-[#F59626]/14 text-white"
                              : "border-[#F59626] bg-[#FFF6E8] text-[#141213]"
                            : isDark
                            ? "border-white/10 bg-white/[0.03] text-[#CFC8C0] hover:border-[#F59626]/45 hover:bg-white/[0.06] hover:text-white"
                            : "border-[#E1DDD5] bg-white/85 text-[#4B4644] hover:border-[#F59626]/65 hover:bg-white hover:text-[#141213]"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <MousePointerClick
                            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                              active
                                ? isDark
                                  ? "text-[#F59626]"
                                  : "text-[#9E5700]"
                                : isDark
                                ? "text-[#8E8780] group-hover:text-[#F59626]"
                                : "text-[#7A7571] group-hover:text-[#9E5700]"
                            }`}
                          />
                          <span className="truncate text-[13px] font-medium">{chap.label}</span>
                        </span>

                        <span
                          className={`text-xs font-semibold transition-opacity duration-150 ${
                            active
                              ? isDark
                                ? "text-[#F59626] opacity-100"
                                : "text-[#9E5700] opacity-100"
                              : "opacity-0 group-hover:opacity-60"
                          }`}
                          aria-hidden="true"
                        >
                          →
                        </span>

                        {/* Dynamic floating hover preview */}
                        <span
                          role="tooltip"
                          className={`pointer-events-none absolute right-3 -top-9 z-30 hidden max-w-[260px] truncate rounded-lg px-2.5 py-1 text-[11px] font-medium shadow-lg transition-all duration-150 lg:block ${
                            hoveredIdx === idx
                              ? "translate-y-0 opacity-100"
                              : "translate-y-1 opacity-0"
                          } ${
                            isDark
                              ? "border border-white/15 bg-[#262023] text-[#F3EFEA]"
                              : "bg-[#141213] text-[#F8F5F0]"
                          }`}
                        >
                          {chap.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Dynamic Preview Strip: Updates seamlessly on hover without extra static bullet walls */}
                <div
                  className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs leading-snug ${
                    isDark ? "bg-white/[0.04] text-[#D8D2CA]" : "bg-[#EAE6DF]/75 text-[#4B4644]"
                  }`}
                >
                  <span
                    className={`font-semibold ${isDark ? "text-[#F59626]" : "text-[#9E5700]"}`}
                  >
                    {previewChapter.label}:
                  </span>{" "}
                  <span>{previewChapter.detail}</span>
                </div>
              </div>

              <div
                className={`mt-5 space-y-3 border-t pt-4 ${
                  isDark ? "border-white/12" : "border-[#DFDBD3]"
                }`}
              >
                <p
                  className={`text-xs leading-relaxed ${
                    isDark ? "text-[#B5AEA7]" : "text-[#504C4A]"
                  }`}
                >
                  {layer.ocrFeatures.slice(0, 3).join(" · ")}
                </p>

                <button
                  type="button"
                  onClick={onTrySandbox}
                  className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141213]"
                >
                  <span>Try {layer.name} Free</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
