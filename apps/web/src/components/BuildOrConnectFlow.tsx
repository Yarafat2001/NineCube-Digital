import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Globe2, ShieldCheck, Store, Users } from "lucide-react";

type ConnectPathId = "existing-site" | "all-in-one";

interface StepItem {
  num: string;
  tabLabel: string;
  title: string;
  summary: string;
  highlights: string[];
  actionPreview: { label: string; value: string; status: string }[];
  highlightLabel: string;
  highlightValue: string;
}

const PATH_CONFIG: Record<
  ConnectPathId,
  {
    id: ConnectPathId;
    title: string;
    steps: StepItem[];
  }
> = {
  "existing-site": {
    id: "existing-site",
    title: "Already Have a Website",
    steps: [
      {
        num: "01",
        tabLabel: "Keep Storefront",
        title: "Keep buyers on your current website with zero rebuilds.",
        summary: "WooCommerce, Shopify, or custom sites keep running while orders flow straight into NineCube.",
        highlights: ["Zero downtime or domain changes", "Automatic duplicate order guard"],
        actionPreview: [
          { label: "Website", value: "WooCommerce / Shopify", status: "Live" },
          { label: "Sync", value: "Order #4108 Pulled", status: "Verified" }
        ],
        highlightLabel: "Migration downtime",
        highlightValue: "0 hours"
      },
      {
        num: "02",
        tabLabel: "Sync Pay & Couriers",
        title: "Match SSLCommerz, bKash, Stripe, and Steadfast together.",
        summary: "Payments and courier parcel cash show up side-by-side so missing payouts get caught early.",
        highlights: ["Direct Steadfast parcel booking", "Instant payment confirmation"],
        actionPreview: [
          { label: "Gateway", value: "bKash & Stripe", status: "Matched" },
          { label: "Courier", value: "Steadfast Pickup", status: "Booked" }
        ],
        highlightLabel: "Connected tools",
        highlightValue: "Pay · Courier"
      },
      {
        num: "03",
        tabLabel: "Teams & Stock",
        title: "Move warehouse, billing, and 7 teams off spreadsheets.",
        summary: "Every restock, B2B invoice link, and department budget updates inside one clear workspace.",
        highlights: ["Low-stock reorder warnings", "Shareable BDT & USD pay links"],
        actionPreview: [
          { label: "Stock", value: "Warehouse Ledger", status: "Locked" },
          { label: "Teams", value: "7 Departments", status: "On Track" }
        ],
        highlightLabel: "Unified workspace",
        highlightValue: "7 Teams"
      },
      {
        num: "04",
        tabLabel: "Owner Profit",
        title: "See net profit and 3-way cash checks on one private screen.",
        summary: "Compare orders, courier cash, and bank deposits in seconds without chasing staff reports.",
        highlights: ["Private Owner profit margin view", "Full staff activity history log"],
        actionPreview: [
          { label: "3-Way Match", value: "Orders · Courier · Bank", status: "99% Clear" },
          { label: "Net Margin", value: "BDT & USD Totals", status: "Live" }
        ],
        highlightLabel: "Owner oversight",
        highlightValue: "3-Way Match"
      }
    ]
  },
  "all-in-one": {
    id: "all-in-one",
    title: "No Website Yet / All-in-One",
    steps: [
      {
        num: "01",
        tabLabel: "Online Store",
        title: "Launch your BDT & USD storefront backed by live stock.",
        summary: "Set up products, prices, and low-stock rules quickly without hiring outside agencies.",
        highlights: ["Oversell-proof checkout lock", "Clean mobile storefront ready"],
        actionPreview: [
          { label: "Catalog", value: "BDT & USD Pricing", status: "Ready" },
          { label: "Stock Guard", value: "Auto-Reserved", status: "Active" }
        ],
        highlightLabel: "Currencies",
        highlightValue: "BDT & USD"
      },
      {
        num: "02",
        tabLabel: "Orders & Couriers",
        title: "Accept bKash, cards, or COD and book parcels in clicks.",
        summary: "Turn every customer checkout straight into a packing slip and Steadfast courier tracking ID.",
        highlights: ["bKash, Nagad, SSLCommerz & Stripe", "Returned parcel stock checks"],
        actionPreview: [
          { label: "Checkout", value: "Paid via bKash", status: "Confirmed" },
          { label: "Delivery", value: "Steadfast Courier", status: "Dispatched" }
        ],
        highlightLabel: "Checkout lock",
        highlightValue: "Zero Oversell"
      },
      {
        num: "03",
        tabLabel: "Billing & Teams",
        title: "Send B2B invoice pay links and run 7 teams in one place.",
        summary: "Track customer help tickets, monthly team budgets, and staff roles with clear accountability.",
        highlights: ["1-tap shareable invoice links", "5 separated user permission roles"],
        actionPreview: [
          { label: "Billing", value: "Invoice Link Shared", status: "Paid" },
          { label: "Permissions", value: "5 Team Roles", status: "Protected" }
        ],
        highlightLabel: "Team clarity",
        highlightValue: "5 Clear Roles"
      },
      {
        num: "04",
        tabLabel: "Profit & Trade",
        title: "Grow margins and connect across South Asia Merchant Club.",
        summary: "Monitor true profit daily while discovering verified regional suppliers, wholesalers, and factories.",
        highlights: ["Owner profit cockpit included", "Optional done-for-you growth services"],
        actionPreview: [
          { label: "Cockpit", value: "Net Profit & Alerts", status: "Live" },
          { label: "Trade Hub", value: "South Asia Partners", status: "Verified" }
        ],
        highlightLabel: "Regional trade",
        highlightValue: "South Asia"
      }
    ]
  }
};

export function BuildOrConnectFlow({
  onEnlist,
  onTrySandbox
}: {
  onEnlist: (planTier?: string, note?: string) => void;
  onTrySandbox: () => void;
}) {
  const [activePath, setActivePath] = useState<ConnectPathId>("existing-site");
  const [stepIdx, setStepIdx] = useState(0);

  const path = PATH_CONFIG[activePath];
  const step = path.steps[stepIdx] || path.steps[0];

  function switchPath(nextPath: ConnectPathId) {
    setActivePath(nextPath);
    setStepIdx(0);
  }

  return (
    <section id="build-or-connect" className="border-y border-[#CFC9BE] bg-[#DFDAD1] nc-section">
      <div className="nc-container nc-gutter">
        {/* Clean Header + 2-Path Toggle */}
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[56ch]">
            <p className="nc-eyebrow text-[#9E5700]">Build or Connect With NineCube Digital</p>
            <h2 className="font-display nc-h2 mt-2 text-[#141213]">
              Start fresh or connect your current store.
            </h2>
          </div>

          <div
            className="nc-neu-inset grid w-full grid-cols-1 gap-1.5 rounded-2xl p-1.5 sm:inline-flex sm:w-auto"
            role="tablist"
            aria-label="Choose your starting setup"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activePath === "existing-site"}
              onClick={() => switchPath("existing-site")}
              className={`nc-transition nc-text-xs inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 font-semibold ${
                activePath === "existing-site"
                  ? "nc-neu-card text-[#141213]"
                  : "text-[#504C4A] hover:text-[#141213]"
              }`}
            >
              <Globe2 className="h-4 w-4 text-[#9E5700]" />
              <span>Already Have a Website</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activePath === "all-in-one"}
              onClick={() => switchPath("all-in-one")}
              className={`nc-transition nc-text-xs inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 font-semibold ${
                activePath === "all-in-one"
                  ? "nc-neu-card text-[#141213]"
                  : "text-[#504C4A] hover:text-[#141213]"
              }`}
            >
              <Store className="h-4 w-4 text-[#9E5700]" />
              <span>No Website Yet / All-in-One</span>
            </button>
          </div>
        </div>

        {/* Step-by-Step Interactive Container */}
        <div className="nc-neu-card mt-6 overflow-hidden rounded-2xl">
          <div
            className="grid grid-cols-2 border-b border-[#DFDBD3] bg-[#EAE6DF]/70 lg:grid-cols-4"
            role="tablist"
            aria-label="Step-by-step path"
          >
            {path.steps.map((item, idx) => {
              const isCurrent = idx === stepIdx;
              return (
                <button
                  key={item.num}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => setStepIdx(idx)}
                  className={`nc-transition flex min-h-[62px] flex-col justify-center border-b-2 px-4 py-2.5 text-left sm:px-5 ${
                    isCurrent
                      ? "border-[#F59626] bg-[#F4F2ED] text-[#141213]"
                      : "border-transparent text-[#504C4A] hover:bg-[#EAE6DF] hover:text-[#141213]"
                  }`}
                >
                  <span className={`font-mono-num nc-text-xs font-semibold ${isCurrent ? "text-[#9E5700]" : "text-[#6E6966]"}`}>
                    Step {item.num}
                  </span>
                  <span className="nc-text-sm mt-0.5 truncate font-semibold">{item.tabLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="nc-card-pad grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-6">
              <h3 className="font-display nc-h3 text-[#141213]">{step.title}</h3>
              <p className="nc-body mt-2 text-[#504C4A]">{step.summary}</p>

              <ul className="nc-text-sm mt-4 space-y-2 text-[#2A2627]">
                {step.highlights.map((line) => (
                  <li key={line} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-[#1E8A5C]" strokeWidth={2} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="nc-neu-btn nc-text-xs inline-flex min-h-10 items-center gap-1 whitespace-nowrap rounded-xl px-3 font-medium text-[#141213] disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (stepIdx < path.steps.length - 1) setStepIdx((i) => i + 1);
                    else onEnlist("Growth", `Interested in ${path.title} workflow on NineCube Digital.`);
                  }}
                  className="nc-neu-accent nc-text-xs inline-flex min-h-10 items-center gap-1 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213]"
                >
                  <span>{stepIdx < path.steps.length - 1 ? "Next step" : "Enlist your business"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onTrySandbox}
                  className="nc-text-xs inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap px-2 font-semibold text-[#9E5700] hover:underline"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Try 24h workspace</span>
                </button>
              </div>
            </div>

            {/* Live Action Snapshot Panel */}
            <div className="rounded-2xl bg-[#141112] p-5 text-[#F3EFEA] lg:col-span-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <div className="nc-text-xs text-[#B5AEA7]">{step.highlightLabel}</div>
                  <div className="font-display text-xl font-semibold text-white">{step.highlightValue}</div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2FB879]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Verified Flow</span>
                </span>
              </div>

              <div key={`${activePath}-${stepIdx}`} className="nc-demo-row-enter mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {step.actionPreview.map((row) => (
                  <div key={row.label} className="rounded-xl border border-white/10 bg-white/8 p-3.5">
                    <div className="text-[11px] text-[#B5AEA7]">{row.label}</div>
                    <div className="nc-text-sm mt-0.5 font-semibold text-white">{row.value}</div>
                    <div className="font-mono-num mt-1 text-[11px] font-semibold text-[#F59626]">{row.status}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
