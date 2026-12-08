import React from "react";
import {
  ClipboardCheck,
  FileText,
  Globe2,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Truck,
  UserCheck,
  Users,
  Wallet
} from "lucide-react";

export type FlowIconKey =
  | "buyer"
  | "ops"
  | "teams"
  | "warehouse"
  | "finance"
  | "store"
  | "courier"
  | "audit"
  | "owner"
  | "lead";

const FLOW_ICONS: Record<FlowIconKey, React.ComponentType<{ className?: string }>> = {
  buyer: ShoppingBag,
  ops: PackageCheck,
  teams: Users,
  warehouse: ClipboardCheck,
  finance: FileText,
  store: Globe2,
  courier: Truck,
  audit: ShieldCheck,
  owner: Wallet,
  lead: UserCheck
};

export interface PeopleFlowNode {
  role: string;
  action: string;
  icon?: FlowIconKey;
}

export function PeopleConnectionFlow({
  nodes,
  activeIndex
}: {
  nodes: PeopleFlowNode[];
  activeIndex: number;
}) {
  return (
    <div className="flex items-center justify-between gap-1 rounded-xl border border-white/12 bg-white/6 px-2.5 py-2 sm:gap-2 sm:px-3.5">
      {nodes.map((node, idx) => {
        const isCurrent = idx === activeIndex;
        const isDone = idx < activeIndex;
        const Icon = node.icon ? FLOW_ICONS[node.icon] : UserCheck;
        return (
          <React.Fragment key={node.role}>
            <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-all duration-300 ${
                  isCurrent
                    ? "border-[#F59626] bg-[#F59626] text-[#141213] shadow-sm"
                    : isDone
                    ? "border-[#2FB879]/60 bg-[#2FB879]/20 text-[#2FB879]"
                    : "border-white/15 bg-white/5 text-[#B5AEA7]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <div className={`truncate text-[10.5px] font-semibold sm:text-[11.5px] ${isCurrent ? "text-[#F59626]" : "text-white"}`}>
                  {node.role}
                </div>
                <div className="hidden truncate text-[10px] text-[#C7C0B8] sm:block">{node.action}</div>
              </div>
            </div>

            {idx < nodes.length - 1 && (
              <svg
                viewBox="0 0 28 12"
                className={`h-3 w-4 shrink-0 transition-colors sm:w-6 ${
                  idx < activeIndex ? "text-[#2FB879]" : idx === activeIndex ? "text-[#F59626]" : "text-white/25"
                }`}
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 6h22m-4-4 4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export type PartnerBrandKey =
  | "woocommerce"
  | "shopify"
  | "bkash"
  | "nagad"
  | "sslcommerz"
  | "stripe"
  | "steadfast";

export function PartnerBrandLogo({ brand, size = 20 }: { brand: PartnerBrandKey; size?: number }) {
  switch (brand) {
    case "woocommerce":
      return (
        <svg viewBox="0 0 28 28" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
          <rect x="2" y="4" width="24" height="17" rx="4.5" fill="#7F54B3" />
          <path d="M9 21l-1.5 3.5L13 21H9Z" fill="#7F54B3" />
          <path
            d="M6.5 9.5l2 6 2.2-4.2 2.2 4.2 2-6M16.8 11a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm4.2 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "shopify":
      return (
        <svg viewBox="0 0 28 28" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
          <path
            d="M20.2 6.8a.8.8 0 0 0-.7-.6l-2.3-.2c-.3-1.4-1.3-2.5-2.7-2.5-1.4 0-2.5 1-2.8 2.4l-2.6.2a.8.8 0 0 0-.7.7L6.5 22.3c-.1.6.4 1.2 1 1.2h13c.7 0 1.2-.6 1-1.3l-1.3-15.4Z"
            fill="#95BF47"
          />
          <path d="M17.2 6c-.2-1-.9-1.7-1.7-1.7-.9 0-1.6.8-1.8 1.8" stroke="#5E8E3E" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M15.8 11.4c-.5-.2-1-.3-1.5-.3-.9 0-1.5.4-1.5 1.1 0 1.3 2.9 1.2 2.9 3.1 0 1.4-1.1 2.2-2.6 2.2-.8 0-1.5-.2-2-.5l.4-1.4c.5.3 1.1.5 1.6.5.6 0 1-.3 1-.7 0-1.1-2.9-1-2.9-3.1 0-1.3 1-2.2 2.6-2.2.7 0 1.4.1 1.9.4l-.4 1.3Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "bkash":
      return (
        <svg viewBox="0 0 28 28" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
          <rect x="2" y="2" width="24" height="24" rx="6" fill="#E2136E" />
          {/* bKash origami bird geometric silhouette */}
          <path d="M7.5 18.5L13.8 7.5l2.8 5.2-9.1 5.8Z" fill="#FFFFFF" />
          <path d="M13.8 7.5L21 10.6l-4.4 2.1-2.8-5.2Z" fill="#FFD1E6" />
          <path d="M12.2 16.2l4.4-3.5 2.5 5.8-6.9-2.3Z" fill="#FF94C2" />
        </svg>
      );
    case "nagad":
      return (
        <svg viewBox="0 0 28 28" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
          <rect x="2" y="2" width="24" height="24" rx="6" fill="#ED1C24" />
          <path d="M7.5 19c2.5-4.8 7.2-7 12-5.2-2.8 1.6-4.8 3.6-5.8 6.2l-6.2-1Z" fill="#F7941D" />
          <path d="M15.2 10.5c2.4 0 4.4 2 4.4 4.4 0 2.4-2 4.4-4.4 4.4s-4.4-2-4.4-4.4c0-2.4 2-4.4 4.4-4.4Z" fill="#FFFFFF" />
          <path d="M15.2 12.2c1.4 0 2.6 1.2 2.6 2.6 0 1.4-1.2 2.6-2.6 2.6s-2.6-1.2-2.6-2.6c0-1.4 1.2-2.6 2.6-2.6Z" fill="#ED1C24" />
        </svg>
      );
    case "sslcommerz":
      return (
        <svg viewBox="0 0 28 28" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
          <path d="M14 3l8.5 3.6v6.2c0 5.3-3.6 9.8-8.5 11.4-4.9-1.6-8.5-6.1-8.5-11.4V6.6L14 3Z" fill="#0052A5" />
          <path d="M14 5.5l6.2 2.6v4.6c0 4-2.6 7.5-6.2 8.8V5.5Z" fill="#1E8A5C" />
          <path d="M10.3 13.8l2.5 2.5 4.9-5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "stripe":
      return (
        <svg viewBox="0 0 28 28" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
          <rect x="2" y="4" width="24" height="20" rx="5" fill="#635BFF" />
          <path
            d="M13.6 12.1c0-.6.5-.9 1.3-.9 1.2 0 2.6.4 3.8 1V9.3c-1.3-.5-2.5-.7-3.8-.7-3.1 0-5.1 1.6-5.1 4.2 0 4.1 5.6 3.4 5.6 5.2 0 .7-.6 1-1.5 1-1.3 0-3-.5-4.3-1.3v3c1.5.6 2.9.9 4.3.9 3.2 0 5.4-1.5 5.4-4.2 0-4.4-5.7-3.6-5.7-5.3Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "steadfast":
      return (
        <svg viewBox="0 0 28 28" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
          <rect x="2" y="3" width="24" height="22" rx="5" fill="#00A884" />
          <path d="M6 9.5h10.5v7.5H6V9.5Zm10.5 2.3H20l2.5 2.6V17h-6v-5.2Z" fill="#FFFFFF" />
          <circle cx="9.8" cy="18.6" r="1.7" fill="#141213" />
          <circle cx="19" cy="18.6" r="1.7" fill="#141213" />
        </svg>
      );
  }
}

export function PartnerVectorStrip({ activeStep }: { activeStep: number }) {
  const partners: {
    brand: PartnerBrandKey;
    name: string;
    role: string;
    group: number;
  }[] = [
    { brand: "woocommerce", name: "WooCommerce", role: "Store Sync", group: 0 },
    { brand: "shopify", name: "Shopify", role: "Store Sync", group: 0 },
    { brand: "bkash", name: "bKash", role: "BDT Wallet", group: 1 },
    { brand: "nagad", name: "Nagad", role: "BDT Wallet", group: 1 },
    { brand: "sslcommerz", name: "SSLCommerz", role: "BDT Gateway", group: 1 },
    { brand: "stripe", name: "Stripe", role: "USD Cards", group: 1 },
    { brand: "steadfast", name: "Steadfast", role: "Courier", group: 2 }
  ];

  return (
    <div className="grid grid-cols-2 gap-1.5 min-[480px]:grid-cols-4 sm:grid-cols-7">
      {partners.map((p) => {
        const isCurrent = p.group === activeStep;
        const isDone = p.group < activeStep;
        return (
          <div
            key={p.name}
            className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 transition-all duration-300 ${
              isCurrent
                ? "nc-demo-status-pop border-[#F59626] bg-[#F59626]/18 text-white shadow-sm"
                : isDone
                ? "border-[#2FB879]/50 bg-[#2FB879]/14 text-[#E6F7EE]"
                : "border-white/12 bg-white/6 text-[#D8D2CA]"
            }`}
          >
            <PartnerBrandLogo brand={p.brand} size={22} />
            <div className="min-w-0">
              <div className="truncate text-[11px] font-semibold leading-tight">{p.name}</div>
              <div className="truncate text-[9.5px] opacity-75">{p.role}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
