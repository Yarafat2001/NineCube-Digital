import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { DYNAMIC_WORKFLOW_SCENES, DynamicWorkflowVisual } from "./DynamicWorkflowVisual";

const REEL_SCENES = DYNAMIC_WORKFLOW_SCENES;
const DWELL_MS = 6200;
const WARMED_ASSETS = new Set<string>();

function warmAsset(url?: string, isVideo = false) {
  if (!url || WARMED_ASSETS.has(url)) return;
  WARMED_ASSETS.add(url);
  if (isVideo) {
    void fetch(url).catch(() => {});
  } else {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
  }
}

/**
 * Home showcase reel.
 *
 * The same signature frame as the rest of the site: a warm paper card holding
 * one operating-day video scene, with the showroom / stock / trade / owner tabs
 * sitting inside the frame. Scenes advance on their own, pause on hover or
 * manual pause, and can be driven directly from the tab list.
 */
export function HomeShowcaseReel({ onTrySandbox }: { onTrySandbox: () => void }) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const scene = REEL_SCENES[sceneIdx];
  const paused = hovered || userPaused || !inView;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Pre-warm the next scene's poster and video so tab switches are immediate.
  useEffect(() => {
    if (!inView) return;
    const nextScene = REEL_SCENES[(sceneIdx + 1) % REEL_SCENES.length];
    warmAsset(nextScene.posterSrc || nextScene.image, false);
    const t = window.setTimeout(() => {
      warmAsset(nextScene.videoSrc, true);
    }, 600);
    return () => window.clearTimeout(t);
  }, [inView, sceneIdx]);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % REEL_SCENES.length);
    }, DWELL_MS);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion]);

  const selectScene = useCallback((next: number) => {
    setSceneIdx((next + REEL_SCENES.length) % REEL_SCENES.length);
  }, []);

  function onTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = index + 1;
    else if (event.key === "ArrowLeft") next = index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = REEL_SCENES.length - 1;
    if (next === null) return;
    event.preventDefault();
    const resolved = (next + REEL_SCENES.length) % REEL_SCENES.length;
    selectScene(resolved);
    tabRefs.current[resolved]?.focus();
  }

  return (
    <section
      ref={sectionRef}
      aria-label="A working day on NineCube"
      className="bg-[#f4f1e9] pb-12 pt-2 sm:pb-16"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setHovered(false);
        }
      }}
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <figure className="nc-reel-frame overflow-hidden rounded-2xl p-2 sm:p-3">
          <div className="relative overflow-hidden rounded-xl">
            <DynamicWorkflowVisual
              scene={scene}
              paused={paused}
              aspectClass="aspect-[16/9] lg:aspect-[16/7.6]"
            />

            <div className="absolute right-3.5 top-3.5 z-30 flex items-center gap-2 sm:right-5 sm:top-5">
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play showcase video" : "Pause showcase video"}
                className="nc-transition inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-[#141213]/75 text-white backdrop-blur-md hover:border-white/40 hover:bg-[#141213]"
              >
                {userPaused ? (
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                ) : (
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </button>

              <button
                type="button"
                onClick={onTrySandbox}
                className="nc-transition inline-flex h-8 items-center gap-2 rounded-lg border border-white/20 bg-[#141213]/75 px-3.5 text-xs font-medium text-white backdrop-blur-md hover:border-[#F59626]/70 hover:bg-[#141213]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#F59626]" aria-hidden="true" />
                <span>See it live</span>
              </button>
            </div>
          </div>

          <figcaption
            role="tablist"
            aria-label="Home showcase scenes"
            className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
          >
            {REEL_SCENES.map((item, idx) => {
              const active = idx === sceneIdx;
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    tabRefs.current[idx] = node;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="nc-home-reel-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => selectScene(idx)}
                  onKeyDown={(event) => onTabKeyDown(event, idx)}
                  className={`nc-transition relative flex min-h-10 items-center justify-center overflow-hidden rounded-lg px-3 py-2 text-center text-xs font-medium ${
                    active
                      ? "bg-[#141213] font-semibold text-[#F8F5F0]"
                      : "text-[#5C5751] hover:bg-[#ECE7DC] hover:text-[#141213]"
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {active && !reducedMotion && (
                    <span
                      key={`${item.id}-${sceneIdx}`}
                      aria-hidden="true"
                      className={`nc-reel-progress ${paused ? "nc-reel-progress-paused" : ""}`}
                      style={{ animationDuration: `${DWELL_MS}ms` }}
                    />
                  )}
                </button>
              );
            })}
          </figcaption>
          <span id="nc-home-reel-panel" className="sr-only">
            {scene.label}: {scene.caption}
          </span>
        </figure>
      </div>
    </section>
  );
}
