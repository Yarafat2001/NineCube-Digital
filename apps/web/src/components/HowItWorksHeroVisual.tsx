import React from "react";
import {
  Boxes,
  Compass,
  CreditCard,
  ShoppingBag,
  Store,
  Truck,
  Users
} from "lucide-react";
import { useHeroMotion } from "./useHeroMotion";

const BUSINESS_SIGNALS = [
  { label: "Orders", icon: ShoppingBag, y: 190 },
  { label: "Stock", icon: Boxes, y: 250 },
  { label: "Team", icon: Users, y: 310 }
];

const DIGITAL_FIT = [
  { label: "Storefront", icon: Store, y: 190 },
  { label: "Payments", icon: CreditCard, y: 250 },
  { label: "Delivery", icon: Truck, y: 310 }
];

const FLOW_PATHS = [
  "M199 190C218 190 225 216 245 216",
  "M199 250H245",
  "M199 310C218 310 225 284 245 284",
  "M455 216C475 216 482 190 501 190",
  "M455 250H501",
  "M455 284C475 284 482 310 501 310"
];

export function HowItWorksHeroVisual() {
  const { ref: visualRef, motionActive } = useHeroMotion<HTMLDivElement>();

  return (
    <div
      ref={visualRef}
      role="img"
      aria-label="Orders, stock and team needs inform a practical fit across storefront, payments and delivery."
      data-guide-avoid
      className={`nc-how-hero-visual relative mx-auto aspect-[1.25] w-full max-w-[680px] ${
        motionActive ? "nc-how-hero-visual-active" : ""
      }`}
    >
      <svg
        viewBox="0 0 700 500"
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        {FLOW_PATHS.map((path) => (
          <g key={path}>
            <path d={path} className="nc-how-flow-rail" />
            <path d={path} className="nc-how-flow-trace" />
          </g>
        ))}

        <circle cx="350" cy="250" r="88" className="nc-how-core-halo" />
      </svg>

      <div className="absolute left-[25%] top-[14%] -translate-x-1/2 text-center text-[clamp(10px,0.9vw,13px)] font-semibold text-[#f6b23d]">
        Business today
      </div>
      <div className="absolute left-[75%] top-[14%] -translate-x-1/2 text-center text-[clamp(10px,0.9vw,13px)] font-semibold text-[#f6b23d]">
        A practical fit
      </div>

      <div className="absolute left-[35%] top-[36.8%] flex h-[26.4%] w-[30%] flex-col items-center justify-center rounded-2xl border border-white/20 bg-[#1B1C18]/90 px-1 text-center shadow-[0_16px_34px_-22px_rgba(0,0,0,0.7)]">
        <span className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#f6b23d]/35 bg-[#f6b23d]/10 text-[#f6b23d]">
          <Compass aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
        </span>
        <span className="text-[clamp(10px,0.95vw,14px)] font-semibold leading-tight text-white">
          Business fit
        </span>
        <span className="mt-1 text-[clamp(9px,0.8vw,11px)] leading-tight text-[#d5d4cb]">
          shaped around your work
        </span>
      </div>

      {BUSINESS_SIGNALS.map(({ label, icon: Icon, y }) => (
        <div
          key={label}
          className="absolute left-[25%] -translate-x-1/2 -translate-y-1/2"
          style={{ top: `${(y / 500) * 100}%` }}
        >
          <span className="nc-how-flow-node flex h-[clamp(36px,4vw,48px)] w-[clamp(36px,4vw,48px)] items-center justify-center rounded-full border border-white/25 bg-[#1b211e] text-[#f6b23d] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.8)]">
            <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </span>
          <span
            className="absolute top-1/2 -translate-y-1/2 whitespace-nowrap text-right text-[11px] font-medium text-[#f3efea]"
            style={{ right: "calc(100% + 10px)" }}
          >
            {label}
          </span>
        </div>
      ))}

      {DIGITAL_FIT.map(({ label, icon: Icon, y }) => (
        <div
          key={label}
          className="absolute left-[75%] -translate-x-1/2 -translate-y-1/2"
          style={{ top: `${(y / 500) * 100}%` }}
        >
          <span className="nc-how-flow-node flex h-[clamp(36px,4vw,48px)] w-[clamp(36px,4vw,48px)] items-center justify-center rounded-full border border-white/25 bg-[#1b211e] text-[#f6b23d] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.8)]">
            <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </span>
          <span
            className="absolute top-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] font-medium text-[#f3efea]"
            style={{ left: "calc(100% + 10px)" }}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
