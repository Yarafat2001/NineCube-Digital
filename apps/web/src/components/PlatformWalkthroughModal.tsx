import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X
} from "lucide-react";

interface WalkthroughLayer {
  id: "l1" | "l2" | "l3" | "l4";
  num: string;
  label: string;
  title: string;
  caption: string;
  narration: string;
  videoSrc: string;
  posterSrc: string;
}

const LAYER_DURATION_MS = 12000;
const TOTAL_DURATION_SEC = 48;

const WALKTHROUGH_LAYERS: WalkthroughLayer[] = [
  {
    id: "l1",
    num: "01",
    label: "Storefront & Teams",
    title: "My Online Shop & 7-Team Matrix in action",
    caption:
      "Inspect active SKUs, open Order #NC-1022's 3-way reconciliation modal, and switch departments across Teams & Budgets.",
    narration:
      "Layer one connects Storefront & Teams directly inside My Online Shop and the seven-department matrix.",
    videoSrc: "/demos/layer-01-storefront-teams.mp4",
    posterSrc: "/demos/layer-01-poster.png"
  },
  {
    id: "l2",
    num: "02",
    label: "Inventory & Billing",
    title: "Atomic Stock Ledger, Invoices & Audit Logs",
    caption:
      "Adjust shelf counts atomically, trace append-only inventory deltas, generate hosted payment links, and inspect audit history.",
    narration:
      "Layer two covers Inventory & Billing, updating SKU stock atomically, creating invoices with hosted payment links, and saving every move to audit logs.",
    videoSrc: "/demos/layer-02-inventory-billing.mp4",
    posterSrc: "/demos/layer-02-poster.png"
  },
  {
    id: "l3",
    num: "03",
    label: "Channel Connectors",
    title: "Live Sync across WooCommerce, bKash, Stripe & Steadfast",
    caption:
      "Trigger live Sync now batches, queue Async 202 webhook events, and flush transactional outbox deliveries cleanly.",
    narration:
      "Layer three shows Channel Connectors running live batch syncs, asynchronous webhook queues, and consumer outbox deliveries.",
    videoSrc: "/demos/layer-03-channel-connectors.mp4",
    posterSrc: "/demos/layer-03-poster.png"
  },
  {
    id: "l4",
    num: "04",
    label: "Executive Dashboard",
    title: "Owner's Overview & Money & Profit Ledger",
    caption:
      "Refresh consolidated SQL figures, inspect the 12-week trend & Needs attention alerts, issue directives, and verify net margin.",
    narration:
      "Layer four opens the Executive Dashboard showing consolidated BDT and USD revenue, net margin, alerts, and owner directives.",
    videoSrc: "/demos/layer-04-executive-dashboard.mp4",
    posterSrc: "/demos/layer-04-poster.png"
  }
];

export function PlatformWalkthroughModal({
  open,
  onClose,
  onTrySandbox,
  onExplorePlatform
}: {
  open: boolean;
  onClose: () => void;
  onTrySandbox: () => void;
  onExplorePlatform: () => void;
}) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const lastSpokenLayerRef = useRef<string>("");
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const totalMs = LAYER_DURATION_MS * WALKTHROUGH_LAYERS.length;
  const activeIdx = Math.min(
    WALKTHROUGH_LAYERS.length - 1,
    Math.floor(elapsedMs / LAYER_DURATION_MS)
  );
  const layer = WALKTHROUGH_LAYERS[activeIdx];
  const layerProgress = ((elapsedMs % LAYER_DURATION_MS) / LAYER_DURATION_MS) * 100;
  const elapsedSec = Math.min(TOTAL_DURATION_SEC, Math.floor(elapsedMs / 1000));

  useEffect(() => {
    if (!open) {
      setElapsedMs(0);
      setPlaying(true);
      setVoiceEnabled(false);
      lastSpokenLayerRef.current = "";
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !playing) return;
    const tickMs = 100;
    const id = window.setInterval(() => {
      setElapsedMs((prev) => {
        const next = prev + tickMs;
        return next >= totalMs ? 0 : next;
      });
    }, tickMs);
    return () => window.clearInterval(id);
  }, [open, playing, totalMs]);

  useEffect(() => {
    const v = videoRef.current;
    if (!open || !v) return;
    if (playing) {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else {
      v.pause();
    }
  }, [open, playing, layer.id]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!open || !voiceEnabled || !playing) {
      window.speechSynthesis.cancel();
      if (!voiceEnabled) lastSpokenLayerRef.current = "";
      return;
    }
    if (lastSpokenLayerRef.current === layer.id) return;
    lastSpokenLayerRef.current = layer.id;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(layer.narration);
    utter.rate = 1.04;
    window.speechSynthesis.speak(utter);
  }, [open, voiceEnabled, playing, layer.id, layer.narration]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!open) return null;

  function jumpToLayer(idx: number) {
    setElapsedMs(idx * LAYER_DURATION_MS);
    setPlaying(true);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141112]/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkthrough-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl overflow-hidden rounded-3xl border border-[#DFDBD3] bg-[#F8F6F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E0D6] px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-medium text-[#9A5200]">
              48-second real workspace walkthrough
            </p>
            <h2
              id="walkthrough-modal-title"
              className="font-display text-base font-semibold text-[#141213] sm:text-lg"
            >
              {layer.num}. {layer.label} — {layer.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close walkthrough"
            className="nc-neu-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#141213]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Clean Unobstructed 16:9 Screen Recording Player */}
        <div className="bg-[#141112] text-white">
          <div className="border-b border-white/10 bg-[#1B1718] px-4 py-2.5 sm:px-6">
            <div className="grid grid-cols-4 gap-2" aria-label="4-layer walkthrough progress">
              {WALKTHROUGH_LAYERS.map((item, idx) => {
                const fill = idx < activeIdx ? 100 : idx === activeIdx ? layerProgress : 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToLayer(idx)}
                    aria-label={`Jump to Layer ${item.num}: ${item.label}`}
                    className="group py-0.5 text-left"
                  >
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                      <div
                        className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                        style={{ width: `${Math.min(100, Math.max(0, fill))}%` }}
                      />
                    </div>
                    <div
                      className={`mt-1.5 hidden items-center gap-1.5 text-[11px] sm:flex ${
                        idx === activeIdx
                          ? "font-semibold text-white"
                          : "text-white/65 group-hover:text-white/90"
                      }`}
                    >
                      <span className="font-mono-num text-[#F59626]">{item.num}</span>
                      <span className="truncate">{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative aspect-video w-full overflow-hidden bg-[#100D0E]">
            <video
              ref={videoRef}
              key={layer.id}
              src={layer.videoSrc}
              poster={layer.posterSrc}
              playsInline
              muted
              autoPlay
              loop
              preload="metadata"
              aria-label={`${layer.label} screen recording`}
              className="h-full w-full object-contain object-center"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#181415] px-4 py-3 sm:px-6">
            <p className="max-w-[54ch] text-xs leading-relaxed text-[#E2DCD4]">
              {layer.caption}
            </p>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? "Pause" : "Play"}</span>
              </button>

              <button
                type="button"
                onClick={() => jumpToLayer(0)}
                aria-label="Restart walkthrough"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#CFC8C0] transition-colors hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setVoiceEnabled((v) => !v)}
                aria-label={voiceEnabled ? "Mute voiceover" : "Enable voiceover"}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                  voiceEnabled
                    ? "bg-[#F59626] text-[#141213]"
                    : "text-[#CFC8C0] hover:bg-white/10 hover:text-white"
                }`}
              >
                {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{voiceEnabled ? "Voice on" : "Voice"}</span>
              </button>

              <div className="font-mono-num ml-1 text-xs text-[#CFC8C0]">
                00:{String(elapsedSec).padStart(2, "0")} / 00:{TOTAL_DURATION_SEC}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#504C4A]">
            {WALKTHROUGH_LAYERS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToLayer(idx)}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 transition-colors ${
                  idx === activeIdx
                    ? "bg-[#EFECE5] font-semibold text-[#141213]"
                    : "hover:text-[#141213]"
                }`}
              >
                {item.num}. {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onExplorePlatform();
              }}
              className="nc-neu-btn inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-medium text-[#141213]"
            >
              <span>Explore Manage view</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onTrySandbox();
              }}
              className="nc-neu-accent inline-flex min-h-10 items-center whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141213]"
            >
              Start free trial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
