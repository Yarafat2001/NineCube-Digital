import React from "react";
import { CubeMark } from "./CubeMark";

const PULSE_DELAYS = ["", "nc-pulse-d1", "nc-pulse-d2", "nc-pulse-d3", "nc-pulse-d4"];

export function SkeletonBar({
  className = "h-4 w-24",
  dark = false,
  step = 0
}: {
  className?: string;
  dark?: boolean;
  step?: number;
}) {
  const delayClass = PULSE_DELAYS[Math.abs(step) % PULSE_DELAYS.length];
  return (
    <span
      aria-hidden="true"
      className={`inline-block rounded-md align-middle ${dark ? "nc-skeleton-dark" : "nc-skeleton"} ${delayClass} ${className}`}
    />
  );
}

export function KpiCardsSkeleton({
  count = 4,
  compact = false,
  dark = false,
  withSub = false,
  gridClass
}: {
  count?: 3 | 4;
  compact?: boolean;
  dark?: boolean;
  withSub?: boolean;
  gridClass?: string;
}) {
  const defaultGrid =
    count === 3
      ? "grid grid-cols-1 gap-4 min-[480px]:grid-cols-3"
      : compact
        ? "grid grid-cols-1 gap-4 min-[440px]:grid-cols-2 xl:grid-cols-4"
        : "grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4";

  const labelWidths = ["w-28", "w-24", "w-24", "w-20"];
  const valueWidths = ["w-36", "w-28", "w-24", "w-28"];

  return (
    <div className={gridClass || defaultGrid} aria-busy="true" aria-label="Loading metrics">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`${dark ? "nc-neu-dark-card" : "nc-neu-card"} rounded-2xl ${compact ? "nc-card-pad-sm" : "nc-card-pad"}`}
        >
          <SkeletonBar dark={dark} step={idx} className={`h-3.5 ${labelWidths[idx % labelWidths.length]}`} />
          <div className={compact ? "mt-2" : "mt-2.5"}>
            <SkeletonBar
              dark={dark}
              step={idx + 1}
              className={`${compact ? "h-7" : "h-8"} ${valueWidths[idx % valueWidths.length]}`}
            />
          </div>
          {withSub && (
            <div className="mt-2">
              <SkeletonBar dark={dark} step={idx + 2} className="h-3 w-28" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export interface SkeletonTableCol {
  width: string;
  align?: "left" | "right";
  subWidth?: string;
  badge?: boolean;
}

export function TableRowsSkeleton({
  rows = 5,
  columns,
  dark = false,
  dense = false
}: {
  rows?: number;
  columns: SkeletonTableCol[];
  dark?: boolean;
  dense?: boolean;
}) {
  const padY = dense ? "py-2.5" : "py-3";
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={rIdx} aria-hidden="true">
          {columns.map((col, cIdx) => {
            const isLast = cIdx === columns.length - 1;
            return (
              <td
                key={cIdx}
                className={`${padY} ${isLast ? "" : "pr-3"} ${col.align === "right" ? "text-right" : ""}`}
              >
                <div className={`flex flex-col gap-1.5 ${col.align === "right" ? "items-end" : "items-start"}`}>
                  <SkeletonBar
                    dark={dark}
                    step={rIdx}
                    className={`${col.badge ? "h-5 rounded-md" : "h-3.5"} ${col.width}`}
                  />
                  {col.subWidth && (
                    <SkeletonBar dark={dark} step={rIdx + 1} className={`h-3 ${col.subWidth}`} />
                  )}
                </div>
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}

export function ListRowsSkeleton({
  rows = 3,
  withAction = false,
  withSub = false,
  dark = false
}: {
  rows?: number;
  withAction?: boolean;
  withSub?: boolean;
  dark?: boolean;
}) {
  const widths = ["w-3/4", "w-2/3", "w-4/5", "w-3/5", "w-5/6"];
  return (
    <div
      className={`divide-y ${dark ? "divide-[rgba(239,233,222,0.08)]" : "divide-[#E3E0DB]"}`}
      aria-busy="true"
      aria-label="Loading list"
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-3 py-3">
          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBar dark={dark} step={idx} className={`h-3.5 ${widths[idx % widths.length]}`} />
            {withSub && (
              <div>
                <SkeletonBar dark={dark} step={idx + 1} className="h-3 w-1/2" />
              </div>
            )}
          </div>
          {withAction && (
            <SkeletonBar dark={dark} step={idx + 1} className="h-9 w-20 shrink-0 rounded-lg" />
          )}
        </div>
      ))}
    </div>
  );
}

export function CmpCockpitSkeleton() {
  const barHeights = [48, 62, 54, 72, 68, 84, 76, 92, 86, 108, 122, 140];
  return (
    <div
      className="nc-glass-dark nc-card-pad space-y-6 rounded-2xl text-[#F3EFEA]"
      aria-busy="true"
      aria-label="Loading Layer 4 CMP Cockpit"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(239,233,222,0.09)] pb-5">
        <div className="space-y-2.5">
          <SkeletonBar dark className="h-3.5 w-44" />
          <SkeletonBar dark className="h-7 w-52" />
          <SkeletonBar dark className="h-3.5 w-80 max-w-full" />
        </div>
        <div className="flex flex-wrap gap-2">
          <SkeletonBar dark className="h-11 w-32 rounded-xl" />
          <SkeletonBar dark className="h-11 w-36 rounded-xl" />
        </div>
      </div>

      {/* 4 Headline KPIs */}
      <KpiCardsSkeleton count={4} compact dark withSub gridClass="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4" />

      {/* 12-Week Trend Chart + Needs Attention */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="nc-neu-dark-card nc-card-pad rounded-2xl xl:col-span-7">
          <div className="flex items-center justify-between">
            <SkeletonBar dark className="h-4 w-40" />
            <SkeletonBar dark className="h-3.5 w-10" />
          </div>
          <div className="mt-5 flex h-[172px] items-end justify-between gap-2 px-1 pb-2">
            {barHeights.map((h, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className={`nc-skeleton-dark ${PULSE_DELAYS[i % PULSE_DELAYS.length]} w-full max-w-[34px] rounded-[5px]`}
                  style={{ height: `${h}px` }}
                />
                <SkeletonBar dark step={i} className="h-2.5 w-6" />
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-[rgba(239,233,222,0.09)] pt-4">
            <SkeletonBar dark className="mb-3 h-3.5 w-40" />
            <div className="space-y-3">
              {[72, 48, 30].map((w, i) => (
                <div key={i} className="grid grid-cols-12 items-center gap-3">
                  <div className="col-span-4"><SkeletonBar dark className="h-3.5 w-24" /></div>
                  <div className="col-span-5 h-2 overflow-hidden rounded-full bg-[#262223]">
                    <div className="nc-skeleton-dark h-full rounded-full" style={{ width: `${w}%` }} />
                  </div>
                  <div className="col-span-3 text-right"><SkeletonBar dark className="h-3.5 w-16" /></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="nc-neu-dark-card nc-card-pad rounded-2xl xl:col-span-5">
          <div className="flex items-center justify-between">
            <SkeletonBar dark className="h-4 w-32" />
            <SkeletonBar dark className="h-5 w-7 rounded-md" />
          </div>
          <div className="mt-3">
            <ListRowsSkeleton rows={4} withAction withSub dark />
          </div>
        </div>
      </div>

      {/* Department Spend + Executive Instructions */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="nc-neu-dark-card nc-card-pad rounded-2xl xl:col-span-7">
          <div className="flex items-center justify-between">
            <SkeletonBar dark className="h-4 w-48" />
            <SkeletonBar dark className="h-3.5 w-24" />
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[rgba(239,233,222,0.09)] text-[#8E8780]">
                <tr>
                  <th className="py-2">Team</th>
                  <th className="py-2 text-right">Budget</th>
                  <th className="py-2 text-right">Spent</th>
                  <th className="py-2 text-right">Projects</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(239,233,222,0.06)]">
                <TableRowsSkeleton
                  rows={5}
                  dark
                  dense
                  columns={[
                    { width: "w-28" },
                    { width: "w-20", align: "right" },
                    { width: "w-20", align: "right" },
                    { width: "w-8", align: "right" }
                  ]}
                />
              </tbody>
            </table>
          </div>
        </div>

        <div className="nc-neu-dark-card nc-card-pad rounded-2xl xl:col-span-5">
          <SkeletonBar dark className="h-4 w-40" />
          <div className="mt-3 space-y-2.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-lg border border-[rgba(239,233,222,0.08)] bg-[#262223] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <SkeletonBar dark className="h-3.5 w-44" />
                  <SkeletonBar dark className="h-5 w-16 rounded-md" />
                </div>
                <SkeletonBar dark className="h-3 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConnectorsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading connectors">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="nc-neu-card nc-card-pad flex flex-col justify-between rounded-2xl">
            <div>
              <div className="flex items-center justify-between gap-2">
                <SkeletonBar step={idx} className="h-4 w-28" />
                <SkeletonBar step={idx + 1} className="h-5 w-20 rounded-md" />
              </div>
              <div className="mt-2">
                <SkeletonBar step={idx + 1} className="h-3 w-24" />
              </div>
              <div className="mt-3 rounded-lg bg-[#F7F5F2] px-3 py-2.5">
                <SkeletonBar step={idx + 2} className="h-3.5 w-40" />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <SkeletonBar step={idx + 2} className="h-3 w-24" />
                <SkeletonBar step={idx + 3} className="h-3 w-16" />
              </div>
            </div>
            <div className="mt-4">
              <SkeletonBar step={idx + 3} className="h-11 w-full rounded-lg" />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#E3E0DB] bg-white p-5">
        <SkeletonBar className="h-4 w-64" />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E3E0DB] text-[#6B6C6E]">
              <tr>
                <th className="py-2">Provider</th>
                <th className="py-2">External event ID</th>
                <th className="py-2">Type</th>
                <th className="py-2">Processed at</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E0DB]">
              <TableRowsSkeleton
                rows={3}
                dense
                columns={[
                  { width: "w-24" },
                  { width: "w-36" },
                  { width: "w-28" },
                  { width: "w-32" }
                ]}
              />
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function MoneyProfitSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading financial ledger">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E3E0DB] pb-4">
        <div className="space-y-2">
          <SkeletonBar className="h-7 w-44" />
          <SkeletonBar className="h-3.5 w-96 max-w-full" />
        </div>
        <SkeletonBar className="h-11 w-32 rounded-lg" />
      </div>

      <KpiCardsSkeleton count={4} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="nc-neu-card nc-card-pad rounded-2xl xl:col-span-7">
          <SkeletonBar className="h-4 w-48" />
          <div className="mt-4 space-y-3.5">
            {[82, 68, 56, 44, 34, 24, 18].map((w, i) => (
              <div key={i} className="grid grid-cols-12 items-center gap-3">
                <div className="col-span-4"><SkeletonBar step={i} className="h-3.5 w-24" /></div>
                <div className="nc-neu-inset col-span-5 h-2.5 overflow-hidden rounded-full">
                  <div className={`nc-skeleton ${PULSE_DELAYS[i % PULSE_DELAYS.length]} h-full rounded-full`} style={{ width: `${w}%` }} />
                </div>
                <div className="col-span-3 text-right"><SkeletonBar step={i + 1} className="h-3.5 w-20" /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="nc-neu-card nc-card-pad space-y-3 rounded-2xl xl:col-span-5">
          <SkeletonBar className="h-4 w-36" />
          <div className="grid grid-cols-1 gap-3 pt-1 min-[400px]:grid-cols-2">
            <SkeletonBar className="h-11 w-full rounded-lg" />
            <SkeletonBar className="h-11 w-full rounded-lg" />
          </div>
          <SkeletonBar className="h-11 w-full rounded-lg" />
          <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
            <SkeletonBar className="h-11 w-full rounded-lg" />
            <SkeletonBar className="h-11 w-full rounded-lg" />
          </div>
          <SkeletonBar className="h-11 w-full rounded-lg" />
        </div>
      </div>

      <div className="nc-neu-card nc-card-pad rounded-2xl">
        <SkeletonBar className="h-4 w-40" />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-[#E3E0DB] text-[#6B6C6E]">
              <tr>
                <th className="py-2">Date</th>
                <th className="py-2">Description</th>
                <th className="py-2">Type</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E0DB]">
              <TableRowsSkeleton
                rows={6}
                dense
                columns={[
                  { width: "w-24" },
                  { width: "w-52" },
                  { width: "w-16", badge: true },
                  { width: "w-24", align: "right" }
                ]}
              />
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function DepartmentDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12" aria-busy="true" aria-label="Loading department details">
      <div className="nc-neu-card nc-card-pad space-y-4 rounded-2xl xl:col-span-6">
        <div className="flex items-center justify-between">
          <SkeletonBar className="h-5 w-48" />
          <SkeletonBar className="h-10 w-32 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 gap-3 min-[440px]:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-lg bg-[#F7F5F2] p-3 space-y-2">
              <SkeletonBar className="h-3 w-16" />
              <SkeletonBar className="h-4 w-20" />
            </div>
          ))}
        </div>
        <ListRowsSkeleton rows={3} withSub />
      </div>

      <div className="nc-neu-card nc-card-pad space-y-4 rounded-2xl xl:col-span-6">
        <SkeletonBar className="h-5 w-40" />
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="rounded-lg border border-[#E3E0DB] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="space-y-1.5">
                  <SkeletonBar className="h-3.5 w-40" />
                  <SkeletonBar className="h-3 w-32" />
                </div>
                <SkeletonBar className="h-8 w-20 rounded-lg" />
              </div>
              <SkeletonBar className="h-1.5 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SolutionsCardsSkeleton({ mode = "cards" }: { mode?: "cards" | "bundles" }) {
  if (mode === "bundles") {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4" aria-busy="true" aria-label="Loading plans">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="nc-neu-card nc-card-pad flex flex-col justify-between rounded-2xl">
            <div className="space-y-3">
              <SkeletonBar step={idx} className="h-5 w-28" />
              <SkeletonBar step={idx + 1} className="h-7 w-32" />
              <SkeletonBar step={idx + 1} className="h-3.5 w-full" />
              <SkeletonBar step={idx + 2} className="h-3 w-3/4" />
              <div className="space-y-2 pt-2">
                <SkeletonBar step={idx + 2} className="h-3.5 w-5/6" />
                <SkeletonBar step={idx + 3} className="h-3.5 w-4/5" />
                <SkeletonBar step={idx + 4} className="h-3.5 w-2/3" />
              </div>
            </div>
            <SkeletonBar step={idx + 3} className="mt-5 h-11 w-full rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading solutions">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div key={idx} className="nc-neu-card nc-card-pad flex flex-col justify-between rounded-2xl">
          <div className="space-y-2.5">
            <SkeletonBar step={idx} className="h-3 w-20" />
            <SkeletonBar step={idx + 1} className="h-5 w-40" />
            <SkeletonBar step={idx + 2} className="h-3.5 w-full" />
            <SkeletonBar step={idx + 3} className="h-3.5 w-4/5" />
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[#E3E0DB] pt-3">
            <SkeletonBar step={idx + 2} className="h-4 w-24" />
            <SkeletonBar step={idx + 3} className="h-10 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AppBootSkeleton() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-[#E7E3DC] px-6 text-[#54504E]"
      aria-busy="true"
      aria-label="Loading NineCube Digital"
    >
      <div className="nc-neu-card nc-skeleton-card-pulse w-full max-w-[360px] rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <div className="nc-skeleton-mark-pulse shrink-0">
            <CubeMark size={30} />
          </div>
          <div className="space-y-1.5">
            <div className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[#141213]">
              NineCube Digital
            </div>
            <SkeletonBar step={1} className="h-2.5 w-36" />
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <div className="nc-neu-inset rounded-xl p-2.5">
            <SkeletonBar step={1} className="h-2.5 w-14" />
            <div className="mt-1.5">
              <SkeletonBar step={2} className="h-4 w-20" />
            </div>
          </div>
          <div className="nc-neu-inset rounded-xl p-2.5">
            <SkeletonBar step={2} className="h-2.5 w-16" />
            <div className="mt-1.5">
              <SkeletonBar step={3} className="h-4 w-16" />
            </div>
          </div>
        </div>
        <div className="mt-4 space-y-2.5">
          <SkeletonBar step={2} className="h-3 w-full" />
          <SkeletonBar step={3} className="h-3 w-4/5" />
        </div>
      </div>
    </div>
  );
}
