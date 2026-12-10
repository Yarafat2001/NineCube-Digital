import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  Eye,
  Briefcase,
  LineChart,
  Package,
  ShoppingBag,
  Users2,
  Compass
} from "lucide-react";
import { CatalogModule } from "../lib/solutionsCatalog";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";
import { ModuleServicePreviewModal } from "./CatalogModals";
import { SectionHeader } from "./SectionHeader";

export interface SolutionShowcaseProfile {
  id: string;
  name: string;
  shortTag: string;
  category: "all" | "sell" | "stock" | "team" | "services";
  iconName: string;
  kicker: string;
  headline: string;
  plainSummary: string;
  problemSolved: string;
  image: string;
  alt: string;
  outcomes: string[];
  actionType: "sandbox" | "enlist";
}

const SHOWCASE_PROFILES: SolutionShowcaseProfile[] = [
  {
    id: "store",
    name: "Online Store & Website",
    shortTag: "Webshop, bKash & card checkout",
    category: "sell",
    iconName: "ShoppingBag",
    kicker: "Online Selling",
    headline: "Sell cleanly online without messy chat orders.",
    plainSummary:
      "Give buyers an easy website with bKash, Nagad, cards, and cash on delivery connected to your stock.",
    problemSolved:
      "Stops missed messages, manual order entry, and selling items that are out of stock.",
    image: "/images/sa-corp-commerce.jpg",
    alt: "Business owners reviewing their online storefront catalog and live orders on a laptop",
    outcomes: [
      "Mobile-friendly shop under your own brand",
      "Stock updates automatically when buyers order",
      "bKash, Nagad, card & cash on delivery ready"
    ],
    actionType: "sandbox"
  },
  {
    id: "inventory",
    name: "Stock & Courier Delivery",
    shortTag: "Live shelf count & courier booking",
    category: "stock",
    iconName: "Package",
    kicker: "Stock & Delivery",
    headline: "Know exact shelf counts and send parcels faster.",
    plainSummary:
      "Count incoming stock, print packing slips, book Steadfast or DHL, and track returned parcels.",
    problemSolved:
      "Saves hours of copy-pasting addresses and warns you before best-sellers run out.",
    image: "/images/sa-corp-fulfillment.jpg",
    alt: "South Asian fulfillment specialist scanning packaged cartons inside a modern warehouse",
    outcomes: [
      "Live stock updates on every sale and restock",
      "Fast courier booking with delivery tracking",
      "Low-stock alerts and return parcel logs"
    ],
    actionType: "sandbox"
  },
  {
    id: "businesscore",
    name: "Teams & Staff Duties",
    shortTag: "Department spaces & staff access",
    category: "team",
    iconName: "Briefcase",
    kicker: "Teams & Duties",
    headline: "Keep sales, warehouse, and accounts in sync.",
    plainSummary:
      "Give each team its own workspace with clear spending limits, daily tasks, and safe permissions.",
    problemSolved:
      "Replaces scattered chat messages so every staff member knows what to do next.",
    image: "/images/sa-corp-trade.jpg",
    alt: "South Asian apparel and trade executives reviewing samples and product timelines together",
    outcomes: [
      "Separate workspaces for sales, stock, support & finance",
      "Permissions matched to each staff role",
      "Clear monthly budgets and task tracking"
    ],
    actionType: "sandbox"
  },
  {
    id: "crm",
    name: "Repeat Buyers & Support",
    shortTag: "Customer history & help desk",
    category: "sell",
    iconName: "Users2",
    kicker: "Customer Care",
    headline: "Turn first-time buyers into regular customers.",
    plainSummary:
      "Keep every customer's past orders, wholesale rates, and delivery questions in one place.",
    problemSolved:
      "Helps staff answer buyers quickly without digging through old messages.",
    image: "/images/story-boutique.jpg",
    alt: "Retail associate helping a customer choose a leather bag inside a boutique",
    outcomes: [
      "Easy directory of retail and wholesale buyers",
      "Customer questions linked to their orders",
      "Follow-up reminders for repeat buyers"
    ],
    actionType: "sandbox"
  },
  {
    id: "reports",
    name: "Owner Profit & Cash View",
    shortTag: "Daily profit & payout matching",
    category: "team",
    iconName: "LineChart",
    kicker: "Owner Overview",
    headline: "See your real daily profit and payouts at a glance.",
    plainSummary:
      "A clear owner screen showing daily sales, expenses, and bank or courier cash deposits.",
    problemSolved:
      "Shows right away if the business made money and whether courier cash arrived.",
    image: "/images/sa-corp-executive.jpg",
    alt: "South Asian managing director and senior leadership reviewing company performance in executive boardroom",
    outcomes: [
      "Clear daily profit in BDT and USD",
      "Checks delivered orders against bank & courier cash",
      "Full record of staff approvals and payouts"
    ],
    actionType: "sandbox"
  },
  {
    id: "strategy",
    name: "Guided Setup & Custom Websites",
    shortTag: "Hands-on setup, training & custom builds",
    category: "services",
    iconName: "Compass",
    kicker: "Enablement Services",
    headline: "Let our team set up your website, stock, and staff.",
    plainSummary:
      "From company websites and staff training to custom dealer portals, our team handles the work.",
    problemSolved:
      "Gets your system running smoothly without pulling you away from customers.",
    image: "/images/corp-cmp-executive.jpg",
    alt: "Executive team planning a system rollout around a boardroom table at dusk",
    outcomes: [
      "Step-by-step rollout and staff training",
      "Website, payment & courier setup included",
      "Custom buyer portals tailored to your trade"
    ],
    actionType: "enlist"
  }
];

const CATEGORY_TABS = [
  { id: "all", label: "All areas" },
  { id: "sell", label: "Online Selling" },
  { id: "stock", label: "Stock & Delivery" },
  { id: "team", label: "Teams & Profit" },
  { id: "services", label: "Hands-On Setup" }
] as const;

function renderIcon(name: string, active: boolean) {
  const cls = `h-4 w-4 transition-colors ${active ? "text-[#9A5200]" : "text-[#6E6966]"}`;
  switch (name) {
    case "ShoppingBag":
      return <ShoppingBag className={cls} strokeWidth={1.75} />;
    case "Package":
      return <Package className={cls} strokeWidth={1.75} />;
    case "Briefcase":
      return <Briefcase className={cls} strokeWidth={1.75} />;
    case "Users2":
      return <Users2 className={cls} strokeWidth={1.75} />;
    case "LineChart":
      return <LineChart className={cls} strokeWidth={1.75} />;
    default:
      return <Compass className={cls} strokeWidth={1.75} />;
  }
}

export function ModernSolutionsShowcase({
  onTrySandbox,
  onEnlist,
  onNavigatePlans,
  onNavigateSolutions
}: {
  onTrySandbox: () => void;
  onEnlist: (planTier?: string, note?: string) => void;
  onNavigatePlans: () => void;
  onNavigateSolutions?: () => void;
}) {
  const { saasModules, scopedServices } = useServiceConfiguration();

  const [activeTab, setActiveTab] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string>("store");
  const [previewItem, setPreviewItem] = useState<CatalogModule | null>(null);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  const filteredProfiles = useMemo(() => {
    if (activeTab === "all") return SHOWCASE_PROFILES;
    return SHOWCASE_PROFILES.filter((p) => p.category === activeTab);
  }, [activeTab]);

  const activeProfile = useMemo(() => {
    return (
      filteredProfiles.find((p) => p.id === selectedId) ||
      filteredProfiles[0] ||
      SHOWCASE_PROFILES[0]
    );
  }, [filteredProfiles, selectedId]);

  const activeCatalogModule = useMemo(() => {
    return (
      saasModules.find((m) => m.id === activeProfile?.id) ||
      scopedServices.find((s) => s.id === activeProfile?.id) ||
      null
    );
  }, [saasModules, scopedServices, activeProfile]);

  return (
    <section
      id="modern-solutions"
      className="border-t border-[#D5D0C6] bg-[#F7F5F0] py-14 lg:py-20"
    >
      <div className="nc-container nc-gutter">
        {/* Standard one-line editorial header (shared with the solutions route) */}
        <SectionHeader
          eyebrow="Enablement"
          title="One system for everyday business work."
          lead="Pick an area to see how sales, stock, teams, and daily profit stay connected."
          actions={
            onNavigateSolutions ? (
              <button
                type="button"
                onClick={onNavigateSolutions}
                className="nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap font-semibold text-[#9A5200] hover:text-[#141213]"
              >
                <span>Explore all enablement</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : null
          }
        />

        {/* Clean Underline / Segmented Category Switcher */}
        <div
          className="nc-no-scrollbar nc-scroll-fade -mx-4 mt-8 flex items-center gap-2 overflow-x-auto border-b border-[#DFDBD3] px-4 sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Solution areas"
        >
          {CATEGORY_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setActiveTab(tab.id);
                  const firstInTab = SHOWCASE_PROFILES.find(
                    (p) => tab.id === "all" || p.category === tab.id
                  );
                  if (firstInTab) setSelectedId(firstInTab.id);
                }}
                className={`nc-transition shrink-0 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium ${
                  isSelected
                    ? "border-[#9A5200] font-semibold text-[#141213]"
                    : "border-transparent text-[#66605C] hover:text-[#141213]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Clean Two-Column Website Explorer (Azure / Stripe Pattern) */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start xl:gap-10">
          {/* Left: Minimal Airy Selector List */}
          <div className="lg:col-span-5" role="tablist" aria-orientation="vertical">
            <div className="relative">
              <div className="relative">
                <div className="nc-thin-scroll divide-y divide-[#E4DFD6] lg:max-h-[30rem] lg:overflow-y-auto lg:pr-1.5 xl:max-h-[26rem]">
              {filteredProfiles.map((item) => {
                const isSelected = item.id === activeProfile?.id;
                return (
                  <div
                    key={item.id}
                    role="tab"
                    aria-selected={isSelected}
                    tabIndex={0}
                    onClick={() => setSelectedId(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(item.id);
                      }
                    }}
                    className={`nc-transition cursor-pointer rounded-2xl px-4 py-4 text-left ${
                      isSelected
                        ? "nc-neu-card my-1.5"
                        : "hover:bg-white/55"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isSelected ? "bg-[#FFF3E0]" : "bg-[#EDE9E1]"
                        }`}
                      >
                        {renderIcon(item.iconName, isSelected)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-display line-clamp-2 text-base font-semibold leading-snug text-[#141213] sm:line-clamp-1">
                          {item.name}
                        </div>
                        <div className="line-clamp-2 text-xs leading-snug text-[#66605C] sm:line-clamp-1">
                          {item.shortTag}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="animate-fadeIn mt-3 pl-12">
                        <p className="text-sm leading-relaxed text-[#504C4A]">
                          {item.plainSummary}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (activeCatalogModule) setPreviewItem(activeCatalogModule);
                            else onTrySandbox();
                          }}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A5200] hover:underline"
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
                {filteredProfiles.length > 4 ? (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-10 bg-gradient-to-t from-[#F7F5F0] via-[#F7F5F0]/75 to-transparent lg:block" />
                ) : null}
              </div>
              {filteredProfiles.length > 4 ? (
                <div className="mt-2 hidden items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A837D] lg:flex">
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  <span>Scroll list</span>
                </div>
              ) : null}
            </div>
          </div>

          {/* Right: Spacious Editorial Story Card — South Asian Corporate Imagery */}
          <div className="lg:col-span-7">
            {activeProfile && (
              <div className="nc-neu-card nc-neu-card-hover overflow-hidden rounded-3xl xl:flex xl:items-stretch">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1D191A] xl:aspect-auto xl:h-auto xl:min-h-[23rem] xl:w-[44%] xl:shrink-0 xl:self-stretch">
                  {!failedImgs[activeProfile.image] ? (
                    <img
                      key={activeProfile.image}
                      src={activeProfile.image}
                      alt={activeProfile.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImgs((prev) => ({ ...prev, [activeProfile.image]: true }))
                      }
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1F1B1C] to-[#3B2E22] p-8 text-white">
                      <span className="font-display text-xl font-semibold">{activeProfile.name}</span>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120F10]/90 via-[#120F10]/25 to-transparent" />

                  <div className="absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-6">
                    <p className="text-xs font-medium tracking-wide text-[#F7B963]">
                      {activeProfile.kicker}
                    </p>
                    <h3 className="font-display mt-1 max-w-[30ch] text-xl font-semibold leading-snug text-white sm:text-2xl [text-wrap:balance]">
                      {activeProfile.headline}
                    </h3>
                  </div>
                </div>

                <div className="p-6 sm:p-8 xl:flex xl:w-[56%] xl:flex-col xl:p-6">
                  <p className="text-sm leading-relaxed text-[#504C4A] sm:text-[15px]">
                    {activeProfile.problemSolved}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-[#ECE7DF] pt-5">
                    {activeProfile.outcomes.map((outcome) => (
                      <li
                        key={outcome}
                        className="flex items-start gap-2.5 text-sm text-[#1D1A1B]"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#197A50]" strokeWidth={2.25} />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#ECE7DF] pt-6 xl:mt-auto xl:pt-5">
                    <button
                      type="button"
                      onClick={() => {
                        if (activeCatalogModule) setPreviewItem(activeCatalogModule);
                        else onTrySandbox();
                      }}
                      className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-[#141213]"
                    >
                      <Eye className="h-4 w-4" />
                      <span>Preview live walkthrough</span>
                    </button>

                    {activeProfile.actionType === "enlist" ? (
                      <button
                        type="button"
                        onClick={() =>
                          onEnlist("Custom Enablement", `Interested in ${activeProfile.name}`)
                        }
                        className="nc-neu-btn nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-medium text-[#141213]"
                      >
                        <span>Enlist your business</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onTrySandbox}
                        className="nc-neu-btn nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-medium text-[#141213]"
                      >
                        <span>Start free trial</span>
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

      <ModuleServicePreviewModal
        item={previewItem}
        showPricing={false}
        onClose={() => setPreviewItem(null)}
        onTrySandbox={onTrySandbox}
        onEnlist={onEnlist}
      />
    </section>
  );
}
