import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Maximize2,
  MousePointerClick,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX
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
    shortDesc: "Shared product list",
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
    shortDesc: "BDT & USD checkout",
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
    shortDesc: "Keep your existing site",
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
    shortDesc: "Stock, courier & bills",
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
    shortDesc: "Owner profit & trade",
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

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function InteractiveDemo({
  onTrySandbox
}: {
  currency?: CurrencyCode;
  onTrySandbox?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSpokenRef = useRef<string>("");

  const [activeStage, setActiveStage] = useState<WorkflowStageKey>("catalog");
  const [playing, setPlaying] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(12.36);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25>(1);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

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

  const totalWorkflowSec = WORKFLOW_STAGES.reduce((sum, item) => sum + item.durationSec, 0);
  const completedBeforeSec = WORKFLOW_STAGES.slice(0, activeIdx).reduce(
    (sum, item) => sum + item.durationSec,
    0
  );
  const totalElapsedSec = completedBeforeSec + currentTime;

  useEffect(() => {
    setCurrentTime(0);
    setDuration(stage.durationSec);
    setPlaying(true);
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      v.playbackRate = playbackRate;
      const p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => setPlaying(false));
      }
    }
  }, [activeStage]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = playbackRate;
  }, [playbackRate, activeStage]);

  // Smooth timed fallback progression if autoplay is throttled by the browser
  useEffect(() => {
    if (!playing || !autoAdvance) return;
    const v = videoRef.current;
    const id = window.setInterval(() => {
      if (!v) return;
      if (v.paused && !v.ended) {
        const stageDur = duration || stage.durationSec;
        setCurrentTime((prev) => {
          const next = prev + 0.25 * playbackRate;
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
  }, [playing, autoAdvance, activeIdx, duration, stage.durationSec, playbackRate]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!voiceEnabled || !playing) {
      window.speechSynthesis.cancel();
      if (!voiceEnabled) lastSpokenRef.current = "";
      return;
    }
    const key = `${stage.id}-${chapterIdx}`;
    if (lastSpokenRef.current === key) return;
    lastSpokenRef.current = key;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(activeChapter.voiceOver);
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  }, [voiceEnabled, playing, stage.id, chapterIdx, activeChapter.voiceOver]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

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

  function restartRecording() {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    setCurrentTime(0);
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
    setPlaying(true);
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

  return (
    <div className="space-y-5">
      {/* 5 Stages Auto-Playing Strip */}
      <div
        className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-5"
        role="tablist"
        aria-label="5-stage end-to-end business workflow"
      >
        {WORKFLOW_STAGES.map((item, idx) => {
          const selected = item.id === activeStage;
          const isExecutive = Boolean(item.isDark);
          const fillPct = selected ? progressPct : idx < activeIdx && autoAdvance ? 100 : 0;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveStage(item.id)}
              className={`nc-transition nc-card-pad-sm relative flex min-h-[82px] flex-col justify-between overflow-hidden rounded-2xl text-left ${
                selected
                  ? isExecutive
                    ? "nc-glass-dark text-[#F3EFEA]"
                    : "nc-neu-card-featured text-[#141213]"
                  : "nc-neu-card nc-neu-card-hover text-[#4B4644] hover:text-[#141213]"
              }`}
            >
              <div className="flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono-num nc-text-xs font-semibold ${
                      selected
                        ? isExecutive
                          ? "text-[#F59626]"
                          : "text-[#9E5700]"
                        : "text-[#6E6966]"
                    }`}
                  >
                    {item.stageNum}
                  </span>
                  <span
                    className={`font-mono-num text-[11px] ${
                      selected && isExecutive ? "text-[#C7C0B8]" : "text-[#6E6966]"
                    }`}
                  >
                    {formatClock(item.durationSec)}
                  </span>
                </div>
                <span className="nc-text-sm mt-0.5 truncate font-semibold leading-snug">
                  {item.name}
                </span>
                <span
                  className={`nc-text-xs mt-0.5 truncate ${
                    selected && isExecutive ? "text-[#C7C0B8]" : "text-[#6E6966]"
                  }`}
                >
                  {item.shortDesc}
                </span>
              </div>

              <div
                className={`mt-2 h-1 w-full overflow-hidden rounded-full ${
                  selected && isExecutive ? "bg-white/15" : "bg-[#141213]/10"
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

      {/* Real-Screen Video Studio + Simple Page Actions Panel */}
      <div
        className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
          isDark
            ? "border-white/15 bg-[#151213] text-[#F3EFEA] shadow-xl"
            : "border-[#CFC9BE] bg-[#F8F6F2] text-[#141213] shadow-[0_12px_32px_rgba(32,27,24,0.08)]"
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 8 Columns: Real 16:9 Screen Recording */}
          <div className="flex flex-col bg-[#141112] lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#1B1718] px-4 py-2.5 text-xs text-[#D8D2CA]">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="font-mono-num shrink-0 font-semibold text-[#F59626]">
                  {stage.stageNum}
                </span>
                <span className="opacity-35" aria-hidden="true">/</span>
                <span className="truncate font-mono-num text-[11.5px] text-[#CFC8C0]">
                  {stage.routeAddress}
                </span>
                <span className="hidden opacity-35 sm:inline" aria-hidden="true">·</span>
                <span className="hidden font-mono-num text-[11px] text-[#9E9790] sm:inline">
                  {formatClock(totalElapsedSec)} / {formatClock(totalWorkflowSec)}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? "Pause workflow video" : "Play workflow video"}
                  className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#F59626] px-3 text-xs font-semibold text-[#141213] transition-colors hover:bg-[#FAAB42]"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{playing ? "Pause" : "Play"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAutoAdvance((v) => !v)}
                  aria-pressed={autoAdvance}
                  aria-label={autoAdvance ? "Disable auto-advance" : "Enable auto-advance"}
                  className={`inline-flex h-8 items-center whitespace-nowrap rounded-lg border px-2.5 text-[11px] font-medium transition-colors ${
                    autoAdvance
                      ? "border-[#F59626]/70 bg-[#F59626]/15 text-[#F59626]"
                      : "border-white/15 bg-white/5 text-[#CFC8C0] hover:border-white/35"
                  }`}
                >
                  <span>{autoAdvance ? "Auto-next" : "Loop clip"}</span>
                </button>

                <button
                  type="button"
                  onClick={restartRecording}
                  aria-label="Restart stage video"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#F3EFEA] transition-colors hover:border-white/35 hover:bg-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setPlaybackRate((r) => (r === 1 ? 1.25 : 1))}
                  aria-label="Toggle playback speed"
                  className="font-mono-num inline-flex h-8 items-center whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-2.5 text-[11px] font-medium text-[#F3EFEA] transition-colors hover:border-white/35"
                >
                  {playbackRate}x
                </button>

                <button
                  type="button"
                  onClick={() => setVoiceEnabled((v) => !v)}
                  aria-pressed={voiceEnabled}
                  aria-label={voiceEnabled ? "Turn off voice guide" : "Turn on voice guide"}
                  className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-[11px] font-medium transition-colors ${
                    voiceEnabled
                      ? "border-[#F59626] bg-[#F59626] text-[#141213]"
                      : "border-white/15 bg-white/5 text-[#F3EFEA] hover:border-white/35"
                  }`}
                >
                  {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  <span>{voiceEnabled ? "Voice guide on" : "Voice guide"}</span>
                </button>

                <button
                  type="button"
                  onClick={openFullscreen}
                  aria-label="Expand video fullscreen"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#F3EFEA] transition-colors hover:border-white/35 hover:bg-white/10"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="relative aspect-video w-full overflow-hidden bg-[#100D0E]">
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
                className="h-full w-full cursor-pointer object-contain object-center"
              />
            </div>

            <div className="border-t border-white/10 bg-[#181415] px-4 py-3 text-[#F3EFEA]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={scrubProgressBar}
                  aria-label="Seek stage timeline"
                  className="group relative flex-1 py-1.5 text-left"
                >
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/18">
                    <div
                      className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </button>
                <span className="font-mono-num shrink-0 text-[11.5px] text-[#CFC8C0]">
                  {formatClock(currentTime)} / {formatClock(duration)}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs leading-relaxed text-[#E2DCD4]">
                <p>
                  <span className="font-semibold text-[#F59626]">{activeChapter.label}:</span>{" "}
                  {activeChapter.detail}
                </p>
                <span className="text-[11px] text-[#9E9790]">
                  {voiceEnabled ? "Voice guide speaking" : "Optional Voice guide available above"}
                </span>
              </div>
            </div>
          </div>

          {/* Right 4 Columns: Simple Page Actions + Highlights */}
          <aside
            className={`flex flex-col justify-between border-t p-5 lg:col-span-4 lg:border-t-0 lg:border-l ${
              isDark ? "border-white/12 bg-[#1A1618]" : "border-[#DFDBD3] bg-[#F5F2EC]"
            }`}
          >
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3
                    className={`font-display text-sm font-semibold ${
                      isDark ? "text-white" : "text-[#141213]"
                    }`}
                  >
                    Live Page Actions
                  </h3>
                  <span
                    className={`font-mono-num text-[11px] ${
                      isDark ? "text-[#B5AEA7]" : "text-[#6E6966]"
                    }`}
                  >
                    Click to jump
                  </span>
                </div>

                <div className="mt-2.5 space-y-1.5">
                  {stage.chapters.map((chap, idx) => {
                    const active = idx === chapterIdx;
                    return (
                      <button
                        key={chap.label}
                        type="button"
                        onClick={() => seekToChapter(chap.seekSec)}
                        className={`nc-transition flex w-full items-start justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left ${
                          active
                            ? isDark
                              ? "border-[#F59626]/70 bg-[#F59626]/14 text-white"
                              : "border-[#F59626] bg-[#FFF6E8] text-[#141213]"
                            : isDark
                            ? "border-white/10 bg-white/[0.03] text-[#CFC8C0] hover:border-white/25 hover:text-white"
                            : "border-[#E1DDD5] bg-white/80 text-[#4B4644] hover:border-[#CFC9BE] hover:text-[#141213]"
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-2">
                          <MousePointerClick
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              active
                                ? isDark
                                  ? "text-[#F59626]"
                                  : "text-[#9E5700]"
                                : isDark
                                ? "text-[#8E8780]"
                                : "text-[#7A7571]"
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold leading-snug">{chap.label}</div>
                            <div
                              className={`mt-0.5 line-clamp-1 text-[11.5px] leading-snug ${
                                isDark ? "text-[#B5AEA7]" : "text-[#66605C]"
                              }`}
                            >
                              {chap.detail}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`font-mono-num shrink-0 text-[11px] font-medium ${
                            active
                              ? isDark
                                ? "text-[#F59626]"
                                : "text-[#9E5700]"
                              : isDark
                              ? "text-[#8E8780]"
                              : "text-[#7A7571]"
                          }`}
                        >
                          {formatClock(chap.seekSec)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className={`border-t pt-4 ${isDark ? "border-white/12" : "border-[#DFDBD3]"}`}
              >
                <h4
                  className={`text-xs font-semibold ${
                    isDark ? "text-[#E6E0D8]" : "text-[#141213]"
                  }`}
                >
                  Key Highlights
                </h4>
                <ul
                  className={`mt-2 space-y-1.5 text-xs leading-relaxed ${
                    isDark ? "text-[#B5AEA7]" : "text-[#4B4644]"
                  }`}
                >
                  {stage.highlights.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59626]"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {onTrySandbox && (
              <div
                className={`mt-5 border-t pt-4 ${isDark ? "border-white/12" : "border-[#DFDBD3]"}`}
              >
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
