import { ArrowRight, ArrowUpRight, Building2, Store, Truck } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { PrototypeSystemId } from "./CorporatePrototypeModal";

interface PortfolioExample {
  id: string;
  name: string;
  description: string;
  prototypeId: PrototypeSystemId;
  icon: typeof Store;
}

const SYSTEM_EXAMPLES: PortfolioExample[] = [
  {
    id: "textile-export",
    name: "Textile export catalogue",
    description: "Fabric specs, sample requests and shipment milestones.",
    prototypeId: "textile-export",
    icon: Building2
  },
  {
    id: "showroom-store",
    name: "Dhaka showroom & webstore",
    description: "Shared stock, local payments and courier booking.",
    prototypeId: "dhakathread",
    icon: Store
  },
  {
    id: "branch-operations",
    name: "Multi-branch retail",
    description: "Customer follow-ups, stock transfers and daily totals.",
    prototypeId: "multibranch",
    icon: Building2
  },
  {
    id: "wholesale-portal",
    name: "Wholesale dealer ordering",
    description: "Repeat orders, VAT invoices and delivery tracking.",
    prototypeId: "wholesale",
    icon: Truck
  }
];

export function ClientPortfolioSection({
  onEnlist,
  onPreviewPrototype
}: {
  onEnlist: (planTier?: string, note?: string) => void;
  onPreviewPrototype: (id: PrototypeSystemId) => void;
}) {
  return (
    <section
      id="client-systems"
      className="border-t border-[#D5D0C6] bg-[#F4F1EA] py-12 lg:py-16"
    >
      <div className="nc-container nc-gutter">
        <SectionHeader
          eyebrow="Bangladesh-focused examples"
          title="See how connected business workflows fit together."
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

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SYSTEM_EXAMPLES.map((site) => {
            const Icon = site.icon;
            return (
              <button
                key={site.id}
                type="button"
                onClick={() => onPreviewPrototype(site.prototypeId)}
                aria-haspopup="dialog"
                aria-label={`Preview ${site.name} example`}
                className="nc-neu-card nc-neu-card-hover group flex min-h-[188px] flex-col items-start rounded-2xl p-5 text-left sm:p-6"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0ece3] text-[#9A5200]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="font-display mt-4 text-sm font-semibold text-[#141213] group-hover:text-[#9A5200] sm:text-[15px]">
                  {site.name}
                </span>
                <span className="nc-text-xs mt-1.5 leading-relaxed text-[#504C4A]">
                  {site.description}
                </span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-[#9A5200]">
                  Preview example
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
