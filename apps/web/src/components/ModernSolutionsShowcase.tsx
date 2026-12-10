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
    name: "Online Store & Corporate Web",
    shortTag: "Storefront, bKash & cards",
    category: "sell",
    iconName: "ShoppingBag",
    kicker: "Online Selling · Brand & Checkout",
    headline: "Sell cleanly online without messy chat orders.",
    plainSummary:
      "Give buyers a reliable webshop with bKash, Nagad, cards, and cash on delivery connected straight to your inventory.",
    problemSolved:
      "Stops missed chat messages, manual order typing, and accidental overselling during busy sales campaigns.",
    image: "/images/enabler-omnichannel-studio.jpg",
    alt: "Online store team reviewing sales and product performance at desktop workstations",
    outcomes: [
      "Mobile-ready shop & corporate site under your brand",
      "Automatic stock lock the moment a customer checks out",
      "bKash, Nagad, card & cash-on-delivery checkout ready"
    ],
    actionType: "sandbox"
  },
  {
    id: "inventory",
    name: "Warehouse Stock & Courier Dispatch",
    shortTag: "Live stock & 1-click Steadfast",
    category: "stock",
    iconName: "Package",
    kicker: "Fulfillment · Stock & Delivery",
    headline: "Know exact shelf counts and book couriers in seconds.",
    plainSummary:
      "Track incoming stock, print neat packing slips, send parcels to Steadfast or DHL, and log returned items cleanly.",
    problemSolved:
      "Eliminates evening copy-pasting into courier portals and catches low-stock items before best-sellers run out.",
    image: "/images/sa-corp-fulfillment.jpg",
    alt: "South Asian fulfillment specialist scanning packaged cartons inside a modern warehouse",
    outcomes: [
      "Real-time stock updates on every order and restock",
      "One-click courier booking with live parcel tracking",
      "Low-stock alerts and returned parcel inspection logs"
    ],
    actionType: "sandbox"
  },
  {
    id: "businesscore",
    name: "Team & Department Alignment",
    shortTag: "7 departments & role access",
    category: "team",
    iconName: "Briefcase",
    kicker: "Operations · Teams & Accountability",
    headline: "Keep sales, warehouse, and finance on the same page.",
    plainSummary:
      "Organize staff into clear department workspaces with monthly spend limits, assigned tasks, and protected permissions.",
    problemSolved:
      "Replaces scattered WhatsApp instructions and spreadsheets so every team lead knows their weekly priorities.",
    image: "/images/sa-corp-trade.jpg",
    alt: "South Asian apparel and trade executives reviewing samples and product timelines together",
    outcomes: [
      "Separate workspaces for sales, stock, support & finance",
      "Staff permissions matched cleanly to each role",
      "Clear monthly budgets and deliverable tracking"
    ],
    actionType: "sandbox"
  },
  {
    id: "crm",
    name: "Repeat Buyers & Help Desk",
    shortTag: "Buyer history & support queue",
    category: "sell",
    iconName: "Users2",
    kicker: "Customer Care · Retention",
    headline: "Turn first-time shoppers into loyal repeat accounts.",
    plainSummary:
      "Keep every buyer's order history, wholesale preferences, and delivery support tickets linked together in one directory.",
    problemSolved:
      "Staff answer customer questions faster without asking buyers to repeat order numbers or search old threads.",
    image: "/images/story-boutique.jpg",
    alt: "Retail associate helping a customer choose a leather bag inside a boutique",
    outcomes: [
      "Searchable directory of retail and wholesale buyers",
      "Support tickets linked directly to invoices & parcels",
      "Scheduled follow-up reminders for repeat reorders"
    ],
    actionType: "sandbox"
  },
  {
    id: "reports",
    name: "Owner Profit & Cash Oversight",
    shortTag: "Net margin & bank matching",
    category: "team",
    iconName: "LineChart",
    kicker: "Leadership · Financial Clarity",
    headline: "See true net margin and courier payouts at a glance.",
    plainSummary:
      "An owner-only view summarizing daily revenue, expenses, and automatic checks between delivered parcels and bank deposits.",
    problemSolved:
      "Never wait until month-end to see whether the business made money or if courier cash settlements are missing.",
    image: "/images/sa-corp-executive.jpg",
    alt: "South Asian managing director and senior leadership reviewing company performance in executive boardroom",
    outcomes: [
      "Clear daily profit view across local and export sales",
      "Automatic order, courier COD & bank payout matching",
      "Complete activity record across staff approvals"
    ],
    actionType: "sandbox"
  },
  {
    id: "strategy",
    name: "Guided Onboarding & Custom Builds",
    shortTag: "Setup, training & bespoke tools",
    category: "services",
    iconName: "Compass",
    kicker: "Enablement · Hands-On Delivery",
    headline: "Let our specialists set up, train, or build around your rules.",
    plainSummary:
      "From brand design and staff workshops to custom B2B dealer portals and ERP bridges, our team handles the heavy lifting.",
    problemSolved:
      "Helps busy companies launch smoothly without pulling founders away from daily trade and client relationships.",
    image: "/images/corp-cmp-executive.jpg",
    alt: "Executive team planning a system rollout around a boardroom table at dusk",
    outcomes: [
      "Practical 90-day rollout and role-based team training",
      "Store setup, payment/courier wiring & catalog launch",
      "Custom buyer portals and legacy software integrations"
    ],
    actionType: "enlist"
  }
];

const CATEGORY_TABS = [
  { id: "all", label: "All Solutions" },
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
          eyebrow="Solutions"
          title="One system for everyday business bottlenecks."
          lead="Select a challenge below to see how our tools and specialists keep sales, stock, teams, and cash flow connected."
          actions={
            onNavigateSolutions ? (
              <button
                type="button"
                onClick={onNavigateSolutions}
                className="nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap font-semibold text-[#9A5200] hover:text-[#141213]"
              >
                <span>Explore full solutions guide</span>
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
                        ? "my-1.5 bg-white shadow-sm"
                        : "hover:bg-white/50"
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
              <div className="overflow-hidden rounded-3xl border border-[#DFDBD3] bg-white shadow-sm xl:flex xl:items-stretch">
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
