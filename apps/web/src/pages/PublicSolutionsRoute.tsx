import React, { useMemo, useState } from "react";
import { ArrowRight, Check, CheckCircle2, Eye } from "lucide-react";
import { ACTIVE_CURRENCIES } from "../lib/api";
import { CatalogModule } from "../lib/solutionsCatalog";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";
import { ModuleServicePreviewModal } from "../components/CatalogModals";

export function PublicSolutionsRoute({
  onNavigatePlans,
  onTrySandbox,
  onEnlist
}: {
  onNavigatePlans: () => void;
  onTrySandbox: () => void;
  onEnlist: (planTier?: string, note?: string) => void;
}) {
  const {
    saasModules,
    scopedServices,
    customPillars,
    sampleProducts,
    copy,
    currency,
    setCurrency,
    catalogTab,
    setCatalogTab,
    getModuleOrServicePrice
  } = useServiceConfiguration();

  const [catFilter, setCatFilter] = useState<string>("all");
  const [previewItem, setPreviewItem] = useState<CatalogModule | null>(null);

  const currentItems = catalogTab === "saas" ? saasModules : scopedServices;

  const categories = useMemo(() => {
    const base = catalogTab === "saas" ? copy.solutions.saasCategories : copy.solutions.serviceCategories;
    const totalCount = currentItems.length;
    return base.map((c) =>
      c.id === "all" ? { id: c.id, label: `${c.label} (${totalCount})` } : c
    );
  }, [catalogTab, copy.solutions.saasCategories, copy.solutions.serviceCategories, currentItems.length]);

  const filteredItems = useMemo(() => {
    if (catFilter === "all") return currentItems;
    return currentItems.filter((item) => item.cat === catFilter);
  }, [currentItems, catFilter]);

  return (
    <>
      <section id="solutions" className="border-t border-[#CFC9BE] bg-[#F4F2ED] nc-section">
        <div className="nc-container nc-gutter">
          <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-[58ch]">
              <p className="nc-eyebrow text-[#9E5700]">{copy.solutions.eyebrow}</p>
              <h1 className="font-display nc-h2 mt-2 text-[#141213]">
                {copy.solutions.headlineTemplate(saasModules.length, scopedServices.length)}
              </h1>
              <p className="nc-body mt-2 text-[#504C4A]">
                {copy.solutions.subtitle}
              </p>
            </div>

            <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto">
              <div className="nc-neu-inset inline-flex w-full rounded-xl p-1 sm:w-auto" role="tablist" aria-label="Catalog view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={catalogTab === "saas"}
                  onClick={() => {
                    setCatalogTab("saas");
                    setCatFilter("all");
                  }}
                  className={`nc-text-xs min-h-10 flex-1 whitespace-nowrap rounded-lg px-4 font-semibold transition-all sm:flex-initial ${
                    catalogTab === "saas" ? "nc-neu-card text-[#141213]" : "text-[#504C4A] hover:text-[#141213]"
                  }`}
                >
                  {copy.solutions.modulesTabLabel(saasModules.length)}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={catalogTab === "custom"}
                  onClick={() => {
                    setCatalogTab("custom");
                    setCatFilter("all");
                  }}
                  className={`nc-text-xs min-h-10 flex-1 whitespace-nowrap rounded-lg px-4 font-semibold transition-all sm:flex-initial ${
                    catalogTab === "custom" ? "nc-neu-card text-[#141213]" : "text-[#504C4A] hover:text-[#141213]"
                  }`}
                >
                  {copy.solutions.servicesTabLabel(scopedServices.length)}
                </button>
              </div>

              <div className="nc-neu-inset inline-flex rounded-xl p-1" role="group" aria-label="Catalog currency">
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

          {/* Category Filter Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCatFilter(c.id)}
                className={`nc-transition nc-text-xs min-h-9 whitespace-nowrap rounded-lg px-3.5 font-medium ${
                  catFilter === c.id
                    ? "bg-[#141213] text-[#F8F5F0]"
                    : "border border-[#CFC9BE] bg-[#EAE6DF] text-[#504C4A] hover:text-[#141213]"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Cards Grid */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="nc-neu-card nc-neu-card-hover nc-card-pad flex flex-col justify-between rounded-2xl"
              >
                <div>
                  <div className="nc-text-xs flex items-center justify-between gap-2 text-[#6E6966]">
                    <span className="font-medium">{item.type || item.model}</span>
                    <span>
                      {catalogTab === "saas" ? copy.solutions.saasBadge : copy.solutions.serviceBadge}
                    </span>
                  </div>
                  <h2 className="font-display nc-card-title mt-2 text-[#141213]">
                    {item.name}
                  </h2>
                  <p className="nc-text-sm mt-2 leading-relaxed text-[#504C4A]">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E0DCD4] pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num nc-text-sm font-semibold text-[#141213]">
                      {getModuleOrServicePrice(item, catalogTab, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="nc-text-xs inline-flex items-center gap-1 whitespace-nowrap font-semibold text-[#9E5700] hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{copy.solutions.previewCtaLabel}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Custom Software Solutions */}
      <section id="custom-solutions" className="border-t border-[#CFC9BE] bg-[#DFDAD1] nc-section">
        <div className="nc-container nc-gutter">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-[58ch]">
              <p className="nc-eyebrow text-[#9E5700]">{copy.solutions.customEyebrow}</p>
              <h2 className="font-display nc-h2 mt-2 text-[#141213]">
                {copy.solutions.customTitle}
              </h2>
              <p className="nc-body mt-2 text-[#504C4A]">
                {copy.solutions.customSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEnlist("Enterprise", "Requesting custom software consultancy and scoping.")}
              className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-5 font-semibold text-[#141213]"
            >
              <span>{copy.solutions.customEnlistCta}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {customPillars.map((pillar) => (
              <article key={pillar.stepNum} className="nc-neu-card nc-card-pad rounded-2xl">
                <div className="nc-text-xs font-semibold text-[#9E5700]">{pillar.label}</div>
                <h3 className="font-display nc-card-title mt-2 text-[#141213]">
                  {pillar.title}
                </h3>
                <ul className="nc-text-sm mt-4 space-y-2.5 text-[#504C4A]">
                  {pillar.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="mt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display nc-card-title text-[#141213]">
                {copy.solutions.sampleShowcaseTitle}
              </h3>
              <span className="nc-text-xs text-[#6E6966]">
                {copy.solutions.sampleShowcaseCaption}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {sampleProducts.map((prod) => (
                <article
                  key={prod.title}
                  className="nc-neu-card nc-card-pad flex flex-col justify-between rounded-2xl border border-[#DFDBD3] bg-[#F4F2ED]"
                >
                  <div>
                    <div className="nc-text-xs font-medium text-[#9E5700]">{prod.sector}</div>
                    <h4 className="font-display nc-card-title mt-2 text-[#141213]">{prod.title}</h4>
                    <p className="nc-text-sm mt-2 leading-relaxed text-[#504C4A]">{prod.outcome}</p>
                    <ul className="nc-text-xs mt-4 space-y-2 border-t border-[#E0DCD4] pt-3.5 text-[#2A2627]">
                      {prod.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E8A5C]" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 border-t border-[#E0DCD4] pt-3">
                    <button
                      type="button"
                      onClick={() => onEnlist("Enterprise", `Requesting details on sample architecture: ${prod.title}.`)}
                      className="nc-text-xs inline-flex items-center gap-1.5 font-semibold text-[#141213] hover:text-[#9E5700]"
                    >
                      <span>{copy.solutions.sampleRequestCta}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Bridge CTA to Plans Route */}
          <div className="nc-neu-card mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
            <div>
              <div className="nc-eyebrow text-[#9E5700]">{copy.solutions.nextStepEyebrow}</div>
              <h3 className="font-display nc-card-title mt-1 text-[#141213]">
                {copy.solutions.nextStepTitle}
              </h3>
              <p className="nc-text-sm mt-1 text-[#504C4A]">
                {copy.solutions.nextStepSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigatePlans}
              className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-5 font-semibold text-[#141213]"
            >
              <span>{copy.solutions.nextStepCta}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <ModuleServicePreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onTrySandbox={onTrySandbox}
        onEnlist={onEnlist}
      />
    </>
  );
}
