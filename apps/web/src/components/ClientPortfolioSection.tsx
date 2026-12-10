import React, { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionHeader } from "./SectionHeader";

type ClientSystem = {
  name: string;
  sector: string;
  system: string;
  summary: string;
  image: string;
  alt: string;
  tag: string;
};

const CLIENT_SYSTEMS: ClientSystem[] = [
  {
    name: "Rexyl Textile Limited",
    sector: "Textile & export",
    system: "Corporate website + dealer portal",
    summary:
      "Buyer catalog, size charts, pro-forma invoices, and sample tracking in one place for the sales team.",
    image: "/images/sa-corp-trade.jpg",
    alt: "Textile executives reviewing fabric samples and buyer orders together",
    tag: "Website system"
  },
  {
    name: "Dhaka Thread & Co.",
    sector: "Demo storefront",
    system: "Online store + stock + courier",
    summary:
      "A live demo of a D2C shop with bKash checkout, live stock counts, and Steadfast dispatch.",
    image: "/images/enabler-omnichannel-studio.jpg",
    alt: "Online store team reviewing web orders and payment activity",
    tag: "Live demo"
  },
  {
    name: "Regional wholesale distributor",
    sector: "Wholesale & distribution",
    system: "Dealer ordering + credit ledger",
    summary:
      "Repeat dealer orders, outstanding balances, and delivery tracking inside one simple portal.",
    image: "/images/enabler-crossborder-logistics.jpg",
    alt: "Delivery vans lined up at a regional logistics hub for wholesale dispatch",
    tag: "Custom system"
  },
  {
    name: "Multi-branch retail group",
    sector: "Retail",
    system: "Showroom + online store",
    summary:
      "One stock count across showrooms and web orders, with daily cash reconciliation for the owner.",
    image: "/images/story-boutique.jpg",
    alt: "Retail associate assisting a customer inside a boutique showroom",
    tag: "Omnichannel system"
  }
];

export function ClientPortfolioSection({
  onEnlist
}: {
  onEnlist: (planTier?: string, note?: string) => void;
}) {
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  return (
    <section
      id="client-systems"
      className="border-t border-[#D5D0C6] bg-[#F4F1EA] py-14 lg:py-20"
    >
      <div className="nc-container nc-gutter">
        <SectionHeader
          eyebrow="Client systems"
          title="Built for real businesses, not templates."
          lead="A few of the systems we design, build, and run for growing companies across South Asia."
          actions={
            <button
              type="button"
              onClick={() =>
                onEnlist(
                  "Professional",
                  "Interested in a client system similar to the portfolio examples."
                )
              }
              className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-sm font-semibold text-[#141213]"
            >
              <span>Request a similar build</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          }
        />

        <div className="mt-9 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {CLIENT_SYSTEMS.map((project) => (
            <article
              key={project.name}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#D8D2C8] bg-white shadow-sm transition-shadow duration-200 hover:shadow-md sm:flex-row"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1D191A] sm:aspect-auto sm:w-[42%] sm:shrink-0">
                {!failedImgs[project.image] ? (
                  <img
                    src={project.image}
                    alt={project.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    onError={() =>
                      setFailedImgs((prev) => ({ ...prev, [project.image]: true }))
                    }
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#211D1E] to-[#3B2E22] p-5 text-center">
                    <span className="font-display text-sm font-semibold text-[#F3EFEA]">
                      {project.sector}
                    </span>
                  </div>
                )}

                <span className="absolute left-3 top-3 inline-flex items-center rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                  {project.tag}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="text-xs font-medium text-[#9A5200]">{project.sector}</p>
                <h3 className="font-display mt-1 text-lg font-semibold leading-snug text-[#141213]">
                  {project.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-[#2A2627]">{project.system}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#504C4A]">{project.summary}</p>

                <button
                  type="button"
                  onClick={() =>
                    onEnlist(
                      "Professional",
                      `Interested in a system like ${project.name} — ${project.system}.`
                    )
                  }
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold text-[#141213] transition-colors hover:text-[#9A5200]"
                >
                  <span>Discuss a similar system</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-5 text-xs text-[#7A7571]">
          Demo systems are labelled. Client work is shared with permission.
        </p>
      </div>
    </section>
  );
}
