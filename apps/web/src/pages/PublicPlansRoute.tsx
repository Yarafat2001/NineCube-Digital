import React, { useState } from "react";
import { Check, Package, Store, Users } from "lucide-react";
import { ACTIVE_CURRENCIES, formatMoney } from "../lib/api";
import { BundledTier, CatalogModule } from "../lib/solutionsCatalog";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";
import { BusinessFitSelector } from "../components/BusinessFitSelector";
import { ModuleServicePreviewModal, PlanBuyModal } from "../components/CatalogModals";

export function PublicPlansRoute({
  onNavigateSolutions,
  onTrySandbox,
  onGoSignUp,
  onEnlist,
  onToast
}: {
  onNavigateSolutions: (tab?: "saas" | "custom") => void;
  onTrySandbox: () => void;
  onGoSignUp: () => void;
  onEnlist: (planTier?: string, note?: string) => void;
  onToast: (msg: string) => void;
}) {
  const {
    saasModules,
    scopedServices,
    planTiers,
    copy,
    currency,
    setCurrency,
    billingCycle,
    setBillingCycle,
    getTierMonthlyPrice,
    getTierTotalPrice
  } = useServiceConfiguration();

  const [buyTier, setBuyTier] = useState<BundledTier | null>(null);
  const [previewService, setPreviewService] = useState<CatalogModule | null>(null);
  const comparisonMetrics = [
    { label: "Stores", Icon: Store },
    { label: "Items", Icon: Package },
    { label: "Staff seats", Icon: Users }
  ];

  return (
    <>
      <section className="relative min-h-[min(680px,calc(100svh-76px))] overflow-hidden bg-[#242520] text-white">
        <img
          src="/images/bangladesh-urban-skyline.jpg"
          alt=""
          aria-hidden="true"
          className="nc-plans-photo-drift pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_35%] opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#191A16]/86 via-[#22231F]/66 to-[#22231F]/40"
        />
        <div className="relative z-10 mx-auto grid min-h-[min(680px,calc(100svh-76px))] w-full max-w-[1840px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(360px,1.05fr)] lg:gap-8 lg:px-12 lg:py-14 xl:px-16">
          <div className="nc-fade-swap max-w-[760px]">
            <p className="text-xs font-semibold tracking-[0.04em] text-[#f6b23d]">
              {copy.plans.eyebrow}
            </p>
            <h1 className="font-display nc-prototype-inner-title text-white">
              {copy.plans.title}
            </h1>
            <p className="nc-lead max-w-[620px] text-[#d5d4cb]">
              {copy.plans.subtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label="Plan capacity comparison and pricing options"
            data-guide-avoid
            className="mx-auto w-full max-w-[560px] rounded-2xl border border-white/65 bg-[#F8F5F0]/95 p-4 text-[#141213] shadow-[0_24px_64px_-32px_rgba(0,0,0,0.7)] sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4ded2] pb-3">
              <span className="text-[11px] font-semibold tracking-[0.04em] text-[#504C4A]">
                Plan capacity
              </span>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <div
                  className="inline-flex rounded-xl border border-[#d8d1c5] bg-[#eee9e0] p-1"
                  role="group"
                  aria-label="Billing cycle"
                >
                  <button
                    type="button"
                    onClick={() => setBillingCycle("monthly")}
                    className={`nc-text-xs min-h-8 whitespace-nowrap rounded-lg px-2.5 font-semibold transition-colors ${
                      billingCycle === "monthly"
                        ? "bg-[#f5b33f] text-[#141213]"
                        : "text-[#504C4A] hover:text-[#141213]"
                    }`}
                  >
                    {copy.plans.monthlyLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle("yearly")}
                    className={`nc-text-xs min-h-8 whitespace-nowrap rounded-lg px-2.5 font-semibold transition-colors ${
                      billingCycle === "yearly"
                        ? "bg-[#f5b33f] text-[#141213]"
                        : "text-[#504C4A] hover:text-[#141213]"
                    }`}
                  >
                    {copy.plans.yearlyLabel}
                  </button>
                </div>
                <div
                  className="inline-flex rounded-xl border border-[#d8d1c5] bg-[#eee9e0] p-1"
                  role="group"
                  aria-label="Plan currency"
                >
                  {ACTIVE_CURRENCIES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`font-mono-num nc-text-xs min-h-8 whitespace-nowrap rounded-lg px-2.5 font-semibold transition-colors ${
                        currency === code
                          ? "bg-[#f5b33f] text-[#141213]"
                          : "text-[#504C4A] hover:text-[#141213]"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div aria-hidden="true">
              <div className="mt-3 grid grid-cols-[72px_minmax(0,1fr)] items-end gap-x-3 border-b border-[#e4ded2] pb-3">
                <span />
                <div
                  className="grid gap-1 text-center text-[clamp(9px,0.8vw,11px)] font-semibold leading-tight text-[#504C4A]"
                  style={{ gridTemplateColumns: `repeat(${Math.max(1, planTiers.length)}, minmax(0, 1fr))` }}
                >
                  {planTiers.map((tier) => (
                    <span key={tier.id} title={tier.name} className="break-words">
                      {tier.id === "Professional" ? "Pro" : tier.name}
                    </span>
                  ))}
                </div>
              </div>

              {comparisonMetrics.map(({ label, Icon }, metricIndex) => (
                <div
                  key={label}
                  className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-x-3 border-b border-[#e4ded2] py-3 last:border-0 last:pb-1"
                >
                  <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#504C4A] sm:text-xs">
                    <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#9E5700]" strokeWidth={1.8} />
                    {label}
                  </span>
                  <div
                    className="grid items-center gap-1"
                    style={{ gridTemplateColumns: `repeat(${Math.max(1, planTiers.length)}, minmax(0, 1fr))` }}
                  >
                    {planTiers.map((tier, tierIndex) => (
                      <span key={tier.id} className="flex justify-center gap-1">
                        {planTiers.map((markerTier, markerIndex) => (
                          <span
                            key={markerTier.id}
                            className={`h-1.5 w-1.5 rounded-full ${
                              markerIndex <= tierIndex ? "bg-[#E3A833]" : "bg-[#d6d1c9]"
                            } ${markerIndex <= tierIndex ? "nc-plan-capacity-marker" : ""}`}
                            style={
                              markerIndex <= tierIndex
                                ? { animationDelay: `${metricIndex * 180 + tierIndex * 100 + markerIndex * 45}ms` }
                                : undefined
                            }
                          />
                        ))}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <a
          href="https://unsplash.com/photos/ly8fl2H-q_E"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Bangladesh urban skyline photograph by Towfiqu barbhuiya on Unsplash"
          className="absolute bottom-3 left-4 z-20 rounded-md bg-black/45 px-2.5 py-1 text-[10px] font-medium text-white/90 underline decoration-white/40 underline-offset-2 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f6b23d]"
        >
          Photo: Towfiqu barbhuiya · Unsplash
        </a>
      </section>

      <section id="plans" className="border-t border-[#dedbd2] bg-[#f4f1e9] nc-section">
        <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {planTiers.map((tier) => {
              const featured = tier.id === "Professional";
              const displayPrice = getTierMonthlyPrice(tier, billingCycle);
              const totalYearly = getTierTotalPrice(tier, billingCycle);
              const hasFreeTrial = tier.id !== "Enterprise";
              return (
                <article
                  key={tier.id}
                  className={`nc-card-pad flex flex-col justify-between rounded-2xl ${
                    featured ? "nc-neu-card-featured nc-neu-card-hover" : "nc-neu-card nc-neu-card-hover"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display nc-card-title text-[#141213]">{tier.name}</h2>
                      {featured && (
                        <span className="nc-eyebrow text-[#9E5700]">
                          {copy.plans.recommendedBadge}
                        </span>
                      )}
                    </div>
                    <p className="nc-text-xs mt-1 text-[#6E6966]">{tier.tagline}</p>

                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="font-mono-num text-[clamp(1.375rem,1.1rem+0.9vw,1.75rem)] font-semibold tracking-[-0.02em] text-[#141213]">
                        {formatMoney(displayPrice, currency)}
                      </span>
                      <span className="nc-text-xs text-[#6E6966]">/month</span>
                    </div>
                    {billingCycle === "yearly" && (
                      <div className="nc-text-xs mt-0.5 font-medium text-[#1E8A5C]">
                        Billed {formatMoney(totalYearly, currency)}/year
                      </div>
                    )}

                    <p className="nc-text-xs mt-2 border-b border-[#E0DCD4] pb-3.5 text-[#504C4A] md:min-h-[40px]">
                      {tier.limits}
                    </p>

                    <ul className="nc-text-sm mt-4 space-y-2.5 text-[#2A2627]">
                      {tier.includes.map((inc) => (
                        <li key={inc} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" strokeWidth={2} />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 space-y-2">
                    <button
                      type="button"
                      onClick={() => setBuyTier(tier)}
                      className={`nc-transition nc-btn-press nc-text-sm min-h-11 w-full rounded-xl font-semibold ${
                        featured ? "nc-neu-accent text-[#141213]" : "bg-[#141213] text-[#F8F5F0] hover:bg-[#272224]"
                      }`}
                    >
                      {copy.plans.buyNowLabel}
                    </button>

                    {hasFreeTrial ? (
                      <button
                        type="button"
                        onClick={onTrySandbox}
                        className="nc-neu-btn nc-transition nc-text-xs min-h-10 w-full rounded-xl font-semibold text-[#141213]"
                      >
                        {copy.plans.freeTrialLabel}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEnlist("Enterprise", "Requesting Enterprise custom scoping.")}
                        className="nc-neu-btn nc-transition nc-text-xs min-h-10 w-full rounded-xl font-semibold text-[#141213]"
                      >
                        {copy.plans.customScopeLabel}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Interactive Business Fit Selector */}
          <BusinessFitSelector
            onBuyTier={(tier) => setBuyTier(tier)}
            onPreviewService={(service) => setPreviewService(service)}
            onEnlist={onEnlist}
            onTrySandbox={onTrySandbox}
          />

          {/* Bridge CTA to Solutions Route */}
          <div className="nc-neu-card mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
            <div>
              <div className="nc-eyebrow text-[#9E5700]">{copy.plans.bridgeEyebrow}</div>
              <h3 className="font-display nc-card-title mt-1 text-[#141213]">
                {copy.plans.bridgeTitle}
              </h3>
              <p className="nc-text-sm mt-1 text-[#504C4A]">
                {copy.plans.bridgeSubtitleTemplate(saasModules.length, scopedServices.length)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigateSolutions("saas")}
                className="nc-neu-btn nc-transition nc-text-xs min-h-11 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213]"
              >
                {copy.solutions.modulesTabLabel(saasModules.length)}
              </button>
              <button
                type="button"
                onClick={() => onNavigateSolutions("custom")}
                className="nc-neu-accent nc-transition nc-text-xs min-h-11 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213]"
              >
                {copy.solutions.servicesTabLabel(scopedServices.length)}
              </button>
            </div>
          </div>
        </div>
      </section>

      <PlanBuyModal
        tier={buyTier}
        onClose={() => setBuyTier(null)}
        onGoSignUp={onGoSignUp}
        onToast={onToast}
      />

      <ModuleServicePreviewModal
        item={previewService}
        mode="custom"
        onClose={() => setPreviewService(null)}
        onTrySandbox={onTrySandbox}
        onEnlist={onEnlist}
      />
    </>
  );
}
