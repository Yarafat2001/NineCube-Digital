import React from "react";
import { ArrowRight, ShieldCheck, X } from "lucide-react";

export type PolicyDocKey = "rbac" | "ledger" | "privacy" | "terms" | null;

const POLICY_PILLARS = [
  {
    key: "rbac" as const,
    num: "01",
    title: "Role-Separated Team Access",
    desc: "Clear permissions separate owners, operations staff, warehouse teams, and customers so profit margins and company settings stay protected."
  },
  {
    key: "ledger" as const,
    num: "02",
    title: "Complete Activity Record",
    desc: "Orders, stock changes, invoices, and owner approvals are saved in chronological order across BDT and USD for simple financial review."
  },
  {
    key: "privacy" as const,
    num: "03",
    title: "No Lock-In & Verified Trade",
    desc: "Connect existing online stores and payment providers without migrating, export records anytime, and view trade partner contacts after verification."
  }
];

export const POLICY_DOCS: Record<
  Exclude<PolicyDocKey, null>,
  { title: string; subtitle: string; clauses: { heading: string; body: string }[] }
> = {
  rbac: {
    title: "Team Access & Roles Policy",
    subtitle: "NineCube Digital · Access Control Standard",
    clauses: [
      {
        heading: "1. Five Clear User Roles",
        body: "Accounts operate under five structured roles: Public Visitor, Customer, Operations Staff, Warehouse & Inventory, and Business Owner / MD. Each team member only sees what matches their job."
      },
      {
        heading: "2. Financial & Daily Work Boundaries",
        body: "Operations staff manage daily orders, invoices, and customer support without seeing company-wide net profit, voiding paid bills, or changing team permissions. Warehouse staff track stock without accessing billing."
      },
      {
        heading: "3. Separate Client Workspaces & Trial Sandbox",
        body: "Every company works inside its own private workspace. Public 24-hour free trials run strictly on sample data and never touch live customer records."
      }
    ]
  },
  ledger: {
    title: "Accounting & Record Accuracy Policy",
    subtitle: "NineCube Digital · Operational Standard",
    clauses: [
      {
        heading: "1. Stock & Order Accuracy",
        body: "Checkout automatically reserves available shelf stock so out-of-stock items are never sold twice. Every stock change records who updated it and when."
      },
      {
        heading: "2. Exact BDT & USD Currency Totals",
        body: "Invoices, customer payments, and reports across BDT and USD are recorded cleanly to avoid rounding errors or mismatched totals."
      },
      {
        heading: "3. Order, Courier & Bank Cash Checks",
        body: "The Owner Profit Overview matches customer orders, courier delivery scans, and bank deposits so finance teams catch missing cash payouts quickly."
      }
    ]
  },
  privacy: {
    title: "Data Ownership, Privacy & Regional Trade Policy",
    subtitle: "NineCube Digital · Privacy & Data Protection",
    clauses: [
      {
        heading: "1. Your Business Owns All Records",
        body: "You keep complete ownership of your product list, buyer directory, invoices, and financial history. Connected online shops and gateways can be disconnected anytime with full exports."
      },
      {
        heading: "2. Verified Business Trade by Zone",
        body: "To keep our regional trade network trustworthy across manufacturers, wholesalers, distributors, exporters, and advisors, direct partner contacts are unlocked only after business verification."
      },
      {
        heading: "3. Public Website vs. Private Workspace",
        body: "The public website provides interactive walkthroughs, clear plans, and trade zone previews. Your live orders, team tasks, and financial books stay strictly inside your signed-in account."
      }
    ]
  },
  terms: {
    title: "Terms of Business Service & Platform Agreement",
    subtitle: "NineCube Digital · Commercial Terms",
    clauses: [
      {
        heading: "1. Software Plans & Setup Services",
        body: "Monthly and yearly software plans cover tools selected for your business. Hands-on setup services and tailored projects follow an agreed schedule and scope."
      },
      {
        heading: "2. Partner Programs & Merchant Club Standards",
        body: "Implementation partners, referral agencies, and Merchant Club members agree to honest business representation, verified documents, and confidential handling of shared buyer or supplier requests."
      },
      {
        heading: "3. Transparent Billing in BDT & USD",
        body: "Plans are billed clearly in BDT or USD with no hidden per-order commissions. You can export your full order, stock, and invoice records anytime."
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
              Built for clear accountability, privacy, and business control.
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
