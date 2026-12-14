import React, { useEffect, useRef } from "react";

interface HeroParticleCanvasProps {
  activeIndex: number;
  paused: boolean;
  inView: boolean;
  reducedMotion: boolean;
  pointerRef: React.RefObject<{ x: number; y: number; active: boolean }>;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  orbitBias: number;
  isAccent: boolean;
}

const SERVICE_RGB: Array<[number, number, number]> = [
  [246, 178, 61], // Enablement — warm amber
  [231, 227, 220], // Management — warm ivory
  [167, 183, 154] // Ecosystem — sage green
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function HeroParticleCanvas({
  activeIndex,
  paused,
  inView,
  reducedMotion,
  pointerRef
}: HeroParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    activeIndex,
    paused,
    inView,
    reducedMotion,
    currentRgb: [...SERVICE_RGB[activeIndex % SERVICE_RGB.length]] as [number, number, number],
    speedFactor: paused ? 0.18 : 1
  });

  useEffect(() => {
    stateRef.current.activeIndex = activeIndex;
    stateRef.current.paused = paused;
    stateRef.current.inView = inView;
    stateRef.current.reducedMotion = reducedMotion;
  }, [activeIndex, paused, inView, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();
    let particles: Particle[] = [];

    const createParticles = (w: number, h: number) => {
      const targetCount = Math.max(28, Math.min(60, Math.round((w * h) / 7200)));
      const next: Particle[] = [];
      for (let i = 0; i < targetCount; i++) {
        // Weight slightly more particles toward the right orbital region while keeping full-bleed depth
        const biasRight = i % 3 !== 0;
        const x = biasRight ? w * (0.36 + Math.random() * 0.62) : w * Math.random();
        const y = h * Math.random();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.12 + Math.random() * 0.24;
        next.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 0.9 + Math.random() * 1.9,
          baseAlpha: 0.22 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.1,
          orbitBias: (Math.random() - 0.5) * 0.00055,
          isAccent: i % 3 === 0
        });
      }
      particles = next;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        createParticles(width, height);
      } else {
        for (const p of particles) {
          p.x = Math.min(width, Math.max(0, p.x));
          p.y = Math.min(height, Math.max(0, p.y));
        }
      }
    };

    const drawFrame = (now: number, staticOnly = false) => {
      if (width <= 0 || height <= 0) return;

      const dtMs = Math.min(48, Math.max(8, now - lastTime));
      lastTime = now;
      const dt = dtMs / 16.667;

      const st = stateRef.current;
      const targetRgb = SERVICE_RGB[st.activeIndex % SERVICE_RGB.length];
      const colorEase = staticOnly ? 1 : Math.min(1, 0.06 * dt);
      st.currentRgb[0] = lerp(st.currentRgb[0], targetRgb[0], colorEase);
      st.currentRgb[1] = lerp(st.currentRgb[1], targetRgb[1], colorEase);
      st.currentRgb[2] = lerp(st.currentRgb[2], targetRgb[2], colorEase);

      const targetSpeedFactor = st.paused ? 0.18 : 1;
      st.speedFactor = lerp(st.speedFactor, targetSpeedFactor, Math.min(1, 0.08 * dt));

      const r = Math.round(st.currentRgb[0]);
      const g = Math.round(st.currentRgb[1]);
      const b = Math.round(st.currentRgb[2]);

      ctx.clearRect(0, 0, width, height);

      const orbitCenterX = width >= 900 ? width * 0.72 : width * 0.55;
      const orbitCenterY = height * 0.5;
      const pointer = pointerRef.current;
      const hasPointer = Boolean(pointer?.active);
      const px = pointer?.x ?? 0;
      const py = pointer?.y ?? 0;

      // Update particle positions
      if (!staticOnly) {
        const moveScale = dt * st.speedFactor;
        for (const p of particles) {
          // Subtle tangential orbital drift around the visual core
          const dxCore = p.x - orbitCenterX;
          const dyCore = p.y - orbitCenterY;
          p.vx += -dyCore * p.orbitBias * moveScale;
          p.vy += dxCore * p.orbitBias * moveScale;

          // Gentle velocity damping to keep motion calm and executive
          const speedMag = Math.hypot(p.vx, p.vy);
          if (speedMag > 0.42) {
            p.vx = (p.vx / speedMag) * 0.42;
            p.vy = (p.vy / speedMag) * 0.42;
          }

          // Subtle pointer parallax / soft attraction
          if (hasPointer) {
            const pdx = px - p.x;
            const pdy = py - p.y;
            const pDist = Math.hypot(pdx, pdy);
            if (pDist > 18 && pDist < 150) {
              const pull = (1 - pDist / 150) * 0.012 * moveScale;
              p.vx += (pdx / pDist) * pull;
              p.vy += (pdy / pDist) * pull;
            }
          }

          p.x += p.vx * moveScale;
          p.y += p.vy * moveScale;

          // Seamless edge wrapping
          if (p.x < -12) p.x = width + 12;
          else if (p.x > width + 12) p.x = -12;
          if (p.y < -12) p.y = height + 12;
          else if (p.y > height + 12) p.y = -12;
        }
      }

      // Draw crisp constellation hairlines
      const maxLinkDist = Math.min(126, Math.max(92, width * 0.14));
      ctx.lineWidth = 0.75;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const bPart = particles[j];
          const dx = a.x - bPart.x;
          const dy = a.y - bPart.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxLinkDist) {
            const strength = 1 - dist / maxLinkDist;
            const alpha = strength * strength * 0.16;
            if (a.isAccent || bPart.isAccent) {
              ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 1.15})`;
            } else {
              ctx.strokeStyle = `rgba(243, 239, 234, ${alpha * 0.85})`;
            }
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(bPart.x, bPart.y);
            ctx.stroke();
          }
        }

        // Pointer hairline links for tactile responsiveness
        if (hasPointer) {
          const pdx = a.x - px;
          const pdy = a.y - py;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist < 135) {
            const strength = 1 - pDist / 135;
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${strength * 0.24})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(px, py);
            ctx.stroke();
          }
        }
      }

      // Draw high-resolution particles with subtle radial halos
      const tSec = now * 0.0012;
      for (const p of particles) {
        const pulse = staticOnly ? 1 : 0.78 + 0.22 * Math.sin(tSec * p.speed + p.phase);
        const alpha = p.baseAlpha * pulse;

        if (p.isAccent) {
          const haloRadius = p.radius * 4.2;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloRadius);
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha * 0.55})`);
          grad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${alpha * 0.14})`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, haloRadius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(0.92, alpha * 1.25)})`;
        } else {
          ctx.fillStyle = `rgba(243, 239, 234, ${alpha * 0.72})`;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (!stateRef.current.inView || stateRef.current.reducedMotion) {
        rafId = 0;
        return;
      }
      drawFrame(now, false);
      rafId = window.requestAnimationFrame(tick);
    };

    resize();

    const observer = new ResizeObserver(() => {
      resize();
      if (stateRef.current.reducedMotion) {
        drawFrame(performance.now(), true);
      }
    });
    if (canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }

    if (stateRef.current.reducedMotion) {
      drawFrame(performance.now(), true);
    } else if (stateRef.current.inView) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [inView, reducedMotion, pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
    />
  );
}
