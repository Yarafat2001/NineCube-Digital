import React, { useMemo, useState } from "react";
import { ArrowRight, BarChart3, Globe2, MapPin, ShieldCheck } from "lucide-react";
import { CurrencyCode, formatMoney } from "../lib/api";
import { MotionVideoStep, ShopfrontMotionVideo } from "./ShopfrontMotionVideo";

type ZoneName = "Bangladesh" | "India" | "Sri Lanka" | "Pakistan" | "Nepal";
type ZoneFilter = "All zones" | ZoneName;

const IQ_VIDEO_STEPS: MotionVideoStep[] = [
  {
    id: "iq-shop-sync",
    label: "1. Shop & Online Sync",
    shortTag: "Shared Stock Count",
    voiceOver:
      "Connect your shop counter and website to one stock count so you never lose a sale or double-sell.",
    photoSrc: "/images/story-boutique.jpg",
    photoAlt: "Shop owner checking products on boutique display shelf",
    actionKind: "storefront-tag",
    zoomTarget: "left",
    diagramNodes: ["Shop Shelf", "Shared Stock", "Online Orders"],
    themeCard: {
      storeTitle: "EcommerceIQ Guide",
      itemLabel: "Showroom & Online Sync",
      primaryMetric: "Always live",
      statusLabel: "Zero overselling"
    }
  },
  {
    id: "iq-crossborder",
    label: "2. Bigger B2B Orders",
    shortTag: "BDT & USD Quotes",
    voiceOver:
      "Send clear Taka or Dollar invoices to wholesale shops and export buyers across five regional countries.",
    photoSrc: "/images/collection-shelf.jpg",
    photoAlt: "Finished leather bags ready on display shelf",
    actionKind: "pay-link",
    zoomTarget: "center",
    diagramNodes: ["Wholesale Quote", "BDT or USD Pay", "Box Dispatched"],
    themeCard: {
      storeTitle: "EcommerceIQ Guide",
      itemLabel: "Regional & Export Billing",
      primaryMetric: "5 countries",
      statusLabel: "BDT & USD ready"
    }
  },
  {
    id: "iq-cash-check",
    label: "3. Courier Cash Check",
    shortTag: "Daily Bank Match",
    voiceOver:
      "Compare delivered courier parcels directly against bank deposits every evening so every taka is clear.",
    photoSrc: "/images/corp-layer-operations.jpg",
    photoAlt: "Warehouse staff scanning outbound parcel box",
    actionKind: "profit-chart",
    zoomTarget: "right",
    diagramNodes: ["Parcel Delivered", "Cash Collected", "Bank Matched"],
    themeCard: {
      storeTitle: "EcommerceIQ Guide",
      itemLabel: "Courier & Cash Match",
      primaryMetric: "Daily check",
      statusLabel: "Clear profit"
    }
  }
];

interface TradePartnerCard {
  id: string;
  role: string;
  zone: ZoneName;
  region: string;
  specialty: string;
  summary: string;
  actionLabel: string;
}

const TRADE_PARTNERS: TradePartnerCard[] = [
  {
    id: "zone-mfg",
    role: "Garment & Textile Factory",
    zone: "Bangladesh",
    region: "Dhaka & Gazipur",
    specialty: "Knitwear, Woven Apparel & Export Packing",
    summary: "Verified factories ready for retail brand orders and bulk production.",
    actionLabel: "Connect"
  },
  {
    id: "zone-wholesale",
    role: "Fabric & Leather Wholesaler",
    zone: "Bangladesh",
    region: "Chattogram & Narayanganj",
    specialty: "Fabrics, Leather Goods & Raw Materials",
    summary: "Trusted wholesale stock with clear delivery times in BDT and USD.",
    actionLabel: "Connect"
  },
  {
    id: "zone-dist",
    role: "City Shop Distributor",
    zone: "India",
    region: "Kolkata & Delhi Corridor",
    specialty: "Everyday Retail Goods & Shelf Supply",
    summary: "Distribution partners helping products reach shops across busy cities.",
    actionLabel: "Connect"
  },
  {
    id: "zone-export",
    role: "Export Shipping Partner",
    zone: "Sri Lanka",
    region: "Colombo Port Zone",
    specialty: "Regional Cargo & Export Freight",
    summary: "Shipping partners coordinating box consolidation and customs dispatch.",
    actionLabel: "Connect"
  },
  {
    id: "zone-logistics",
    role: "Delivery & Storage Hub",
    zone: "Pakistan",
    region: "Karachi & Lahore",
    specialty: "Cold Storage & Local Parcel Delivery",
    summary: "Warehouse and delivery vans serving food, health, and retail shops.",
    actionLabel: "Connect"
  },
  {
    id: "zone-service",
    role: "Trade & Tax Helper",
    zone: "Nepal",
    region: "Kathmandu Corridor",
    specialty: "Paperwork, Tax & Cross-Border Payments",
    summary: "Advisors helping growing companies keep clean billing and tax records.",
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
  const [activeZone, setActiveZone] = useState<ZoneFilter>("All zones");

  const zoneCounts = useMemo(() => {
    const counts = new Map<ZoneName, number>();
    for (const partner of TRADE_PARTNERS) {
      counts.set(partner.zone, (counts.get(partner.zone) ?? 0) + 1);
    }
    return counts;
  }, []);

  const visiblePartners = useMemo(
    () =>
      activeZone === "All zones"
        ? TRADE_PARTNERS
        : TRADE_PARTNERS.filter((partner) => partner.zone === activeZone),
    [activeZone]
  );

  return (
    <div id="ecommerce-iq">
      {/* Simple EcommerceIQ Visual Motion Showcase */}
      <section className="nc-section border-t border-[#CFC9BE] bg-[#E7E3DC]">
        <div className="nc-container nc-gutter">
          <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#504C4A]">
                <BarChart3 className="h-4 w-4 text-[#9E5700]" />
                <span>
                  ECOMMERCE <span className="font-bold text-[#1E8A5C]">IQ</span>
                </span>
              </div>
              <h1 className="font-display nc-h2 mt-2 text-[#141213]">
                Simple visual guides to help your shop grow.
              </h1>
              <p className="nc-body mt-2 max-w-[52ch] text-[#4B4644]">
                Clear shopfront and delivery workflows — easy for every business owner.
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
                    "Interested in EcommerceIQ business guides and partner directory."
                  )
                }
                className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141213]"
              >
                <span>Enlist your business</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <ShopfrontMotionVideo
            mode="iq"
            steps={IQ_VIDEO_STEPS}
            titleLabel="EcommerceIQ · Shop Growth & Cash Flow"
          />
        </div>
      </section>

      {/* Trusted Regional Suppliers & Business Partners */}
      <section className="nc-section border-t border-[#CFC9BE] bg-[#DFDAD1]">
        <div className="nc-container nc-gutter">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9E5700]">
                <Globe2 className="h-3.5 w-3.5" />
                <span>Trusted Trade Network</span>
              </div>
              <h2 className="font-display nc-h2 mt-2 text-[#141213]">
                Meet checked factories, wholesalers, and delivery partners.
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
              All countries ({TRADE_PARTNERS.length})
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
                      Checked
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
