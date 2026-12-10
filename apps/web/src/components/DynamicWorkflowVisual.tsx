import React, { useEffect, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Globe2,
  Layers,
  PackageCheck,
  Store,
  TrendingUp,
  Truck
} from "lucide-react";

export type WorkflowNodeIcon =
  | "store"
  | "stock"
  | "globe"
  | "package"
  | "truck"
  | "briefcase"
  | "profit"
  | "check";

export interface DynamicWorkflowScene {
  id: string;
  label: string;
  caption: string;
  subtitle: string;
  image: string;
  alt: string;
  motionClass: string;
  outcome: string;
  nodes: {
    label: string;
    icon: WorkflowNodeIcon;
  }[];
}

export const DYNAMIC_WORKFLOW_SCENES: DynamicWorkflowScene[] = [
  {
    id: "studio",
    label: "Showroom & online",
    caption: "One organized system for sales, stock, teams, and profit.",
    subtitle: "Keep the showroom. Add the reach.",
    image: "/images/sa-corp-commerce.jpg",
    alt: "Business team coordinating showroom and online store sales together",
    motionClass: "nc-kb-zoom-in",
    outcome: "1 shared stock",
    nodes: [
      { label: "Showroom Counter", icon: "store" },
      { label: "Shared Stock", icon: "stock" },
      { label: "Online Store", icon: "globe" }
    ]
  },
  {
    id: "fulfillment",
    label: "Stock & delivery",
    caption: "Every order reserves stock and books courier delivery automatically.",
    subtitle: "Zero manual re-typing or missing parcels.",
    image: "/images/sa-corp-fulfillment.jpg",
    alt: "Warehouse specialist scanning and preparing outbound parcels",
    motionClass: "nc-kb-pan-left",
    outcome: "Tracked dispatch",
    nodes: [
      { label: "Order Confirmed", icon: "check" },
      { label: "Shelf Reserved", icon: "package" },
      { label: "Courier Out", icon: "truck" }
    ]
  },
  {
    id: "trade",
    label: "Trade network",
    caption: "Built for growing regional & cross-border businesses.",
    subtitle: "Connect mills, wholesale dealers, and overseas buyers.",
    image: "/images/sa-corp-trade.jpg",
    alt: "Textile and export leaders reviewing fabric swatches together",
    motionClass: "nc-kb-zoom-in",
    outcome: "Regional & export",
    nodes: [
      { label: "Factory & Mill", icon: "briefcase" },
      { label: "Wholesale Hubs", icon: "stock" },
      { label: "Export Buyers", icon: "globe" }
    ]
  },
  {
    id: "executive",
    label: "Owner profit",
    caption: "See what the business really earned every day in BDT & USD.",
    subtitle: "Sales, expenses, and courier payouts matched clearly.",
    image: "/images/sa-corp-executive.jpg",
    alt: "Business leadership reviewing clear daily profit margins",
    motionClass: "nc-kb-pan-right",
    outcome: "Clear daily profit",
    nodes: [
      { label: "Daily Sales", icon: "store" },
      { label: "Payouts Matched", icon: "check" },
      { label: "Net Margin", icon: "profit" }
    ]
  }
];

function renderNodeIcon(icon: WorkflowNodeIcon, active: boolean) {
  const cls = `h-3.5 w-3.5 transition-colors duration-300 ${
    active ? "text-[#141213]" : "text-[#F59626]"
  }`;
  switch (icon) {
    case "store":
      return <Store className={cls} strokeWidth={2} />;
    case "stock":
      return <Layers className={cls} strokeWidth={2} />;
    case "globe":
      return <Globe2 className={cls} strokeWidth={2} />;
    case "package":
      return <PackageCheck className={cls} strokeWidth={2} />;
    case "truck":
      return <Truck className={cls} strokeWidth={2} />;
    case "briefcase":
      return <Briefcase className={cls} strokeWidth={2} />;
    case "profit":
      return <TrendingUp className={cls} strokeWidth={2} />;
    default:
      return <CheckCircle2 className={cls} strokeWidth={2} />;
  }
}

export function DynamicWorkflowVisual({
  scene,
  paused = false,
  aspectClass = "aspect-[16/10]"
}: {
  scene: DynamicWorkflowScene;
  paused?: boolean;
  aspectClass?: string;
}) {
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);

  // Subtle step pulse across the 3 nodes to visualize operational flow
  useEffect(() => {
    setActiveNodeIdx(0);
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveNodeIdx((prev) => (prev + 1) % 3);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [scene.id, paused]);

  const isFailed = imgFailed[scene.image];

  return (
    <div className={`relative w-full overflow-hidden rounded-xl bg-[#161314] ${aspectClass}`}>
      {/* Zoom-in / Pan Authentic Corporate Photography Layer */}
      {!isFailed ? (
        <img
          key={scene.id}
          src={scene.image}
          alt={scene.alt}
          width={1408}
          height={768}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed((prev) => ({ ...prev, [scene.image]: true }))}
          className={`${scene.motionClass} nc-stage-fade h-full w-full object-cover object-center ${
            paused ? "nc-motion-paused" : ""
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#211D1E] to-[#3B2E22] p-6 text-[#F3EFEA]">
          <span className="font-display nc-h3">{scene.label}</span>
        </div>
      )}

      {/* Measured Executive Contrast Scrim */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#100D0E]/95 via-[#120F10]/38 to-[#120F10]/10" />

      {/* Subtle Abstract Architectural Geometry Overlay */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 240"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full opacity-25"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={`nc-arc-${scene.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F59626" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F59626" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle
          cx="355"
          cy="42"
          r="92"
          fill="none"
          stroke={`url(#nc-arc-${scene.id})`}
          strokeWidth="0.75"
        />
        <circle
          cx="355"
          cy="42"
          r="138"
          fill="none"
          stroke={`url(#nc-arc-${scene.id})`}
          strokeWidth="0.5"
          strokeDasharray="4 6"
        />
      </svg>

      {/* Dynamic Animated Business Flow Simulation Overlay */}
      <div className="absolute inset-x-3.5 bottom-3.5 z-20 sm:inset-x-5 sm:bottom-4">
        <p className="font-display mb-2.5 text-sm font-medium leading-snug text-white drop-shadow sm:text-[15px]">
          {scene.caption}
        </p>

        {/* 3-Node Dynamic Diagram Bar */}
        <div className="rounded-xl border border-white/14 bg-[#141112]/82 px-2.5 py-2 backdrop-blur-md sm:px-3.5 sm:py-2.5">
          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            {scene.nodes.map((node, idx) => {
              const isActive = idx === activeNodeIdx;
              return (
                <React.Fragment key={node.label}>
                  <div
                    className={`flex min-w-0 items-center gap-1.5 rounded-lg border px-2 py-1 transition-all duration-300 sm:px-2.5 sm:py-1.5 ${
                      isActive
                        ? "border-[#F59626]/70 bg-white/[0.08] shadow-[0_0_0_1px_rgba(245,150,38,0.18)]"
                        : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors duration-300 ${
                        isActive ? "bg-[#F59626]" : "bg-white/10"
                      }`}
                    >
                      {renderNodeIcon(node.icon, isActive)}
                    </span>
                    <span className="truncate text-[11px] font-medium text-[#F3EFEA] sm:text-xs">
                      {node.label}
                    </span>
                  </div>

                  {idx < scene.nodes.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="relative h-[2px] min-w-[14px] flex-1 overflow-hidden rounded-full bg-white/15"
                    >
                      <div
                        className={`nc-corp-sync-beam absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#F59626] to-transparent ${
                          paused ? "nc-motion-paused" : ""
                        }`}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
