import React from "react";
import { ArrowRight, Building2, CheckCircle2, Globe2, ShieldCheck, Users } from "lucide-react";

const PILLARS = [
  {
    icon: Users,
    title: "Built for Non-Technical Teams",
    summary:
      "Owners, counter staff, warehouse teams, and accountants should not need complex technical steps to run daily business."
  },
  {
    icon: Building2,
    title: "Showroom & Online Together",
    summary:
      "We help established showrooms and textile houses keep face-to-face customer trust while expanding online across cities and borders."
  },
  {
    icon: ShieldCheck,
    title: "Real Setup & Ongoing Support",
    summary:
      "Beyond software, our enablement team builds websites, trains staff, and stands behind every client launch."
  }
];

const HUBS = [
  {
    city: "Dhaka Operations Desk",
    scope: "Headquarters & Onboarding",
    detail: "Retail showrooms, fashion brands, and nationwide courier & payment integration."
  },
  {
    city: "Chattogram & Industrial Hubs",
    scope: "Manufacturers & Wholesalers",
    detail: "Textile mills, bulk stock tracking, and factory-to-buyer B2B order portals."
  },
  {
    city: "South Asia Trade Corridor",
    scope: "Cross-Border Enablement",
    detail: "Dual-currency BDT & USD workflows connecting verified regional suppliers and exporters."
  }
];

export function AboutUsSection({
  onContact,
  onTrySandbox
}: {
  onContact: () => void;
  onTrySandbox: () => void;
}) {
  return (
    <section id="about" className="nc-section border-t border-[#CFC9BE] bg-[#E7E3DC]">
      <div className="nc-container nc-gutter">
        {/* Executive Header & Human Photography */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9E5700]">
              <Globe2 className="h-3.5 w-3.5" />
              <span>About NineCube Digital</span>
            </div>
            <h1 className="font-display nc-h2 mt-2 text-[#141213]">
              Built for growing regional &amp; cross-border businesses.
            </h1>
            <p className="nc-body mt-4 max-w-[54ch] text-[#4B4644]">
              NineCube Digital brings everyday sales, stock, teams, and owner profit into one calm, practical system — paired with hands-on website and operations enablement.
            </p>
            <p className="nc-body mt-3 max-w-[54ch] text-[#4B4644]">
              Whether you run a physical showroom, a textile export unit, or a multi-branch retail brand, our team helps you modernize step by step without disrupting daily work.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onContact}
                className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-[#141213]"
              >
                <span>Speak with our team</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onTrySandbox}
                className="nc-neu-btn nc-transition nc-btn-press inline-flex min-h-11 items-center whitespace-nowrap rounded-xl px-5 text-sm font-medium text-[#141213]"
              >
                Start free trial
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="nc-neu-card overflow-hidden rounded-2xl p-2.5">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#141112]">
                <img
                  src="/images/sa-corp-executive.jpg"
                  alt="NineCube Digital regional business leadership and client partners"
                  width={1280}
                  height={720}
                  decoding="async"
                  fetchPriority="high"
                  className="nc-kb-zoom-in h-full w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120F10]/85 via-transparent to-transparent" />
                <div className="absolute inset-x-5 bottom-4 z-10 text-white">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F59626]">
                    Practical Corporate Enablement
                  </p>
                  <p className="font-display mt-1 text-base font-semibold">
                    Clear software, real websites, and direct regional support.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Clear Operational Principles */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="nc-neu-card nc-neu-card-hover rounded-2xl p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F59626]/15 text-[#9E5700]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-display mt-4 text-base font-semibold text-[#141213]">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4B4644]">{pillar.summary}</p>
              </div>
            );
          })}
        </div>

        {/* Regional Footprint */}
        <div className="mt-12 rounded-2xl border border-[#2E292B] bg-[#141112] p-6 text-[#F3EFEA] sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="nc-eyebrow text-[#F59626]">Regional Footprint</p>
              <h2 className="font-display mt-1.5 text-xl font-semibold text-white">
                Serving growing companies across Dhaka, industrial hubs &amp; South Asia.
              </h2>
            </div>
            <button
              type="button"
              onClick={onContact}
              className="nc-transition inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#F59626] hover:underline"
            >
              <span>Book an onboarding consultation</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {HUBS.map((hub) => (
              <div
                key={hub.city}
                className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F59626]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1E8A5C]" />
                  <span>{hub.scope}</span>
                </div>
                <h3 className="font-display mt-2 text-base font-semibold text-white">{hub.city}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#CFC8C0]">{hub.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
