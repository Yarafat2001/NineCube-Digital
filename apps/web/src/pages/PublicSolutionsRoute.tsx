import React, { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowRight, Check, Eye } from "lucide-react";
import { CatalogModule } from "../lib/solutionsCatalog";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";
import { ModuleServicePreviewModal } from "../components/CatalogModals";
import { SectionHeader } from "../components/SectionHeader";

const SOLUTION_VISUAL_MAP: Record<
  string,
  { image: string; alt: string; kicker: string; headline: string }
> = {
  store: {
    image: "/images/sa-corp-commerce.jpg",
    alt: "South Asian e-commerce team reviewing an online storefront together",
    kicker: "Online Selling · Webstore & Checkout",
    headline: "Sell online seamlessly with bKash, Nagad & cards."
  },
  website: {
    image: "/images/corp-hero-commerce.jpg",
    alt: "Business leaders reviewing a company performance dashboard during a boardroom presentation",
    kicker: "Online Selling · Brand Presence",
    headline: "Build immediate buyer trust with a fast company website."
  },
  inventory: {
    image: "/images/sa-corp-fulfillment.jpg",
    alt: "Warehouse associate scanning boxed stock on metal shelving",
    kicker: "Stock Control · Warehouse Accuracy",
    headline: "Know real shelf counts before you oversell."
  },
  orders: {
    image: "/images/enabler-fulfillment-hub.jpg",
    alt: "Warehouse associate scanning parcels moving along a fulfillment conveyor",
    kicker: "Fulfillment · Courier & Dispatch",
    headline: "Send orders to Steadfast or DHL in one click."
  },
  crm: {
    image: "/images/story-boutique.jpg",
    alt: "Retail associate helping a customer choose a product inside a boutique",
    kicker: "Customer Retention · Buyer Directory",
    headline: "Turn one-time shoppers into repeat wholesale and retail buyers."
  },
  businesscore: {
    image: "/images/sa-corp-trade.jpg",
    alt: "Department managers reviewing fabric samples and production plans together",
    kicker: "Operations · 7-Department Alignment",
    headline: "Give every team clear targets, budgets, and permissions."
  },
  support: {
    image: "/images/enabler-omnichannel-studio.jpg",
    alt: "Customer support team coordinating orders at desktop workstations",
    kicker: "Customer Care · Order-Linked Help Desk",
    headline: "Resolve delivery and return questions in half the time."
  },
  reports: {
    image: "/images/sa-corp-executive.jpg",
    alt: "Managing director reviewing company performance in a boardroom",
    kicker: "Leadership · Executive Clarity",
    headline: "See daily profit and courier bank payouts in plain numbers."
  },
  strategy: {
    image: "/images/corp-cmp-executive.jpg",
    alt: "Leadership team reviewing growth plans in a city boardroom at dusk",
    kicker: "Advisory · 90-Day Rollout",
    headline: "A practical quarterly plan shaped around your margins."
  },
  brand: {
    image: "/images/corp-merchant-trade.jpg",
    alt: "Buyers and sellers reviewing textiles and leather at an export trade expo",
    kicker: "Brand & Creative · Identity",
    headline: "Look established across web, packaging, and wholesale decks."
  },
  catalogue: {
    image: "/images/collection-shelf.jpg",
    alt: "Leather bags displayed cleanly on a retail shelf",
    kicker: "Merchandising · Product Catalog",
    headline: "Clean product photos and item details ready to sell."
  },
  marketing: {
    image: "/images/hero-lifestyle.jpg",
    alt: "Customer examining a leather bag in a retail showroom",
    kicker: "Growth · Performance Campaigns",
    headline: "Reach high-intent local buyers across Meta and Google."
  },
  social: {
    image: "/images/atelier.jpg",
    alt: "Leather craft tools and materials laid out on a workbench",
    kicker: "Growth · Consistent Presence",
    headline: "Stay visible with steady, high-trust social content."
  },
  seo: {
    image: "/images/corp-hero-commerce.jpg",
    alt: "Team reviewing website traffic and search analytics on a boardroom screen",
    kicker: "Growth · Search Visibility",
    headline: "Help regional and B2B buyers find your products on Google."
  },
  marketplace: {
    image: "/images/enabler-crossborder-logistics.jpg",
    alt: "Delivery vans lined up outside a regional logistics gateway at sunset",
    kicker: "Channels · Multi-Marketplace",
    headline: "Expand onto regional marketplaces without duplicate data entry."
  },
  integration: {
    image: "/images/corp-layer-connectors.jpg",
    alt: "Contactless card terminal beside a tablet showing a live dispatch map",
    kicker: "Connectivity · Gateways & Couriers",
    headline: "Connect bKash, SSLCommerz, Stripe & Steadfast without hassle."
  },
  software: {
    image: "/images/corp-layer-operations.jpg",
    alt: "Operations specialist scanning stock with a tablet inside a warehouse",
    kicker: "Custom Engineering · Tailored Rules",
    headline: "Internal portals and automations built for how your team works."
  },
  erp: {
    image: "/images/enabler-omnichannel-studio.jpg",
    alt: "Operations team reconciling connected systems at desktop workstations",
    kicker: "Connectivity · ERP & POS Bridge",
    headline: "Keep your existing POS or accounting software in sync."
  },
  training: {
    image: "/images/sa-corp-trade.jpg",
    alt: "Team leads reviewing product samples during a practical staff workshop",
    kicker: "Enablement · Team Workshops",
    headline: "Practical role-by-role training so staff adopt the system fast."
  },
  consulting: {
    image: "/images/corp-cmp-executive.jpg",
    alt: "Senior advisors reviewing operational performance around a boardroom table",
    kicker: "Advisory · Process Efficiency",
    headline: "Spot delivery leaks and tighten daily operating workflows."
  },
  customweb: {
    image: "/images/hero-lifestyle.jpg",
    alt: "Customer interacting with a product in a well-designed retail showroom",
    kicker: "Custom Engineering · Flagship Web",
    headline: "Bespoke storefronts engineered around your brand experience."
  },
  accountingpro: {
    image: "/images/sa-corp-executive.jpg",
    alt: "Finance leadership reviewing reconciled financial statements in a boardroom",
    kicker: "Finance · Managed Accounting",
    headline: "Organized ledgers, VAT schedules, and bank reconciliation."
  }
};

const SAAS_SOLUTION_TABS = [
  { id: "all", label: "All Solutions" },
  { id: "sell", label: "Selling Online" },
  { id: "stock", label: "Stock Control" },
  { id: "team", label: "Team Management" },
  { id: "customers", label: "Customer Care" },
  { id: "money", label: "Profit & Oversight" }
] as const;

const SERVICE_SOLUTION_TABS = [
  { id: "all", label: "All Services" },
  { id: "sell", label: "Store & Channels" },
  { id: "grow", label: "Brand & Growth" },
  { id: "team", label: "Systems & Training" },
  { id: "money", label: "Finance & Books" }
] as const;

const INDUSTRY_SPOTLIGHTS = [
  {
    sector: "Apparel & Export Houses",
    title: "Buyer & Export Order Portal",
    summary:
      "Replace scattered buyer spreadsheets with organized size charts, pro-forma invoices, and sample dispatch tracking.",
    image: "/images/sa-corp-trade.jpg",
    alt: "Apparel executives inspecting fabric swatches inside a modern showroom"
  },
  {
    sector: "Multi-Branch Retail",
    title: "Branch Stock & Cash Control",
    summary:
      "Connect showrooms and warehouses under one live inventory log with simple daily store cash reconciliation.",
    image: "/images/collection-shelf.jpg",
    alt: "Leather bags arranged on a retail shelf ready for branch stock tracking"
  },
  {
    sector: "Wholesale & Distribution",
    title: "Distributor Dispatch & Payouts",
    summary:
      "Automate courier booking and keep distributor invoices, delivered parcels, and bank deposits matched cleanly.",
    image: "/images/enabler-crossborder-logistics.jpg",
    alt: "Delivery vans queued outside a regional logistics gateway for wholesale dispatch"
  }
] as const;

const ROLLOUT_STEPS = [
  {
    step: "01. Understand your workflow",
    detail: "We map how orders, stock, and cash currently move across your team."
  },
  {
    step: "02. Configure & connect",
    detail: "Set up your storefront, payment gateways, courier booking, and team permissions."
  },
  {
    step: "03. Train & hand over",
    detail: "Practical sessions for sales, warehouse, and finance so everyone starts confident."
  }
] as const;

export function PublicSolutionsRoute({
  onNavigatePlans,
  onTrySandbox,
  onEnlist
}: {
  onNavigatePlans: () => void;
  onTrySandbox: () => void;
  onEnlist: (planTier?: string, note?: string) => void;
}) {
  const { saasModules, scopedServices, catalogTab, setCatalogTab } = useServiceConfiguration();

  const [catFilter, setCatFilter] = useState<string>("all");
  const [selectedItemId, setSelectedItemId] = useState<string>("");
  const [previewItem, setPreviewItem] = useState<CatalogModule | null>(null);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  const currentItems = catalogTab === "saas" ? saasModules : scopedServices;
  const tabs = catalogTab === "saas" ? SAAS_SOLUTION_TABS : SERVICE_SOLUTION_TABS;

  const filteredItems = useMemo(() => {
    if (catFilter === "all") return currentItems;
    return currentItems.filter((item) => item.cat === catFilter);
  }, [currentItems, catFilter]);

  useEffect(() => {
    if (!filteredItems.some((it) => it.id === selectedItemId)) {
      setSelectedItemId(filteredItems[0]?.id || "");
    }
  }, [filteredItems, selectedItemId]);

  const activeItem = useMemo(() => {
    return (
      filteredItems.find((it) => it.id === selectedItemId) ||
      filteredItems[0] ||
      currentItems[0] ||
      null
    );
  }, [filteredItems, selectedItemId, currentItems]);

  const activeVisual = activeItem
    ? SOLUTION_VISUAL_MAP[activeItem.id] || {
        image: "/images/sa-corp-commerce.jpg",
        alt: activeItem.name,
        kicker: activeItem.type || activeItem.model || "Business Solution",
        headline: activeItem.name
      }
    : null;

  return (
    <>
      <section id="solutions" className="border-t border-[#CFC9BE] bg-[#F7F5F0] py-12 lg:py-12">
        <div className="nc-container nc-gutter">
          {/* Standard one-line editorial header (shared with the home page) */}
          <SectionHeader
            as="h1"
            eyebrow="NineCube Solutions"
            title="Practical software for growing businesses."
            lead="Pick a solution area to see how it simplifies daily selling, warehouse stock, team work, and owner visibility."
            actions={
              <div
                className="nc-neu-inset inline-flex shrink-0 rounded-xl p-1"
                role="tablist"
                aria-label="Solution focus"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={catalogTab === "saas"}
                  onClick={() => {
                    setCatalogTab("saas");
                    setCatFilter("all");
                  }}
                  className={`min-h-10 whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition-all sm:text-sm ${
                    catalogTab === "saas"
                      ? "bg-white text-[#141213] shadow-sm"
                      : "text-[#554F4C] hover:text-[#141213]"
                  }`}
                >
                  Business Software
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={catalogTab === "custom"}
                  onClick={() => {
                    setCatalogTab("custom");
                    setCatFilter("all");
                  }}
                  className={`min-h-10 whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition-all sm:text-sm ${
                    catalogTab === "custom"
                      ? "bg-white text-[#141213] shadow-sm"
                      : "text-[#554F4C] hover:text-[#141213]"
                  }`}
                >
                  Hands-On Enablement
                </button>
              </div>
            }
          />

          {/* Clean Underline Filter Bar */}
          <div
            className="nc-no-scrollbar -mx-4 mt-8 flex items-center gap-2 overflow-x-auto border-b border-[#DFDBD3] px-4 sm:mx-0 sm:px-0"
            role="tablist"
            aria-label="Filter solutions by business area"
          >
            {tabs.map((tab) => {
              const selected = catFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCatFilter(tab.id)}
                  className={`nc-transition shrink-0 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium ${
                    selected
                      ? "border-[#9A5200] font-semibold text-[#141213]"
                      : "border-transparent text-[#66605C] hover:text-[#141213]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Clean Two-Column Website Explorer — Zero Pricing, Zero Scroll-Box Chrome */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start xl:gap-10">
            {/* Left Selector List — capped to a captureable pane on desktop */}
            <div className="lg:col-span-5" role="tablist" aria-orientation="vertical">
              <div className="relative">
                <div className="relative">
                  <div className="nc-thin-scroll divide-y divide-[#E4DFD6] lg:max-h-[30rem] lg:overflow-y-auto lg:pr-1.5 xl:max-h-[26rem]">
                  {filteredItems.map((item) => {
                  const isSelected = item.id === activeItem?.id;
                  return (
                    <div
                      key={item.id}
                      role="tab"
                      aria-selected={isSelected}
                      tabIndex={0}
                      onClick={() => setSelectedItemId(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedItemId(item.id);
                        }
                      }}
                      className={`nc-transition cursor-pointer rounded-2xl px-4 py-3.5 text-left ${
                        isSelected ? "my-1.5 bg-white shadow-sm" : "hover:bg-white/50"
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-display text-base font-semibold text-[#141213]">
                          {item.name}
                        </span>
                        <span className="shrink-0 text-xs text-[#7A7571]">
                          {item.type || item.model}
                        </span>
                      </div>

                      {isSelected && (
                        <div className="animate-fadeIn mt-2">
                          <p className="text-sm leading-relaxed text-[#504C4A]">
                            {item.desc}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewItem(item);
                            }}
                            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A5200] hover:underline"
                          >
                            <span>See interactive walkthrough</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
                  </div>
                  {filteredItems.length > 6 ? (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-10 bg-gradient-to-t from-[#F7F5F0] via-[#F7F5F0]/75 to-transparent lg:block" />
                  ) : null}
                </div>
                {filteredItems.length > 6 ? (
                  <div className="mt-2 hidden items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A837D] lg:flex">
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                    <span>Scroll list</span>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Right Story Stage */}
            <div className="lg:col-span-7">
              {activeItem && activeVisual && (
                <div className="overflow-hidden rounded-3xl border border-[#DFDBD3] bg-white shadow-sm xl:flex xl:items-stretch">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1C1819] xl:aspect-auto xl:h-auto xl:min-h-[23rem] xl:w-[44%] xl:shrink-0 xl:self-stretch">
                    {!failedImgs[activeVisual.image] ? (
                      <img
                        key={activeVisual.image + activeItem.id}
                        src={activeVisual.image}
                        alt={activeVisual.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImgs((prev) => ({ ...prev, [activeVisual.image]: true }))
                        }
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1F1B1C] to-[#3B2E22] p-8 text-white">
                        <span className="font-display text-xl font-semibold">{activeItem.name}</span>
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120F10]/90 via-[#120F10]/25 to-transparent" />

                    <div className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-6">
                      <p className="text-xs font-medium tracking-wide text-[#F7B963]">
                        {activeVisual.kicker}
                      </p>
                      <h2 className="font-display mt-1 max-w-[30ch] text-xl font-semibold leading-snug text-white sm:text-2xl [text-wrap:balance]">
                        {activeVisual.headline}
                      </h2>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 xl:flex xl:w-[56%] xl:flex-col xl:p-6">
                    <p className="text-sm leading-relaxed text-[#504C4A] sm:text-[15px]">
                      {activeItem.desc}
                    </p>

                    {activeItem.who && (
                      <p className="mt-2.5 text-xs text-[#6E6966]">
                        <span className="font-semibold text-[#141213]">Best suited for: </span>
                        {activeItem.who}
                      </p>
                    )}

                    {activeItem.features && activeItem.features.length > 0 && (
                      <ul className="mt-5 space-y-2.5 border-t border-[#ECE7DF] pt-5">
                        {activeItem.features.slice(0, 3).map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5 text-sm text-[#1D1A1B]">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#197A50]" strokeWidth={2.25} />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#ECE7DF] pt-6 xl:mt-auto xl:pt-5">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(activeItem)}
                        className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-[#141213]"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Preview live walkthrough</span>
                      </button>

                      {catalogTab === "saas" ? (
                        <button
                          type="button"
                          onClick={onTrySandbox}
                          className="nc-neu-btn nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-medium text-[#141213]"
                        >
                          <span>Start free trial</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onEnlist("Custom Enablement", `Requesting setup for ${activeItem.name}`)
                          }
                          className="nc-neu-btn nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-medium text-[#141213]"
                        >
                          <span>Enlist your business</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={onNavigatePlans}
                        className="nc-transition ml-auto whitespace-nowrap text-xs font-semibold text-[#66605C] hover:text-[#141213]"
                      >
                        See plans &amp; bundles →
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Industry Solutions & Custom Builds — Clean Visual Cards, Zero Text Walls */}
      <section id="custom-solutions" className="border-t border-[#CFC9BE] bg-[#ECE8E0] py-14 lg:py-20">
        <div className="nc-container nc-gutter">
          <SectionHeader
            eyebrow="Industry Blueprints & Custom Builds"
            title="Built around how your sector works."
            lead="When off-the-shelf setups need custom approval flows, branch rules, or buyer portals, we configure NineCube to match."
            actions={
              <button
                type="button"
                onClick={() => onEnlist("Enterprise", "Requesting a tailored workflow walkthrough.")}
                className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-[#141213]"
              >
                <span>Request a custom walkthrough</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            }
          />

          {/* 3 Clean Visual Industry Cards */}
          <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
            {INDUSTRY_SPOTLIGHTS.map((card) => (
              <article
                key={card.title}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#D8D2C8] bg-white shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#1D191A]">
                  {!failedImgs[card.image] ? (
                    <img
                      src={card.image}
                      alt={card.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImgs((prev) => ({ ...prev, [card.image]: true }))}
                      className="h-full w-full object-cover object-center"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#2A2425] text-sm font-medium text-white">
                      {card.sector}
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="text-xs font-medium text-[#9A5200]">{card.sector}</div>
                    <h3 className="font-display mt-1.5 text-lg font-semibold text-[#141213]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#504C4A]">{card.summary}</p>
                  </div>

                  <div className="mt-5 border-t border-[#EEEAE2] pt-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        onEnlist("Enterprise", `Interested in ${card.title} for our team.`)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141213] hover:text-[#9A5200]"
                    >
                      <span>Discuss this setup</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Clean 3-Step Rollout Strip */}
          <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#D3CDC2] pt-8 md:grid-cols-3">
            {ROLLOUT_STEPS.map((item) => (
              <div key={item.step}>
                <h3 className="font-display text-sm font-semibold text-[#141213]">{item.step}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#504C4A]">{item.detail}</p>
              </div>
            ))}
          </div>

          {/* Quiet Conversion Strip — Zero Pricing Amounts */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D8D2C8] bg-white p-6 shadow-sm sm:flex-row sm:items-center">
            <div>
              <p className="nc-eyebrow text-[#9E5700]">Next Step</p>
              <h3 className="font-display mt-1 text-lg font-semibold text-[#141213]">
                Not sure which combination fits your business?
              </h3>
              <p className="mt-1 text-sm text-[#504C4A]">
                Try our free interactive workspace or use the Business Fit Selector on the Plans page.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onTrySandbox}
                className="nc-neu-btn nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-medium text-[#141213]"
              >
                <span>Start free trial</span>
              </button>
              <button
                type="button"
                onClick={onNavigatePlans}
                className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-[#141213]"
              >
                <span>Compare plans</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <ModuleServicePreviewModal
        item={previewItem}
        showPricing={false}
        onClose={() => setPreviewItem(null)}
        onTrySandbox={onTrySandbox}
        onEnlist={onEnlist}
      />
    </>
  );
}
