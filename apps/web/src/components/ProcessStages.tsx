import React, { useEffect, useState } from "react";

const STAGES = [
  {
    title: "Assess",
    desc: "We explore your business model, customer journey, existing systems, operational gaps and priorities."
  },
  {
    title: "Architect",
    desc: "We define the right solution, scope, technology approach, integrations and implementation plan."
  },
  {
    title: "Implement",
    desc: "We design, develop, configure and connect the required digital capabilities."
  },
  {
    title: "Optimize",
    desc: "We review performance, address friction and identify the next improvements."
  }
];

/**
 * Four-stage delivery track.
 *
 * A single hairline carries an amber progress segment that follows the active
 * stage; stages gently step forward in sequence and pause whenever the
 * pointer or keyboard interacts with a card.
 */
export function ProcessStages() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % STAGES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [paused]);

  const progress = ((active + 1) / STAGES.length) * 100;

  return (
    <div
      className="mt-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="relative h-px w-full bg-[#dedbd2]">
        <div
          className="nc-stage-beam absolute inset-y-0 left-0 bg-[#f59e0b]"
          style={{ width: `${progress}%` }}
          aria-hidden="true"
        />
      </div>

      <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage, idx) => {
          const isActive = idx === active;
          const isCompleted = idx < active;
          return (
            <li key={stage.title}>
              <article
                tabIndex={0}
                aria-current={isActive ? "step" : undefined}
                onMouseEnter={() => setActive(idx)}
                onFocus={() => setActive(idx)}
                onClick={() => setActive(idx)}
                className={`nc-stage-card group flex h-full cursor-pointer flex-col rounded-xl border px-5 pb-6 pt-4 outline-none ${
                  isActive ? "nc-stage-card-active" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full transition-colors duration-200 ${
                      isActive
                        ? "bg-[#f59e0b]"
                        : isCompleted
                          ? "bg-[#d99b38]"
                          : "bg-[#e9c88c]"
                    }`}
                  />
                  <span className="font-mono-num text-[11px] font-medium tracking-[0.06em] text-[#9A5200]">
                    STAGE {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="font-display mb-2 mt-5 text-[21px] font-semibold leading-tight tracking-[-0.02em] text-[#191715]">
                  {stage.title}
                </h3>
                <p className="text-[13.5px] leading-[1.6] text-[#5C5751]">
                  {stage.desc}
                </p>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
