import React from "react";
import { BookOpen, Compass, MessageSquare } from "lucide-react";
import { useHeroMotion } from "./useHeroMotion";

const INSIGHT_SIGNALS = [
  { label: "Commerce", y: 180 },
  { label: "Technology", y: 250 },
  { label: "Operations", y: 320 }
];

const INSIGHT_PATHS = [
  "M202 180C246 180 266 218 308 238",
  "M202 250H308",
  "M202 320C246 320 266 282 308 262",
  "M392 250H550"
];

export function InsightsHeroVisual() {
  const { ref, motionActive } = useHeroMotion<HTMLDivElement>();

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Commerce, technology and operations signals converge into a clear perspective."
      data-guide-avoid
      className={`nc-insights-hero-visual relative mx-auto aspect-[1.25] w-full max-w-[680px] ${
        motionActive ? "nc-insights-hero-visual-active" : ""
      }`}
    >
      <svg
        viewBox="0 0 700 500"
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        {INSIGHT_PATHS.map((path) => (
          <g key={path}>
            <path d={path} className="nc-insights-flow-rail" />
            <path d={path} className="nc-insights-flow-trace" />
          </g>
        ))}
        <circle cx="350" cy="250" r="61" className="nc-insights-core-halo" />
        <circle cx="350" cy="250" r="44" className="nc-insights-core-ring" />
      </svg>

      {INSIGHT_SIGNALS.map(({ label, y }) => (
        <div
          key={label}
          className="absolute left-[5%] flex min-h-9 w-[27%] -translate-y-1/2 items-center gap-2 rounded-full border border-white/20 bg-[#1b1c18]/95 px-2.5 text-[clamp(9px,0.9vw,12px)] font-medium text-[#f3efea] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.8)] sm:px-3"
          style={{ top: `${(y / 500) * 100}%` }}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f6b23d]" />
          {label}
        </div>
      ))}

      <div className="absolute left-[50%] top-1/2 flex h-[24%] w-[28%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-2xl border border-white/20 bg-[#1b1c18]/95 text-center shadow-[0_16px_34px_-22px_rgba(0,0,0,0.7)]">
        <span className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#f6b23d]/35 bg-[#f6b23d]/10 text-[#f6b23d]">
          <BookOpen aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
        </span>
        <span className="text-[clamp(10px,0.95vw,14px)] font-semibold leading-tight text-white">
          Insight
        </span>
      </div>

      <div className="absolute left-[86%] top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap text-[clamp(9px,0.9vw,12px)] font-medium text-[#f6b23d]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#f6b23d]" />
        Perspective
      </div>
    </div>
  );
}

const ABOUT_DOMAINS = [
  { label: "Infrastructure", position: "left-[50%] top-[14%]" },
  { label: "Commerce", position: "left-[22%] top-[70%]" },
  { label: "Operations", position: "left-[78%] top-[70%]" }
];

const ABOUT_PATHS = [
  "M350 137C350 174 350 187 350 205",
  "M231 306C265 286 284 275 311 262",
  "M469 306C435 286 416 275 389 262"
];

export function AboutHeroVisual() {
  const { ref, motionActive } = useHeroMotion<HTMLDivElement>();

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Digital infrastructure, commerce and operations connect around a clearer way to run business."
      data-guide-avoid
      className={`nc-about-hero-visual relative mx-auto aspect-[1.25] w-full max-w-[680px] ${
        motionActive ? "nc-about-hero-visual-active" : ""
      }`}
    >
      <svg
        viewBox="0 0 700 500"
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="350" cy="250" r="160" className="nc-about-orbit-rail" />
        <circle cx="350" cy="250" r="124" className="nc-about-orbit-trace" />
        {ABOUT_PATHS.map((path) => (
          <g key={path}>
            <path d={path} className="nc-about-connection-rail" />
            <path d={path} className="nc-about-connection-trace" />
          </g>
        ))}
        <circle cx="350" cy="250" r="78" className="nc-about-core-halo" />
      </svg>

      {ABOUT_DOMAINS.map(({ label, position }) => (
        <div
          key={label}
          className={`absolute ${position} flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-[#1b1c18]/95 px-3 py-2 text-[clamp(9px,0.9vw,12px)] font-medium text-[#f3efea] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.8)]`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#f6b23d]" />
          {label}
        </div>
      ))}

      <div className="absolute left-1/2 top-1/2 flex h-[28%] w-[32%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-2xl border border-white/20 bg-[#1b1c18]/95 px-1 text-center shadow-[0_16px_34px_-22px_rgba(0,0,0,0.7)]">
        <span className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#f6b23d]/35 bg-[#f6b23d]/10 text-[#f6b23d]">
          <Compass aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
        </span>
        <span className="text-[clamp(10px,0.95vw,14px)] font-semibold leading-tight text-white">
          Business clarity
        </span>
      </div>
    </div>
  );
}

const CONTACT_INPUTS = [
  { label: "Context", y: 180 },
  { label: "Scope", y: 250 },
  { label: "Systems", y: 320 }
];

const CONTACT_PATHS = [
  "M202 180C246 180 266 218 308 238",
  "M202 250H308",
  "M202 320C246 320 266 282 308 262",
  "M392 250H550"
];

export function ContactHeroVisual() {
  const { ref, motionActive } = useHeroMotion<HTMLDivElement>();

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Business context, scope and systems align into a focused conversation."
      data-guide-avoid
      className={`nc-insights-hero-visual relative mx-auto aspect-[1.25] w-full max-w-[680px] ${
        motionActive ? "nc-insights-hero-visual-active" : ""
      }`}
    >
      <svg
        viewBox="0 0 700 500"
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="350" cy="250" r="154" className="nc-about-orbit-rail" />
        {CONTACT_PATHS.map((path) => (
          <g key={path}>
            <path d={path} className="nc-insights-flow-rail" />
            <path d={path} className="nc-insights-flow-trace" />
          </g>
        ))}
        <circle cx="350" cy="250" r="61" className="nc-insights-core-halo" />
        <circle cx="350" cy="250" r="44" className="nc-insights-core-ring" />
      </svg>

      {CONTACT_INPUTS.map(({ label, y }) => (
        <div
          key={label}
          className="absolute left-[5%] flex min-h-9 w-[27%] -translate-y-1/2 items-center gap-2 rounded-full border border-white/20 bg-[#1b1c18]/95 px-2.5 text-[clamp(9px,0.9vw,12px)] font-medium text-[#f3efea] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.8)] sm:px-3"
          style={{ top: `${(y / 500) * 100}%` }}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f6b23d]" />
          {label}
        </div>
      ))}

      <div className="absolute left-[50%] top-1/2 flex h-[24%] w-[28%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-2xl border border-white/20 bg-[#1b1c18]/95 text-center shadow-[0_16px_34px_-22px_rgba(0,0,0,0.7)]">
        <span className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#f6b23d]/35 bg-[#f6b23d]/10 text-[#f6b23d]">
          <MessageSquare aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
        </span>
        <span className="text-[clamp(10px,0.95vw,14px)] font-semibold leading-tight text-white">
          Conversation
        </span>
      </div>

      <div className="absolute left-[86%] top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap text-[clamp(9px,0.9vw,12px)] font-medium text-[#f6b23d]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#f6b23d]" />
        Next step
      </div>
    </div>
  );
}
