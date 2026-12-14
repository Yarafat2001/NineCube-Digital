import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
  Volume2,
  VolumeX
} from "lucide-react";

export interface SpotlightStep {
  id: string;
  stageTag?: string;
  label: string;
  headline: string;
  uspLine: string;
  voiceOver: string;
  photoSrc: string;
  photoAlt: string;
  zoomTarget: "left" | "center" | "right" | "top";
  diagramNodes: [string, string, string];
  shopfrontTheme?: {
    storeName: string;
    actionPill: string;
    itemTitle: string;
    itemPrice: string;
    itemMeta: string;
    badgeText: string;
  };
  featureZoom: {
    caption: string;
    metricLabel: string;
    metricValue: string;
    outcomeLabel: string;
    tone?: "amber" | "emerald" | "slate";
  };
}

interface FeatureSpotlightReelProps {
  mode?: "merchant" | "current-state";
  steps: SpotlightStep[];
  uspPoints: string[];
  routeLabel: string;
  darkSurface?: boolean;
  stepDurationMs?: number;
  onStartTrial?: () => void;
  onEnlist?: () => void;
}

const ZOOM_IN_CLASSES: Record<SpotlightStep["zoomTarget"], string> = {
  center: "scale-[1.12] translate-x-0 translate-y-0",
  left: "scale-[1.13] translate-x-[2.5%] translate-y-[-1%]",
  right: "scale-[1.13] translate-x-[-2.5%] translate-y-[-1%]",
  top: "scale-[1.12] translate-x-0 translate-y-[2%]"
};

/**
 * Clean corporate editorial caricature of a shopfront merchant commanding & overlooking daily store actions.
 */
function MerchantCaricature({ speaking }: { speaking: boolean }) {
  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center sm:h-[72px] sm:w-[72px]">
      <svg
        viewBox="0 0 80 80"
        className="h-full w-full drop-shadow-md"
        role="img"
        aria-label="Shopfront merchant character"
      >
        <circle cx="40" cy="40" r="38" fill="#FAF6EE" stroke="#F59626" strokeWidth="2.5" />
        {/* Vest & Shirt Shoulders */}
        <path
          d="M16 70c3-13 12-19 24-19s21 6 24 19"
          fill="#1E3A5F"
        />
        {/* Crisp Shop Apron / Collar */}
        <path d="M31 51l9 13 9-13" fill="#FFFFFF" />
        <path d="M29 52l5 18h12l5-18" fill="#D97E0F" fillOpacity="0.88" />
        {/* Head & Neck */}
        <rect x="35" y="42" width="10" height="10" rx="4" fill="#E3B087" />
        <circle cx="40" cy="31" r="14" fill="#ECC09B" />
        {/* Hair */}
        <path
          d="M26 29c0-9 6-15 14-15s14 6 14 15c-2-5-7-7-14-7s-12 2-14 7Z"
          fill="#231D1E"
        />
        {/* Warm Expressive Eyes & Glasses */}
        <circle cx="35" cy="31" r="3.4" fill="none" stroke="#231D1E" strokeWidth="1.4" />
        <circle cx="45" cy="31" r="3.4" fill="none" stroke="#231D1E" strokeWidth="1.4" />
        <path d="M38.4 31h3.2" stroke="#231D1E" strokeWidth="1.3" />
        <circle cx="35" cy="31" r="1.1" fill="#231D1E" />
        <circle cx="45" cy="31" r="1.1" fill="#231D1E" />
        {/* Friendly Smile */}
        <path
          d="M35.5 37.2c2.5 2.4 6.5 2.4 9 0"
          fill="none"
          stroke="#6A341C"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Pointing Hand Gesturing Toward Shopfront Action */}
        <circle cx="62" cy="49" r="5" fill="#ECC09B" />
        <path
          d="M62 49l6-6"
          stroke="#ECC09B"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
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

export function FeatureSpotlightReel({
  mode = "merchant",
  steps,
  uspPoints,
  routeLabel,
  darkSurface = false,
  stepDurationMs = 5600,
  onStartTrial,
  onEnlist
}: FeatureSpotlightReelProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [zoomPhase, setZoomPhase] = useState<"zoom-in" | "zoom-out">("zoom-in");
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const timerRef = useRef<number | null>(null);

  const safeIdx = Math.min(activeIdx, Math.max(0, steps.length - 1));
  const current = steps[safeIdx];

  const firstStepId = steps[0]?.id ?? "";
  useEffect(() => {
    setActiveIdx(0);
    setPlaying(true);
  }, [firstStepId]);

  // Explicit Zoom-In then Zoom-Out rhythm per step so viewer sees focused action AND full context
  useEffect(() => {
    setZoomPhase("zoom-in");
    if (!playing) return;
    const halfTime = Math.floor(stepDurationMs * 0.52);
    const outTimer = window.setTimeout(() => {
      setZoomPhase("zoom-out");
    }, halfTime);
    return () => window.clearTimeout(outTimer);
  }, [safeIdx, playing, stepDurationMs, firstStepId]);

  const speakStep = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.96;
      utterance.pitch = 1.02;
      utterance.lang = "en-US";
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on restricted browsers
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
    speakStep(current.voiceOver);
  }, [voiceOn, current, speakStep]);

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

  const isZoomedIn = playing && zoomPhase === "zoom-in";

  const renderShowcaseStage = (isFullscreenModal = false) => (
    <div
      className={`overflow-hidden rounded-2xl border ${
        darkSurface
          ? "nc-neu-dark-card border-white/15 bg-[#141112] text-[#F3EFEA]"
          : "nc-neu-card border-[#CFC9BE] bg-[#F7F4EE] text-[#141213]"
      } ${isFullscreenModal ? "w-full max-w-6xl shadow-2xl" : ""}`}
    >
      {/* Top Minimal Control Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 sm:px-5 ${
          darkSurface ? "border-white/10 bg-[#1B1718]" : "border-[#DFDBD3] bg-[#EFECE5]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#1E8A5C]" />
          <span
            className={`truncate text-xs font-semibold ${
              darkSurface ? "text-[#F3EFEA]" : "text-[#141213]"
            }`}
          >
            {routeLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause showcase" : "Play showcase"}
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
              setPlaying(true);
            }}
            aria-label="Restart showcase"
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
            aria-label={isFullscreenModal ? "Close expanded view" : "Expand showcase"}
            className={`nc-transition inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
              darkSurface
                ? "border-white/15 bg-white/5 text-[#D8D2CA] hover:text-white"
                : "border-[#CFC9BE] bg-white text-[#504C4A] hover:text-[#141213]"
            }`}
          >
            {isFullscreenModal ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Visual Stage */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#161314] sm:aspect-[16/9]">
        {/* Grounded Real-World Photograph with Smooth Zoom-In & Zoom-Out */}
        {!imgFailed[current.photoSrc] ? (
          <img
            key={current.id}
            src={current.photoSrc}
            alt={current.photoAlt}
            width={1280}
            height={720}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed((prev) => ({ ...prev, [current.photoSrc]: true }))}
            className={`h-full w-full object-cover object-center transition-transform duration-[2500ms] ease-in-out ${
              isZoomedIn ? ZOOM_IN_CLASSES[current.zoomTarget] : "scale-100 translate-x-0 translate-y-0"
            }`}
          />
        ) : (
          <div className="h-full w-full bg-[#242021]" />
        )}

        {/* Balanced Natural Contrast Overlay */}
        <div
          className={`pointer-events-none absolute inset-0 ${
            mode === "merchant"
              ? "bg-gradient-to-t from-[#120F10]/90 via-[#120F10]/35 to-[#120F10]/15"
              : "bg-gradient-to-t from-[#120F10]/92 via-[#120F10]/25 to-transparent"
          }`}
        />

        {/* MODE A (MANAGE): Shopfront Merchant Theme Action Card (Not the Backend UI) with Zoom-In & Zoom-Out */}
        {mode === "merchant" && (
          <div className="relative z-10 flex h-full flex-col justify-between p-3.5 sm:p-5">
            {/* Top Centered Real Shopfront Theme Action Display */}
            <div className="flex items-start justify-between gap-3">
              <div
                className={`w-full max-w-[340px] origin-top-left rounded-2xl border border-[#DFD8CC] bg-[#FAF8F4]/96 p-3.5 text-[#141213] shadow-2xl transition-transform duration-[1400ms] ease-in-out sm:p-4 ${
                  isZoomedIn ? "scale-[1.04]" : "scale-[0.96]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#E5DFD3] pb-2">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#141213]">
                    <ShoppingBag className="h-3.5 w-3.5 text-[#9E5700]" />
                    <span>{current.shopfrontTheme?.storeName || "Dhaka Craft Shopfront"}</span>
                  </div>
                  <span className="text-[10.5px] font-semibold text-[#1E8A5C]">
                    {current.shopfrontTheme?.actionPill || current.featureZoom.outcomeLabel}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-semibold text-[#141213]">
                      {current.shopfrontTheme?.itemTitle || current.featureZoom.caption}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[#504C4A]">
                      {current.shopfrontTheme?.itemMeta || current.featureZoom.metricLabel}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono-num text-sm font-bold text-[#9E5700]">
                      {current.shopfrontTheme?.itemPrice || current.featureZoom.metricValue}
                    </div>
                    <div className="text-[10px] font-medium text-[#1E8A5C]">
                      {current.shopfrontTheme?.badgeText || current.featureZoom.outcomeLabel}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quiet Zoom State Indicator */}
              <div className="hidden rounded-lg border border-white/15 bg-[#141112]/75 px-2.5 py-1 text-[10.5px] font-medium text-[#EFECE5] backdrop-blur-sm sm:block">
                {isZoomedIn ? "Zoomed in · Live shop action" : "Full shop view"}
              </div>
            </div>

            {/* Bottom Merchant Caricature + Aligned Human Voice-Over Caption Bar */}
            <div className="mt-auto rounded-2xl border border-white/15 bg-[#141112]/90 p-3 text-white shadow-lg backdrop-blur-md sm:p-3.5">
              <div className="flex items-center gap-3 sm:gap-4">
                <MerchantCaricature speaking={voiceOn} />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F59626]">
                      Shopfront Merchant · {current.label}
                    </span>
                    <span className="text-[11px] text-[#CFC8C0]">
                      {current.diagramNodes.join(" → ")}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#F8F5F0] sm:text-sm">
                    &ldquo;{current.voiceOver}&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODE B (HOW IT WORKS): Realistic Current-State Flow Over Grounded Real Photography */}
        {mode === "current-state" && (
          <div className="relative z-10 flex h-full flex-col justify-end p-4 sm:p-6">
            <div className="max-w-[58ch]">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F59626]">
                Current Step · {current.stageTag || current.label}
              </div>
              <p className="font-display mt-1 text-base font-semibold leading-snug text-white drop-shadow sm:text-xl">
                {current.headline}
              </p>
              <p className="mt-1 text-xs text-[#E6E0D8] sm:text-sm">{current.uspLine}</p>
            </div>

            {/* Grounded Real-World Current-State Step Tracker */}
            <div className="mt-3.5 rounded-xl border border-white/15 bg-[#141112]/88 px-3 py-2.5 backdrop-blur-md sm:px-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {steps.map((s, idx) => {
                  const isPast = idx < safeIdx;
                  const isCurrent = idx === safeIdx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setActiveIdx(idx);
                        setPlaying(true);
                      }}
                      className={`nc-transition flex min-w-0 flex-1 items-center gap-1.5 rounded-lg px-2 py-1 text-left ${
                        isCurrent
                          ? "bg-white/12 text-white"
                          : isPast
                            ? "text-[#A7E3C6]"
                            : "text-[#9E9790] hover:text-[#E6E0D8]"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          isCurrent
                            ? "bg-[#F59626] text-[#141213]"
                            : isPast
                              ? "bg-[#1E8A5C] text-white"
                              : "border border-white/25 text-[#B5AEA7]"
                        }`}
                      >
                        {isPast ? <Check className="h-2.5 w-2.5" /> : idx + 1}
                      </span>
                      <span className="truncate text-[11px] font-medium">
                        {s.stageTag || s.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Slim Progress Line */}
      <div className={darkSurface ? "h-1 w-full bg-white/10" : "h-1 w-full bg-[#DFDBD3]"}>
        <div
          className="h-full bg-[#F59626] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Step Selector Strip */}
      <div
        className={`grid grid-cols-2 gap-1.5 p-2.5 sm:gap-2 sm:p-3 ${
          steps.length === 5 ? "sm:grid-cols-5" : "sm:grid-cols-4"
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
                setPlaying(true);
              }}
              className={`nc-transition flex flex-col rounded-xl px-3 py-2 text-left ${
                isCurrent
                  ? darkSurface
                    ? "bg-[#F59626] text-[#141213]"
                    : "bg-[#141213] text-[#F8F5F0]"
                  : darkSurface
                    ? "bg-white/[0.04] text-[#D8D2CA] hover:bg-white/[0.09]"
                    : "bg-white/75 text-[#4B4644] hover:bg-white hover:text-[#141213]"
              }`}
            >
              <span className="text-[11px] font-semibold leading-tight">{step.label}</span>
              <span
                className={`mt-0.5 truncate text-[10.5px] ${
                  isCurrent
                    ? darkSurface
                      ? "text-[#2A2422]"
                      : "text-[#D5CFC6]"
                    : darkSurface
                      ? "text-[#9E9790]"
                      : "text-[#6E6966]"
                }`}
              >
                {step.stageTag || step.diagramNodes[1]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-8">{renderShowcaseStage(false)}</div>

        <div
          className={`rounded-2xl border p-5 sm:p-6 lg:col-span-4 ${
            darkSurface
              ? "nc-neu-dark-card border-white/15 bg-[#181415] text-[#F3EFEA]"
              : "nc-neu-card border-[#CFC9BE] bg-[#F7F4EE] text-[#141213]"
          }`}
        >
          <p className="nc-eyebrow text-[#F59626]">What This Helps You Do</p>
          <h3
            className={`font-display mt-2 text-lg font-semibold leading-snug ${
              darkSurface ? "text-white" : "text-[#141213]"
            }`}
          >
            {current.label}
          </h3>
          <p className={`mt-2 text-sm leading-relaxed ${darkSurface ? "text-[#CFC8C0]" : "text-[#4B4644]"}`}>
            {current.uspLine}
          </p>

          <ul
            className={`mt-5 space-y-2.5 border-t pt-4 text-sm ${
              darkSurface ? "border-white/10 text-[#E6E0D8]" : "border-[#DFDBD3] text-[#2A2627]"
            }`}
          >
            {uspPoints.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          {(onStartTrial || onEnlist) && (
            <div className="mt-6 flex flex-col gap-2.5">
              {onEnlist && (
                <button
                  type="button"
                  onClick={onEnlist}
                  className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#141213]"
                >
                  <span>Enlist your business</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              {onStartTrial && (
                <button
                  type="button"
                  onClick={onStartTrial}
                  className={`nc-transition nc-btn-press inline-flex min-h-10 items-center justify-center rounded-xl border px-4 text-xs font-semibold ${
                    darkSurface
                      ? "border-white/20 text-[#F3EFEA] hover:bg-white/5"
                      : "nc-neu-btn border-[#CFC9BE] text-[#141213]"
                  }`}
                >
                  Start free trial
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={routeLabel}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120F10]/82 p-4 backdrop-blur-sm"
          onClick={() => setExpanded(false)}
        >
          <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            {renderShowcaseStage(true)}
          </div>
        </div>
      )}
    </>
  );
}
