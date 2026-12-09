import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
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

  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Keep the demo screen as large as the viewport allows while never letting
  // the deck run off the bottom of a desktop screen. The heading, the four
  // layer cards and the screen share one width (the frame) so every edge stays
  // aligned; the frame is only narrowed when the deck would otherwise overflow.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    const stage = stageRef.current;
    if (!section || !frame || !stage) return;

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    let disposed = false;

    const measure = () => {
      if (disposed) return;

      frame.style.removeProperty("width");
      if (!desktopQuery.matches) return;

      const fullWidth = frame.getBoundingClientRect().width;
      if (fullWidth < 320) return;

      const padBottom = parseFloat(getComputedStyle(section).paddingBottom) || 0;
      const limit = window.innerHeight - padBottom - 2;
      const minWidth = Math.min(fullWidth, 860);

      frame.style.width = `${fullWidth}px`;

      const card = stage.firstElementChild as HTMLElement | null;
      if (!card) return;

      let width = fullWidth;
      let rect = card.getBoundingClientRect();

      for (let i = 0; i < 5 && rect.bottom > limit; i += 1) {
        const room = Math.max(200, limit - rect.top);
        const next = Math.max(
          minWidth,
          Math.round(Math.min(width, (room / Math.max(rect.height, 1)) * width)),
        );
        if (next >= width - 4) break;

        frame.style.width = `${next}px`;
        const trial = card.getBoundingClientRect();
        if (trial.height >= rect.height - 1) {
          // Narrowing made the deck taller (the action panel drives the
          // height), so restore the previous width and let the page scroll.
          frame.style.width = `${width}px`;
          break;
        }
        width = next;
        rect = trial;
      }

      frame.style.width = `${Math.round(width)}px`;
    };

    measure();
    raf = window.requestAnimationFrame(measure);

    const handleLayoutChange = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(measure);
    };

    window.addEventListener("resize", measure);
    window.addEventListener("nc:announcement-change", handleLayoutChange);

    const header = document.querySelector("header");
    const resizeObserver =
      typeof ResizeObserver !== "undefined" && header ? new ResizeObserver(handleLayoutChange) : null;
    resizeObserver?.observe(header as Element);
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!disposed) measure();
      });
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
      window.removeEventListener("nc:announcement-change", handleLayoutChange);
      resizeObserver?.disconnect();
    };
  }, [activeLayer]);

  return (
    <section
      ref={sectionRef}
      id="platform"
      className="border-t border-[#CFC9BE] bg-[#E7E3DC] nc-section nc-platform-section"
    >
      <div className="nc-container nc-gutter nc-platform-frame mx-auto">
        <div ref={frameRef} className="mx-auto w-full">
        {/* Section Header */}
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[60ch] lg:max-w-none lg:flex-1">
            <p className="nc-eyebrow nc-platform-eyebrow text-[#9E5700]">
              Manage · {layer.layerNum} · {layer.name}
            </p>
            <h1 className="font-display nc-h2 nc-platform-title mt-2 text-balance text-[#141213] lg:max-w-[46rem]">
              {layer.heroTitle}
            </h1>
            <p className="nc-body nc-platform-subtitle mt-2 max-w-[56ch] text-[#4B4644] lg:max-w-[80ch]">
              {layer.subtitle}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onTrySandbox}
              className="nc-neu-btn nc-transition nc-btn-press nc-text-xs inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213] lg:min-h-9 lg:px-3.5"
            >
              <ShieldCheck className="h-4 w-4 text-[#1E8A5C]" />
              <span>Start free trial</span>
            </button>
            <button
              type="button"
              onClick={() => onEnlist("Professional", `Interested in ${layer.layerNum} — ${layer.name} on NineCube Digital.`)}
              className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-5 font-semibold text-[#141213] lg:min-h-9 lg:px-4 lg:text-[12.5px]"
            >
              <span>Enlist your business</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Exact 4 Manage Pillars — Preserved Verbatim */}
        <div
          className="mt-5 grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 min-[640px]:gap-3 lg:mt-4 lg:grid-cols-4 lg:gap-2.5"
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
                title={`${item.layerNum} — ${item.name}: ${item.shortDesc}`}
                className={`nc-transition nc-card-pad-sm nc-platform-tab relative flex min-h-[68px] flex-col justify-between overflow-hidden rounded-2xl text-left sm:min-h-[78px] lg:min-h-0 lg:rounded-xl ${
                  selected
                    ? item.isDark
                      ? "nc-glass-dark text-[#F3EFEA]"
                      : "nc-neu-card-featured text-[#141213]"
                    : "nc-neu-card nc-neu-card-hover text-[#4B4644] hover:text-[#141213]"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between lg:gap-2">
                  <span
                    className={`font-mono-num nc-text-xs whitespace-nowrap font-semibold ${
                      selected ? (item.isDark ? "text-[#F59626]" : "text-[#9E5700]") : "text-[#6E6966]"
                    }`}
                  >
                    {item.layerNum}
                  </span>
                  <span className="nc-text-sm mt-0.5 line-clamp-1 font-semibold leading-snug lg:mt-0 lg:truncate">
                    {item.name}
                  </span>
                  <span
                    className={`nc-text-xs mt-0.5 line-clamp-1 hidden min-[480px]:block lg:hidden ${
                      selected && item.isDark ? "text-[#C7C0B8]" : "text-[#6E6966]"
                    }`}
                  >
                    {item.shortDesc}
                  </span>
                </div>
                <div
                  className={`mt-2 h-1 w-full overflow-hidden rounded-full lg:mt-1.5 ${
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
        <div ref={stageRef} className="nc-demo-stage mt-5 lg:mt-4">
        <div
          className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
            isDark
              ? "border-white/15 bg-[#151213] text-[#F3EFEA] shadow-xl"
              : "border-[#CFC9BE] bg-[#F8F6F2] text-[#141213] shadow-[0_12px_32px_rgba(32,27,24,0.08)]"
          }`}
        >
          <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
            {/* Screen: the recording is the hero. Controls float over the
                picture so the app screen can use the full card height. */}
            <div className="relative bg-[#0B0908]">
              <div className="relative aspect-video w-full overflow-hidden bg-[#0B0908]">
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
                  className="absolute inset-0 h-full w-full cursor-pointer object-contain object-center"
                />

                <button
                  type="button"
                  onClick={openFullscreen}
                  aria-label="Expand video fullscreen"
                  title="Expand video fullscreen"
                  className="absolute right-2.5 top-2.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-black/45 text-[#F3EFEA] backdrop-blur-sm transition-colors hover:border-white/45 hover:bg-black/70 sm:right-3 sm:top-3"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>

              </div>

              {/* On phones the caption sits below the picture so the screen is
                  never covered; from tablet up it floats over the bottom edge. */}
              <div className="relative z-10 bg-[#161314] px-3 pb-2.5 pt-2 text-[#F3EFEA] lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-gradient-to-t lg:from-black/90 lg:via-black/55 lg:to-transparent lg:px-4 lg:pb-3 lg:pt-10">
                <button
                  type="button"
                  onClick={scrubProgressBar}
                  aria-label="Seek recording timeline"
                  className="group pointer-events-auto block w-full py-1 text-left"
                >
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/25">
                    <div
                      className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </button>

                <p
                  aria-live="polite"
                  className="mt-1.5 line-clamp-2 text-[11px] font-medium leading-snug text-[#F5F1EC] sm:text-[12.5px]"
                >
                  <span className="font-semibold text-[#F59626]">{activeChapter.label}</span>
                  <span className="mx-1.5 text-white/40" aria-hidden="true">·</span>
                  <span>{activeChapter.detail}</span>
                </p>
              </div>
            </div>

            {/* Action panel: chapter jump list, feature recap and CTA */}
            <aside
              className={`flex flex-col border-t p-4 sm:p-5 lg:overflow-y-auto lg:border-t-0 lg:border-l lg:p-4 ${
                isDark ? "border-white/12 bg-[#1A1618]" : "border-[#DFDBD3] bg-[#F5F2EC]"
              }`}
            >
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
                  <span className="lg:hidden">Tap · Jump</span>
                  <span className="hidden lg:inline">Hover · Jump</span>
                </span>
              </div>

              {/* The action list centres itself in the spare height instead of
                  leaving one large empty gap above the footer. */}
              <div className="mt-3 flex-1 lg:flex lg:flex-col lg:justify-center">
                {/* Clean action buttons with hover subtitle (no duplicate bottom strip) */}
                <div
                  className="space-y-1.5"
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {layer.chapters.map((chap, idx) => {
                    const active = idx === chapterIdx;
                    const isHovered = hoveredIdx === idx;
                    return (
                      <button
                        key={chap.label}
                        type="button"
                        onClick={() => seekToChapter(chap.seekSec)}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onFocus={() => setHoveredIdx(idx)}
                        onBlur={() => setHoveredIdx(null)}
                        className={`nc-transition group relative flex w-full flex-col justify-center rounded-xl border px-3.5 py-2.5 text-left lg:py-2 ${
                          active
                            ? isDark
                              ? "border-[#F59626]/70 bg-[#F59626]/14 text-white"
                              : "border-[#F59626] bg-[#FFF6E8] text-[#141213]"
                            : isDark
                            ? "border-white/10 bg-white/[0.03] text-[#CFC8C0] hover:border-[#F59626]/45 hover:bg-white/[0.06] hover:text-white"
                            : "border-[#E1DDD5] bg-white/85 text-[#4B4644] hover:border-[#F59626]/65 hover:bg-white hover:text-[#141213]"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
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
                        </div>

                        {/* Action small description as hover subtitle */}
                        <p
                          className={`text-[11.5px] leading-snug transition-all duration-150 overflow-hidden ${
                            isHovered || active
                              ? "mt-1 max-h-12 opacity-90 " + (isDark ? "text-[#CFC8C0]" : "text-[#6E6966]")
                              : "mt-0 max-h-0 opacity-0"
                          }`}
                        >
                          {chap.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className={`mt-4 space-y-2.5 border-t pt-3 ${
                  isDark ? "border-white/12" : "border-[#DFDBD3]"
                }`}
              >
                <ul className="space-y-1.5">
                  {layer.ocrFeatures.slice(0, 3).map((feature) => (
                    <li
                      key={feature}
                      className={`flex items-start gap-1.5 text-[10.5px] leading-snug ${
                        isDark ? "text-[#B5AEA7]" : "text-[#504C4A]"
                      }`}
                    >
                      <Check className="mt-px h-3 w-3 shrink-0 text-[#1E8A5C]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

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
        </div>
      </div>
    </section>
  );
}
