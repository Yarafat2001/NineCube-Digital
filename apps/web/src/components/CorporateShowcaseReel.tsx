import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";

export interface ReelChapter {
  id: string;
  num: string;
  label: string;
  title: string;
  caption: string;
  durationSec: number;
  image: string;
  alt: string;
  stageTag: string;
  outcome: string;
  motionClass: string;
}

export const REEL_CHAPTERS: ReelChapter[] = [
  {
    id: "catalog",
    num: "01",
    label: "Brand & Catalog",
    title: "Organize products, costs, and stock rules in one master catalog.",
    caption: "Bring workshop batches, variants, and multi-currency pricing into a single record ready for retail and wholesale.",
    durationSec: 15,
    image: "/images/atelier.jpg",
    alt: "Artisanal leathercraft atelier workbench preparing product specifications",
    stageTag: "Stage 01",
    outcome: "Unified SKU Master",
    motionClass: "nc-kb-pan-left"
  },
  {
    id: "storefront",
    num: "02",
    label: "Online Storefront",
    title: "Sell globally through a fast brand storefront backed by live stock.",
    caption: "Run flagship direct-to-consumer shops across six currencies while preventing overselling during checkout.",
    durationSec: 15,
    image: "/images/story-boutique.jpg",
    alt: "Brand merchandiser curating handcrafted leather bags on boutique shelving",
    stageTag: "Stage 02",
    outcome: "6-Currency Checkout",
    motionClass: "nc-kb-zoom-in"
  },
  {
    id: "connectors",
    num: "03",
    label: "Channels & Payments",
    title: "Connect existing shops, payment gateways, and couriers without migrating.",
    caption: "Bring WooCommerce, Shopify, SSLCommerz, Stripe, bKash, and delivery partners into one operating view.",
    durationSec: 15,
    image: "/images/corp-layer-connectors.jpg",
    alt: "Payment terminal, logistics dispatch tablet, and operational commerce desk",
    stageTag: "Stage 03",
    outcome: "Zero Replatforming",
    motionClass: "nc-kb-pan-right"
  },
  {
    id: "fulfillment",
    num: "04",
    label: "Fulfillment & Delivery",
    title: "Track every parcel from warehouse pick-pack to cash-on-delivery settlement.",
    caption: "Verify outbound inventory, book Steadfast courier dispatches, and monitor pending remittance in one place.",
    durationSec: 15,
    image: "/images/enabler-fulfillment-hub.jpg",
    alt: "Modern enterprise e-commerce fulfillment center with parcel sorting conveyor",
    stageTag: "Stage 04",
    outcome: "Live Delivery SLA",
    motionClass: "nc-kb-zoom-out"
  },
  {
    id: "executive",
    num: "05",
    label: "Executive Oversight",
    title: "Give leadership clear margin visibility and verified B2B trade access.",
    caption: "Reconcile orders, couriers, and payouts in an owner-only dashboard while expanding through the Merchant Club.",
    durationSec: 15,
    image: "/images/enabler-crossborder-logistics.jpg",
    alt: "International cross-border express logistics hub and dispatch bays at golden hour",
    stageTag: "Stage 05",
    outcome: "Owner CMP & B2B Trade",
    motionClass: "nc-kb-drift-up"
  }
];

const CHAPTER_DURATION_MS = 7200;

function formatTimecode(totalSeconds: number) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function CorporateShowcaseReel({
  autoPlaySignal = 0
}: {
  autoPlaySignal?: number;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (autoPlaySignal > 0) {
      setPlaying(true);
    }
  }, [autoPlaySignal]);

  useEffect(() => {
    if (!playing) return;
    const stepMs = 100;
    const increment = (stepMs / CHAPTER_DURATION_MS) * 100;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          setActiveIdx((idx) => (idx + 1) % REEL_CHAPTERS.length);
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [playing]);

  const chapter = REEL_CHAPTERS[activeIdx];
  const totalSec = REEL_CHAPTERS.reduce((sum, ch) => sum + ch.durationSec, 0);
  const elapsedDisplaySec = activeIdx * 15 + (progress / 100) * 15;

  function selectChapter(idx: number) {
    setActiveIdx(idx);
    setProgress(0);
  }

  function stepChapter(delta: number) {
    setActiveIdx((idx) => (idx + delta + REEL_CHAPTERS.length) % REEL_CHAPTERS.length);
    setProgress(0);
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Main Responsive Cinema Frame with Smooth Crossfade */}
      <div className="nc-glass-dark overflow-hidden rounded-2xl p-2 sm:p-3.5">
        <div className="relative aspect-[4/3] min-h-[268px] w-full overflow-hidden rounded-xl bg-[#141112] sm:aspect-[16/10] lg:aspect-video lg:max-h-[620px]">
          {REEL_CHAPTERS.map((ch, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={ch.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
                }`}
              >
                {!imgErrors[ch.id] ? (
                  <img
                    src={ch.image}
                    alt={ch.alt}
                    referrerPolicy="no-referrer"
                    loading={idx === 0 ? "eager" : "lazy"}
                    decoding="async"
                    onError={() => setImgErrors((prev) => ({ ...prev, [ch.id]: true }))}
                    className={`h-full w-full object-cover object-center ${
                      isActive ? ch.motionClass : ""
                    } ${!playing ? "nc-reel-paused" : ""}`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#241F21] via-[#171314] to-[#2B2016] p-8 text-center text-[#F3EFEA]">
                    <div className="max-w-md space-y-2">
                      <div className="font-mono-num nc-text-xs text-[#F59626]">{ch.stageTag}</div>
                      <div className="font-display nc-card-title">{ch.label}</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Measured Contrast Scrim */}
          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#100D0E]/95 via-[#100D0E]/40 to-[#100D0E]/20" />

          {/* Clean Unboxed Top Metadata Strip */}
          <div className="nc-text-xs absolute inset-x-3.5 top-3 z-30 flex items-center justify-between gap-3 text-[#F3EFEA] sm:inset-x-6 sm:top-5">
            <div className="flex min-w-0 items-center gap-2 drop-shadow-sm">
              <span className="font-mono-num shrink-0 font-semibold text-[#F59626]">
                {chapter.num} / 0{REEL_CHAPTERS.length}
              </span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span className="truncate font-medium">{chapter.label}</span>
            </div>

            <div className="hidden shrink-0 items-center gap-2 text-[#E6E0D8] drop-shadow-sm sm:flex">
              <span className="text-[#C7C0B8]">Outcome</span>
              <span className="text-white/35" aria-hidden="true">/</span>
              <span className="font-mono-num font-medium text-[#F59626]">{chapter.outcome}</span>
            </div>
          </div>

          {/* Bottom Narrative Overlay + Transport Controls */}
          <div className="absolute inset-x-3.5 bottom-3 z-30 sm:inset-x-6 sm:bottom-5">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end md:gap-4">
              <div className="max-w-[60ch]">
                <h3 className="font-display text-[clamp(1.05rem,0.92rem+0.8vw,1.5rem)] font-semibold leading-snug tracking-[-0.02em] text-[#F8F5F0]">
                  {chapter.title}
                </h3>
                <p className="nc-text-sm mt-1.5 hidden leading-relaxed text-[#D8D2CA] sm:block">
                  {chapter.caption}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => stepChapter(-1)}
                  aria-label="Previous stage"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#141112]/80 text-[#F3EFEA] backdrop-blur-md transition-colors hover:border-[#F59626] hover:text-[#F59626] sm:h-10 sm:w-10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pause sequence" : "Play sequence"}
                  className="nc-neu-accent nc-text-xs inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 font-semibold text-[#141213] sm:h-10 sm:px-4"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{playing ? "Pause" : "Play"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => stepChapter(1)}
                  aria-label="Next stage"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#141112]/80 text-[#F3EFEA] backdrop-blur-md transition-colors hover:border-[#F59626] hover:text-[#F59626] sm:h-10 sm:w-10"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    selectChapter(0);
                    setPlaying(true);
                  }}
                  aria-label="Restart sequence"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#141112]/80 text-[#B5AEA7] backdrop-blur-md transition-colors hover:border-white/35 hover:text-white sm:h-10 sm:w-10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* 5-Segment Scrubber Bar */}
            <div className="mt-3 flex items-center gap-3 sm:mt-4">
              <div className="grid flex-1 grid-cols-5 gap-1.5 sm:gap-2">
                {REEL_CHAPTERS.map((ch, idx) => {
                  const pct = idx < activeIdx ? 100 : idx === activeIdx ? progress : 0;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => selectChapter(idx)}
                      aria-label={`Jump to stage ${ch.num}: ${ch.label}`}
                      className="group py-1.5 text-left"
                    >
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                        <div
                          className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
              <span className="font-mono-num shrink-0 text-[11px] text-[#D8D2CA] sm:text-[12px]">
                {formatTimecode(elapsedDisplaySec)} / {formatTimecode(totalSec)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Aligned Neumorphic Stage Selector Cards — Horizontal Snap Track on Phone/Tablet, 5-Col Grid on Desktop */}
      <div className="nc-no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 lg:grid lg:grid-cols-5 lg:gap-3.5 lg:overflow-visible lg:pb-0">
        {REEL_CHAPTERS.map((ch, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => selectChapter(idx)}
              className={`nc-transition nc-card-pad-sm flex min-w-[205px] shrink-0 snap-start flex-col justify-between rounded-2xl text-left lg:min-w-0 ${
                isCurrent ? "nc-neu-card-featured nc-neu-card-hover" : "nc-neu-card nc-neu-card-hover"
              }`}
            >
              <div>
                <div className="nc-text-xs flex items-center justify-between gap-2">
                  <span className={`font-mono-num font-semibold ${isCurrent ? "text-[#9E5700]" : "text-[#6E6966]"}`}>
                    {ch.stageTag}
                  </span>
                  <span className="font-mono-num text-[#6E6966]">00:{String(ch.durationSec).padStart(2, "0")}</span>
                </div>
                <div className="font-display nc-text-sm mt-1.5 font-semibold text-[#141213]">
                  {ch.label}
                </div>
                <div className="nc-text-xs mt-1 truncate text-[#504C4A]">
                  {ch.outcome}
                </div>
              </div>
              <div className="nc-neu-inset mt-3 h-1 w-full overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                  style={{ width: `${idx < activeIdx ? 100 : isCurrent ? progress : 0}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
