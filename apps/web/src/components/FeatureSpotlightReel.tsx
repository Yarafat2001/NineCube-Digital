import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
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
  featureZoom: {
    caption: string;
    metricLabel: string;
    metricValue: string;
    outcomeLabel: string;
    tone?: "amber" | "emerald" | "slate";
  };
}

interface FeatureSpotlightReelProps {
  steps: SpotlightStep[];
  uspPoints: string[];
  routeLabel: string;
  darkSurface?: boolean;
  stepDurationMs?: number;
  onStartTrial?: () => void;
  onEnlist?: () => void;
}

const ZOOM_TRANSFORM: Record<SpotlightStep["zoomTarget"], string> = {
  center: "scale-[1.11] translate-x-0 translate-y-0",
  left: "scale-[1.12] translate-x-[2.5%] translate-y-[-1%]",
  right: "scale-[1.12] translate-x-[-2.5%] translate-y-[-1%]",
  top: "scale-[1.11] translate-x-0 translate-y-[2%]"
};

export function FeatureSpotlightReel({
  steps,
  uspPoints,
  routeLabel,
  darkSurface = false,
  stepDurationMs = 5200,
  onStartTrial,
  onEnlist
}: FeatureSpotlightReelProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [zoomActive, setZoomActive] = useState(false);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const timerRef = useRef<number | null>(null);

  const safeIdx = Math.min(activeIdx, Math.max(0, steps.length - 1));
  const current = steps[safeIdx];

  // Reset to step 0 when step list identity changes (e.g. switching separate Manage pages)
  const firstStepId = steps[0]?.id ?? "";
  useEffect(() => {
    setActiveIdx(0);
    setPlaying(true);
  }, [firstStepId]);

  // Smooth zoom-in entrance on every step transition
  useEffect(() => {
    setZoomActive(false);
    const raf = window.requestAnimationFrame(() => {
      window.setTimeout(() => setZoomActive(true), 45);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [safeIdx, firstStepId]);

  // Voice narration synced to the active step (browser Web Speech API)
  const speakStep = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.98;
      utterance.pitch = 1;
      utterance.lang = "en-US";
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on restricted headless/sandbox browsers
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

  // Auto-advance timer when playing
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

  const toneBadgeColor =
    current.featureZoom.tone === "emerald"
      ? "text-[#1E8A5C]"
      : current.featureZoom.tone === "slate"
        ? "text-[#F59626]"
        : "text-[#F59626]";

  const renderShowcaseStage = (isFullscreenModal = false) => (
    <div
      className={`overflow-hidden rounded-2xl border ${
        darkSurface
          ? "nc-neu-dark-card border-white/15 bg-[#141112] text-[#F3EFEA]"
          : "nc-neu-card border-[#CFC9BE] bg-[#F7F4EE] text-[#141213]"
      } ${isFullscreenModal ? "w-full max-w-6xl shadow-2xl" : ""}`}
    >
      {/* Top Minimal Control Strip — Zero Clutter */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 sm:px-5 ${
          darkSurface ? "border-white/10 bg-[#1B1718]" : "border-[#DFDBD3] bg-[#EFECE5]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#F59626]" />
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

      {/* Main Dynamic Zoom-In + Diagrammatic Feature Stage */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#141112] sm:aspect-[16/9]">
        {/* Human & Corporate Business Photography with Controlled Transform Zoom */}
        {!imgFailed[current.photoSrc] ? (
          <img
            key={current.id}
            src={current.photoSrc}
            alt={current.photoAlt}
            width={1408}
            height={768}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed((prev) => ({ ...prev, [current.photoSrc]: true }))}
            className={`h-full w-full object-cover object-center transition-transform duration-[4500ms] ease-out ${
              zoomActive && playing ? ZOOM_TRANSFORM[current.zoomTarget] : "scale-100 translate-x-0 translate-y-0"
            }`}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#231F20] to-[#3A2E21]" />
        )}

        {/* Executive Gradient Scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100D0E]/95 via-[#120F10]/55 to-[#120F10]/20" />

        {/* Subtle Architectural Connector Arc */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 450"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
          preserveAspectRatio="none"
        >
          <path
            d="M 90 120 Q 400 35 710 155"
            fill="none"
            stroke="#F59626"
            strokeWidth="1.2"
            strokeDasharray="6 6"
          />
          <circle cx="90" cy="120" r="3.5" fill="#F59626" />
          <circle cx="710" cy="155" r="3.5" fill="#F59626" />
        </svg>

        {/* Focused Zoom-In Specific Feature Callout (Replaces Full Cluttered Screen Dumps) */}
        <div className="absolute inset-x-4 top-4 z-10 flex items-start justify-between gap-3 sm:inset-x-6 sm:top-6">
          <div
            className={`max-w-[330px] rounded-xl border border-white/15 bg-[#141112]/88 p-3.5 text-white shadow-xl backdrop-blur-md transition-all duration-700 ${
              zoomActive ? "scale-100 opacity-100" : "scale-95 opacity-80"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F59626]">
                {current.stageTag || current.label}
              </span>
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1E8A5C]" />
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-white/10 pt-2">
              <span className="text-xs text-[#CFC8C0]">{current.featureZoom.metricLabel}</span>
              <span className={`font-mono-num text-base font-semibold ${toneBadgeColor}`}>
                {current.featureZoom.metricValue}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-[#E6E0D8]">
              <span>{current.featureZoom.caption}</span>
              <span className="shrink-0 font-semibold text-[#1E8A5C]">
                {current.featureZoom.outcomeLabel}
              </span>
            </div>
          </div>

          {voiceOn && (
            <div className="hidden items-center gap-1.5 rounded-lg border border-[#F59626]/40 bg-[#141112]/85 px-2.5 py-1.5 text-[11px] font-medium text-[#F59626] backdrop-blur-md sm:inline-flex">
              <Volume2 className="h-3.5 w-3.5" />
              <span>Voice guide active</span>
            </div>
          )}
        </div>

        {/* Bottom Dynamic Diagrammatic Flow + Crisp Non-Technical Headline */}
        <div className="absolute inset-x-4 bottom-4 z-10 sm:inset-x-6 sm:bottom-5">
          <p className="font-display max-w-[52ch] text-base font-semibold leading-snug text-white drop-shadow sm:text-lg">
            {current.headline}
          </p>
          <p className="mt-1 max-w-[56ch] text-xs text-[#D8D2CA] sm:text-sm">
            {current.uspLine}
          </p>

          {/* 3-Node Animated Operational Diagram */}
          <div className="mt-3 rounded-xl border border-white/15 bg-[#141112]/88 px-3 py-2.5 backdrop-blur-md sm:px-4">
            <div className="flex items-center justify-between gap-2">
              {current.diagramNodes.map((node, i) => (
                <React.Fragment key={node}>
                  <div className="flex min-w-0 items-center gap-2 rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1.5">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        i === 1 ? "bg-[#F59626]" : i === 2 ? "bg-[#1E8A5C]" : "bg-[#E6E0D8]"
                      }`}
                    />
                    <span className="truncate text-[11px] font-medium text-[#F3EFEA] sm:text-xs">
                      {node}
                    </span>
                  </div>
                  {i < current.diagramNodes.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="relative h-[2px] min-w-[16px] flex-1 overflow-hidden rounded-full bg-white/15"
                    >
                      <div
                        className={`nc-corp-sync-beam absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#F59626] to-transparent ${
                          playing ? "" : "nc-motion-paused"
                        }`}
                      />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Slim Stage Progress Bar */}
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
        } ${
          darkSurface ? "bg-[#181415]" : "bg-[#F3EFE8]"
        }`}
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
        {/* Main Zoom-in Video/Diagram Stage */}
        <div className="lg:col-span-8">{renderShowcaseStage(false)}</div>

        {/* Concise Non-Technical USP Column */}
        <div
          className={`rounded-2xl border p-5 sm:p-6 lg:col-span-4 ${
            darkSurface
              ? "nc-neu-dark-card border-white/15 bg-[#181415] text-[#F3EFEA]"
              : "nc-neu-card border-[#CFC9BE] bg-[#F7F4EE] text-[#141213]"
          }`}
        >
          <p className="nc-eyebrow text-[#F59626]">Key Business Outcomes</p>
          <h3
            className={`font-display mt-2 text-lg font-semibold leading-snug ${
              darkSurface ? "text-white" : "text-[#141213]"
            }`}
          >
            {current.label}
          </h3>
          <p className={`mt-2 text-sm leading-relaxed ${darkSurface ? "text-[#CFC8C0]" : "text-[#4B4644]"}`}>
            {current.voiceOver}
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

      {/* Expanded Cinema View Modal */}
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
