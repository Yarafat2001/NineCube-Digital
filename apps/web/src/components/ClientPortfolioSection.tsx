import React from "react";
import { ArrowUpRight } from "lucide-react";
import { SectionHeader } from "./SectionHeader";

interface PortfolioWebsite {
  id: string;
  name: string;
  href: string;
}

const DELIVERED_PORTFOLIO: PortfolioWebsite[] = [
  {
    id: "rexyl",
    name: "Rexyl Textile Limited",
    href: "https://www.google.com/search?q=Rexyl+Textile+Limited"
  },
  {
    id: "rexyl-portal",
    name: "Rexyl Export Buyer Portal",
    href: "https://www.google.com/search?q=Rexyl+Textile+Export+Buyer+Portal"
  },
  {
    id: "showroom-store",
    name: "Showroom & Webstore Suite",
    href: "https://www.google.com/search?q=Omnichannel+Showroom+Webstore+Platform"
  },
  {
    id: "wholesale-portal",
    name: "Wholesale Dealer Ordering Site",
    href: "https://www.google.com/search?q=B2B+Wholesale+Dealer+Ordering+Portal"
  }
];

function BrandEmblem({ id }: { id: string }) {
  switch (id) {
    case "rexyl":
      return (
        <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#181516" />
          <path
            d="M14 15h11.5c4.2 0 7 2.5 7 6.3 0 2.9-1.6 5-4.3 5.8L33 34h-5l-4.2-6.2H18.5V34H14V15Zm4.5 9.2h6.5c2 0 3.2-.9 3.2-2.6 0-1.7-1.2-2.6-3.2-2.6h-6.5v5.2Z"
            fill="#F59626"
          />
        </svg>
      );
    case "rexyl-portal":
      return (
        <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#1E2D40" />
          <path d="M13 17h22v4H13v-4Zm0 8h15v4H13v-4Z" fill="#F3EFEA" />
          <circle cx="33" cy="31" r="4" fill="#F59626" />
        </svg>
      );
    case "showroom-store":
      return (
        <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#1F3A32" />
          <path
            d="M16 20h16l-1.5 14h-13L16 20Z"
            fill="none"
            stroke="#F3EFEA"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M20 20v-2.5a4 4 0 0 1 8 0V20"
            fill="none"
            stroke="#F59626"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="#2A211B" />
          <rect x="13" y="15" width="9" height="8" rx="2" fill="#F59626" />
          <rect x="26" y="15" width="9" height="8" rx="2" fill="#F3EFEA" />
          <rect x="13" y="26" width="22" height="7" rx="2" fill="#F3EFEA" fillOpacity="0.88" />
        </svg>
      );
  }
}

export function ClientPortfolioSection({
  onEnlist,
  onTrySandbox
}: {
  onEnlist: (planTier?: string, note?: string) => void;
  onTrySandbox?: () => void;
}) {
  return (
    <section
      id="client-systems"
      className="border-t border-[#D5D0C6] bg-[#F4F1EA] py-12 lg:py-16"
    >
      <div className="nc-container nc-gutter">
        <SectionHeader
          eyebrow="Client & Solution Portfolio"
          title="Website systems we build for real businesses."
          actions={
            <button
              type="button"
              onClick={() =>
                onEnlist(
                  "Professional",
                  "Interested in building a corporate & online commerce website system."
                )
              }
              className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-sm font-semibold text-[#141213]"
            >
              <span>Request a custom site</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          }
        />

        {/* Pure Corporate Logo + Direct Website Hyperlink Grid (Zero popups, zero extended text) */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERED_PORTFOLIO.map((site) => (
            <a
              key={site.id}
              href={site.href}
              target="_blank"
              rel="noopener noreferrer"
              className="nc-neu-card nc-neu-card-hover group flex items-center gap-3.5 rounded-2xl p-4 sm:p-5"
            >
              <BrandEmblem id={site.id} />

              <span className="font-display inline-flex min-w-0 flex-1 items-center justify-between gap-2 text-sm font-semibold text-[#141213] group-hover:text-[#9A5200] sm:text-[15px]">
                <span className="line-clamp-2 min-w-0 underline decoration-[#D8CBB8] underline-offset-4 group-hover:decoration-[#9A5200]">
                  {site.name}
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9A5200]" />
              </span>
            </a>
          ))}
        </div>
      </div>

      <CorporatePrototypeModal
        prototype={activePrototype}
        onClose={() => setActivePrototype(null)}
        onTrySandbox={onTrySandbox || (() => onEnlist("Professional", "Requesting live workspace trial."))}
        onEnlist={onEnlist}
      />
    </section>
  );
}
