import React, { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Building2,
  Check,
  CreditCard,
  FlaskConical,
  KeyRound,
  Layers,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Users
} from "lucide-react";

export type AuthPortal = "merchant" | "sandbox" | "admin";

interface TelemetryStage {
  id: string;
  layer: string;
  title: string;
  detail: string;
  metric: string;
  guarantee: string;
  tone: "amber" | "emerald";
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const PORTAL_STAGES: Record<AuthPortal, TelemetryStage[]> = {
  merchant: [
    {
      id: "storefront",
      layer: "LAYER 01",
      title: "Storefront & Orders",
      detail: "Order #NC-1048 · Dhaka Metro",
      metric: "Confirmed",
      guarantee: "Unified checkout across online storefront and connected channels",
      tone: "amber",
      icon: ShoppingBag
    },
    {
      id: "inventory",
      layer: "LAYER 02",
      title: "Atomic Stock Ledger",
      detail: "SKU DT-104 · Row-level lock",
      metric: "-1 reserved",
      guarantee: "Concurrent checkout protection prevents oversells and stock drift",
      tone: "amber",
      icon: PackageCheck
    },
    {
      id: "settlement",
      layer: "LAYER 03",
      title: "Payment & Settlement",
      detail: "SSLCommerz / Stripe hosted IPN",
      metric: "BDT 5,400",
      guarantee: "Integer minor-unit accounting with zero floating-point rounding error",
      tone: "emerald",
      icon: CreditCard
    },
    {
      id: "cmp",
      layer: "LAYER 04",
      title: "Executive CMP Cockpit",
      detail: "Margin & immutable audit_logs",
      metric: "Reconciled",
      guarantee: "Real-time P&L, 7-team budgets, and full operator accountability",
      tone: "emerald",
      icon: BarChart3
    }
  ],
  sandbox: [
    {
      id: "tenant",
      layer: "STEP 01",
      title: "Isolated 24h Tenant",
      detail: "Dedicated SQLite / PostgreSQL rows",
      metric: "Provisioned",
      guarantee: "Full operational workspace isolated from live merchant tenants",
      tone: "amber",
      icon: FlaskConical
    },
    {
      id: "rbac",
      layer: "STEP 02",
      title: "5-Role RBAC Isolation",
      detail: "Owner · Staff · Inventory · Customer",
      metric: "Enforced",
      guarantee: "Verify strict server-side permission checks across every API route",
      tone: "amber",
      icon: Users
    },
    {
      id: "ledger",
      layer: "STEP 03",
      title: "Live Order & Stock Flow",
      detail: "Hosted invoices & courier dispatch",
      metric: "0 oversells",
      guarantee: "Test atomic inventory locks, invoice voids, and connector syncs",
      tone: "emerald",
      icon: Layers
    },
    {
      id: "audit",
      layer: "STEP 04",
      title: "Audit & Event Outbox",
      detail: "SSE real-time stream & webhooks",
      metric: "Verified",
      guarantee: "Every test action is recorded in the tenant audit trail",
      tone: "emerald",
      icon: Activity
    }
  ],
  admin: [
    {
      id: "tenants",
      layer: "HQ 01",
      title: "Tenant Governance",
      detail: "Multi-tenant registry & boundaries",
      metric: "Isolated",
      guarantee: "Strict tenant separation between NineCube HQ and client merchants",
      tone: "emerald",
      icon: Building2
    },
    {
      id: "entitlements",
      layer: "HQ 02",
      title: "Catalog & Entitlements",
      detail: "Dynamic modules, bundles & promos",
      metric: "Synced",
      guarantee: "Control active SaaS subscriptions and custom service scopes",
      tone: "amber",
      icon: Layers
    },
    {
      id: "renewals",
      layer: "HQ 03",
      title: "Subscription Lifecycle",
      detail: "Renewals, grace states & billing",
      metric: "Automated",
      guarantee: "Invoice-linked renewal activation with full ledger reconciliation",
      tone: "amber",
      icon: RefreshCw
    },
    {
      id: "security",
      layer: "HQ 04",
      title: "Privileged Audit Stream",
      detail: "Scoped HQ sessions · scrypt + HMAC",
      metric: "Audited",
      guarantee: "Dedicated /admin verification rejects non-admin credentials at API level",
      tone: "emerald",
      icon: ShieldCheck
    }
  ]
};

export function AuthSystemVisual({ portal }: { portal: AuthPortal }) {
  const stages = PORTAL_STAGES[portal];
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
      setActiveIndex((prev) => (prev + 1) % stages.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [paused, stages.length]);

  const currentStage = stages[activeIndex] || stages[0];
  const isAdmin = portal === "admin";
  const accentHex = isAdmin ? "#4CC38A" : "#F59626";

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="mt-6 rounded-2xl border border-[rgba(243,239,234,0.11)] bg-[rgba(20,17,18,0.82)] p-4 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.7)] backdrop-blur-md sm:p-5"
    >
      {/* Header strip */}
      <div className="flex items-center justify-between gap-3 border-b border-[rgba(243,239,234,0.08)] pb-3">
        <div className="flex items-center gap-2">
          <KeyRound className="h-3.5 w-3.5 text-[#F59626]" strokeWidth={1.75} />
          <span className="text-[11.5px] font-semibold tracking-[0.02em] text-[#E6E0D8]">
            {isAdmin
              ? "HQ Platform Control Architecture"
              : portal === "sandbox"
                ? "Isolated Sandbox Runtime"
                : "Live 4-Layer Commerce Pipeline"}
          </span>
        </div>
        <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full border border-[rgba(76,195,138,0.28)] bg-[rgba(76,195,138,0.10)] px-2.5 py-0.5 text-[10.5px] font-medium text-[#6EE7B7]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4CC38A]" />
          ACID · audit_logs
        </span>
      </div>

      {/* Animated SVG Pipeline Rail + Interactive Nodes */}
      <div className="relative mt-3.5 pl-7">
        {/* Vertical SVG signal conduit */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 220"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-3 left-1 top-3 h-[calc(100%-24px)] w-5"
        >
          <line
            x1="12"
            y1="4"
            x2="12"
            y2="216"
            stroke="rgba(243,239,234,0.12)"
            strokeWidth="1.5"
          />
          <line
            x1="12"
            y1="4"
            x2="12"
            y2="216"
            stroke={accentHex}
            strokeOpacity="0.65"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="nc-auth-signal-path"
          />
        </svg>

        <div className="space-y-2">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            const isActive = idx === activeIndex;
            const isComplete = idx < activeIndex;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-current={isActive ? "step" : undefined}
                className={`nc-auth-node relative flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left ${
                  isActive
                    ? isAdmin
                      ? "border-[rgba(76,195,138,0.52)] bg-[rgba(76,195,138,0.09)] shadow-[0_10px_24px_-16px_rgba(76,195,138,0.45)]"
                      : "border-[rgba(245,150,38,0.52)] bg-[rgba(245,150,38,0.09)] shadow-[0_10px_24px_-16px_rgba(245,150,38,0.45)]"
                    : "border-[rgba(243,239,234,0.08)] bg-[rgba(255,255,255,0.025)] hover:border-[rgba(243,239,234,0.18)] hover:bg-[rgba(255,255,255,0.045)]"
                }`}
              >
                {/* Node dot aligned to SVG rail */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[22px] top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full border transition-colors duration-200 ${
                    isActive
                      ? isAdmin
                        ? "border-[#4CC38A] bg-[#4CC38A] text-[#111312]"
                        : "border-[#F59626] bg-[#F59626] text-[#141112]"
                      : isComplete
                        ? "border-[#4CC38A]/70 bg-[#14261E] text-[#4CC38A]"
                        : "border-[rgba(243,239,234,0.22)] bg-[#1B1719] text-transparent"
                  }`}
                >
                  {isComplete ? (
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  ) : (
                    <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-current" : "bg-[rgba(243,239,234,0.3)]"}`} />
                  )}
                </span>

                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      isActive
                        ? isAdmin
                          ? "border-[rgba(76,195,138,0.4)] bg-[rgba(76,195,138,0.16)] text-[#6EE7B7]"
                          : "border-[rgba(245,150,38,0.4)] bg-[rgba(245,150,38,0.16)] text-[#FBB85B]"
                        : "border-[rgba(243,239,234,0.1)] bg-[rgba(255,255,255,0.04)] text-[#A39B93]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-[10px] font-semibold tracking-[0.06em] text-[#8E8780]">
                        {stage.layer}
                      </span>
                      <span className={`truncate text-[12.5px] font-semibold ${isActive ? "text-[#F8F5F0]" : "text-[#D4CEC6]"}`}>
                        {stage.title}
                      </span>
                    </div>
                    <div className="truncate text-[11px] text-[#9A928A]">{stage.detail}</div>
                  </div>
                </div>

                <span
                  className={`font-mono-num shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                    isActive
                      ? stage.tone === "emerald" || isAdmin
                        ? "bg-[rgba(76,195,138,0.16)] text-[#6EE7B7]"
                        : "bg-[rgba(245,150,38,0.18)] text-[#FBB85B]"
                      : "bg-[rgba(255,255,255,0.04)] text-[#9A928A]"
                  }`}
                >
                  {stage.metric}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Synchronized active stage readout + cycle progress bar */}
      <div className="mt-3.5 rounded-xl border border-[rgba(243,239,234,0.08)] bg-[rgba(255,255,255,0.03)] px-3 py-2.5">
        <div className="flex items-center justify-between gap-2 text-[11.5px]">
          <span className="truncate text-[#D4CEC6]">{currentStage.guarantee}</span>
          <span className="font-mono-num shrink-0 text-[10.5px] text-[#8E8780]">
            {activeIndex + 1}/{stages.length}
          </span>
        </div>
        <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-[rgba(243,239,234,0.10)]">
          <div
            key={`${portal}-${activeIndex}-${paused ? "paused" : "live"}`}
            className={`h-full rounded-full ${isAdmin ? "bg-[#4CC38A]" : "bg-[#F59626]"} ${
              paused ? "w-full" : "nc-auth-stage-progress w-full"
            }`}
          />
        </div>
      </div>
    </div>
  );
}
