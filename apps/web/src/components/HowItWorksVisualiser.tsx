import React, { useState } from "react";
import { CheckCircle2, Compass, Layers, RefreshCw, Rocket } from "lucide-react";

interface StagePopupInfo {
  id: string;
  num: string;
  title: string;
  desc: string;
  outcome: string;
  points: string[];
}

const STAGES: StagePopupInfo[] = [
  {
    id: "assess",
    num: "01",
    title: "Assess",
    desc: "We explore your business model, customer journey, existing systems, operational gaps and priorities.",
    outcome: "Clear baseline & starting scope",
    points: [
      "Review showroom, social & web order flow",
      "Spot manual stock & courier bottlenecks",
      "Agree on first high-impact priorities"
    ]
  },
  {
    id: "architect",
    num: "02",
    title: "Architect",
    desc: "We define the right solution, scope, technology approach, integrations and implementation plan.",
    outcome: "Practical system blueprint",
    points: [
      "Structure catalogue, pricing & stock rules",
      "Map bKash, Nagad, SSLCommerz & courier sync",
      "Plan rollout without disrupting daily sales"
    ]
  },
  {
    id: "implement",
    num: "03",
    title: "Implement",
    desc: "We design, develop, configure and connect the required digital capabilities.",
    outcome: "Live connected storefront & workspace",
    points: [
      "Build storefront & order workflows",
      "Connect shared inventory & courier dispatch",
      "Train your team on daily operations"
    ]
  },
  {
    id: "optimize",
    num: "04",
    title: "Optimize",
    desc: "We review performance, address friction and identify the next improvements.",
    outcome: "Clear margins & steady growth",
    points: [
      "Track order accuracy & delivery speed",
      "Reconcile COD & payment settlements",
      "Refine workflows as volume grows"
    ]
  }
];

function StageIcon({ id, active }: { id: string; active: boolean }) {
  const cls = `h-4 w-4 ${active ? "text-[#141213]" : "text-[#9A5200]"}`;
  switch (id) {
    case "assess":
      return <Compass className={cls} strokeWidth={1.75} />;
    case "architect":
      return <Layers className={cls} strokeWidth={1.75} />;
    case "implement":
      return <Rocket className={cls} strokeWidth={1.75} />;
    default:
      return <RefreshCw className={cls} strokeWidth={1.75} />;
  }
}

export function HowItWorksVisualiser() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const activeIdx = hoveredIdx !== null ? hoveredIdx : selectedIdx;
  const progress = ((activeIdx + 1) / STAGES.length) * 100;

  return (
    <div className="mt-10">
      {/* Hairline Progress Rail */}
      <div className="relative h-px w-full bg-[#dedbd2]">
        <div
          className="nc-stage-beam absolute inset-y-0 left-0 bg-[#f59e0b]"
          style={{ width: `${progress}%` }}
          aria-hidden="true"
        />
      </div>

      {/* 4 Clean Stage Cards with Hover/Focus Popup */}
      <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage, idx) => {
          const isActive = idx === activeIdx;
          const isPopupOpen = hoveredIdx === idx;
          const alignRight = idx >= 2 ? "lg:right-0 lg:left-auto" : "lg:left-0";

          return (
            <li
              key={stage.id}
              className="relative"
              onMouseEnter={() => {
                setHoveredIdx(idx);
                setSelectedIdx(idx);
              }}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <article
                tabIndex={0}
                aria-current={isActive ? "step" : undefined}
                onFocus={() => {
                  setHoveredIdx(idx);
                  setSelectedIdx(idx);
                }}
                onBlur={() => setHoveredIdx(null)}
                onClick={() => setSelectedIdx(idx)}
                className={`nc-stage-card group flex h-full cursor-pointer flex-col rounded-xl border px-5 pb-6 pt-4 outline-none ${
                  isActive ? "nc-stage-card-active" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-200 ${
                      isActive ? "bg-[#f59e0b]" : "bg-[#f0ece3]"
                    }`}
                  >
                    <StageIcon id={stage.id} active={isActive} />
                  </span>
                  <span className="font-mono-num text-[11px] font-medium tracking-[0.06em] text-[#9A5200]">
                    STAGE {stage.num}
                  </span>
                </div>

                <h3 className="mt-5 mb-2 text-[20px] font-semibold leading-tight tracking-[-0.02em] text-[#141213]">
                  {stage.title}
                </h3>
                <p className="text-[13.5px] leading-[1.6] text-[#5C5751]">{stage.desc}</p>

                <div className="mt-auto pt-4 text-[11px] font-medium text-[#9A5200]">
                  Hover for details
                </div>
              </article>

              {/* Simple Hover Popup Card */}
              {isPopupOpen && (
                <div
                  role="tooltip"
                  className={`nc-fade-swap absolute top-[calc(100%+8px)] z-30 w-full min-w-[260px] rounded-xl border border-[#3B3934] bg-[#242520] p-4 text-white shadow-[0_18px_40px_rgba(20,17,18,0.28)] sm:w-[300px] ${alignRight}`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                    <span className="text-xs font-semibold text-white">
                      {stage.num}. {stage.title}
                    </span>
                    <span className="rounded-md bg-[#f59e0b]/15 px-2 py-0.5 text-[10px] font-semibold text-[#f6b23d]">
                      {stage.outcome}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {stage.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-xs text-[#e5e1d8]">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f59e0b]"
                          strokeWidth={1.75}
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
