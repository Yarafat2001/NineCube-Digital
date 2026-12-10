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
import { DYNAMIC_WORKFLOW_SCENES, DynamicWorkflowVisual } from "./DynamicWorkflowVisual";

const CHAPTER_DETAILS = [
  {
    id: "studio",
    title: "Every showroom and online order in one list",
    skillFocus: "Skill & Knowledge: Keeping store shelves and online checkout in one stock count.",
    narration:
      "Built for growing regional and cross-border businesses. Showroom sales and online orders stay connected so stock updates automatically the moment a customer buys."
  },
  {
    id: "fulfillment",
    title: "One stock count from shelf to courier delivery",
    skillFocus: "Skill & Knowledge: Fast parcel packing, low-stock alerts, and return checks.",
    narration:
      "When stock arrives or a courier delivers a parcel, the exact same shelf count updates across your whole team with zero manual re-typing."
  },
  {
    id: "trade",
    title: "Your mills, wholesale dealers, and export buyers synced",
    skillFocus: "Skill & Knowledge: Connecting regional distribution and overseas trade in BDT & USD.",
    narration:
      "Connect your factories, wholesale dealers, and cross-border buyers so quotes, orders, and shipments flow cleanly."
  },
  {
    id: "executive",
    title: "See what the business really earned every day",
    skillFocus: "Skill & Knowledge: Reading daily net profit and matching courier cash settlements.",
    narration:
      "At the end of the day, the business owner sees sales, expenses, and clear net profit in BDT and USD."
  }
];

const LAYER_DURATION_MS = 9000;
const TOTAL_DURATION_SEC = 36;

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

  const totalMs = LAYER_DURATION_MS * DYNAMIC_WORKFLOW_SCENES.length;
  const activeIdx = Math.min(
    DYNAMIC_WORKFLOW_SCENES.length - 1,
    Math.floor(elapsedMs / LAYER_DURATION_MS)
  );
  const scene = DYNAMIC_WORKFLOW_SCENES[activeIdx];
  const chapter = CHAPTER_DETAILS[activeIdx];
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
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!open || !voiceEnabled || !playing) {
      window.speechSynthesis.cancel();
      if (!voiceEnabled) lastSpokenLayerRef.current = "";
      return;
    }
    if (lastSpokenLayerRef.current === scene.id) return;
    lastSpokenLayerRef.current = scene.id;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(chapter.narration);
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  }, [open, voiceEnabled, playing, scene.id, chapter.narration]);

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
            <p className="text-xs font-semibold text-[#9A5200]">
              Built for growing regional &amp; cross-border businesses
            </p>
            <h2
              id="walkthrough-modal-title"
              className="font-display text-base font-semibold text-[#141213] sm:text-lg"
            >
              One organized system for sales, stock, teams, and profit
            </h2>
            <p className="mt-0.5 text-[11px] text-[#504C4A]">
              {scene.label} — {chapter.title}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close showcase"
            className="nc-neu-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#141213]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Zoom-In Photography & Dynamic Animated Operational Flow Canvas */}
        <div className="bg-[#141112] p-2 text-white sm:p-3">
          <DynamicWorkflowVisual
            scene={scene}
            paused={!playing}
            aspectClass="aspect-video"
          />

          <div className="mt-2 rounded-xl bg-[#181415] px-4 py-3 sm:px-5">
            <div className="mb-2.5 grid grid-cols-4 gap-2" aria-label="Showcase chapters">
              {DYNAMIC_WORKFLOW_SCENES.map((item, idx) => {
                const fill = idx < activeIdx ? 100 : idx === activeIdx ? layerProgress : 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToLayer(idx)}
                    aria-label={`Jump to ${item.label}`}
                    className="group py-0.5 text-left"
                  >
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                      <div
                        className="h-full rounded-full bg-[#F59626] transition-[width] duration-100 ease-linear"
                        style={{ width: `${Math.min(100, Math.max(0, fill))}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="max-w-[58ch]">
                <p className="text-[13px] font-medium leading-snug text-[#F3EFEA]">
                  {scene.subtitle}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#F59626]">
                  {chapter.skillFocus}
                </p>
              </div>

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
                  aria-label="Restart showcase"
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
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#504C4A]">
            {DYNAMIC_WORKFLOW_SCENES.map((item, idx) => (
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
                {item.label}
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
