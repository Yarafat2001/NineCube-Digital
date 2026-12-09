import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Maximize2,
  MousePointerClick
} from "lucide-react";
import { CurrencyCode } from "../lib/api";

export type WorkflowStageKey =
  | "catalog"
  | "storefront"
  | "channels"
  | "fulfillment"
  | "oversight";

interface StageActionChapter {
  label: string;
  seekSec: number;
  detail: string;
  voiceOver: string;
}

interface WorkflowStageSpec {
  id: WorkflowStageKey;
  stageNum: string;
  name: string;
  shortDesc: string;
  routeAddress: string;
  videoSrc: string;
  posterSrc: string;
  durationSec: number;
  isDark?: boolean;
  highlights: string[];
  chapters: StageActionChapter[];
}

const WORKFLOW_STAGES: WorkflowStageSpec[] = [
  {
    id: "catalog",
    stageNum: "Stage 01",
    name: "Brand & Catalog",
    shortDesc: "Unified SKU Master",
    routeAddress: "Products & Stock  →  Teams",
    videoSrc: "/demos/layer-01-storefront-teams.mp4",
    posterSrc: "/demos/layer-01-poster.png",
    durationSec: 12.36,
    highlights: [
      "One shared list for prices and stock",
      "Add items and low-stock alerts fast",
      "Real order and payment status check",
      "7-team budget view in the same place"
    ],
    chapters: [
      {
        label: "Open Product Catalog",
        seekSec: 0,
        detail: "View active items, prices, and live stock.",
        voiceOver:
          "Stage one: your team manages products, prices, and opening shelf counts from one shared list."
      },
      {
        label: "Check Live Order",
        seekSec: 1.4,
        detail: "Verify reserved stock and delivery timeline.",
        voiceOver:
          "Staff click any order to inspect reserved stock, courier status, and payment."
      },
      {
        label: "View 7 Teams",
        seekSec: 7.1,
        detail: "Monitor budgets across sales, stock, and ops.",
        voiceOver:
          "Teams and Budgets keeps all seven business departments aligned in real time."
      },
      {
        label: "Check Team Goals",
        seekSec: 10.9,
        detail: "Review expenses and target progress.",
        voiceOver:
          "Managers click a department row to review monthly expenses and targets."
      }
    ]
  },
  {
    id: "storefront",
    stageNum: "Stage 02",
    name: "Online Storefront",
    shortDesc: "BDT & USD Checkout",
    routeAddress: "Live Buyer Storefront",
    videoSrc: "/demos/stage-02-online-storefront.mp4",
    posterSrc: "/demos/stage-02-poster.png",
    durationSec: 11.0,
    highlights: [
      "Clean BDT & USD buyer storefront",
      "Live shelf counts prevent double-selling",
      "Instant bag updates and express checkout",
      "Orders appear straight on packing screen"
    ],
    chapters: [
      {
        label: "Browse Store Collection",
        seekSec: 0,
        detail: "Customers view products with live stock counts.",
        voiceOver:
          "Stage two: buyers browse your ready online storefront showing real-time stock quantities."
      },
      {
        label: "Switch BDT or USD",
        seekSec: 1.2,
        detail: "Shoppers pick local or export currency.",
        voiceOver:
          "Visitors can switch cleanly between BDT and USD pricing before ordering."
      },
      {
        label: "Add Item to Bag",
        seekSec: 3.2,
        detail: "Select quantity straight from active stock.",
        voiceOver:
          "Clicking Add to bag places the product in the shopping bag while reserving stock."
      },
      {
        label: "Place Express Order",
        seekSec: 5.8,
        detail: "Confirm delivery details and create the order.",
        voiceOver:
          "Completing express checkout locks shelf units and sends the order straight to fulfillment."
      }
    ]
  },
  {
    id: "channels",
    stageNum: "Stage 03",
    name: "Channels & Payments",
    shortDesc: "Zero Replatforming",
    routeAddress: "Connectors Hub",
    videoSrc: "/demos/layer-03-channel-connectors.mp4",
    posterSrc: "/demos/layer-03-poster.png",
    durationSec: 8.44,
    highlights: [
      "Connect WooCommerce or Shopify cleanly",
      "Track bKash, SSLCommerz & Stripe together",
      "Zero duplicate orders during sync",
      "Live courier and payment history"
    ],
    chapters: [
      {
        label: "Review Connected Tools",
        seekSec: 0,
        detail: "See stores, payment apps, and couriers together.",
        voiceOver:
          "Stage three connects your existing WooCommerce or Shopify site with bKash, Stripe, and Steadfast."
      },
      {
        label: "Sync Live Orders",
        seekSec: 1.0,
        detail: "Pull confirmed payments with one click.",
        voiceOver:
          "Clicking Sync now brings in confirmed orders and payments cleanly without duplicates."
      },
      {
        label: "Capture Payment Alerts",
        seekSec: 3.3,
        detail: "Queue incoming store events reliably.",
        voiceOver:
          "Incoming checkout alerts are saved safely so no customer payment goes unrecorded."
      },
      {
        label: "Update All Records",
        seekSec: 6.1,
        detail: "Check logs and update billing and stock.",
        voiceOver:
          "Teams inspect recent sync logs and update billing and stock records anytime."
      }
    ]
  },
  {
    id: "fulfillment",
    stageNum: "Stage 04",
    name: "Fulfillment & Delivery",
    shortDesc: "Live Delivery SLA",
    routeAddress: "Stock Ledger  →  Billing",
    videoSrc: "/demos/layer-02-inventory-billing.mp4",
    posterSrc: "/demos/layer-02-poster.png",
    durationSec: 17.28,
    highlights: [
      "Fast restock and return recording",
      "Every stock change saved with timestamp",
      "Overdue and paid invoice tracking",
      "Shareable BDT/USD customer payment links"
    ],
    chapters: [
      {
        label: "Restock Warehouse Items",
        seekSec: 0,
        detail: "Adjust stock counts for pickups or returns.",
        voiceOver:
          "Stage four: warehouse teams adjust stock quantities cleanly when new batches arrive or parcels return."
      },
      {
        label: "Verify Stock History",
        seekSec: 6.15,
        detail: "Check exact balance after every move.",
        voiceOver:
          "The Stock Ledger tracks every addition, deduction, and updated shelf balance."
      },
      {
        label: "Manage Bills & Links",
        seekSec: 8.35,
        detail: "Filter invoices and share customer pay links.",
        voiceOver:
          "Finance staff track overdue bills and share direct online payment links."
      },
      {
        label: "Audit Full History",
        seekSec: 15.0,
        detail: "See who updated stock or invoices anytime.",
        voiceOver:
          "Every dispatch, restock, and payment is permanently recorded in the activity log."
      }
    ]
  },
  {
    id: "oversight",
    stageNum: "Stage 05",
    name: "Executive Oversight",
    shortDesc: "Owner CMP & B2B Trade",
    routeAddress: "Executive Cockpit  →  Profit",
    videoSrc: "/demos/layer-04-executive-dashboard.mp4",
    posterSrc: "/demos/layer-04-poster.png",
    durationSec: 13.32,
    isDark: true,
    highlights: [
      "Owner view of sales and net profit",
      "Order, courier, and bank cash check",
      "Early warnings on low stock or bills",
      "Send clear tasks to department leads"
    ],
    chapters: [
      {
        label: "Open Owner Overview",
        seekSec: 0,
        detail: "See total revenue, net margin, and cash check.",
        voiceOver:
          "Stage five gives the owner a clear dashboard of consolidated revenue, net margin, and bank matching."
      },
      {
        label: "Refresh Live Performance",
        seekSec: 1.0,
        detail: "Check 12-week sales trend and team alerts.",
        voiceOver:
          "Owners review twelve-week growth charts, sales channels, and priority alerts."
      },
      {
        label: "Send Team Direction",
        seekSec: 5.4,
        detail: "Assign follow-up tasks directly to leads.",
        voiceOver:
          "Clicking Issue instruction sends a tracked task directly to the responsible team lead."
      },
      {
        label: "Review Money & Profit",
        seekSec: 10.6,
        detail: "Check BDT & USD profit and trade readiness.",
        voiceOver:
          "Money and Profit breaks down multi-currency earnings while Merchant Club unlocks regional B2B trade."
      }
    ]
  }
];

export function InteractiveDemo({
  onTrySandbox
}: {
  currency?: CurrencyCode;
  onTrySandbox?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [activeStage, setActiveStage] = useState<WorkflowStageKey>("catalog");
  const [playing, setPlaying] = useState(true);
  const autoAdvance = true;
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(12.36);

  const activeIdx = Math.max(0, WORKFLOW_STAGES.findIndex((s) => s.id === activeStage));
  const stage = WORKFLOW_STAGES[activeIdx] || WORKFLOW_STAGES[0];

  let chapterIdx = 0;
  for (let i = 0; i < stage.chapters.length; i += 1) {
    if (currentTime + 0.15 >= stage.chapters[i].seekSec) {
      chapterIdx = i;
    }
  }
  const activeChapter = stage.chapters[chapterIdx] || stage.chapters[0];
  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  useEffect(() => {
    setCurrentTime(0);
    setDuration(stage.durationSec);
    setPlaying(true);
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      const p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => setPlaying(false));
      }
    }
  }, [activeStage]);

  // Smooth timed fallback progression if autoplay is throttled by the browser
  useEffect(() => {
    if (!playing || !autoAdvance) return;
    const v = videoRef.current;
    const id = window.setInterval(() => {
      if (!v) return;
      if (v.paused && !v.ended) {
        const stageDur = duration || stage.durationSec;
        setCurrentTime((prev) => {
          const next = prev + 0.25;
          if (next >= stageDur) {
            const nextIdx = (activeIdx + 1) % WORKFLOW_STAGES.length;
            setActiveStage(WORKFLOW_STAGES[nextIdx].id);
            return 0;
          }
          return next;
        });
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [playing, autoAdvance, activeIdx, duration, stage.durationSec]);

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
    const targetSec = ratio * (duration || stage.durationSec);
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
    const nextIdx = (activeIdx + 1) % WORKFLOW_STAGES.length;
    setActiveStage(WORKFLOW_STAGES[nextIdx].id);
  }

  const isDark = Boolean(stage.isDark);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Same idea as the Manage page: the heading, the five stage cards, and the
  // screen share one width, and that whole block is narrowed only when it would
  // otherwise run past the bottom of a desktop screen.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const stageEl = stageRef.current;
    if (!frame || !stageEl) return;

    const section = frame.closest("section");
    const head = frame.previousElementSibling as HTMLElement | null;

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    let disposed = false;

    const measure = () => {
      if (disposed) return;

      frame.style.removeProperty("width");
      if (head) head.style.removeProperty("width");
      if (!desktopQuery.matches) return;

      const fullWidth = frame.getBoundingClientRect().width;
      if (fullWidth < 320) return;

      const header = document.querySelector("header");
      const headerHeight = header ? header.getBoundingClientRect().height : 0;
      const sectionStyle = section ? getComputedStyle(section) : null;
      const padTop = sectionStyle ? parseFloat(sectionStyle.paddingTop) || 0 : 0;
      const padBottom = sectionStyle ? parseFloat(sectionStyle.paddingBottom) || 0 : 0;

      const limit = window.innerHeight - headerHeight - padTop - padBottom - 2;
      const minWidth = Math.min(fullWidth, 860);

      frame.style.width = `${fullWidth}px`;

      let width = fullWidth;
      let total = (head ? head.getBoundingClientRect().height : 0) + frame.getBoundingClientRect().height;

      for (let i = 0; i < 6 && total > limit; i += 1) {
        const next = Math.max(minWidth, Math.round((width * limit) / Math.max(total, 1)));
        if (next >= width - 4) break;

        frame.style.width = `${next}px`;
        if (head) head.style.width = `${next}px`;
        const trialHead = head ? head.getBoundingClientRect().height : 0;
        const trial = trialHead + frame.getBoundingClientRect().height;
        if (trial >= total - 1) {
          // Narrowing made the deck taller (the action panel drives the
          // height), so restore the previous width and let the page scroll.
          frame.style.width = `${width}px`;
          if (head) head.style.width = `${width}px`;
          break;
        }
        width = next;
        total = trial;
      }

      frame.style.width = `${Math.round(width)}px`;
      if (head) head.style.width = `${Math.round(width)}px`;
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
  }, [activeStage]);

  return (
    <div ref={frameRef} className="mx-auto w-full">
      {/* Stage cards: the same full-width selector treatment as the Manage page,
          so the screen and the tabs share one aligned width. */}
      <div
        className="mt-5 grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 min-[640px]:gap-3 lg:mt-4 lg:grid-cols-5 lg:gap-2.5"
        role="tablist"
        aria-label="5-stage end-to-end business workflow"
      >
        {WORKFLOW_STAGES.map((item, idx) => {
          const selected = item.id === activeStage;
          const fillPct = selected ? progressPct : idx < activeIdx && autoAdvance ? 100 : 0;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveStage(item.id)}
              title={`${item.stageNum} — ${item.name}: ${item.shortDesc}`}
              className={`nc-transition nc-card-pad-sm nc-platform-tab relative flex min-h-[68px] flex-col justify-between overflow-hidden rounded-2xl text-left sm:min-h-[78px] lg:min-h-0 lg:rounded-xl ${
                selected
                  ? item.isDark
                    ? "nc-glass-dark text-[#F3EFEA]"
                    : "nc-neu-card-featured text-[#141213]"
                  : "nc-neu-card nc-neu-card-hover text-[#4B4644] hover:text-[#141213]"
              }`}
            >
              <div className="flex flex-col 2xl:flex-row 2xl:items-baseline 2xl:justify-between 2xl:gap-2">
                <span
                  className={`font-mono-num nc-text-xs whitespace-nowrap font-semibold ${
                    selected ? (item.isDark ? "text-[#F59626]" : "text-[#9E5700]") : "text-[#6E6966]"
                  }`}
                >
                  {item.stageNum}
                </span>
                <span className="nc-text-sm mt-0.5 line-clamp-1 font-semibold leading-snug">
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

      {/* Real-screen video studio: the recording is the hero, and the
          controls float over the picture from desktop up. */}
      <div
        ref={stageRef}
        className={`mt-5 overflow-hidden rounded-2xl border transition-colors duration-200 lg:mt-4 ${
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
                key={stage.id}
                src={stage.videoSrc}
                poster={stage.posterSrc}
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
                aria-label={`${stage.name} workflow screen recording`}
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
                never covered; from desktop up it floats over the bottom edge. */}
            <div className="relative z-10 bg-[#161314] px-3 pb-2.5 pt-2 text-[#F3EFEA] lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-gradient-to-t lg:from-black/90 lg:via-black/55 lg:to-transparent lg:px-4 lg:pb-3 lg:pt-10">
              <button
                type="button"
                onClick={scrubProgressBar}
                aria-label="Seek stage timeline"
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
              <h3
                className={`font-display text-sm font-semibold ${
                  isDark ? "text-white" : "text-[#141213]"
                }`}
              >
                Live Actions
              </h3>
              <span
                className={`font-mono-num text-[11px] ${
                  isDark ? "text-[#B5AEA7]" : "text-[#6E6966]"
                }`}
              >
                <span className="lg:hidden">Tap · Jump</span>
                <span className="hidden lg:inline">Hover · Jump</span>
              </span>
            </div>

            {/* Centre the jump list in the spare height instead of leaving one
                large empty gap above the recap and CTA. */}
            <div className="mt-3 flex-1 lg:flex lg:flex-col lg:justify-center">
              <div
                className="space-y-1.5"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {stage.chapters.map((chap, idx) => {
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

            {onTrySandbox && (
              <div
                className={`mt-4 space-y-2.5 border-t pt-3 ${
                  isDark ? "border-white/12" : "border-[#DFDBD3]"
                }`}
              >
                <ul className="space-y-1.5">
                  {stage.highlights.slice(0, 3).map((feature) => (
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
                  <span>Try {stage.name} Free</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

export default InteractiveDemo;
