import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  Link2,
  Lock,
  MousePointer2,
  PackageCheck,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Users,
  Volume2,
  VolumeX
} from "lucide-react";
import { CurrencyCode, formatMoney } from "../lib/api";
import {
  PartnerBrandLogo,
  PartnerVectorStrip,
  PeopleConnectionFlow,
  PeopleFlowNode
} from "./LayerSvgVisuals";

export type LayerKey = "l1" | "l2" | "l3" | "l4";

interface LayerDemoSpec {
  id: LayerKey;
  layerNum: string;
  eyebrow: string;
  name: string;
  shortDesc: string;
  heroTitle: string;
  image: string;
  imageAlt: string;
  motionClass: string;
  isDark?: boolean;
  durationSec: number;
  workspaceRoute: string;
  accessLabel: string;
  peopleFlow: PeopleFlowNode[];
  beats: {
    stepLabel: string;
    actionLabel: string;
    voiceOver: string;
  }[];
}

const LAYER_DEMOS: LayerDemoSpec[] = [
  {
    id: "l1",
    layerNum: "Layer 01",
    eyebrow: "Layer 01 · Storefront & Teams",
    name: "Storefront & Teams",
    shortDesc: "BDT & USD checkout · 7 teams · 5 roles",
    heroTitle: "Sell in BDT & USD and run seven teams in one live workspace.",
    image: "/images/enabler-omnichannel-studio.jpg",
    imageAlt: "Operations team working together across storefront orders and department dashboards",
    motionClass: "nc-kb-zoom-in",
    durationSec: 12,
    workspaceRoute: "Orders & 7 Teams",
    accessLabel: "5 Separated User Roles",
    peopleFlow: [
      { role: "Buyer", action: "Pays BDT / USD", icon: "buyer" },
      { role: "Ops Staff", action: "Packs & Supports", icon: "ops" },
      { role: "7 Dept Leads", action: "Budgets & KPIs", icon: "teams" }
    ],
    beats: [
      {
        stepLabel: "01 · Online Storefront",
        actionLabel: "Confirm Order #4108",
        voiceOver:
          "Your BDT and USD online storefront captures cart checkouts live, while Public & Staff views stay cleanly separated."
      },
      {
        stepLabel: "02 · Orders & 7 Teams",
        actionLabel: "Sync 7 Team Budgets",
        voiceOver:
          "Operations Staff handles orders and help desk tickets as all seven department workspaces and spend limits update automatically."
      },
      {
        stepLabel: "03 · Role Permissions",
        actionLabel: "Verify 5 User Roles",
        voiceOver:
          "Owner-managed permissions protect sensitive records across five distinct user roles without slowing down daily dispatch."
      }
    ]
  },
  {
    id: "l2",
    layerNum: "Layer 02",
    eyebrow: "Layer 02 · Inventory & Billing",
    name: "Inventory & Billing",
    shortDesc: "Stock locks · Pay links · Audit trail",
    heroTitle: "Lock stock counts automatically and collect BDT & USD invoices.",
    image: "/images/enabler-fulfillment-hub.jpg",
    imageAlt: "Warehouse operator scanning parcels along fulfillment line",
    motionClass: "nc-kb-pan-left",
    durationSec: 12,
    workspaceRoute: "Warehouse & Invoices",
    accessLabel: "Warehouse · Finance · Owner",
    peopleFlow: [
      { role: "Warehouse", action: "Locks Stock", icon: "warehouse" },
      { role: "Finance Staff", action: "Sends Pay Link", icon: "finance" },
      { role: "Owner Review", action: "Checks Audit Log", icon: "audit" }
    ],
    beats: [
      {
        stepLabel: "01 · Stock Control",
        actionLabel: "Reserve 4 Units",
        voiceOver:
          "Stock Control reserves items the instant checkout starts, with automatic reorder warnings before popular SKUs run out."
      },
      {
        stepLabel: "02 · Billing & Invoices",
        actionLabel: "Send Pay Link",
        voiceOver:
          "Staff & Finance send hosted BDT or USD payment links and printable PDFs buyers settle via bKash, Nagad, SSLCommerz, or Stripe."
      },
      {
        stepLabel: "03 · Audit History",
        actionLabel: "Log Verified Entry",
        voiceOver:
          "Every stock edit, invoice payment, and refund records a permanent timestamped audit entry for Owner review."
      }
    ]
  },
  {
    id: "l3",
    layerNum: "Layer 03",
    eyebrow: "Layer 03 · Channel Connectors",
    name: "Channel Connectors",
    shortDesc: "Woo · Shopify · bKash · Nagad · Stripe · Steadfast",
    heroTitle: "Connect WooCommerce, bKash, Nagad, Stripe & Steadfast without migrating.",
    image: "/images/corp-layer-connectors.jpg",
    imageAlt: "Payment card terminal and live courier dispatch route tablet",
    motionClass: "nc-kb-pan-right",
    durationSec: 12,
    workspaceRoute: "Connectors Hub",
    accessLabel: "Zero Replatforming · Zero Lock-In",
    peopleFlow: [
      { role: "Online Store", action: "Woo / Shopify", icon: "store" },
      { role: "Finance", action: "bKash / Nagad / Stripe", icon: "owner" },
      { role: "Ops Team", action: "Books Steadfast", icon: "courier" }
    ],
    beats: [
      {
        stepLabel: "01 · Storefront Sync",
        actionLabel: "Sync Woo & Shopify",
        voiceOver:
          "Keep your WooCommerce or Shopify storefront live while Owner-configured connectors pull every order cleanly into NineCube."
      },
      {
        stepLabel: "02 · Payment Gateways",
        actionLabel: "Verify Gateways",
        voiceOver:
          "Finance and Owners verify bKash, Nagad, SSLCommerz, and Stripe payouts side by side in exact BDT and USD."
      },
      {
        stepLabel: "03 · Courier & Zero Lock-In",
        actionLabel: "Book Steadfast",
        voiceOver:
          "Ops & Warehouse book Steadfast parcel pickups in one click, with clean data exports and one-click disconnect anytime."
      }
    ]
  },
  {
    id: "l4",
    layerNum: "Layer 04",
    eyebrow: "Layer 04 · Executive Dashboard",
    name: "Executive Dashboard",
    shortDesc: "Owner-only CMP · 3-way check · Alerts",
    heroTitle: "Owner-only command view for margins, 3-way checks, and directives.",
    image: "/images/corp-cmp-executive.jpg",
    imageAlt: "Executive leadership boardroom reviewing revenue and margin performance",
    motionClass: "nc-kb-drift-up",
    isDark: true,
    durationSec: 12,
    workspaceRoute: "Executive CMP Cockpit",
    accessLabel: "Owner Only Access",
    peopleFlow: [
      { role: "3-Way Audit", action: "Orders vs Bank", icon: "audit" },
      { role: "Owner / MD", action: "Reviews Queue", icon: "owner" },
      { role: "Dept Lead", action: "Executes Task", icon: "lead" }
    ],
    beats: [
      {
        stepLabel: "01 · 3-Way Settlement",
        actionLabel: "Verify 99% Match",
        voiceOver:
          "Your Owner-only overview tracks BDT and USD net margin while matching storefront orders, Steadfast scans, and bank payouts."
      },
      {
        stepLabel: "02 · Attention Queue",
        actionLabel: "Inspect Queue",
        voiceOver:
          "The Attention Queue automatically flags low stock, overdue invoices, and delayed Cash-on-Delivery settlements."
      },
      {
        stepLabel: "03 · Executive Directives",
        actionLabel: "Dispatch to Lead",
        voiceOver:
          "Assign tracked instructions straight to any department lead and monitor completion directly from your executive screen."
      }
    ]
  }
];

const DEMO_DURATION_MS = 12000;

export function FourLayerInteractiveDemos({
  activeLayer,
  onSelectLayer,
  currency,
  onTrySandbox,
  onEnlist
}: {
  activeLayer: LayerKey;
  onSelectLayer: (layer: LayerKey) => void;
  currency: CurrencyCode;
  onTrySandbox: () => void;
  onEnlist: (planTier?: string, note?: string) => void;
}) {
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const lastSpokenRef = useRef<string>("");

  const activeIdx = Math.max(0, LAYER_DEMOS.findIndex((l) => l.id === activeLayer));
  const layer = LAYER_DEMOS[activeIdx] || LAYER_DEMOS[0];
  const beatIdx = progress < 33.4 ? 0 : progress < 66.7 ? 1 : 2;
  const activeBeat = layer.beats[beatIdx];
  const elapsedSec = Math.min(layer.durationSec, Math.floor((progress / 100) * layer.durationSec));

  useEffect(() => {
    setProgress(0);
    setPlaying(true);
  }, [activeLayer]);

  useEffect(() => {
    if (!playing) return;
    const tickMs = 100;
    const step = (tickMs / DEMO_DURATION_MS) * 100;
    const id = window.setInterval(() => {
      setProgress((prev) => Math.min(100, prev + step));
    }, tickMs);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (progress < 100 || !playing) return;
    const nextIdx = (activeIdx + 1) % LAYER_DEMOS.length;
    setProgress(0);
    onSelectLayer(LAYER_DEMOS[nextIdx].id);
  }, [progress, playing, activeIdx, onSelectLayer]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!voiceEnabled) {
      window.speechSynthesis.cancel();
      lastSpokenRef.current = "";
      return;
    }
    const key = `${layer.id}-${beatIdx}`;
    if (lastSpokenRef.current === key) return;
    lastSpokenRef.current = key;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(activeBeat.voiceOver);
    utter.rate = 1.0;
    window.speechSynthesis.speak(utter);
  }, [voiceEnabled, layer.id, beatIdx, activeBeat.voiceOver]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function jumpToBeat(idx: number) {
    setProgress(idx === 0 ? 2 : idx === 1 ? 36 : 70);
  }

  const isDark = Boolean(layer.isDark);

  return (
    <section id="platform" className="border-t border-[#CFC9BE] bg-[#E7E3DC] nc-section">
      <div className="nc-container nc-gutter nc-platform-frame">
        {/* Clean Single-Line Action Header (Daily Team Governance Across 4 Layers) */}
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-[58ch]">
            <p className="nc-eyebrow text-[#9E5700]">Workspace Control · {layer.eyebrow}</p>
            <h1 className="font-display nc-h2 mt-2 text-balance text-[#141213]">{layer.heroTitle}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onTrySandbox}
              className="nc-neu-btn nc-transition nc-btn-press nc-text-xs inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213]"
            >
              <ShieldCheck className="h-4 w-4 text-[#1E8A5C]" />
              <span>Test in sandbox</span>
            </button>
            <button
              type="button"
              onClick={() => onEnlist("Professional", `Interested in ${layer.name} on NineCube Digital.`)}
              className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-5 font-semibold text-[#141213]"
            >
              <span>Enlist your business</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 4-Layer Architecture Switcher Tabs */}
        <div
          className="mt-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-4"
          role="tablist"
          aria-label="Four-layer platform architecture"
        >
          {LAYER_DEMOS.map((item) => {
            const selected = item.id === activeLayer;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectLayer(item.id)}
                className={`nc-transition nc-card-pad-sm flex min-h-[76px] flex-col justify-center rounded-2xl text-left ${
                  selected
                    ? item.isDark
                      ? "nc-glass-dark text-[#F3EFEA]"
                      : "nc-neu-card-featured text-[#141213]"
                    : "nc-neu-card nc-neu-card-hover text-[#4B4644] hover:text-[#141213]"
                }`}
              >
                <span
                  className={`font-mono-num nc-text-xs font-semibold ${
                    selected ? (item.isDark ? "text-[#F59626]" : "text-[#9E5700]") : "text-[#6E6966]"
                  }`}
                >
                  {item.layerNum}
                </span>
                <span className="nc-text-sm mt-0.5 font-semibold leading-snug">{item.name}</span>
                <span className={`nc-text-xs mt-0.5 line-clamp-2 ${selected && item.isDark ? "text-[#C7C0B8]" : "text-[#6E6966]"}`}>
                  {item.shortDesc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Full-Width Cinema Real-Page Operation Video Showcase (Zero Side Description Panel) */}
        <div
          className={`nc-demo-stage mt-5 overflow-hidden rounded-2xl border transition-colors duration-300 ${
            isDark ? "border-white/15 bg-[#120F10]" : "border-[#CFC9BE] bg-[#141112]"
          } text-[#F3EFEA] ${!playing ? "nc-reel-paused" : ""}`}
        >
          <div className="relative flex min-h-[540px] w-full flex-col justify-between gap-4 overflow-hidden p-4 sm:min-h-[560px] sm:p-6 lg:aspect-video">
            {/* Real Grounded Photo + Ken Burns Camera Motion */}
            {!imgErrors[layer.id] ? (
              <img
                key={layer.id}
                src={layer.image}
                alt={layer.imageAlt}
                width={1408}
                height={768}
                referrerPolicy="no-referrer"
                decoding="async"
                onError={() => setImgErrors((prev) => ({ ...prev, [layer.id]: true }))}
                className={`absolute inset-0 h-full w-full object-cover object-center ${layer.motionClass}`}
              />
            ) : (
              <div className="absolute inset-0 h-full w-full bg-gradient-to-br from-[#241F21] via-[#171314] to-[#2B2016]" />
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0B0C]/95 via-[#0D0B0C]/62 to-[#0D0B0C]/50" />

            {/* Zone 1: Top Progress Track & Video Transport Controls */}
            <div className="relative z-20 space-y-2.5">
              <div className="grid grid-cols-4 gap-2" aria-label="4-layer reel progress">
                {LAYER_DEMOS.map((r, idx) => {
                  const fill = idx < activeIdx ? 100 : idx === activeIdx ? progress : 0;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectLayer(r.id)}
                      aria-label={`Jump to ${r.name}`}
                      className="py-1 text-left"
                    >
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                        <div
                          className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                          style={{ width: `${Math.min(100, Math.max(0, fill))}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono-num flex items-center gap-2 text-xs text-[#F3EFEA]">
                  <span className="font-semibold text-[#F59626]">{layer.layerNum}</span>
                  <span className="opacity-40" aria-hidden="true">·</span>
                  <span className="font-medium">{layer.name}</span>
                  <span className="opacity-40" aria-hidden="true">·</span>
                  <span className="opacity-80">00:{String(elapsedSec).padStart(2, "0")} / 00:12</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? "Pause reel" : "Play reel"}
                    className="nc-transition inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#F59626] px-3 text-xs font-semibold text-[#141213] hover:bg-[#DF7F0E]"
                  >
                    {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{playing ? "Pause" : "Play"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProgress(0);
                      setPlaying(true);
                    }}
                    aria-label="Replay"
                    className="nc-transition inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-[#141112]/80 text-[#F3EFEA] backdrop-blur-md hover:border-white/40"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceEnabled((v) => !v)}
                    aria-label={voiceEnabled ? "Mute voice guide" : "Turn on voice guide"}
                    className={`nc-transition inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium backdrop-blur-md ${
                      voiceEnabled
                        ? "border-[#F59626] bg-[#F59626]/20 text-[#F59626]"
                        : "border-white/20 bg-[#141112]/80 text-[#F3EFEA] hover:border-white/40"
                    }`}
                  >
                    {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{voiceEnabled ? "Narrator on" : "Narrate"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Zone 2: Real NineCube Workspace Application Screen (Action-Driven Operations UI) */}
            <div className="relative z-20 mx-auto w-full max-w-[960px]">
              <div
                key={`${layer.id}-screen-${beatIdx}`}
                className="overflow-hidden rounded-2xl border border-white/20 bg-[#161214]/92 shadow-2xl backdrop-blur-md"
              >
                {/* Live App Window Chrome + Action Button */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/4 px-4 py-2.5 sm:px-5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono-num font-semibold text-[#F59626]">NineCube Workspace</span>
                    <span className="opacity-35" aria-hidden="true">/</span>
                    <span className="font-medium text-white">{layer.workspaceRoute}</span>
                    <span className="hidden opacity-35 sm:inline" aria-hidden="true">·</span>
                    <span className="hidden font-mono-num text-[11px] text-[#B5AEA7] sm:inline">{layer.accessLabel}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => jumpToBeat((beatIdx + 1) % 3)}
                    className="nc-demo-btn-click relative inline-flex items-center gap-1.5 rounded-lg bg-[#F59626] px-3 py-1.5 text-xs font-semibold text-[#141213]"
                  >
                    <span>{activeBeat.actionLabel}</span>
                    <span
                      aria-hidden="true"
                      className="nc-demo-cursor-tap pointer-events-none absolute inset-0 rounded-lg border-2 border-white/75"
                    />
                    <MousePointer2
                      aria-hidden="true"
                      className="nc-demo-pointer-click pointer-events-none absolute -right-2 -bottom-2.5 h-5 w-5 fill-[#F8F5F0] text-[#141213] drop-shadow"
                    />
                  </button>
                </div>

                {/* Simulated Workspace Shell: Left App Rail + Active Real Operation View */}
                <div className="grid grid-cols-1 md:grid-cols-12">
                  {/* Mini Workspace Rail */}
                  <div className="hidden border-r border-white/10 bg-[#120E10]/70 p-3 md:col-span-3 md:flex md:flex-col md:justify-between">
                    <div className="space-y-1">
                      {(
                        [
                          { id: "l1", label: "Store & 7 Teams", icon: ShoppingBag },
                          { id: "l2", label: "Stock & Billing", icon: PackageCheck },
                          { id: "l3", label: "Connectors Hub", icon: Link2 },
                          { id: "l4", label: "Owner CMP", icon: ShieldCheck }
                        ] as const
                      ).map((nav) => {
                        const Icon = nav.icon;
                        const active = nav.id === activeLayer;
                        return (
                          <button
                            key={nav.id}
                            type="button"
                            onClick={() => onSelectLayer(nav.id)}
                            className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                              active
                                ? "bg-[#F59626]/18 text-[#F59626]"
                                : "text-[#B5AEA7] hover:bg-white/5 hover:text-white"
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{nav.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="rounded-lg border border-white/10 bg-white/4 px-2.5 py-2 text-[11px] text-[#B5AEA7]">
                      <div className="font-mono-num text-[10px] text-[#2FB879]">BDT &amp; USD Ledger</div>
                      <div className="mt-0.5 truncate text-white/90">{activeBeat.stepLabel}</div>
                    </div>
                  </div>

                  {/* Active Real Operation Panel */}
                  <div className="space-y-3 p-3.5 sm:p-4 md:col-span-9">
                    <PeopleConnectionFlow nodes={layer.peopleFlow} activeIndex={beatIdx} />

                    {activeLayer === "l1" && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-2.5">
                            <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                              <span>Online Storefront</span>
                              <ShoppingBag className="h-3.5 w-3.5 text-[#F59626]" />
                            </div>
                            <div className="font-mono-num mt-1 text-base font-semibold text-white">
                              {formatMoney(beatIdx === 0 ? 48500 : beatIdx === 1 ? 56900 : 64000, currency)}
                            </div>
                            <div className="mt-0.5 text-[10.5px] text-[#2FB879]">Order #4108 · Public &amp; Staff</div>
                          </div>

                          <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-2.5">
                            <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                              <span>Teams &amp; Budgets</span>
                              <Users className="h-3.5 w-3.5 text-[#2FB879]" />
                            </div>
                            <div className="font-mono-num mt-1 text-base font-semibold text-[#2FB879]">
                              {beatIdx === 0 ? "82%" : beatIdx === 1 ? "94%" : "100%"} Target
                            </div>
                            <div className="mt-0.5 text-[10.5px] text-[#D8D2CA]">7 dept budgets · Leads</div>
                          </div>

                          <div className="nc-demo-status-pop rounded-xl border border-white/10 bg-white/6 p-2.5">
                            <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                              <span>Role Permissions</span>
                              <ShieldCheck className="h-3.5 w-3.5 text-[#F59626]" />
                            </div>
                            <div className="mt-1 text-sm font-semibold text-[#F59626]">
                              {beatIdx === 2 ? "5 Roles Verified" : "Ops & Support Live"}
                            </div>
                            <div className="mt-0.5 text-[10.5px] text-[#D8D2CA]">Owner Managed · Isolated</div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                          <div className="flex items-center gap-2 text-[#D8D2CA]">
                            <ClipboardList className="h-3.5 w-3.5 text-[#F59626]" />
                            <span>Orders &amp; Support Desk · Packing Queue synced with Operations Staff</span>
                          </div>
                          <span className="font-mono-num font-semibold text-[#2FB879]">
                            {beatIdx === 2 ? "Dispatched" : "Active"}
                          </span>
                        </div>
                      </div>
                    )}

                    {activeLayer === "l2" && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-3">
                            <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                              <span>Stock Control · SKU DT-101</span>
                              <PackageCheck className="h-3.5 w-3.5 text-[#2FB879]" />
                            </div>
                            <div className="font-mono-num mt-1 flex items-baseline justify-between">
                              <span className="text-sm font-semibold text-white">Cotton Polo Shirt</span>
                              <span className="text-sm font-semibold text-[#F59626]">
                                {beatIdx === 0 ? "16 -> 12" : "12 Locked"}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-[#2FB879]">
                              <span>Reorder threshold: 10 units</span>
                              <span>Warehouse &amp; Owner</span>
                            </div>
                          </div>

                          <div className="nc-demo-status-pop rounded-xl border border-white/10 bg-white/6 p-3">
                            <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                              <span>Billing &amp; Invoices · #INV-2094</span>
                              <FileText className="h-3.5 w-3.5 text-[#F59626]" />
                            </div>
                            <div className="font-mono-num mt-1 flex items-baseline justify-between">
                              <span className="text-base font-semibold text-white">{formatMoney(32400, currency)}</span>
                              <span className="text-xs font-semibold text-[#2FB879]">
                                {beatIdx === 0 ? "Draft Ready" : beatIdx === 1 ? "Link Sent" : "Paid"}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center gap-2">
                              <PartnerBrandLogo brand="bkash" size={16} />
                              <PartnerBrandLogo brand="nagad" size={16} />
                              <PartnerBrandLogo brand="sslcommerz" size={16} />
                              <PartnerBrandLogo brand="stripe" size={16} />
                              <span className="ml-auto text-[10.5px] text-[#C7C0B8]">BDT &amp; USD Link</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-[#2FB879]">
                          <div className="flex items-center gap-1.5">
                            <Lock className="h-3.5 w-3.5 shrink-0" />
                            <span>Audit History · Timestamped entry logged for Owner review</span>
                          </div>
                          <span className="font-mono-num hidden sm:inline">Exact BDT &amp; USD</span>
                        </div>
                      </div>
                    )}

                    {activeLayer === "l3" && (
                      <div className="space-y-2.5">
                        <PartnerVectorStrip activeStep={beatIdx} />

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <div className="rounded-xl border border-white/10 bg-white/6 px-3 py-2 text-xs">
                            <div className="flex items-center gap-2 font-semibold text-white">
                              <PartnerBrandLogo brand="woocommerce" size={16} />
                              <span>Storefront Sync</span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#B5AEA7]">Woo &amp; Shopify orders ingested</div>
                          </div>
                          <div className="rounded-xl border border-white/10 bg-white/6 px-3 py-2 text-xs">
                            <div className="flex items-center gap-2 font-semibold text-white">
                              <PartnerBrandLogo brand="bkash" size={16} />
                              <PartnerBrandLogo brand="nagad" size={16} />
                              <span>Payment Gateways</span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#B5AEA7]">bKash, Nagad, SSL &amp; Stripe</div>
                          </div>
                          <div className="rounded-xl border border-white/10 bg-white/6 px-3 py-2 text-xs">
                            <div className="flex items-center gap-2 font-semibold text-white">
                              <PartnerBrandLogo brand="steadfast" size={16} />
                              <span>Steadfast Courier</span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#2FB879]">1-click booking · Zero Lock-In</div>
                          </div>
                        </div>

                        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                          <div className="nc-demo-flow-beam h-full w-2/5 rounded-full bg-[#F59626]" />
                        </div>
                      </div>
                    )}

                    {activeLayer === "l4" && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-2.5">
                            <div className="text-[11px] text-[#B5AEA7]">Consolidated Margin</div>
                            <div className="font-mono-num mt-0.5 text-base font-semibold text-[#2FB879]">
                              {beatIdx === 2 ? "25.4%" : "24.8%"} Net
                            </div>
                            <div className="mt-0.5 text-[10.5px] text-[#D8D2CA]">BDT &amp; USD Totals</div>
                          </div>

                          <div className="nc-demo-kpi-flash rounded-xl border border-white/10 bg-white/6 p-2.5">
                            <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                              <span>3-Way Check</span>
                              <Truck className="h-3.5 w-3.5 text-[#F59626]" />
                            </div>
                            <div className="font-mono-num mt-0.5 text-base font-semibold text-[#F59626]">
                              {beatIdx === 0 ? "96%" : "99%"} Matched
                            </div>
                            <div className="mt-0.5 text-[10.5px] text-[#D8D2CA]">Orders · Courier · Bank</div>
                          </div>

                          <div className="nc-demo-status-pop rounded-xl border border-white/10 bg-white/6 p-2.5">
                            <div className="flex items-center justify-between text-[11px] text-[#B5AEA7]">
                              <span>Attention Queue</span>
                              <AlertTriangle className="h-3.5 w-3.5 text-[#F59626]" />
                            </div>
                            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white">
                              <Send className="h-3 w-3 text-[#2FB879]" />
                              <span>{beatIdx === 2 ? "Directive Sent" : "2 Priority Alerts"}</span>
                            </div>
                            <div className="mt-0.5 text-[10.5px] text-[#D8D2CA]">Assigned to Dept Lead</div>
                          </div>
                        </div>

                        <div className="flex h-9 items-end gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5">
                          {[44, 55, 63, 74, 83, beatIdx === 2 ? 96 : 86].map((h, i) => (
                            <div
                              key={`${i}-${beatIdx}`}
                              className="nc-demo-bar-grow flex-1 rounded-t bg-[#F59626]"
                              style={{ height: `${h}%`, animationDelay: `${i * 50}ms` }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Zone 3: Narrated Subtitles (Describing Ground-Truth Capabilities Inside the Video) */}
            <div className="relative z-20 flex flex-col items-center gap-2.5">
              <div
                key={`${layer.id}-sub-${beatIdx}`}
                aria-live="polite"
                className="nc-demo-caption-rise flex max-w-[820px] items-center gap-2.5 rounded-xl border border-white/15 bg-[#0D0B0C]/92 px-4 py-2.5 text-center shadow-lg backdrop-blur-md"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F59626]" />
                <p className="text-xs leading-snug font-medium text-[#F8F5F0] sm:text-[13.5px]">
                  {activeBeat.voiceOver}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Step Scrubber Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#141112] px-4 py-2.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              {layer.beats.map((bt, idx) => (
                <button
                  key={bt.stepLabel}
                  type="button"
                  onClick={() => jumpToBeat(idx)}
                  className={`nc-transition font-mono-num rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold ${
                    idx === beatIdx
                      ? "bg-[#F59626] text-[#141213]"
                      : "bg-white/8 text-[#C7C0B8] hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {bt.stepLabel}
                </button>
              ))}
            </div>
            <span className="font-mono-num text-[11.5px] text-[#9E9790]">12s Narrated Operation Reel</span>
          </div>
        </div>
      </div>
    </section>
  );
}
