import React, { useMemo, useState } from "react";
import { ArrowRight, Globe2, MapPin, ShieldCheck } from "lucide-react";
import { CurrencyCode, formatMoney } from "../lib/api";

type ZoneName = "Bangladesh" | "India" | "Sri Lanka" | "Pakistan" | "Nepal";
type ZoneFilter = "All zones" | ZoneName;

interface SouthAsiaPartnerCard {
  id: string;
  role: string;
  zone: ZoneName;
  region: string;
  specialty: string;
  summary: string;
  actionLabel: string;
}

const SOUTH_ASIA_PARTNERS: SouthAsiaPartnerCard[] = [
  {
    id: "sa-mfg",
    role: "Manufacturer",
    zone: "Bangladesh",
    region: "Dhaka & Gazipur",
    specialty: "Knitwear, Woven Apparel & Export Packaging",
    summary: "Verified factory capacity for retail brands, private-label runs, and bulk replenishment orders.",
    actionLabel: "Connect"
  },
  {
    id: "sa-wholesale",
    role: "Supplier & Wholesaler",
    zone: "Bangladesh",
    region: "Chattogram & Narayanganj",
    specialty: "Fabrics, Leather Goods & Raw Materials",
    summary: "Reliable wholesale material sourcing with transparent lead times and bulk BDT/USD invoicing.",
    actionLabel: "Connect"
  },
  {
    id: "sa-dist",
    role: "Distributor & Retailer",
    zone: "India",
    region: "Kolkata & Delhi",
    specialty: "Consumer Goods & Multi-City Fulfillment",
    summary: "Regional distribution coverage for household essentials, apparel lines, and retail shelf placement.",
    actionLabel: "Connect"
  },
  {
    id: "sa-export",
    role: "Importer & Exporter",
    zone: "Sri Lanka",
    region: "Colombo & Bay of Bengal",
    specialty: "Regional Freight & Export Consolidation",
    summary: "Cross-border trade partners coordinating customs documentation, cargo consolidation, and wholesale delivery.",
    actionLabel: "Connect"
  },
  {
    id: "sa-logistics",
    role: "Cold-Chain & Fulfillment",
    zone: "Pakistan",
    region: "Karachi & Lahore",
    specialty: "Temperature-Controlled & Courier Logistics",
    summary: "Regional warehouse and last-mile transport operators serving food, healthcare, and FMCG brands.",
    actionLabel: "Connect"
  },
  {
    id: "sa-service",
    role: "Trade & Compliance Advisor",
    zone: "Nepal",
    region: "Kathmandu & South Asia Corridor",
    specialty: "Customs, Tax & Cross-Border Settlements",
    summary: "Specialists helping South Asian merchants structure cross-border billing, BIN/tax compliance, and trade terms.",
    actionLabel: "Enlist business"
  }
];

const ZONE_ORDER: ZoneName[] = ["Bangladesh", "India", "Sri Lanka", "Pakistan", "Nepal"];

export function MerchantClubSection({
  currency,
  onEnlist,
  onGoLogin
}: {
  currency: CurrencyCode;
  onEnlist: (planTier?: string, note?: string) => void;
  onGoLogin: () => void;
}) {
  const [activeZone, setActiveZone] = useState<ZoneFilter>("All zones");

  const zoneCounts = useMemo(() => {
    const counts = new Map<ZoneName, number>();
    for (const partner of SOUTH_ASIA_PARTNERS) {
      counts.set(partner.zone, (counts.get(partner.zone) ?? 0) + 1);
    }
    return counts;
  }, []);

  const visiblePartners = useMemo(
    () =>
      activeZone === "All zones"
        ? SOUTH_ASIA_PARTNERS
        : SOUTH_ASIA_PARTNERS.filter((partner) => partner.zone === activeZone),
    [activeZone]
  );

  return (
    <section id="club" className="border-t border-[#CFC9BE] bg-[#DFDAD1] nc-section">
      <div className="nc-container nc-gutter">
        {/* Regional Header */}
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-[62ch]">
            <div className="nc-eyebrow flex items-center gap-2 text-[#9E5700]">
              <Globe2 className="h-3.5 w-3.5" />
              <span>NineCube Digital Merchant Club · South Asia</span>
            </div>
            <h2 className="font-display nc-h2 mt-2.5 text-[#141213]">
              Verified B2B trade across South Asia&apos;s key zones.
            </h2>
            <p className="nc-body mt-2.5 text-[#504C4A]">
              Connect directly with vetted manufacturers, suppliers, distributors, importers/exporters, and trade
              advisors across Bangladesh, India, Sri Lanka, Pakistan, and Nepal. Contact details are shared only after
              business verification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="nc-text-xs text-left lg:text-right">
              <div className="text-[#504C4A]">Membership fee</div>
              <div className="font-mono-num font-semibold text-[#141213]">
                {formatMoney(2500, currency)}/mo{" "}
                <span className="font-sans font-normal text-[#6E6966]">(included in Pro)</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onEnlist(
                  "Professional",
                  "Enlisting our business for NineCube Digital South Asia Merchant Club verification."
                )
              }
              className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213]"
            >
              <span>Enlist your business</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onGoLogin}
              className="nc-neu-btn nc-transition nc-text-sm inline-flex min-h-11 items-center whitespace-nowrap rounded-xl px-4 font-medium text-[#141213]"
            >
              Member Sign In
            </button>
          </div>
        </div>

        {/* South Asia zone selector */}
        <div className="mt-8 flex flex-col gap-3 border-y border-[#CFC9BE] py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter partners by South Asia zone">
            <span className="nc-text-xs mr-1 font-semibold uppercase tracking-wide text-[#6E6966]">Zones</span>
            {(["All zones", ...ZONE_ORDER] as ZoneFilter[]).map((zone) => {
              const selected = activeZone === zone;
              const count = zone === "All zones" ? SOUTH_ASIA_PARTNERS.length : zoneCounts.get(zone) ?? 0;
              return (
                <button
                  key={zone}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveZone(zone)}
                  className={`nc-transition nc-text-xs inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 font-medium ${
                    selected
                      ? "border-[#141213] bg-[#141213] text-[#F8F5F0]"
                      : "border-[#C4BEB4] bg-[#EAE6DF] text-[#504C4A] hover:border-[#141213] hover:text-[#141213]"
                  }`}
                >
                  <span>{zone}</span>
                  <span
                    className={`font-mono-num text-[10px] ${
                      selected ? "text-[#F59626]" : "text-[#8A837D]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="nc-text-xs font-medium text-[#6E6966]" aria-live="polite">
            {visiblePartners.length} of {SOUTH_ASIA_PARTNERS.length} verified partners
          </div>
        </div>

        {/* Clean Corporate Partner Cards (Zero Data Tables) */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePartners.map((partner) => (
            <article
              key={partner.id}
              className="nc-neu-card nc-neu-card-hover nc-card-pad flex flex-col justify-between rounded-2xl"
            >
              <div>
                <div className="nc-text-xs flex items-center justify-between gap-2 text-[#6E6966]">
                  <span className="font-semibold text-[#9E5700]">{partner.role}</span>
                  <span className="inline-flex items-center gap-1 text-[#1E8A5C]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Verified</span>
                  </span>
                </div>

                <h3 className="font-display nc-card-title mt-2 text-[#141213]">{partner.specialty}</h3>

                <div className="nc-text-xs mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[#504C4A]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EAE6DF] px-2 py-0.5 font-semibold text-[#141213]">
                    <MapPin className="h-3 w-3 text-[#9E5700]" />
                    {partner.zone}
                  </span>
                  <span className="text-[#8A837D]" aria-hidden="true">·</span>
                  <span className="font-medium">{partner.region}</span>
                </div>

                <p className="nc-text-sm mt-3 leading-relaxed text-[#504C4A]">{partner.summary}</p>
              </div>

              <div className="mt-5 border-t border-[#E0DCD4] pt-4">
                <button
                  type="button"
                  onClick={() =>
                    onEnlist(
                      "Professional",
                      `Merchant Club request: Interested in ${partner.role} network (${partner.zone} — ${partner.region} — ${partner.specialty}).`
                    )
                  }
                  className="nc-neu-btn nc-transition nc-text-xs inline-flex min-h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213] hover:bg-[#141213] hover:text-[#F8F5F0]"
                >
                  <span>{partner.actionLabel}</span>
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
