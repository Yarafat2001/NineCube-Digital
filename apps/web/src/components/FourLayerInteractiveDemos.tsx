import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Maximize2,
  MousePointerClick,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX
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

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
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
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSpokenRef = useRef<string>("");

  const [playing, setPlaying] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(12.3);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25>(1);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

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
      v.playbackRate = playbackRate;
      const p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => setPlaying(false));
      }
    }
  }, [activeLayer]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = playbackRate;
  }, [playbackRate, activeLayer]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!voiceEnabled) {
      window.speechSynthesis.cancel();
      lastSpokenRef.current = "";
      return;
    }
    const key = `${layer.id}-${chapterIdx}`;
    if (lastSpokenRef.current === key) return;
    lastSpokenRef.current = key;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(activeChapter.voiceOver);
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  }, [voiceEnabled, layer.id, chapterIdx, activeChapter.voiceOver]);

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

  return (
    <section id="platform" className="border-t border-[#CFC9BE] bg-[#E7E3DC] nc-section">
      <div className="nc-container nc-gutter mx-auto max-w-[1360px]">
        {/* Section Header */}
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[64ch]">
            <p className="nc-eyebrow text-[#9E5700]">
              Manage · {layer.layerNum} · {layer.name}
            </p>
            <h1 className="font-display nc-h2 mt-2 text-balance text-[#141213]">{layer.heroTitle}</h1>
            <p className="nc-body mt-2 max-w-[60ch] text-[#4B4644]">{layer.subtitle}</p>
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

        {/* Clean Unslop Cinema Viewport + Timestamped Real-Action Inspector */}
        <div
          className={`mt-5 overflow-hidden rounded-2xl border transition-colors duration-200 ${
            isDark
              ? "border-white/15 bg-[#151213] text-[#F3EFEA] shadow-xl"
              : "border-[#CFC9BE] bg-[#F8F6F2] text-[#141213] shadow-[0_12px_32px_rgba(32,27,24,0.08)]"
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left 8 Columns: Unobstructed 16:9 Real-App Screen Recording */}
            <div className="flex flex-col bg-[#141112] lg:col-span-8">
              {/* Minimal Browser Studio Header Bar (Never overlaps recorded app pixels) */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#1B1718] px-4 py-2.5 text-xs text-[#D8D2CA]">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="font-mono-num shrink-0 font-semibold text-[#F59626]">
                    {layer.layerNum}
                  </span>
                  <span className="opacity-35" aria-hidden="true">/</span>
                  <span className="truncate font-mono-num text-[11.5px] text-[#CFC8C0]">
                    {layer.routeAddress}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? "Pause screen recording" : "Play screen recording"}
                    className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#F59626] px-3 text-xs font-semibold text-[#141213] transition-colors hover:bg-[#FAAB42]"
                  >
                    {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{playing ? "Pause" : "Play"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAutoAdvance((v) => !v)}
                    aria-pressed={autoAdvance}
                    aria-label={autoAdvance ? "Disable automatic next layer" : "Enable automatic next layer"}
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
                    aria-label="Restart recording"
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
                    aria-label={voiceEnabled ? "Mute voiceover" : "Enable voiceover"}
                    className={`inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-[11px] font-medium transition-colors ${
                      voiceEnabled
                        ? "border-[#F59626] bg-[#F59626]/20 text-[#F59626]"
                        : "border-white/15 bg-white/5 text-[#F3EFEA] hover:border-white/35"
                    }`}
                  >
                    {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{voiceEnabled ? "Voice guide on" : "Voice guide"}</span>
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

              {/* Exact 16:9 Video Canvas — Zero overlays obscuring buttons or tables */}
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

              {/* Crisp Interactive Seek Bar & Active Spoken Caption Below Video */}
              <div className="border-t border-white/10 bg-[#181415] px-4 py-3 text-[#F3EFEA]">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={scrubProgressBar}
                    aria-label="Seek recording timeline"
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

                <p className="mt-1 text-xs leading-relaxed text-[#E2DCD4]">
                  <span className="font-semibold text-[#F59626]">{activeChapter.label}:</span>{" "}
                  {activeChapter.detail}
                </p>
              </div>
            </div>

            {/* Right 4 Columns: Timestamped Real Actions + Verified Screen Features */}
            <aside
              className={`flex flex-col justify-between border-t p-5 lg:col-span-4 lg:border-t-0 lg:border-l ${
                isDark ? "border-white/12 bg-[#1A1618]" : "border-[#DFDBD3] bg-[#F5F2EC]"
              }`}
            >
              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2
                      className={`font-display text-sm font-semibold ${
                        isDark ? "text-white" : "text-[#141213]"
                      }`}
                    >
                      Live Page Actions
                    </h2>
                    <span
                      className={`font-mono-num text-[11px] ${
                        isDark ? "text-[#B5AEA7]" : "text-[#6E6966]"
                      }`}
                    >
                      Click to jump
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-1.5">
                    {layer.chapters.map((chap, idx) => {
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
                  <h3
                    className={`text-xs font-semibold ${
                      isDark ? "text-[#E6E0D8]" : "text-[#141213]"
                    }`}
                  >
                    Key Highlights
                  </h3>
                  <ul
                    className={`mt-2 space-y-1.5 text-xs leading-relaxed ${
                      isDark ? "text-[#B5AEA7]" : "text-[#4B4644]"
                    }`}
                  >
                    {layer.ocrFeatures.map((feat) => (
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

              <div
                className={`mt-5 border-t pt-4 ${isDark ? "border-white/12" : "border-[#DFDBD3]"}`}
              >
                <button
                  type="button"
                  onClick={onTrySandbox}
                  className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141213]"
                >
                  <span>Try {layer.name} in Live Sandbox</span>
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
