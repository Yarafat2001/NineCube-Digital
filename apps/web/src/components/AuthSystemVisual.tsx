import React, { useEffect, useState } from "react";

export type AuthPortal = "merchant" | "sandbox" | "admin";

interface ConceptPillar {
  id: string;
  label: string;
  domain: string;
  statement: string;
  cx: number;
  cy: number;
  labelX: number;
  labelY: number;
  anchor: "middle" | "end" | "start";
}

interface PortalConstellation {
  motto: string;
  centerLabel: string;
  pillars: [ConceptPillar, ConceptPillar, ConceptPillar];
}

const PORTAL_CONSTELLATIONS: Record<AuthPortal, PortalConstellation> = {
  merchant: {
    motto: "Turning Complexity into Clarity",
    centerLabel: "CLARITY",
    pillars: [
      {
        id: "build",
        label: "Build",
        domain: "Digital Enablement",
        statement: "Launch storefronts, business websites, and customer-ready digital infrastructure.",
        cx: 210,
        cy: 34,
        labelX: 210,
        labelY: 14,
        anchor: "middle"
      },
      {
        id: "manage",
        label: "Manage",
        domain: "Connected Operations",
        statement: "Unify products, orders, inventory, teams, and financial visibility in one workspace.",
        cx: 96,
        cy: 178,
        labelX: 82,
        labelY: 204,
        anchor: "middle"
      },
      {
        id: "grow",
        label: "Grow",
        domain: "Ecosystem & Scale",
        statement: "Move forward with executive clarity, trusted partners, and cross-border readiness.",
        cx: 324,
        cy: 178,
        labelX: 338,
        labelY: 204,
        anchor: "middle"
      }
    ]
  },
  sandbox: {
    motto: "Evaluate with Confidence",
    centerLabel: "SANDBOX",
    pillars: [
      {
        id: "explore",
        label: "Explore",
        domain: "Isolated Workspace",
        statement: "Experience a dedicated environment provisioned exclusively for your evaluation.",
        cx: 210,
        cy: 34,
        labelX: 210,
        labelY: 14,
        anchor: "middle"
      },
      {
        id: "validate",
        label: "Validate",
        domain: "Role Boundaries",
        statement: "Verify how leadership, operations, inventory, and client access stay cleanly separated.",
        cx: 96,
        cy: 178,
        labelX: 82,
        labelY: 204,
        anchor: "middle"
      },
      {
        id: "decide",
        label: "Decide",
        domain: "Zero Live Risk",
        statement: "Test real workflows end to end before adopting NineCube across your organization.",
        cx: 324,
        cy: 178,
        labelX: 338,
        labelY: 204,
        anchor: "middle"
      }
    ]
  },
  admin: {
    motto: "Governance with Accountability",
    centerLabel: "HQ CORE",
    pillars: [
      {
        id: "govern",
        label: "Govern",
        domain: "Tenant Oversight",
        statement: "Maintain strict boundaries and operational health across every onboarded business.",
        cx: 210,
        cy: 34,
        labelX: 210,
        labelY: 14,
        anchor: "middle"
      },
      {
        id: "configure",
        label: "Configure",
        domain: "Service Architecture",
        statement: "Coordinate platform modules, entitlements, and commercial plans from one control plane.",
        cx: 96,
        cy: 178,
        labelX: 82,
        labelY: 204,
        anchor: "middle"
      },
      {
        id: "assure",
        label: "Assure",
        domain: "Verified Control",
        statement: "Protect privileged operations with isolated HQ authentication and continuous auditability.",
        cx: 324,
        cy: 178,
        labelX: 338,
        labelY: 204,
        anchor: "middle"
      }
    ]
  }
};

export function AuthSystemVisual({ portal }: { portal: AuthPortal }) {
  const config = PORTAL_CONSTELLATIONS[portal];
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [portal]);

  useEffect(() => {
    if (paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % config.pillars.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [paused, config.pillars.length]);

  const activePillar = config.pillars[activeIndex] || config.pillars[0];
  const isAdmin = portal === "admin";
  const accent = isAdmin ? "#4CC38A" : "#F59626";
  const accentSoft = isAdmin ? "rgba(76, 195, 138, 0.16)" : "rgba(245, 150, 38, 0.16)";
  const cx = 210;
  const cy = 118;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="mt-7"
    >
      {/* Architectural Constellation Stage (frameless feel, zero stacked cards) */}
      <div className="relative overflow-hidden rounded-2xl border border-[rgba(243,239,234,0.10)] bg-[linear-gradient(160deg,rgba(255,255,255,0.035)_0%,rgba(255,255,255,0.01)_100%)] px-4 pb-4 pt-3">
        <svg
          viewBox="0 0 420 220"
          role="img"
          aria-label={`NineCube Digital core concept diagram: ${config.pillars.map((p) => p.label).join(", ")}`}
          className="mx-auto block h-auto w-full max-w-[400px]"
        >
          <defs>
            <radialGradient id={`nc-core-glow-${portal}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft architectural aura behind central hub */}
          <circle cx={cx} cy={cy} r="78" fill={`url(#nc-core-glow-${portal})`} />

          {/* Precision rotating architectural orbital guides */}
          <circle
            cx={cx}
            cy={cy}
            r="84"
            fill="none"
            stroke="rgba(243,239,234,0.10)"
            strokeWidth="1"
            strokeDasharray="2 7"
            className="nc-auth-orbit-slow"
          />
          <circle
            cx={cx}
            cy={cy}
            r="52"
            fill="none"
            stroke="rgba(243,239,234,0.12)"
            strokeWidth="1"
            strokeDasharray="16 10"
            className="nc-auth-orbit-reverse"
          />

          {/* Structural triangle linking the 3 core concepts */}
          <polygon
            points={config.pillars.map((p) => `${p.cx},${p.cy}`).join(" ")}
            fill="none"
            stroke="rgba(243,239,234,0.09)"
            strokeWidth="1"
          />

          {/* Spokes from each pillar into the central NineCube clarity core */}
          {config.pillars.map((pillar, idx) => {
            const isActive = idx === activeIndex;
            return (
              <g key={`spoke-${pillar.id}`}>
                <line
                  x1={pillar.cx}
                  y1={pillar.cy}
                  x2={cx}
                  y2={cy}
                  stroke={isActive ? accent : "rgba(243,239,234,0.14)"}
                  strokeOpacity={isActive ? 0.45 : 1}
                  strokeWidth={isActive ? 1.5 : 1}
                />
                {isActive && (
                  <line
                    x1={pillar.cx}
                    y1={pillar.cy}
                    x2={cx}
                    y2={cy}
                    stroke={accent}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    className="nc-auth-signal-path"
                  />
                )}
              </g>
            );
          })}

          {/* Central NineCube Isometric Mark Hub */}
          <g transform={`translate(${cx}, ${cy})`}>
            <circle r="31" fill="#171415" stroke="rgba(243,239,234,0.16)" strokeWidth="1" />
            <circle r="26" fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="1" />
            {/* Isometric NineCube geometric emblem */}
            <polygon
              points="0,-13 11.5,-6.5 0,0 -11.5,-6.5"
              fill={accent}
              fillOpacity="0.92"
            />
            <polygon
              points="-11.5,-6.5 0,0 0,13 -11.5,6.5"
              fill="#F3EFEA"
              fillOpacity="0.22"
              stroke="rgba(243,239,234,0.38)"
              strokeWidth="0.75"
            />
            <polygon
              points="11.5,-6.5 0,0 0,13 11.5,6.5"
              fill="#F3EFEA"
              fillOpacity="0.10"
              stroke="rgba(243,239,234,0.28)"
              strokeWidth="0.75"
            />
          </g>
          <text
            x={cx}
            y={cy + 44}
            textAnchor="middle"
            fill="#9A928A"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="2"
          >
            {config.centerLabel}
          </text>

          {/* Interactive Pillar Nodes */}
          {config.pillars.map((pillar, idx) => {
            const isActive = idx === activeIndex;
            return (
              <g
                key={pillar.id}
                onClick={() => setActiveIndex(idx)}
                style={{ cursor: "pointer" }}
              >
                {isActive && (
                  <circle
                    cx={pillar.cx}
                    cy={pillar.cy}
                    r="16"
                    fill={accentSoft}
                    stroke={accent}
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx={pillar.cx}
                  cy={pillar.cy}
                  r={isActive ? 7.5 : 5.5}
                  fill={isActive ? accent : "#231F21"}
                  stroke={isActive ? "#FAF7F2" : "rgba(243,239,234,0.42)"}
                  strokeWidth={isActive ? 1.5 : 1.25}
                />
                <text
                  x={pillar.labelX}
                  y={pillar.labelY}
                  textAnchor={pillar.anchor}
                  fill={isActive ? "#FAF7F2" : "#A69E96"}
                  fontSize={isActive ? "12" : "11"}
                  fontWeight={isActive ? "700" : "500"}
                  letterSpacing="-0.01em"
                >
                  {pillar.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Minimalist Pillar Selector Strip (borderless editorial style) */}
        <div className="mt-2 border-t border-[rgba(243,239,234,0.08)] pt-3">
          <div className="flex items-center gap-5">
            {config.pillars.map((pillar, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={isActive}
                  className={`nc-auth-node relative pb-1.5 text-[12px] font-semibold tracking-[-0.01em] ${
                    isActive ? "text-[#FAF7F2]" : "text-[#8E8780] hover:text-[#D5CFC7]"
                  }`}
                >
                  {pillar.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full transition-opacity duration-200 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                    style={{ backgroundColor: accent }}
                  />
                </button>
              );
            })}
            <span className="ml-auto text-[11px] font-medium text-[#9A928A]">
              {activePillar.domain}
            </span>
          </div>

          <p className="mt-2.5 min-h-[38px] text-[12.5px] leading-[1.55] text-[#C7C0B8]">
            {activePillar.statement}
          </p>

          {/* Hairline cycle progress */}
          <div className="mt-2.5 h-[1.5px] w-full overflow-hidden rounded-full bg-[rgba(243,239,234,0.10)]">
            <div
              key={`${portal}-${activeIndex}-${paused ? "paused" : "live"}`}
              className={`h-full rounded-full ${paused ? "w-full" : "nc-auth-stage-progress w-full"}`}
              style={{ backgroundColor: accent }}
            />
          </div>
        </div>
      </div>

      {/* Signature NineCube Motto Line */}
      <div className="mt-4 flex items-center gap-2.5 text-[11.5px] font-medium text-[#C7C2BA]">
        <span
          aria-hidden="true"
          className="h-[6px] w-[6px] shrink-0 rounded-full"
          style={{ backgroundColor: accent }}
        />
        <span>{config.motto}</span>
      </div>
    </div>
  );
}
