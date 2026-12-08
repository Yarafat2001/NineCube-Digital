import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Link2,
  Plug,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Unplug
} from "lucide-react";
import { api, AuthUser, cachedApi, CurrencyCode, formatDate, formatMoney, getCachedData } from "../lib/api";
import { ModalDialog, PlainWordsCallout } from "../components/CubeMark";
import {
  CmpCockpitSkeleton,
  ConnectorsSkeleton,
  KpiCardsSkeleton,
  ListRowsSkeleton,
  SkeletonBar
} from "../components/Skeletons";

export function HomePage({
  user,
  currency,
  activation,
  dismissed,
  onDismiss,
  onNavigate
}: {
  user: AuthUser;
  currency: CurrencyCode;
  activation: Record<string, boolean>;
  dismissed: Record<string, boolean>;
  onDismiss: (key: string) => void;
  onNavigate: (page: string, opts?: { cat?: string; tab?: string }) => void;
}) {
  const cachedCmp = user.role === "Owner" ? getCachedData("/api/cmp/overview") : null;
  const cachedOrders = getCachedData<{ orders?: any[] }>("/api/store/orders");
  const cachedInvoices = ["Owner", "Staff", "Customer"].includes(user.role)
    ? getCachedData<{ invoices?: any[] }>("/api/invoices")
    : null;
  const hasWarmHome =
    (user.role !== "Owner" || cachedCmp !== null) &&
    cachedOrders !== null &&
    (!["Owner", "Staff", "Customer"].includes(user.role) || cachedInvoices !== null);

  const [cmp, setCmp] = useState<any>(() => cachedCmp);
  const [orders, setOrders] = useState<any[]>(() => cachedOrders?.orders || []);
  const [invoices, setInvoices] = useState<any[]>(() => cachedInvoices?.invoices || []);
  const [loading, setLoading] = useState<boolean>(() => !hasWarmHome);

  useEffect(() => {
    let active = true;
    const warmCmp = user.role === "Owner" ? getCachedData("/api/cmp/overview") : null;
    const warmOrders = getCachedData<{ orders?: any[] }>("/api/store/orders");
    const warmInvoices = ["Owner", "Staff", "Customer"].includes(user.role)
      ? getCachedData<{ invoices?: any[] }>("/api/invoices")
      : null;

    if (warmCmp) setCmp(warmCmp);
    if (warmOrders) setOrders(warmOrders.orders || []);
    if (warmInvoices) setInvoices(warmInvoices.invoices || []);

    const isWarm =
      (user.role !== "Owner" || warmCmp !== null) &&
      warmOrders !== null &&
      (!["Owner", "Staff", "Customer"].includes(user.role) || warmInvoices !== null);
    setLoading(!isWarm);

    const reqs: Promise<any>[] = [];

    if (user.role === "Owner") {
      reqs.push(
        cachedApi("/api/cmp/overview", { onUpdate: (r) => { if (active) setCmp(r); } })
          .then((r) => { if (active) setCmp(r); })
          .catch(() => {})
      );
    }
    if (["Owner", "Staff", "Inventory", "Customer"].includes(user.role)) {
      reqs.push(
        cachedApi("/api/store/orders", { onUpdate: (r) => { if (active) setOrders(r.orders || []); } })
          .then((r) => { if (active) setOrders(r.orders || []); })
          .catch(() => {})
      );
    }
    if (["Owner", "Staff", "Customer"].includes(user.role)) {
      reqs.push(
        cachedApi("/api/invoices", { onUpdate: (r) => { if (active) setInvoices(r.invoices || []); } })
          .then((r) => { if (active) setInvoices(r.invoices || []); })
          .catch(() => {})
      );
    }

    const refreshFromEvent = () => {
      if (!active) return;
      if (user.role === "Owner") {
        api("/api/cmp/overview").then((r) => { if (active) setCmp(r); }).catch(() => {});
      }
      if (["Owner", "Staff", "Inventory", "Customer"].includes(user.role)) {
        api("/api/store/orders").then((r) => { if (active) setOrders(r.orders || []); }).catch(() => {});
      }
      if (["Owner", "Staff", "Customer"].includes(user.role)) {
        api("/api/invoices").then((r) => { if (active) setInvoices(r.invoices || []); }).catch(() => {});
      }
    };

    Promise.allSettled(reqs).finally(() => {
      if (active) setLoading(false);
    });

    window.addEventListener("nc:domain-event", refreshFromEvent);
    return () => {
      active = false;
      window.removeEventListener("nc:domain-event", refreshFromEvent);
    };
  }, [user.role, user.userId]);

  const stepsDone = Object.values(activation).filter(Boolean).length;
  const pct = Math.round((stepsDone / 4) * 100);

  const canSeeActivation = ["Owner", "Staff", "Inventory"].includes(user.role);

  const goals = [
    { title: "Sell online", sub: "Products, stock & SSR storefront", show: ["Owner", "Staff", "Inventory"].includes(user.role), go: () => onNavigate("store") },
    { title: "My orders", sub: "Track order status & courier updates", show: user.role === "Customer", go: () => onNavigate("store") },
    { title: "Send an invoice", sub: "Hosted pay link & settlement", show: ["Owner", "Staff"].includes(user.role), go: () => onNavigate("billing") },
    { title: "My invoices", sub: "View statements & hosted pay links", show: user.role === "Customer", go: () => onNavigate("billing") },
    { title: "Support desk", sub: "Track or raise an order support ticket", show: user.role === "Customer", go: () => onNavigate("tickets") },
    { title: "Executive CMP cockpit", sub: "Consolidated revenue & alerts", show: user.role === "Owner", go: () => onNavigate("cmp") },
    { title: "Money & profit", sub: "SQL ledger & department spend", show: user.role === "Owner", go: () => onNavigate("finance") },
    { title: "Manage teams & budgets", sub: "7 departments, KPIs & projects", show: ["Owner", "Staff"].includes(user.role), go: () => onNavigate("departments") },
    { title: "Connect existing tools", sub: "WooCommerce, Stripe, Steadfast", show: user.role === "Owner", go: () => onNavigate("connectors") },
    { title: "Merchant Club", sub: "Verified B2B trade network", show: ["Owner", "Staff"].includes(user.role), go: () => onNavigate("club") },
    { title: "Find tools & services", sub: "8 SaaS + 14 Enablement services", show: ["Owner", "Staff"].includes(user.role), go: () => onNavigate("solutions") },
    { title: "Ask the Guide", sub: "Live metrics & 1-click actions", show: ["Owner", "Staff", "Inventory"].includes(user.role), go: () => onNavigate("assistant") }
  ].filter((g) => g.show);

  const paidTotal = invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.total_minor, 0);
  const outstanding = invoices.filter((i) => i.status === "Sent" || i.status === "Overdue").reduce((s, i) => s + i.total_minor, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E3E0DB] pb-4">
        <div>
          <h1 className="nc-page-title">Workspace overview</h1>
          <p className="nc-text-sm mt-1 text-[#55514F]">
            {user.businessName} · Signed in as <span className="font-medium text-[#1E1B1C]">{user.fullName}</span> ({user.role})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={`/shop/${user.slug}`}
            target="_blank"
            rel="noreferrer"
            className="nc-neu-btn nc-transition nc-text-xs inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 font-medium"
          >
            <ShoppingBag className="h-4 w-4 text-[#A85F00]" strokeWidth={1.5} />
            Open SSR storefront
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {!dismissed.home && (
        <PlainWordsCallout
          text="Your sidebar and actions automatically match your role permissions. Every order, stock movement, invoice payment, and connector sync is recorded in PostgreSQL/SQLite with an audit trail."
          onDismiss={() => onDismiss("home")}
        />
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {canSeeActivation && (
          <div className="nc-neu-card nc-card-pad flex flex-col items-start gap-4 rounded-2xl min-[440px]:flex-row min-[440px]:items-center min-[440px]:gap-5 xl:col-span-5">
            <div className="nc-neu-inset nc-text-sm flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-[#F59626] font-semibold font-mono-num">
              {pct}%
            </div>
            <div>
              <div className="nc-text-xs font-medium text-[#A85F00]">Activation checklist ({stepsDone}/4)</div>
              <h2 className="nc-card-title mt-0.5">Launch readiness</h2>
              <p className="nc-text-sm mt-1 text-[#55514F]">Complete profile, solutions, SKU setup, and final sign-off.</p>
              <button type="button" onClick={() => onNavigate("activation")} className="nc-neu-accent nc-btn-press nc-text-xs mt-2.5 min-h-9 rounded-lg px-3.5 font-semibold text-[#1E1B1C]">
                Open checklist
              </button>
            </div>
          </div>
        )}

        <div className={`nc-neu-card nc-card-pad rounded-2xl ${canSeeActivation ? "xl:col-span-7" : "xl:col-span-12"}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="nc-card-title">Needs attention</h2>
            {loading ? (
              <SkeletonBar className="h-3.5 w-24" />
            ) : (
              <span className="font-mono-num nc-text-xs text-[#6B6C6E]">
                {cmp?.alerts?.length ? `${cmp.alerts.length} active signals` : `${orders.length} active orders`}
              </span>
            )}
          </div>
          {loading ? (
            <div className="mt-3">
              <ListRowsSkeleton rows={3} withAction />
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[#E3E0DB]">
              {cmp?.alerts?.slice(0, 3).map((a: any) => (
                <div key={a.id} className="nc-text-sm flex flex-wrap items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${a.severity === "critical" ? "bg-[#C24444]" : "bg-[#F59626]"}`} />
                    <span className="min-w-0 break-words">{a.title}</span>
                  </div>
                  <button type="button" onClick={() => onNavigate(a.route)} className="nc-text-xs min-h-9 shrink-0 rounded-lg border border-[#E3E0DB] px-3 font-medium hover:bg-[#EFECE7]">
                    {a.actionLabel}
                  </button>
                </div>
              )) || (
                <div className="nc-text-sm py-3 text-[#55514F]">
                  {user.role === "Customer"
                    ? `You have ${orders.length} order(s) and ${invoices.length} invoice(s) linked to your account.`
                    : "All assigned queues are healthy. Select a workspace module below to begin."}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Live SQL Figures */}
      {user.role !== "Inventory" && (
        loading ? (
          <KpiCardsSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
            <div className="nc-neu-card nc-neu-card-hover nc-card-pad rounded-2xl">
              <div className="nc-text-xs text-[#66605C]">{user.role === "Owner" ? "Consolidated revenue" : "Settled invoices"}</div>
              <div className="nc-kpi-value mt-1.5">
                {formatMoney(cmp ? cmp.kpis.revenueMinor : paidTotal, currency)}
              </div>
            </div>
            <div className="nc-neu-card nc-neu-card-hover nc-card-pad rounded-2xl">
              <div className="nc-text-xs text-[#66605C]">{user.role === "Owner" ? "Net profit" : "Outstanding invoices"}</div>
              <div className="nc-kpi-value mt-1.5">
                {formatMoney(cmp ? cmp.kpis.netProfitMinor : outstanding, currency)}
              </div>
            </div>
            <div className="nc-neu-card nc-neu-card-hover nc-card-pad rounded-2xl">
              <div className="nc-text-xs text-[#66605C]">Total orders</div>
              <div className="nc-kpi-value mt-1.5">{cmp ? cmp.kpis.ordersCount : orders.length}</div>
            </div>
            <div className="nc-neu-card nc-neu-card-hover nc-card-pad rounded-2xl">
              <div className="nc-text-xs text-[#66605C]">{user.role === "Owner" ? "Net margin" : "Role scope"}</div>
              <div className="nc-kpi-value mt-1.5">
                {cmp ? `${cmp.kpis.netMarginPct.toFixed(1)}%` : user.role}
              </div>
            </div>
          </div>
        )
      )}

      <div>
        <h2 className="nc-card-title">What would you like to do?</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {goals.map((g) => (
            <button
              key={g.title}
              type="button"
              onClick={g.go}
              className="nc-neu-card nc-neu-card-hover nc-btn-press nc-card-pad-sm flex min-h-16 items-center justify-between gap-3 rounded-2xl text-left"
            >
              <div className="min-w-0">
                <div className="nc-text-sm font-semibold text-[#1E1B1C]">{g.title}</div>
                <div className="nc-text-xs mt-0.5 text-[#55514F]">{g.sub}</div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6B6C6E]" strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- LAYER 4 DARK CMP EXECUTIVE COCKPIT (Owner / MD Only) ----------
export function CmpCockpitPage({
  currency,
  onNavigate,
  onToast
}: {
  currency: CurrencyCode;
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}) {
  const [data, setData] = useState<any>(() => getCachedData("/api/cmp/overview"));
  const [refreshing, setRefreshing] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [directive, setDirective] = useState({ departmentId: "operations", title: "", directive: "", priority: "High", dueDate: "2026-12-15" });

  const load = (force = false) => {
    setRefreshing(true);
    cachedApi("/api/cmp/overview", {
      force,
      onUpdate: (res) => {
        setData(res);
        setErr(null);
      }
    })
      .then((res) => { setData(res); setErr(null); })
      .catch((e) => setErr(e.message))
      .finally(() => setRefreshing(false));
  };

  useEffect(() => {
    load(false);
    const onDomainEvent = (e: Event) => {
      const type = String((e as CustomEvent)?.detail?.eventType || "");
      if (type && type !== "system.heartbeat") {
        load(true);
      }
    };
    window.addEventListener("nc:domain-event", onDomainEvent);
    return () => window.removeEventListener("nc:domain-event", onDomainEvent);
  }, []);

  async function submitDirective(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/executive-orders", { method: "POST", body: JSON.stringify(directive) });
      onToast("Executive instruction issued and logged.");
      setModalOpen(false);
      setDirective({ departmentId: "operations", title: "", directive: "", priority: "High", dueDate: "2026-12-15" });
      load(true);
    } catch (e: any) {
      onToast(e.message);
    }
  }

  if (err) {
    return (
      <div className="rounded-xl border border-[#C24444]/30 bg-[#FCEBEB] p-6 text-[#C24444]">
        <h2 className="font-semibold">Restricted Executive Surface</h2>
        <p className="mt-1 text-[14px]">{err}</p>
      </div>
    );
  }
  if (!data) return <CmpCockpitSkeleton />;

  const { kpis, weeklyTrend, channels, alerts, projectionMeta, departments, projects, executiveOrders } = data;
  const maxTrend = Math.max(...weeklyTrend.map((w: any) => w.revenueMinor), 1);
  const totalChannelRev = channels.reduce((s: number, c: any) => s + c.revenue_minor, 0) || 1;

  return (
    <div className="nc-glass-dark nc-card-pad space-y-6 rounded-2xl text-[#F3EFEA]">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(239,233,222,0.09)] pb-5">
        <div>
          <div className="nc-eyebrow flex items-center gap-2 text-[#F59626]">
            <Activity className="h-3.5 w-3.5" /> Layer 4 · Executive CMP Cockpit
          </div>
          <h1 className="nc-page-title mt-1">Owner's overview</h1>
          <p className="nc-text-sm mt-1 text-[#B5AEA7]">
            Consolidated multi-currency performance, 3-way settlement check, and live anomaly alerts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => load(true)} disabled={refreshing} className="nc-neu-dark-card nc-text-xs inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 hover:border-[#F59626] disabled:opacity-60">
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh SQL
          </button>
          <button type="button" onClick={() => setModalOpen(true)} className="nc-neu-accent nc-btn-press nc-text-xs inline-flex min-h-11 items-center rounded-xl px-4 font-semibold text-[#141112]">
            + Issue instruction
          </button>
        </div>
      </div>

      {/* Headline KPIs */}
      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        <div className="nc-neu-dark-card nc-card-pad-sm rounded-2xl">
          <div className="nc-text-xs text-[#8E8780]">Consolidated revenue</div>
          <div className="nc-kpi-value mt-1.5">{formatMoney(kpis.revenueMinor, currency)}</div>
          <div className="nc-text-xs mt-1 text-[#4CC38A]">Net margin: {kpis.netMarginPct.toFixed(1)}%</div>
        </div>
        <div className="nc-neu-dark-card nc-card-pad-sm rounded-2xl">
          <div className="nc-text-xs text-[#8E8780]">Orders &amp; AOV</div>
          <div className="nc-kpi-value mt-1.5">{kpis.ordersCount}</div>
          <div className="font-mono-num nc-text-xs mt-1 text-[#B5AEA7]">AOV {formatMoney(kpis.aovMinor, currency)}</div>
        </div>
        <div className="nc-neu-dark-card nc-card-pad-sm rounded-2xl">
          <div className="nc-text-xs text-[#8E8780]">3-way settlement match</div>
          <div className="nc-kpi-value mt-1.5">
            {kpis.reconciliation.paidOrders}/{kpis.reconciliation.totalOrders}
          </div>
          <div className="nc-text-xs mt-1 text-[#B5AEA7]">{kpis.reconciliation.courierBooked} parcels booked</div>
        </div>
        <div className="nc-neu-dark-card nc-card-pad-sm rounded-2xl">
          <div className="nc-text-xs text-[#8E8780]">Active projects</div>
          <div className="nc-kpi-value mt-1.5">{projects.length}</div>
          <div className="nc-text-xs mt-1 text-[#B5AEA7]">{executiveOrders.filter((o: any) => o.status !== "Done").length} open instructions</div>
        </div>
      </div>

      {/* Main 2/3 Trend Chart + 1/3 Needs Attention Triage */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="nc-neu-dark-card nc-card-pad rounded-2xl xl:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="nc-card-title">12-week revenue trend</h2>
            <span className="font-mono-num nc-text-xs text-[#8E8780]">{currency}</span>
          </div>
          <div className="mt-4">
            <svg viewBox="0 0 600 200" className="w-full" role="img" aria-label="12 week revenue bars">
              {weeklyTrend.map((w: any, idx: number) => {
                const bh = Math.max(8, (w.revenueMinor / maxTrend) * 155);
                const x = idx * 49 + 8;
                const isLast = idx === weeklyTrend.length - 1;
                return (
                  <g key={w.week}>
                    <rect x={x} y={165 - bh} width="34" height={bh} rx="5" fill={isLast ? "#F59626" : "#2D282A"}>
                      <title>{w.week}: {formatMoney(w.revenueMinor, currency)}</title>
                    </rect>
                    <text x={x + 17} y="188" textAnchor="middle" fontSize="11" fill="#8E8780">{w.week}</text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-4 border-t border-[rgba(239,233,222,0.09)] pt-4">
            <div className="nc-text-xs mb-2.5 font-medium text-[#B5AEA7]">Sales channel attribution</div>
            <div className="space-y-3 sm:space-y-2.5">
              {channels.map((ch: any) => {
                const pct = Math.round((ch.revenue_minor / totalChannelRev) * 100);
                return (
                  <div key={ch.channel} className="nc-text-xs flex flex-col gap-1 sm:grid sm:grid-cols-12 sm:items-center sm:gap-3">
                    <span className="truncate font-medium sm:col-span-4">{ch.channel}</span>
                    <div className="h-2 overflow-hidden rounded-full bg-[#262223] sm:col-span-5">
                      <div className="h-full bg-[#F59626]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="font-mono-num text-[#B5AEA7] sm:col-span-3 sm:text-right">{pct}% · {formatMoney(ch.revenue_minor, currency)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="nc-neu-dark-card nc-card-pad rounded-2xl xl:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="nc-card-title">Needs attention</h2>
            <div className="flex items-center gap-2">
              {projectionMeta?.eventSeq ? (
                <span className="font-mono-num nc-text-xs text-[#8E8780]">
                  Seq #{projectionMeta.eventSeq}
                </span>
              ) : null}
              <span className="nc-text-xs rounded-md bg-[#262223] px-2 py-0.5 font-mono-num text-[#F59626]">{alerts.length}</span>
            </div>
          </div>
          <div className="mt-3 divide-y divide-[rgba(239,233,222,0.08)]">
            {alerts.length ? alerts.map((a: any) => (
              <div key={a.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${a.severity === "critical" ? "text-[#E55353]" : "text-[#F59626]"}`} />
                  <div className="min-w-0">
                    <div className="nc-text-sm font-medium">{a.title}</div>
                    <div className="nc-text-xs text-[#8E8780]">{a.detail}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(a.route)}
                  className="nc-text-xs min-h-9 shrink-0 rounded-lg border border-[rgba(239,233,222,0.14)] bg-[#262223] px-2.5 font-medium hover:border-[#F59626]"
                >
                  {a.actionLabel}
                </button>
              </div>
            )) : (
              <div className="nc-text-sm py-6 text-center text-[#8E8780]">All thresholds on track.</div>
            )}
          </div>
        </div>
      </div>

      {/* Team spend & open directives */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="nc-neu-dark-card nc-card-pad rounded-2xl xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="nc-card-title">Department spend vs budget</h2>
            <button type="button" onClick={() => onNavigate("departments")} className="nc-text-xs text-[#F59626] hover:underline">Manage teams</button>
          </div>
          <div className="nc-neu-table-dark-wrap mt-3">
            <table className="nc-neu-table-dark nc-text-sm">
              <thead>
                <tr><th>Team</th><th className="text-right">Budget</th><th className="text-right">Spent</th><th className="text-right">Projects</th></tr>
              </thead>
              <tbody>
                {departments.map((d: any) => (
                  <tr key={d.id}>
                    <td className="font-medium">{d.name}</td>
                    <td className="font-mono-num text-right text-[#B5AEA7]">{formatMoney(d.budgetMinor, currency)}</td>
                    <td className="font-mono-num text-right">{formatMoney(d.spentMinor, currency)}</td>
                    <td className="font-mono-num text-right text-[#B5AEA7]">{d.projectCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="nc-neu-dark-card nc-card-pad rounded-2xl xl:col-span-5">
          <h2 className="nc-card-title">Executive instructions</h2>
          <div className="mt-3 space-y-2.5">
            {executiveOrders.map((o: any) => (
              <div key={o.id} className="nc-neu-dark-inset rounded-xl p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="nc-text-sm font-medium text-[#F3EFEA]">{o.title}</span>
                  <span className="nc-text-xs shrink-0 rounded-md bg-[#1C1819] px-2 py-0.5 text-[#F59626]">{o.status}</span>
                </div>
                <p className="nc-text-xs mt-1 text-[#B5AEA7]">{o.directive}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ModalDialog open={modalOpen} onOpenChange={setModalOpen} title="Issue executive instruction" description="Assigned directly to a department team and logged in audit_logs.">
        <form onSubmit={submitDirective} className="space-y-4">
          <div>
            <label htmlFor="eo-dept" className="mb-1 block text-[13px] font-medium">Department</label>
            <select id="eo-dept" value={directive.departmentId} onChange={(e) => setDirective({ ...directive, departmentId: e.target.value })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3">
              {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="eo-title" className="mb-1 block text-[13px] font-medium">Instruction title</label>
            <input id="eo-title" required value={directive.title} onChange={(e) => setDirective({ ...directive, title: e.target.value })} placeholder="Tighten Dhaka courier dispatch SLA" className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" />
          </div>
          <div>
            <label htmlFor="eo-body" className="mb-1 block text-[13px] font-medium">Directive details</label>
            <textarea id="eo-body" required rows={3} value={directive.directive} onChange={(e) => setDirective({ ...directive, directive: e.target.value })} className="w-full rounded-lg border border-[#D9D5D0] p-3" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="min-h-11 rounded-lg border border-[#D9D5D0] px-4">Cancel</button>
            <button type="submit" className="min-h-11 rounded-lg bg-[#F59626] px-5 font-semibold text-[#1E1B1C]">Send instruction</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

// ---------- LAYER 3 CONNECTORS HUB (Owner-only) ----------
export function ConnectorsPage({ onToast }: { onToast: (msg: string) => void }) {
  const cachedConns = getCachedData<{ connectors?: any[]; recentEvents?: any[] }>("/api/connectors");
  const cachedOutbox = getCachedData<{ counts?: any; events?: any[]; deliveries?: any[]; projection?: any }>("/api/events/outbox");
  const [connectors, setConnectors] = useState<any[]>(() => cachedConns?.connectors || []);
  const [events, setEvents] = useState<any[]>(() => cachedConns?.recentEvents || []);
  const [outbox, setOutbox] = useState<any>(() => cachedOutbox || null);
  const [loading, setLoading] = useState(() => !cachedConns);
  const [busyProvider, setBusyProvider] = useState<string | null>(null);
  const [flushingOutbox, setFlushingOutbox] = useState(false);

  const load = (force = false) => {
    if (!getCachedData("/api/connectors") && !force) setLoading(true);
    Promise.all([
      cachedApi("/api/connectors", {
        force,
        onUpdate: (r) => {
          setConnectors(r.connectors || []);
          setEvents(r.recentEvents || []);
        }
      }),
      cachedApi("/api/events/outbox", {
        force,
        onUpdate: (r) => setOutbox(r)
      }).catch(() => null)
    ])
      .then(([connRes, outboxRes]) => {
        setConnectors(connRes.connectors || []);
        setEvents(connRes.recentEvents || []);
        if (outboxRes) setOutbox(outboxRes);
      })
      .catch((e) => onToast(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(false);
    const onDomainEvent = () => load(true);
    window.addEventListener("nc:domain-event", onDomainEvent);
    return () => window.removeEventListener("nc:domain-event", onDomainEvent);
  }, []);

  async function runAction(provider: string, action: "connect" | "sync" | "ingest" | "disconnect") {
    setBusyProvider(provider);
    try {
      const res = await api(`/api/connectors/${encodeURIComponent(provider)}/${action}`, {
        method: "POST",
        body: JSON.stringify({})
      });
      if (action === "sync") {
        onToast(res.deduplicated ? "Event deduplicated cleanly." : `${provider} synced new batch into CMP & Ledger.`);
      } else if (action === "ingest") {
        onToast(
          res.deduplicated
            ? "Webhook already queued idempotently."
            : `${provider} webhook queued (202 Accepted) via transactional outbox.`
        );
      } else {
        onToast(`${provider} ${action}ed.`);
      }
      load(true);
    } catch (e: any) {
      onToast(e.message);
    } finally {
      setBusyProvider(null);
    }
  }

  async function handleFlushOutbox() {
    setFlushingOutbox(true);
    try {
      const res = await api<{ processed: number; failed: number }>("/api/events/outbox/flush", {
        method: "POST",
        body: JSON.stringify({})
      });
      onToast(`Processed ${res.processed} queued event(s)${res.failed ? `, ${res.failed} failed` : ""}.`);
      load(true);
    } catch (e: any) {
      onToast(e.message);
    } finally {
      setFlushingOutbox(false);
    }
  }

  async function handleRetryOutbox(eventId: string) {
    try {
      await api(`/api/events/outbox/${encodeURIComponent(eventId)}/retry`, {
        method: "POST",
        body: JSON.stringify({})
      });
      onToast("Outbox event re-queued and processed.");
      load(true);
    } catch (e: any) {
      onToast(e.message);
    }
  }

  const outboxCounts = outbox?.counts || { pending: 0, processing: 0, processed: 0, failed: 0 };
  const outboxEvents = outbox?.events || [];
  const deliveries = outbox?.deliveries || [];

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E3E0DB] pb-4">
        <h1 className="nc-page-title">Connectors Hub (Layer 3 · CCE v1)</h1>
        <p className="nc-text-sm mt-1 text-[#55514F]">
          Link existing storefronts, payment gateways, and couriers via atomic sync or asynchronous 202 outbox ingestion.
        </p>
      </div>

      {loading ? (
        <ConnectorsSkeleton />
      ) : (
      <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {connectors.map((c) => {
          const isConnected = c.status === "Connected";
          return (
            <div key={c.id} className="nc-neu-card nc-neu-card-hover nc-card-pad flex flex-col justify-between rounded-2xl">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="nc-card-title text-[#1E1B1C]">{c.provider}</span>
                  <span className={`nc-text-xs rounded-md px-2 py-0.5 font-medium ${isConnected ? "bg-[#E6F5ED] text-[#1E8A5C]" : "bg-[#EFECE7] text-[#55514F]"}`}>
                    {c.status}
                  </span>
                </div>
                <div className="nc-text-xs mt-1 text-[#6B6C6E]">{c.category}</div>
                <div className="nc-neu-inset font-mono-num nc-text-xs mt-3 rounded-xl px-3 py-2 text-[#504C4A]">
                  {c.account_label || "Not configured"}
                </div>
                <div className="nc-text-xs mt-3 flex items-center justify-between text-[#6B6C6E]">
                  <span>Events synced: <strong className="font-mono-num text-[#1E1B1C]">{c.events_synced}</strong></span>
                  <span>{c.last_sync_at ? formatDate(c.last_sync_at) : "Never"}</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {isConnected ? (
                  <>
                    <button
                      type="button"
                      disabled={busyProvider === c.provider}
                      onClick={() => runAction(c.provider, "sync")}
                      className="nc-neu-accent nc-btn-press nc-text-xs min-h-11 flex-1 rounded-xl px-3 font-semibold text-[#1E1B1C]"
                    >
                      <RefreshCw className="mr-1 inline h-3.5 w-3.5" /> Sync now
                    </button>
                    <button
                      type="button"
                      disabled={busyProvider === c.provider}
                      onClick={() => runAction(c.provider, "ingest")}
                      className="nc-neu-btn nc-text-xs min-h-11 rounded-xl px-3 font-medium text-[#1E1B1C]"
                    >
                      <Sparkles className="mr-1 inline h-3.5 w-3.5 text-[#A85F00]" /> Async (202)
                    </button>
                    <button
                      type="button"
                      disabled={busyProvider === c.provider}
                      onClick={() => runAction(c.provider, "disconnect")}
                      className="nc-neu-btn nc-text-xs min-h-11 rounded-xl px-3 font-medium text-[#C24444]"
                    >
                      <Unplug className="mr-1 inline h-3.5 w-3.5" /> Disconnect
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={busyProvider === c.provider}
                    onClick={() => runAction(c.provider, "connect")}
                    className="nc-text-xs min-h-11 w-full rounded-xl bg-[#1E1B1C] px-3 font-medium text-white hover:bg-[#322D2E]"
                  >
                    <Plug className="mr-1.5 inline h-3.5 w-3.5" /> Connect {c.provider}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="nc-neu-card nc-card-pad rounded-2xl">
        <h2 className="nc-card-title">Recent CCE v1 ingestion log (idempotent)</h2>
        {events.length ? (
          <div className="nc-neu-table-wrap mt-3">
            <table className="nc-neu-table nc-text-sm">
              <thead>
                <tr><th>Provider</th><th>External event ID</th><th>Type</th><th className="text-right">Processed at</th></tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td className="font-medium">{ev.provider}</td>
                    <td className="font-mono-num nc-text-xs">{ev.external_event_id}</td>
                    <td>{ev.event_type}</td>
                    <td className="font-mono-num nc-text-xs text-right text-[#6B6C6E]">{ev.processed_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="nc-text-sm mt-2 text-[#6B6C6E]">Trigger "Sync now" or "Async (202)" on WooCommerce or SSLCommerz above to inspect live ingestion events.</p>
        )}
      </div>

      <div className="nc-neu-card nc-card-pad space-y-4 rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="nc-card-title">Transactional Event Outbox &amp; Consumer Deliveries</h2>
            <p className="nc-text-xs mt-1 text-[#55514F]">
              Domain events persisted atomically alongside SQL writes and dispatched idempotently to CMP projections, stock guards, and live SSE streams.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-num nc-text-xs rounded-lg border border-[#E3E0DB] bg-[#F7F5F2] px-2.5 py-1 text-[#55514F]">
              Pending {outboxCounts.pending} · Processed {outboxCounts.processed} · Failed {outboxCounts.failed}
            </span>
            <button
              type="button"
              onClick={handleFlushOutbox}
              disabled={flushingOutbox}
              className="nc-neu-btn nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 font-medium"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${flushingOutbox ? "animate-spin" : ""}`} /> Flush outbox
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <div className="nc-text-xs mb-2 font-semibold uppercase tracking-wider text-[#6B6C6E]">Outbox Queue</div>
            {outboxEvents.length ? (
              <div className="nc-neu-table-wrap">
                <table className="nc-neu-table nc-text-sm">
                  <thead>
                    <tr>
                      <th>Domain Event</th>
                      <th>Aggregate</th>
                      <th>Status</th>
                      <th className="text-right">Attempts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {outboxEvents.slice(0, 10).map((ev: any) => (
                      <tr key={ev.id}>
                        <td className="font-mono-num nc-text-xs font-medium text-[#1E1B1C]">{ev.event_type}</td>
                        <td className="nc-text-xs text-[#55514F]">{ev.aggregate_type}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <span
                              className={`nc-text-xs rounded-md px-2 py-0.5 font-medium ${
                                ev.status === "processed"
                                  ? "bg-[#E6F5ED] text-[#1E8A5C]"
                                  : ev.status === "failed"
                                    ? "bg-[#FCEBEB] text-[#C24444]"
                                    : "bg-[#FFF3E3] text-[#A85F00]"
                              }`}
                            >
                              {ev.status}
                            </span>
                            {ev.status === "failed" && (
                              <button
                                type="button"
                                onClick={() => handleRetryOutbox(ev.id)}
                                className="nc-text-xs font-medium text-[#A85F00] hover:underline"
                              >
                                Retry
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="font-mono-num nc-text-xs text-right text-[#6B6C6E]">{ev.attempts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="nc-text-sm text-[#6B6C6E]">No outbox events recorded yet.</p>
            )}
          </div>

          <div className="xl:col-span-5">
            <div className="nc-text-xs mb-2 font-semibold uppercase tracking-wider text-[#6B6C6E]">Idempotent Consumer Deliveries</div>
            {deliveries.length ? (
              <div className="nc-neu-table-wrap">
                <table className="nc-neu-table nc-text-sm">
                  <thead>
                    <tr>
                      <th>Consumer</th>
                      <th>Detail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deliveries.slice(0, 10).map((d: any) => (
                      <tr key={d.id}>
                        <td className="font-mono-num nc-text-xs font-medium text-[#1E1B1C]">{d.consumer_name}</td>
                        <td className="nc-text-xs text-[#55514F]">{d.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="nc-text-sm text-[#6B6C6E]">Consumer deliveries will appear after the outbox worker processes events.</p>
            )}
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
}
