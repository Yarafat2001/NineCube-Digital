import React, { useMemo, useState } from "react";
import { Check, RotateCcw, Sparkles } from "lucide-react";
import { formatMoney } from "../lib/api";
import { BundledTier, CatalogModule } from "../lib/solutionsCatalog";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";

export type BusinessModelType = "retail" | "wholesale" | "services";
export type TeamSizeType = "small" | "growing" | "multi-dept";
export type GrowthStageType = "launching" | "expanding" | "scaling";

interface RadioOption<T extends string> {
  id: T;
  label: string;
  hint: string;
}

const BUSINESS_MODEL_OPTIONS: RadioOption<BusinessModelType>[] = [
  {
    id: "retail",
    label: "Retail & Online Store",
    hint: "Direct shoppers, daily parcel dispatch, and product stock"
  },
  {
    id: "wholesale",
    label: "Wholesale & Manufacturing",
    hint: "Bulk buyer orders, repeat trade accounts, and regional supply"
  },
  {
    id: "services",
    label: "Service & Custom Work",
    hint: "Client enquiries, project milestones, and team delivery"
  }
];

const TEAM_SIZE_OPTIONS: RadioOption<TeamSizeType>[] = [
  {
    id: "small",
    label: "1–5 people",
    hint: "Lean founding team handling sales and operations together"
  },
  {
    id: "growing",
    label: "6–20 people",
    hint: "Dedicated sales, warehouse, support, and accounts staff"
  },
  {
    id: "multi-dept",
    label: "21+ across departments",
    hint: "Multi-team or multi-branch operation needing clear budgets"
  }
];

const GROWTH_STAGE_OPTIONS: RadioOption<GrowthStageType>[] = [
  {
    id: "launching",
    label: "Just Launching",
    hint: "Getting your storefront, invoicing, and stock online fast"
  },
  {
    id: "expanding",
    label: "Growing Multi-Channel",
    hint: "Unifying website orders, social sales, and courier updates"
  },
  {
    id: "scaling",
    label: "Scaling & Multi-Branch",
    hint: "Tight margin tracking, custom workflows, and regional trade"
  }
];

interface FitComputation {
  tier: BundledTier;
  modules: CatalogModule[];
  service: CatalogModule | null;
  serviceFallbackName: string;
  rationale: string;
}

export interface BusinessFitSelectorProps {
  onBuyTier?: (tier: BundledTier) => void;
  onPreviewService?: (service: CatalogModule) => void;
  onEnlist?: (planTier?: string, note?: string) => void;
  onTrySandbox?: () => void;
}

export function BusinessFitSelector({
  onBuyTier,
  onPreviewService,
  onEnlist,
  onTrySandbox
}: BusinessFitSelectorProps) {
  const {
    planTiers,
    saasModules,
    scopedServices,
    currency,
    billingCycle,
    getTierMonthlyPrice,
    getTierTotalPrice
  } = useServiceConfiguration();

  const [businessModel, setBusinessModel] = useState<BusinessModelType>("retail");
  const [teamSize, setTeamSize] = useState<TeamSizeType>("growing");
  const [growthStage, setGrowthStage] = useState<GrowthStageType>("expanding");

  const recommendation = useMemo<FitComputation>(() => {
    // Determine recommended plan tier from business model, team size, and growth stage
    let targetTierId: "Starter" | "Growth" | "Professional" | "Enterprise" = "Growth";

    if (
      (growthStage === "scaling" && (teamSize === "multi-dept" || businessModel === "wholesale")) ||
      (teamSize === "multi-dept" && businessModel === "wholesale")
    ) {
      targetTierId = "Enterprise";
    } else if (
      growthStage === "scaling" ||
      teamSize === "multi-dept" ||
      (businessModel === "wholesale" && growthStage === "expanding")
    ) {
      targetTierId = "Professional";
    } else if (
      growthStage === "launching" &&
      teamSize === "small" &&
      businessModel !== "wholesale"
    ) {
      targetTierId = "Starter";
    } else {
      targetTierId = "Growth";
    }

    const tier =
      planTiers.find((t) => t.id === targetTierId) ||
      planTiers[1] ||
      planTiers[0];

    // Pick 3 core software modules tailored to business model and tier
    const moduleIdsByModel: Record<BusinessModelType, string[]> = {
      retail:
        targetTierId === "Starter"
          ? ["store", "inventory", "orders"]
          : ["store", "inventory", "reports"],
      wholesale:
        targetTierId === "Growth"
          ? ["orders", "inventory", "crm"]
          : ["orders", "inventory", "reports"],
      services:
        targetTierId === "Starter"
          ? ["website", "crm", "businesscore"]
          : ["website", "businesscore", "reports"]
    };

    const selectedModuleIds = moduleIdsByModel[businessModel];
    const modules = selectedModuleIds
      .map((id) => saasModules.find((m) => m.id === id))
      .filter((m): m is CatalogModule => Boolean(m));

    // Pick paired enablement service from catalog
    let serviceId = "integration";
    let serviceFallbackName = "Payments & Delivery Integration";

    if (targetTierId === "Enterprise") {
      serviceId = businessModel === "wholesale" ? "erp" : "accountingpro";
      serviceFallbackName =
        businessModel === "wholesale"
          ? "ERP & System Integration"
          : "Full Accounting (Advanced)";
    } else if (targetTierId === "Starter") {
      serviceId = businessModel === "services" ? "website" : "brand";
      if (serviceId === "website") serviceId = "customweb";
      serviceFallbackName =
        businessModel === "services"
          ? "Custom-Built Website or Shop"
          : "Brand & Logo Design";
    } else if (targetTierId === "Professional") {
      serviceId = teamSize === "multi-dept" ? "training" : "strategy";
      serviceFallbackName =
        teamSize === "multi-dept" ? "Staff Training" : "Business Growth Plan";
    } else if (businessModel === "services") {
      serviceId = "consulting";
      serviceFallbackName = "Business Process Consulting";
    }

    const service = scopedServices.find((s) => s.id === serviceId) || null;
    const serviceName = service?.name || serviceFallbackName;

    // Plain-language business rationale tailored to exact selections
    const modelPhrase: Record<BusinessModelType, string> = {
      retail: "retail and online selling",
      wholesale: "wholesale and trade distribution",
      services: "service delivery and client operations"
    };

    const teamPhrase: Record<TeamSizeType, string> = {
      small: "a lean 1–5 person team",
      growing: "a 6–20 person team across sales, stock, and billing",
      "multi-dept": "21+ staff working across multiple departments"
    };

    let rationale = "";
    if (targetTierId === "Starter") {
      rationale = `For ${modelPhrase[businessModel]} with ${teamPhrase[teamSize]} just launching, Starter keeps setup simple and affordable. You get BDT and USD invoicing, accurate stock counts, and clean order tracking without paying for department tools you do not need yet.`;
    } else if (targetTierId === "Growth") {
      rationale = `For ${modelPhrase[businessModel]} run by ${teamPhrase[teamSize]}, Growth brings your orders, stock levels, customer support, and team budgets into one daily workspace. Pairing it with ${serviceName} helps your staff switch over cleanly without messy spreadsheets.`;
    } else if (targetTierId === "Professional") {
      rationale = `Because you are managing ${modelPhrase[businessModel]} with ${teamPhrase[teamSize]} at a scaling pace, Professional gives leadership the Executive Cockpit to check real profit margins, spot parcel and payment mismatches early, and connect across South Asia Merchant Club.`;
    } else {
      rationale = `With ${modelPhrase[businessModel]} operating at multi-branch scale and ${teamPhrase[teamSize]}, Enterprise unlocks unlimited business entities, tailored accounting books, dedicated onboarding, and ${serviceName} so head office stays in complete control.`;
    }

    return {
      tier,
      modules,
      service,
      serviceFallbackName: serviceName,
      rationale
    };
  }, [businessModel, teamSize, growthStage, planTiers, saasModules, scopedServices]);

  const handleReset = () => {
    setBusinessModel("retail");
    setTeamSize("growing");
    setGrowthStage("expanding");
  };

  const monthlyEquivalent = getTierMonthlyPrice(recommendation.tier, billingCycle);
  const yearlyTotal = getTierTotalPrice(recommendation.tier, billingCycle);

  return (
    <section
      aria-label="Business Fit Selector"
      className="nc-neu-card nc-card-pad mt-8 rounded-2xl"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Interactive Business Fit Form */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="nc-eyebrow flex items-center gap-2 text-[#9E5700]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Business Fit Selector</span>
              </div>
              <h2 className="font-display nc-h3 mt-2 text-[#141213]">
                Find the right NineCube Digital configuration for your business.
              </h2>
              <p className="nc-text-sm mt-1.5 text-[#504C4A]">
                Select your business model, team size, and growth stage to see the best-fitting plan, modules, and why it works for you.
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="nc-text-xs inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DFDBD3] bg-[#EAE6DF]/70 px-3 font-medium text-[#504C4A] transition-colors hover:border-[#CFC9BE] hover:text-[#141213]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-6 space-y-6">
            {/* 1. Business Model */}
            <fieldset>
              <legend className="nc-text-xs mb-2.5 font-semibold text-[#141213]">
                1. What is your business model?
              </legend>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {BUSINESS_MODEL_OPTIONS.map((opt) => {
                  const selected = businessModel === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`nc-transition flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 ${
                        selected
                          ? "border-[#F59626] bg-[#F59626]/15 shadow-xs"
                          : "border-[#DFDBD3] bg-[#EAE6DF]/60 hover:border-[#CFC9BE] hover:bg-[#EAE6DF]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="businessModel"
                        value={opt.id}
                        checked={selected}
                        onChange={() => setBusinessModel(opt.id)}
                        className="sr-only"
                      />
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`nc-text-xs leading-snug ${
                            selected ? "font-semibold text-[#141213]" : "font-medium text-[#2A2627]"
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-[#D47A12] bg-[#F59626] text-[#141213]"
                              : "border-[#BEB8AE] bg-white/70"
                          }`}
                        >
                          {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                        </span>
                      </div>
                      <span className="nc-text-xs mt-1.5 leading-relaxed text-[#504C4A]">
                        {opt.hint}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* 2. Team Size */}
            <fieldset>
              <legend className="nc-text-xs mb-2.5 font-semibold text-[#141213]">
                2. How big is your team?
              </legend>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {TEAM_SIZE_OPTIONS.map((opt) => {
                  const selected = teamSize === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`nc-transition flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 ${
                        selected
                          ? "border-[#F59626] bg-[#F59626]/15 shadow-xs"
                          : "border-[#DFDBD3] bg-[#EAE6DF]/60 hover:border-[#CFC9BE] hover:bg-[#EAE6DF]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="teamSize"
                        value={opt.id}
                        checked={selected}
                        onChange={() => setTeamSize(opt.id)}
                        className="sr-only"
                      />
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`nc-text-xs leading-snug ${
                            selected ? "font-semibold text-[#141213]" : "font-medium text-[#2A2627]"
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-[#D47A12] bg-[#F59626] text-[#141213]"
                              : "border-[#BEB8AE] bg-white/70"
                          }`}
                        >
                          {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                        </span>
                      </div>
                      <span className="nc-text-xs mt-1.5 leading-relaxed text-[#504C4A]">
                        {opt.hint}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* 3. Growth Stage */}
            <fieldset>
              <legend className="nc-text-xs mb-2.5 font-semibold text-[#141213]">
                3. Where is your business right now?
              </legend>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {GROWTH_STAGE_OPTIONS.map((opt) => {
                  const selected = growthStage === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`nc-transition flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 ${
                        selected
                          ? "border-[#F59626] bg-[#F59626]/15 shadow-xs"
                          : "border-[#DFDBD3] bg-[#EAE6DF]/60 hover:border-[#CFC9BE] hover:bg-[#EAE6DF]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="growthStage"
                        value={opt.id}
                        checked={selected}
                        onChange={() => setGrowthStage(opt.id)}
                        className="sr-only"
                      />
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`nc-text-xs leading-snug ${
                            selected ? "font-semibold text-[#141213]" : "font-medium text-[#2A2627]"
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-[#D47A12] bg-[#F59626] text-[#141213]"
                              : "border-[#BEB8AE] bg-white/70"
                          }`}
                        >
                          {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                        </span>
                      </div>
                      <span className="nc-text-xs mt-1.5 leading-relaxed text-[#504C4A]">
                        {opt.hint}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>
        </form>

        {/* Right: Recommended Configuration Output Card */}
        <div
          aria-live="polite"
          className="flex flex-col justify-between rounded-2xl bg-[#141112] p-6 text-[#F3EFEA] lg:col-span-5"
        >
          <div>
            <div className="nc-text-xs flex items-center justify-between gap-2 text-[#F59626]">
              <span className="font-semibold">Recommended Setup</span>
              <span className="font-mono-num">
                {billingCycle === "yearly" ? "Yearly (-20%)" : "Monthly"} · {currency}
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-white">
                  {recommendation.tier.name} Plan
                </h3>
                <p className="nc-text-xs mt-1 text-[#B5AEA7]">
                  {recommendation.tier.limits}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <div className="font-mono-num text-xl font-semibold text-white">
                  {formatMoney(monthlyEquivalent, currency)}
                </div>
                <div className="nc-text-xs text-[#9E9790]">
                  /month{billingCycle === "yearly" ? ` (${formatMoney(yearlyTotal, currency)}/yr)` : ""}
                </div>
              </div>
            </div>

            {/* Recommended Modules & Paired Service */}
            <div className="mt-4 space-y-2.5 border-b border-white/10 pb-4">
              <div>
                <div className="nc-text-xs font-semibold text-[#B5AEA7]">
                  Core software modules to start with
                </div>
                <div className="nc-text-sm mt-1 font-medium text-white">
                  {recommendation.modules.length > 0
                    ? recommendation.modules.map((m) => m.name).join(" · ")
                    : recommendation.tier.includes.slice(0, 2).join(" · ")}
                </div>
              </div>

              <div>
                <div className="nc-text-xs font-semibold text-[#B5AEA7]">
                  Helpful done-for-you pairing
                </div>
                <div className="nc-text-sm mt-0.5">
                  {recommendation.service && onPreviewService ? (
                    <button
                      type="button"
                      onClick={() => onPreviewService(recommendation.service!)}
                      className="font-medium text-[#F59626] underline decoration-[#F59626]/50 underline-offset-4 hover:decoration-[#F59626]"
                    >
                      {recommendation.service.name}
                    </button>
                  ) : (
                    <span className="font-medium text-[#F59626]">
                      {recommendation.serviceFallbackName}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Plain-Language Rationale */}
            <div className="mt-4">
              <div className="nc-text-xs font-semibold text-[#F59626]">
                Why this fits your business
              </div>
              <p className="nc-text-sm mt-1.5 leading-relaxed text-[#E2DDD6]">
                {recommendation.rationale}
              </p>
            </div>

            {/* Key Included Capabilities */}
            <ul className="nc-text-xs mt-4 space-y-2 text-[#E6E0D8]">
              {recommendation.tier.includes.slice(0, 3).map((inc) => (
                <li key={inc} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2FB879]" aria-hidden="true" />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5 border-t border-white/10 pt-4">
            {onBuyTier ? (
              <button
                type="button"
                onClick={() => onBuyTier(recommendation.tier)}
                className="nc-neu-accent nc-transition nc-btn-press nc-text-xs min-h-11 flex-1 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213]"
              >
                Buy {recommendation.tier.name}
              </button>
            ) : onTrySandbox && recommendation.tier.id !== "Enterprise" ? (
              <button
                type="button"
                onClick={onTrySandbox}
                className="nc-neu-accent nc-transition nc-btn-press nc-text-xs min-h-11 flex-1 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213]"
              >
                Start Free Trial
              </button>
            ) : null}

            {onEnlist && (
              <button
                type="button"
                onClick={() =>
                  onEnlist(
                    recommendation.tier.id,
                    `Business Fit Configuration: ${recommendation.tier.name} Plan (${businessModel}, ${teamSize}, ${growthStage}) + ${recommendation.serviceFallbackName}.`
                  )
                }
                className="nc-transition nc-text-xs min-h-11 whitespace-nowrap rounded-xl border border-white/25 px-4 font-medium text-[#F3EFEA] hover:bg-white/10"
              >
                Enlist your business
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default BusinessFitSelector;
