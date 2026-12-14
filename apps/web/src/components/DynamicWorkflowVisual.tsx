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
  videoSrc?: string;
  posterSrc?: string;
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
    videoSrc: "/demos/stage-02-online-storefront.mp4",
    posterSrc: "/demos/stage-02-poster.webp",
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
    videoSrc: "/demos/layer-02-inventory-billing.mp4",
    posterSrc: "/demos/layer-02-poster.webp",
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
    videoSrc: "/demos/layer-03-channel-connectors.mp4",
    posterSrc: "/demos/layer-03-poster.webp",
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
    videoSrc: "/demos/layer-04-executive-dashboard.mp4",
    posterSrc: "/demos/layer-04-poster.webp",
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
  const [videoFailed, setVideoFailed] = useState<Record<string, boolean>>({});
  const [videoReady, setVideoReady] = useState<Record<string, boolean>>({});
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  // Subtle step pulse across the 3 nodes to visualize operational flow
  useEffect(() => {
    setActiveNodeIdx(0);
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveNodeIdx((prev) => (prev + 1) % 3);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [scene.id, paused]);

  useEffect(() => {
    const node = videoRef.current;
    if (!node) return;
    if (paused) {
      node.pause();
    } else {
      const playPromise = node.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay blocked in restricted contexts; poster/image remains visible
        });
      }
    }
  }, [paused, scene.videoSrc]);

  const useVideo = Boolean(scene.videoSrc && !videoFailed[scene.videoSrc]);
  const isVideoReady = Boolean(scene.videoSrc && videoReady[scene.videoSrc]);
  const baseImageSrc = scene.posterSrc || scene.image;
  const isFailed = imgFailed[baseImageSrc] && imgFailed[scene.image];

  return (
    <div className={`relative w-full overflow-hidden rounded-xl bg-[#161314] ${aspectClass}`}>
      {/* Instant Still Backdrop Layer — eliminates blank flash while video buffers */}
      {!isFailed && (
        <img
          key={`backdrop-${scene.id}`}
          src={imgFailed[baseImageSrc] ? scene.image : baseImageSrc}
          alt={useVideo ? "" : scene.alt}
          aria-hidden={useVideo || undefined}
          width={1280}
          height={720}
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed((prev) => ({ ...prev, [baseImageSrc]: true }))}
          className={`${!useVideo || !isVideoReady ? scene.motionClass : ""} absolute inset-0 h-full w-full object-cover object-center ${
            paused ? "nc-motion-paused" : ""
          }`}
        />
      )}

      {/* Video Layer — crossfades in once first frame is decoded */}
      {useVideo && (
        <video
          ref={videoRef}
          key={scene.videoSrc}
          src={scene.videoSrc}
          poster={baseImageSrc}
          autoPlay={!paused}
          muted
          loop
          playsInline
          preload="auto"
          aria-label={scene.alt}
          onLoadedData={() =>
            scene.videoSrc && setVideoReady((prev) => ({ ...prev, [scene.videoSrc!]: true }))
          }
          onCanPlay={() =>
            scene.videoSrc && setVideoReady((prev) => ({ ...prev, [scene.videoSrc!]: true }))
          }
          onError={() =>
            scene.videoSrc && setVideoFailed((prev) => ({ ...prev, [scene.videoSrc!]: true }))
          }
          className={`relative z-[1] h-full w-full object-cover object-center transition-opacity duration-300 ${
            isVideoReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {isFailed && !useVideo && (
        <div className="flex h-full w-full items-center justify-center bg-[#211D1E] p-6 text-[#F3EFEA]">
          <span className="font-display nc-h3">{scene.label}</span>
        </div>
      )}

      {/* Measured Executive Contrast Scrim */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#100D0E]/92 via-[#120F10]/32 to-[#120F10]/10" />

      {/* Dynamic Animated Business Flow Simulation Overlay */}
      <div className="absolute inset-x-4 bottom-4 z-20 sm:inset-x-6 sm:bottom-5">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-display text-sm font-medium leading-snug text-white sm:text-base">
              {scene.caption}
            </p>
            <p className="mt-0.5 text-xs text-[#D5CFC6]">{scene.subtitle}</p>
          </div>
          <span className="font-mono-num rounded-md border border-white/15 bg-[#141112]/80 px-2.5 py-1 text-[11px] font-medium text-[#F59626]">
            {scene.outcome}
          </span>
        </div>

        {/* 3-Node Dynamic Diagram Bar */}
        <div className="rounded-xl border border-white/12 bg-[#141112]/85 px-3 py-2.5 backdrop-blur-md sm:px-4">
          <div className="flex items-center justify-between gap-2">
            {scene.nodes.map((node, idx) => {
              const isActive = idx === activeNodeIdx;
              return (
                <React.Fragment key={node.label}>
                  <div
                    className={`flex min-w-0 items-center gap-2 rounded-lg border px-2.5 py-1.5 transition-colors duration-200 sm:px-3 ${
                      isActive
                        ? "border-[#F59626]/65 bg-white/[0.09]"
                        : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-colors duration-200 ${
                        isActive ? "bg-[#F59626]" : "bg-white/10"
                      }`}
                    >
                      {renderNodeIcon(node.icon, isActive)}
                    </span>
                    <span className="truncate text-xs font-medium text-[#F3EFEA]">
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
