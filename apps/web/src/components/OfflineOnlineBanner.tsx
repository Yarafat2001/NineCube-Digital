import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  Globe2,
  Info,
  Pause,
  Play,
  Store
} from "lucide-react";

interface OperatingScenario {
  id: string;
  context: string;
  outcome: string;
  detail: string;
  channel: string;
}

const OPERATING_SCENARIOS: OperatingScenario[] = [
  {
    id: "showroom-online",
    context: "Showroom & online",
    outcome: "One live stock count",
    detail: "Counter sales and online orders draw from the same inventory view.",
    channel: "Retail"
  },
  {
    id: "stock-delivery",
    context: "Stock & delivery",
    outcome: "Reserved on order",
    detail: "An order reserves stock and books courier pickup without re-typing.",
    channel: "Fulfilment"
  },
  {
    id: "trade-network",
    context: "Trade network",
    outcome: "Dealers reorder online",
    detail: "Wholesale buyers see current terms and place repeat orders directly.",
    channel: "Distribution"
  },
  {
    id: "cross-border",
    context: "Cross-border trade",
    outcome: "Payouts matched",
    detail: "Courier collections and bank deposits reconcile in one ledger.",
    channel: "Export"
  },
  {
    id: "owner-reporting",
    context: "Owner reporting",
    outcome: "Daily clarity",
    detail: "Sales, expenses and margins sit in one view in BDT and USD.",
    channel: "Management"
  }
];

function ScenarioCard({ item }: { item: OperatingScenario }) {
  return (
    <article className="nc-neu-card nc-neu-card-hover flex w-[285px] shrink-0 flex-col justify-between rounded-2xl px-4 py-3.5 sm:w-[315px]">
      <div>
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-[#141213]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59626]" aria-hidden="true" />
            <span className="truncate">{item.context}</span>
          </span>
          <span className="shrink-0 font-semibold text-[#9A5200]">{item.outcome}</span>
        </div>

        <p className="mt-2 text-[13px] leading-snug text-[#2A2627]">{item.detail}</p>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#ECE7DF] pt-2.5 text-[11px] text-[#5C5652]">
        <span className="truncate font-medium text-[#1F1B1C]">{item.channel}</span>
        <span className="shrink-0 text-[#7A746E]">Illustrative example</span>
      </div>
    </article>
  );
}

/**
 * Corporate Offline -> Online Executive Hero Banner
 * Paired with a lightweight, clearly labelled illustration ticker.
 */
export function OfflineOnlineBanner({
  onEnlist,
  onTrySandbox
}: {
  onEnlist: (planTier?: string, note?: string) => void;
  onTrySandbox: () => void;
}) {
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const [focusSide, setFocusSide] = useState<"both" | "showroom" | "online">("both");
  const [motionPaused, setMotionPaused] = useState(false);

  function markFailed(src: string) {
    setFailedImgs((prev) => ({ ...prev, [src]: true }));
  }

  return (
    <section
      aria-label="Offline to online showroom banner and operating scenarios"
      className="border-t border-[#D5D0C6] bg-[#ECE8E0] py-10 lg:py-12"
    >
      <div className="nc-container nc-gutter">
        {/* Executive Offline-to-Online Showcase Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-[#2F2A28] bg-gradient-to-b from-[#171314] to-[#110F10] text-[#F3EFEA] shadow-[0_20px_54px_rgba(20,17,18,0.20)]">
          {/* Architectural top gold hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[1px] bg-gradient-to-r from-transparent via-[#F59626]/65 to-transparent"
          />

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr_1fr]">
            {/* Left Panel: Offline Showroom (real shop photograph) */}
            <div
              onMouseEnter={() => setFocusSide("showroom")}
              onMouseLeave={() => setFocusSide("both")}
              onClick={() => setFocusSide((prev) => (prev === "showroom" ? "both" : "showroom"))}
              className="group relative min-h-[225px] cursor-pointer overflow-hidden lg:min-h-[410px]"
            >
              {!failedImgs["/images/story-boutique.jpg"] ? (
                <img
                  src="/images/story-boutique.jpg"
                  alt="Store associate assisting a customer inside a physical retail showroom"
                  width={1200}
                  height={900}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  onError={() => markFailed("/images/story-boutique.jpg")}
                  className={`nc-corp-drift-left absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
                    motionPaused ? "nc-motion-paused" : ""
                  } ${focusSide === "online" ? "opacity-65" : "opacity-100"}`}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#2A211B] to-[#141112]" />
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120F10]/92 via-[#120F10]/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#120F10]/20 lg:to-[#131011]" />

              <div
                className={`nc-transition absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] backdrop-blur-sm ${
                  focusSide === "showroom"
                    ? "border-[#F59626]/70 bg-[#141112]/90 text-[#F59626]"
                    : "border-white/20 bg-[#141112]/75 text-white"
                }`}
              >
                <Store className="h-3.5 w-3.5 text-[#F59626]" />
                <span>Offline Showroom</span>
              </div>

              <div className="absolute inset-x-5 bottom-5">
                <p className="font-display text-lg font-semibold text-white">Walk-in trust.</p>
                <p className="mt-1 text-xs text-white/80">
                  Personal service and counter billing.
                </p>
              </div>
            </div>

            {/* Center Panel: Refined Minimal Copy + Interactive Channel Sync */}
            <div className="relative z-10 flex flex-col justify-center px-5 py-7 sm:px-8 lg:px-8 lg:py-9">
              <p className="nc-eyebrow text-[#F59626]">Offline to online</p>

              <h2 className="font-display mt-2 text-2xl font-semibold leading-[1.14] tracking-tight text-white sm:text-[32px] [text-wrap:balance]">
                One organized system for sales, stock, teams, and profit.
              </h2>

              <p className="mt-2.5 max-w-[36ch] text-sm leading-relaxed text-[#D8D2CA]">
                Keep the showroom. Add the reach. One stock count, one team, clear daily profit across store and web.
              </p>

              {/* Restrained Corporate Sync Flow Bar */}
              <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                  <button
                    type="button"
                    onClick={() =>
                      setFocusSide((prev) => (prev === "showroom" ? "both" : "showroom"))
                    }
                    className={`nc-transition inline-flex items-center gap-1.5 whitespace-nowrap ${
                      focusSide === "showroom"
                        ? "font-semibold text-[#F59626]"
                        : "text-[#D8D2CA] hover:text-white"
                    }`}
                  >
                    <Store className="h-3.5 w-3.5 text-[#F59626]" />
                    <span>Showroom</span>
                  </button>

                  <div
                    aria-hidden="true"
                    className="relative mx-1.5 h-[2px] flex-1 overflow-hidden rounded-full bg-white/12"
                  >
                    <div
                      className={`nc-corp-sync-beam absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-[#F59626] to-transparent ${
                        motionPaused ? "nc-motion-paused" : ""
                      }`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setFocusSide((prev) => (prev === "online" ? "both" : "online"))}
                    className={`nc-transition inline-flex items-center gap-1.5 whitespace-nowrap ${
                      focusSide === "online"
                        ? "font-semibold text-[#F59626]"
                        : "text-[#D8D2CA] hover:text-white"
                    }`}
                  >
                    <span>Online Store</span>
                    <Globe2 className="h-3.5 w-3.5 text-[#F59626]" />
                  </button>
                </div>
              </div>

              <ul className="mt-4 space-y-2">
                {[
                  "One live stock count everywhere",
                  "Easy counter and online orders",
                  "Daily profit in BDT & USD"
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#F3EFEA]">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F59626]"
                      strokeWidth={2.25}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onEnlist(
                      "Professional",
                      "Interested in connecting our physical showroom and online store on NineCube Digital."
                    )
                  }
                  className="nc-neu-accent-dark nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-[#141213]"
                >
                  <span>Bring my shop online</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onTrySandbox}
                  className="nc-transition inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl border border-white/20 bg-white/[0.03] px-4 text-sm font-medium text-[#F3EFEA] hover:border-[#F59626]/70 hover:bg-white/[0.08]"
                >
                  <Globe2 className="h-4 w-4 text-[#F59626]" />
                  <span>Try live demo</span>
                </button>
              </div>
            </div>

            {/* Right Panel: Online Storefront (Authentic real-business storefront photography) */}
            <div
              onMouseEnter={() => setFocusSide("online")}
              onMouseLeave={() => setFocusSide("both")}
              onClick={() => setFocusSide((prev) => (prev === "online" ? "both" : "online"))}
              className="group relative min-h-[225px] cursor-pointer overflow-hidden lg:min-h-[410px]"
            >
              {!failedImgs["/images/sa-corp-commerce.jpg"] ? (
                <img
                  src="/images/sa-corp-commerce.jpg"
                  alt="Business owners reviewing their live online storefront catalog and orders on a laptop"
                  width={1200}
                  height={900}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  onError={() => markFailed("/images/sa-corp-commerce.jpg")}
                  className={`nc-corp-drift-right absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
                    motionPaused ? "nc-motion-paused" : ""
                  } ${focusSide === "showroom" ? "opacity-65" : "opacity-100"}`}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#14201D] to-[#141112]" />
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120F10]/92 via-[#120F10]/30 to-transparent lg:bg-gradient-to-l lg:from-transparent lg:via-[#120F10]/20 lg:to-[#131011]" />

              <div
                className={`nc-transition absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] backdrop-blur-sm ${
                  focusSide === "online"
                    ? "border-[#F59626]/70 bg-[#141112]/90 text-[#F59626]"
                    : "border-white/20 bg-[#141112]/75 text-white"
                }`}
              >
                <Globe2 className="h-3.5 w-3.5 text-[#F59626]" />
                <span>Online Storefront</span>
              </div>

              <div className="absolute inset-x-5 bottom-5">
                <p className="font-display text-lg font-semibold text-white">Wider reach.</p>
                <p className="mt-1 text-xs text-white/80">
                  Online orders and cross-border sales.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Light, clearly labelled illustrative scenario ticker */}
        <div className="mt-7">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Info className="h-4 w-4 text-[#9A5200]" strokeWidth={2.2} />
              <span className="font-semibold uppercase tracking-[0.12em] text-[#9A5200]">
                Illustrative operating scenarios
              </span>
              <span aria-hidden="true" className="text-[#A8A198]">
                ·
              </span>
              <span className="text-[#504C4A]">
                Example patterns, not client endorsements
              </span>
            </div>

            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              aria-pressed={motionPaused}
              className="nc-transition inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CFC9BE] bg-[#F6F3ED] px-3 py-1 text-[11px] font-semibold text-[#2A2627] hover:border-[#9A5200] hover:text-[#141213]"
            >
              {motionPaused ? (
                <>
                  <Play className="h-3 w-3 fill-current text-[#9A5200]" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3 text-[#504C4A]" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>

          <div
            className={`nc-ticker py-1 ${motionPaused ? "nc-ticker-paused" : ""}`}
            aria-label="Illustrative operating scenarios"
          >
            <div className="nc-ticker-track nc-ticker-track-slow">
              <div className="nc-ticker-group gap-4 pr-4">
                {OPERATING_SCENARIOS.map((story) => (
                  <ScenarioCard key={story.id} item={story} />
                ))}
              </div>
              <div className="nc-ticker-group gap-4 pr-4" aria-hidden="true">
                {OPERATING_SCENARIOS.map((story) => (
                  <ScenarioCard key={`${story.id}-dup`} item={story} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
