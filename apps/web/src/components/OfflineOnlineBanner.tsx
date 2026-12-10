import React, { useState } from "react";
import { ArrowRight, Check, Globe2, Store } from "lucide-react";

/**
 * Offline → online story banner.
 *
 * The home hero states the motto (sales, stock, teams, profit). This banner
 * makes that motto concrete for a shop owner: keep the showroom customers
 * already trust, then add the reach of an online store without running two
 * separate businesses.
 */
export function OfflineOnlineBanner({
  onEnlist,
  onTrySandbox
}: {
  onEnlist: (planTier?: string, note?: string) => void;
  onTrySandbox: () => void;
}) {
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  function markFailed(src: string) {
    setFailedImgs((prev) => ({ ...prev, [src]: true }));
  }

  return (
    <section className="border-t border-[#D5D0C6] bg-[#ECE8E0] py-12 lg:py-16">
      <div className="nc-container nc-gutter">
        <div className="overflow-hidden rounded-3xl border border-[#3A3330] bg-[#141112] text-[#F3EFEA] shadow-[0_18px_50px_rgba(20,17,18,0.18)]">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr_1fr]">
            {/* Offline showroom */}
            <div className="relative min-h-[230px] overflow-hidden lg:min-h-[440px]">
              {!failedImgs["/images/story-boutique.jpg"] ? (
                <img
                  src="/images/story-boutique.jpg"
                  alt="Shop owner helping a customer inside a physical retail showroom"
                  width={1200}
                  height={900}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  onError={() => markFailed("/images/story-boutique.jpg")}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#2A211B] to-[#141112]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#141112] via-[#141112]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#141112]/15 lg:to-[#141112]" />

              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                <Store className="h-3.5 w-3.5" />
                Offline showroom
              </span>

              <div className="absolute inset-x-4 bottom-4">
                <p className="font-display text-lg font-semibold text-white">Where trust is built.</p>
                <p className="mt-1 text-xs text-white/75">Personal service. Real relationships.</p>
              </div>
            </div>

            {/* Story copy */}
            <div className="relative z-10 flex flex-col justify-center px-5 py-8 sm:px-8 lg:px-7 lg:py-10">
              <p className="nc-eyebrow text-[#F59626]">Offline to online</p>
              <h2 className="font-display mt-2 text-2xl font-semibold leading-tight text-white sm:text-3xl [text-wrap:balance]">
                Keep the showroom. Add the reach.
              </h2>
              <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-[#D8D2CA]">
                Your customers already trust your shop. Give them the same experience online — with one
                stock count, one order list, and one team behind it.
              </p>

              <ul className="mt-5 space-y-2">
                {[
                  "One stock count across showroom and web",
                  "One order list for every salesperson",
                  "One clear profit view for the owner"
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-[#F3EFEA]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F59626]" strokeWidth={2.25} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onEnlist(
                      "Professional",
                      "Interested in connecting our showroom and online store on NineCube Digital."
                    )
                  }
                  className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-[#141213]"
                >
                  <span>Bring my business online</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onTrySandbox}
                  className="nc-transition inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl border border-white/20 px-4 text-sm font-medium text-[#F3EFEA] hover:border-[#F59626]/70 hover:bg-white/5"
                >
                  <Globe2 className="h-4 w-4 text-[#F59626]" />
                  <span>See it in action</span>
                </button>
              </div>
            </div>

            {/* Online store */}
            <div className="relative min-h-[230px] overflow-hidden lg:min-h-[440px]">
              {!failedImgs["/images/enabler-omnichannel-studio.jpg"] ? (
                <img
                  src="/images/enabler-omnichannel-studio.jpg"
                  alt="Online store team managing web orders and payments at desktop workstations"
                  width={1200}
                  height={900}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  onError={() => markFailed("/images/enabler-omnichannel-studio.jpg")}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#14201D] to-[#141112]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#141112] via-[#141112]/25 to-transparent lg:bg-gradient-to-l lg:from-transparent lg:via-[#141112]/15 lg:to-[#141112]" />

              <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
                <Globe2 className="h-3.5 w-3.5" />
                Online store
              </span>

              <div className="absolute inset-x-4 bottom-4">
                <p className="font-display text-lg font-semibold text-white">Where reach begins.</p>
                <p className="mt-1 text-xs text-white/75">Same stock, same team, wider market.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
