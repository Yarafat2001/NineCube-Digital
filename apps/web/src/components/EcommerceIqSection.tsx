import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Globe2,
  MapPin,
  ShieldCheck,
  TrendingUp
} from "lucide-react";
import { CurrencyCode, formatMoney } from "../lib/api";

type ZoneName = "Bangladesh" | "India" | "Sri Lanka" | "Pakistan" | "Nepal";
type ZoneFilter = "All zones" | ZoneName;

interface IntelligenceBrief {
  id: string;
  tag: string;
  title: string;
  takeaway: string;
  metricLabel: string;
  metricValue: string;
  image: string;
  alt: string;
  points: string[];
}

const INTELLIGENCE_BRIEFS: IntelligenceBrief[] = [
  {
    id: "omnichannel",
    tag: "Showroom & Online",
    title: "Offline-to-online stores fulfill orders faster with shared stock.",
    takeaway:
      "Merchants connecting showroom counters and online storefronts reduce cancelled orders from out-of-stock surprises.",
    metricLabel: "Fulfillment speed gain",
    metricValue: "2.4x faster",
    image: "/images/sa-corp-commerce.jpg",
    alt: "Corporate team reviewing showroom and online order benchmarks",
    points: [
      "Shared live stock across walk-in counters and web checkout",
      "Same-day handover from store inventory to courier pickup",
      "Unified buyer history across physical and online receipts"
    ]
  },
  {
    id: "crossborder",
    tag: "Cross-Border Trade",
    title: "Dual-currency billing opens regional B2B and export buyers.",
    takeaway:
      "Clear BDT and USD invoicing lets manufacturers serve domestic distributors and international buyers on one ledger.",
    metricLabel: "Verified trade zones",
    metricValue: "5 countries",
    image: "/images/sa-corp-trade.jpg",
    alt: "Export leaders evaluating fabric quality and regional buyer orders",
    points: [
      "Direct wholesale quotes and settlement tracking in USD",
      "Matched factory batch counts before export dispatch",
      "Verified supplier and distributor directories"
    ]
  },
  {
    id: "margin",
    tag: "Margin & Courier Cash",
    title: "Daily courier cash matching protects net business profit.",
    takeaway:
      "Comparing delivered parcels directly against bank settlements stops silent cash leakage across busy campaigns.",
    metricLabel: "Cash match visibility",
    metricValue: "Daily clarity",
    image: "/images/enabler-crossborder-logistics.jpg",
    alt: "Logistics coordination team reviewing courier cash settlements",
    points: [
      "Clear view of delivered orders versus cash received",
      "Automatic deduction view for shipping and return fees",
      "Clean owner profit summary ready every evening"
    ]
  }
];

interface TradeZonePartnerCard {
  id: string;
  role: string;
  zone: ZoneName;
  region: string;
  specialty: string;
  summary: string;
  actionLabel: string;
}

const TRADE_ZONE_PARTNERS: TradeZonePartnerCard[] = [
  {
    id: "zone-mfg",
    role: "Manufacturer",
    zone: "Bangladesh",
    region: "Dhaka & Gazipur Zone",
    specialty: "Knitwear, Woven Apparel & Export Packaging",
    summary: "Verified factory capacity for retail brands, private-label runs, and bulk orders.",
    actionLabel: "Connect"
  },
  {
    id: "zone-wholesale",
    role: "Supplier & Wholesaler",
    zone: "Bangladesh",
    region: "Chattogram & Narayanganj Hub",
    specialty: "Fabrics, Leather Goods & Raw Materials",
    summary: "Reliable wholesale sourcing with clear lead times and BDT/USD billing.",
    actionLabel: "Connect"
  },
  {
    id: "zone-dist",
    role: "Distributor & Retailer",
    zone: "India",
    region: "Kolkata & Delhi Corridor",
    specialty: "Consumer Goods & Multi-City Distribution",
    summary: "Regional distribution coverage for retail shelf placement and consumer lines.",
    actionLabel: "Connect"
  },
  {
    id: "zone-export",
    role: "Importer & Exporter",
    zone: "Sri Lanka",
    region: "Colombo Port & Maritime Zone",
    specialty: "Regional Freight & Export Consolidation",
    summary: "Cross-border trade partners coordinating cargo consolidation and wholesale delivery.",
    actionLabel: "Connect"
  },
  {
    id: "zone-logistics",
    role: "Cold-Chain & Fulfillment",
    zone: "Pakistan",
    region: "Karachi & Lahore Logistics Zone",
    specialty: "Warehouse & Last-Mile Delivery",
    summary: "Regional warehouse and transport operators serving consumer and retail brands.",
    actionLabel: "Connect"
  },
  {
    id: "zone-service",
    role: "Trade & Compliance Advisor",
    zone: "Nepal",
    region: "Kathmandu Trade Corridor",
    specialty: "Customs, Tax & Cross-Border Settlements",
    summary: "Advisors helping verified regional businesses structure cross-border billing.",
    actionLabel: "Enlist business"
  }
];

const ZONE_ORDER: ZoneName[] = ["Bangladesh", "India", "Sri Lanka", "Pakistan", "Nepal"];

export function EcommerceIqSection({
  currency,
  onEnlist,
  onGoLogin
}: {
  currency: CurrencyCode;
  onEnlist: (planTier?: string, note?: string) => void;
  onGoLogin: () => void;
}) {
  const [selectedBriefId, setSelectedBriefId] = useState(INTELLIGENCE_BRIEFS[0].id);
  const [activeZone, setActiveZone] = useState<ZoneFilter>("All zones");

  const activeBrief =
    INTELLIGENCE_BRIEFS.find((b) => b.id === selectedBriefId) || INTELLIGENCE_BRIEFS[0];

  const zoneCounts = useMemo(() => {
    const counts = new Map<ZoneName, number>();
    for (const partner of TRADE_ZONE_PARTNERS) {
      counts.set(partner.zone, (counts.get(partner.zone) ?? 0) + 1);
    }
    return counts;
  }, []);

  const visiblePartners = useMemo(
    () =>
      activeZone === "All zones"
        ? TRADE_ZONE_PARTNERS
        : TRADE_ZONE_PARTNERS.filter((partner) => partner.zone === activeZone),
    [activeZone]
  );

  return (
    <div id="ecommerce-iq">
      {/* Executive EcommerceIQ Market Briefs */}
      <section className="nc-section border-t border-[#CFC9BE] bg-[#E7E3DC]">
        <div className="nc-container nc-gutter">
          <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#504C4A]">
                <BarChart3 className="h-4 w-4 text-[#9E5700]" />
                <span>
                  ECOMMERCE <span className="font-bold text-[#1E8A5C]">IQ</span> · REGIONAL BENCHMARKS
                </span>
              </div>
              <h1 className="font-display nc-h2 mt-2 text-[#141213]">
                Practical market intelligence for growing regional businesses.
              </h1>
              <p className="nc-body mt-2.5 max-w-[58ch] text-[#4B4644]">
                Clear benchmarks across showroom-to-online operations, courier payouts, and verified South Asia trade partners.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onGoLogin}
                className="nc-neu-btn nc-transition nc-btn-press inline-flex min-h-10 items-center whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141213]"
              >
                Member Login
              </button>
              <button
                type="button"
                onClick={() =>
                  onEnlist(
                    "Professional",
                    "Requesting EcommerceIQ regional benchmarks & partner directory access."
                  )
                }
                className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141213]"
              >
                <span>Enlist your business</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 3 Clean Benchmark Topic Tabs + Zoomed Visual Brief */}
          <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              {INTELLIGENCE_BRIEFS.map((brief) => {
                const selected = brief.id === activeBrief.id;
                return (
                  <button
                    key={brief.id}
                    type="button"
                    onClick={() => setSelectedBriefId(brief.id)}
                    className={`nc-transition w-full rounded-2xl border p-4 text-left ${
                      selected
                        ? "nc-neu-card-featured border-[#F59626] bg-[#FAF8F4]"
                        : "nc-neu-card nc-neu-card-hover border-[#CFC9BE]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9E5700]">
                        {brief.tag}
                      </span>
                      <span className="font-mono-num text-xs font-semibold text-[#1E8A5C]">
                        {brief.metricValue}
                      </span>
                    </div>
                    <h2 className="font-display mt-1.5 text-base font-semibold text-[#141213]">
                      {brief.title}
                    </h2>
                  </button>
                );
              })}
            </div>

            <div className="nc-neu-card overflow-hidden rounded-2xl border border-[#CFC9BE] lg:col-span-7">
              <div className="relative aspect-[16/9] overflow-hidden bg-[#141112]">
                <img
                  key={activeBrief.image}
                  src={activeBrief.image}
                  alt={activeBrief.alt}
                  width={1408}
                  height={768}
                  className="nc-kb-zoom-in h-full w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120F10]/90 via-[#120F10]/35 to-transparent" />
                <div className="absolute inset-x-5 bottom-4 z-10 flex flex-wrap items-end justify-between gap-3 text-white">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F59626]">
                      {activeBrief.tag}
                    </div>
                    <div className="font-display mt-1 text-lg font-semibold leading-snug">
                      {activeBrief.title}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-[#141112]/80 px-3 py-2 text-right backdrop-blur-md">
                    <div className="text-[10.5px] uppercase tracking-wider text-[#CFC8C0]">
                      {activeBrief.metricLabel}
                    </div>
                    <div className="font-mono-num inline-flex items-center gap-1 text-sm font-semibold text-[#1E8A5C]">
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>{activeBrief.metricValue}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <p className="text-sm leading-relaxed text-[#4B4644]">{activeBrief.takeaway}</p>
                <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-[#DFDBD3] pt-4 sm:grid-cols-3">
                  {activeBrief.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-xs text-[#2A2627]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E8A5C]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Regional Trade Partners Directory (Included cleanly inside EcommerceIQ) */}
      <section className="nc-section border-t border-[#CFC9BE] bg-[#DFDAD1]">
        <div className="nc-container nc-gutter">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9E5700]">
                <Globe2 className="h-3.5 w-3.5" />
                <span>Verified Regional Trade Network</span>
              </div>
              <h2 className="font-display nc-h2 mt-2 text-[#141213]">
                Connect with verified manufacturers, suppliers &amp; distributors.
              </h2>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs text-[#504C4A]">Partner directory access</div>
              <div className="font-mono-num text-sm font-semibold text-[#141213]">
                {formatMoney(2500, currency)}/mo{" "}
                <span className="font-sans text-xs font-normal text-[#6E6966]">(included in Pro)</span>
              </div>
            </div>
          </div>

          {/* Zone Filters */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#CFC9BE] pb-4">
            <button
              type="button"
              onClick={() => setActiveZone("All zones")}
              className={`nc-transition min-h-9 rounded-xl px-3.5 text-xs font-medium ${
                activeZone === "All zones"
                  ? "bg-[#141213] text-[#F8F5F0]"
                  : "border border-[#CFC9BE] bg-[#EAE6DF] text-[#4B4644] hover:text-[#141213]"
              }`}
            >
              All zones ({TRADE_ZONE_PARTNERS.length})
            </button>
            {ZONE_ORDER.map((zone) => (
              <button
                key={zone}
                type="button"
                onClick={() => setActiveZone(zone)}
                className={`nc-transition min-h-9 rounded-xl px-3.5 text-xs font-medium ${
                  activeZone === zone
                    ? "bg-[#141213] text-[#F8F5F0]"
                    : "border border-[#CFC9BE] bg-[#EAE6DF] text-[#4B4644] hover:text-[#141213]"
                }`}
              >
                {zone} ({zoneCounts.get(zone) ?? 0})
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visiblePartners.map((partner) => (
              <article
                key={partner.id}
                className="nc-neu-card nc-neu-card-hover flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#9E5700]">
                      <MapPin className="h-3.5 w-3.5" />
                      {partner.zone}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#1E8A5C]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  </div>
                  <h3 className="font-display mt-2 text-base font-semibold text-[#141213]">
                    {partner.role}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#504C4A]">{partner.region}</p>
                  <p className="mt-3 text-xs font-semibold text-[#141213]">{partner.specialty}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#504C4A]">{partner.summary}</p>
                </div>

                <div className="mt-4 border-t border-[#DFDBD3] pt-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      onEnlist(
                        "Professional",
                        `EcommerceIQ Partner Intro Request: ${partner.role} in ${partner.zone} (${partner.region})`
                      )
                    }
                    className="nc-transition inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E5700] hover:text-[#141213]"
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
    </div>
  );
}
