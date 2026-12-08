import React, { useState } from "react";
import { Check } from "lucide-react";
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

  return (
    <>
      <section id="plans" className="border-t border-[#CFC9BE] bg-[#F4F2ED] nc-section">
        <div className="nc-container nc-gutter">
          <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-[54ch]">
              <p className="nc-eyebrow text-[#9E5700]">{copy.plans.eyebrow}</p>
              <h1 className="font-display nc-h2 mt-2 text-[#141213]">
                {copy.plans.title}
              </h1>
              <p className="nc-body mt-2 text-[#504C4A]">
                {copy.plans.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Monthly / Yearly Toggle */}
              <div className="nc-neu-inset inline-flex rounded-xl p-1" role="group" aria-label="Billing cycle">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={`nc-text-xs min-h-9 whitespace-nowrap rounded-lg px-3.5 font-semibold transition-all ${
                    billingCycle === "monthly" ? "nc-neu-card text-[#141213]" : "text-[#504C4A]"
                  }`}
                >
                  {copy.plans.monthlyLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("yearly")}
                  className={`nc-text-xs min-h-9 whitespace-nowrap rounded-lg px-3.5 font-semibold transition-all ${
                    billingCycle === "yearly" ? "nc-neu-card text-[#141213]" : "text-[#504C4A]"
                  }`}
                >
                  {copy.plans.yearlyLabel}
                </button>
              </div>

              {/* BDT / USD Toggle */}
              <div className="nc-neu-inset inline-flex rounded-xl p-1" role="group" aria-label="Plan currency">
                {ACTIVE_CURRENCIES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`font-mono-num nc-text-xs min-h-9 whitespace-nowrap rounded-lg px-3 font-semibold transition-all ${
                      currency === code ? "nc-neu-card text-[#141213]" : "text-[#504C4A] hover:text-[#141213]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>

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
