import React from "react";
import { ArrowRight, ShieldCheck, X } from "lucide-react";

export type PolicyDocKey = "rbac" | "ledger" | "privacy" | "terms" | null;

const POLICY_PILLARS = [
  {
    key: "rbac" as const,
    num: "01",
    title: "Role-Based Access Control",
    desc: "Dedicated permissions separate owners, operations staff, warehouse teams, and customers so financial margins and sensitive controls stay protected."
  },
  {
    key: "ledger" as const,
    num: "02",
    title: "Complete Audit Accountability",
    desc: "Orders, stock movements, invoices, and executive approvals are recorded chronologically in exact multi-currency totals for clear oversight."
  },
  {
    key: "privacy" as const,
    num: "03",
    title: "Zero Lock-In & Verified Trade",
    desc: "Connect existing storefronts and payment providers without forced migration, export records cleanly, and access Merchant Club trade contacts only after verification."
  }
];

export const POLICY_DOCS: Record<
  Exclude<PolicyDocKey, null>,
  { title: string; subtitle: string; clauses: { heading: string; body: string }[] }
> = {
  rbac: {
    title: "Role-Based Access & Governance Policy",
    subtitle: "NineCube Digital · Access Control Standard",
    clauses: [
      {
        heading: "1. Five Separated User Roles",
        body: "Accounts operate under five structured roles: Public Visitor, Customer, Operations Staff, Warehouse & Inventory, and Business Owner / MD. Each role only sees the tools required for its work."
      },
      {
        heading: "2. Financial & Operational Boundaries",
        body: "Operations staff handle daily orders, invoices, and customer support without access to company-wide net profit, paid invoice voids, or team permission settings. Warehouse teams manage stock without viewing billing records."
      },
      {
        heading: "3. Isolated Client Workspaces & Trial Sandbox",
        body: "Every client organization operates in its own isolated workspace. Public 24-hour sandboxes run strictly on temporary sample data and never touch live accounts."
      }
    ]
  },
  ledger: {
    title: "Accounting & Record Accuracy Policy",
    subtitle: "NineCube Digital · Operational Integrity Standard",
    clauses: [
      {
        heading: "1. Stock & Order Accuracy",
        body: "Checkout reservations lock available stock automatically to prevent overselling across storefronts and connected channels. Every adjustment logs who made the change and when."
      },
      {
        heading: "2. Exact BDT & USD Currency Records",
        body: "Invoices, settlements, and reports across BDT and USD are stored with exact currency precision to avoid rounding mismatches."
      },
      {
        heading: "3. Three-Way Settlement Checks",
        body: "The Owner Profit Overview compares customer orders, courier delivery updates, and payment gateway payouts so finance teams catch delayed or missing remittances quickly."
      }
    ]
  },
  privacy: {
    title: "Data Ownership, Privacy & South Asia Trade Policy",
    subtitle: "NineCube Digital · Privacy & Data Protection",
    clauses: [
      {
        heading: "1. Your Business Keeps Data Ownership",
        body: "You retain full ownership of your product catalog, customer history, invoices, and accounting records. Connected storefronts and gateways can be disconnected at any time with clean data exports."
      },
      {
        heading: "2. Verified Trade Across South Asia",
        body: "To maintain a trustworthy South Asia B2B network across manufacturers, wholesalers, distributors, exporters, and service providers, direct member contacts are shared only after business verification."
      },
      {
        heading: "3. Public Preview vs. Private Workspace",
        body: "The public website provides workflow demos, transparent plans, and South Asia partner previews. Your live operational modules, custom service scopes, and financial records remain protected inside your signed-in workspace."
      }
    ]
  },
  terms: {
    title: "Terms of Business Service & Platform Agreement",
    subtitle: "NineCube Digital · Commercial Terms",
    clauses: [
      {
        heading: "1. Workspace Subscriptions & Scoped Services",
        body: "Monthly and yearly software plans cover modular tools selected for your team. Done-for-you enablement services and custom builds follow an agreed delivery scope and milestone schedule."
      },
      {
        heading: "2. Partner Programs & Merchant Club Conduct",
        body: "Implementation partners, channel agencies, and Merchant Club members agree to honest business representation, verified trade documentation, and confidential treatment of shared buyer/supplier inquiries."
      },
      {
        heading: "3. Billing in BDT & USD, Cancellations & Exports",
        body: "Subscriptions are billed transparently in BDT or USD with no hidden per-order surprises. You can export your full order, stock, invoice, and ledger history at any time before closing an account."
      }
    ]
  }
};

export function GovernancePolicySection({
  onOpenPolicy
}: {
  onOpenPolicy: (doc: Exclude<PolicyDocKey, null>) => void;
}) {
  return (
    <section id="governance" className="border-t border-[#CFC9BE] nc-section">
      <div className="nc-container nc-gutter">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-[54ch]">
            <p className="nc-eyebrow text-[#9E5700]">Governance &amp; Trust</p>
            <h2 className="font-display nc-h2 mt-2 text-[#141213]">
              Built for accountability, privacy, and control.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenPolicy("rbac")}
            className="nc-neu-btn nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 font-medium text-[#141213]"
          >
            <ShieldCheck className="h-4 w-4 text-[#1E8A5C]" />
            <span>Read full policy brief</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {POLICY_PILLARS.map((item, idx) => (
            <article
              key={item.key}
              className={`nc-neu-card nc-neu-card-hover nc-card-pad flex flex-col justify-between rounded-2xl ${
                idx === 2 ? "md:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="nc-neu-inset font-mono-num nc-text-xs inline-flex h-8 w-8 items-center justify-center rounded-lg font-semibold text-[#9E5700]">
                    {item.num}
                  </span>
                  <span className="nc-text-xs font-medium text-[#6E6966]">Platform Standard</span>
                </div>
                <h3 className="font-display nc-card-title mt-4 text-[#141213]">
                  {item.title}
                </h3>
                <p className="nc-text-sm mt-2 leading-relaxed text-[#504C4A]">{item.desc}</p>
              </div>
              <div className="mt-5 border-t border-[#E0DCD4] pt-3.5">
                <button
                  type="button"
                  onClick={() => onOpenPolicy(item.key)}
                  className="nc-text-xs inline-flex items-center gap-1 font-semibold text-[#9E5700] hover:underline"
                >
                  <span>View policy details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PolicyBriefModal({
  activeDoc,
  onClose,
  onSwitchDoc
}: {
  activeDoc: PolicyDocKey;
  onClose: () => void;
  onSwitchDoc: (doc: Exclude<PolicyDocKey, null>) => void;
}) {
  if (!activeDoc) return null;
  const doc = POLICY_DOCS[activeDoc];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141112]/60 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      onClick={onClose}
    >
      <div
        className="nc-neu-card nc-card-pad max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#DFDBD3] pb-4">
          <div className="min-w-0">
            <div className="nc-eyebrow text-[#9E5700]">
              {doc.subtitle}
            </div>
            <h3 id="policy-modal-title" className="font-display nc-card-title mt-1 text-[#141213]">
              {doc.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy brief"
            className="nc-neu-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#141213]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="nc-neu-inset mt-4 flex w-full flex-wrap gap-1 rounded-xl p-1 sm:inline-flex sm:w-auto">
          {(
            [
              ["rbac", "Access & Roles"],
              ["ledger", "Accounting Policy"],
              ["privacy", "Privacy & Trade"],
              ["terms", "Terms of Service"]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onSwitchDoc(key)}
              className={`nc-text-xs min-h-9 flex-1 whitespace-nowrap rounded-lg px-3 font-medium transition-all sm:flex-initial ${
                activeDoc === key ? "nc-neu-card text-[#141213]" : "text-[#504C4A] hover:text-[#141213]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-5">
          {doc.clauses.map((clause) => (
            <div key={clause.heading}>
              <h4 className="font-display nc-text-sm font-semibold text-[#141213]">{clause.heading}</h4>
              <p className="nc-text-sm mt-1.5 leading-relaxed text-[#504C4A]">{clause.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-end border-t border-[#DFDBD3] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="nc-neu-accent nc-text-sm min-h-10 rounded-xl px-5 font-semibold text-[#141213]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
