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

    Promise.allSettled(reqs).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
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
          <h1 className="text-[26px] font-semibold tracking-[-0.02em]">Workspace overview</h1>
          <p className="mt-1 text-[14px] text-[#55514F]">
            {user.businessName} · Signed in as <span className="font-medium text-[#1E1B1C]">{user.fullName}</span> ({user.role})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={`/shop/${user.slug}`}
            target="_blank"
            rel="noreferrer"
            className="nc-neu-btn nc-transition inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-[13.5px] font-medium"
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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {canSeeActivation && (
          <div className="nc-neu-card flex items-center gap-5 rounded-2xl p-5 lg:col-span-5">
            <div className="nc-neu-inset flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-[#F59626] text-[15px] font-semibold font-mono-num">
              {pct}%
            </div>
            <div>
              <div className="text-[12px] font-medium text-[#A85F00]">Activation checklist ({stepsDone}/4)</div>
              <h2 className="mt-0.5 text-[16px] font-semibold">Launch readiness</h2>
              <p className="mt-1 text-[13px] text-[#55514F]">Complete profile, solutions, SKU setup, and final sign-off.</p>
              <button type="button" onClick={() => onNavigate("activation")} className="nc-neu-accent nc-btn-press mt-2 min-h-9 rounded-lg px-3.5 text-[13px] font-semibold text-[#1E1B1C]">
                Open checklist
              </button>
            </div>
          </div>
        )}

        <div className={`nc-neu-card rounded-2xl p-5 ${canSeeActivation ? "lg:col-span-7" : "lg:col-span-12"}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">Needs attention</h2>
            {loading ? (
              <SkeletonBar className="h-3.5 w-24" />
            ) : (
              <span className="font-mono-num text-[12px] text-[#6B6C6E]">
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
                <div key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${a.severity === "critical" ? "bg-[#C24444]" : "bg-[#F59626]"}`} />
                    <span>{a.title}</span>
                  </div>
                  <button type="button" onClick={() => onNavigate(a.route)} className="min-h-9 shrink-0 rounded-lg border border-[#E3E0DB] px-3 text-[12.5px] font-medium hover:bg-[#EFECE7]">
                    {a.actionLabel}
                  </button>
                </div>
              )) || (
                <div className="py-3 text-[13.5px] text-[#55514F]">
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="nc-neu-card nc-neu-card-hover rounded-2xl p-5">
              <div className="text-[12.5px] text-[#66605C]">{user.role === "Owner" ? "Consolidated revenue" : "Settled invoices"}</div>
              <div className="font-mono-num mt-1.5 text-[24px] font-semibold">
                {formatMoney(cmp ? cmp.kpis.revenueMinor : paidTotal, currency)}
              </div>
            </div>
            <div className="nc-neu-card nc-neu-card-hover rounded-2xl p-5">
              <div className="text-[12.5px] text-[#66605C]">{user.role === "Owner" ? "Net profit" : "Outstanding invoices"}</div>
              <div className="font-mono-num mt-1.5 text-[24px] font-semibold">
                {formatMoney(cmp ? cmp.kpis.netProfitMinor : outstanding, currency)}
              </div>
            </div>
            <div className="nc-neu-card nc-neu-card-hover rounded-2xl p-5">
              <div className="text-[12.5px] text-[#66605C]">Total orders</div>
              <div className="font-mono-num mt-1.5 text-[24px] font-semibold">{cmp ? cmp.kpis.ordersCount : orders.length}</div>
            </div>
            <div className="nc-neu-card nc-neu-card-hover rounded-2xl p-5">
              <div className="text-[12.5px] text-[#66605C]">{user.role === "Owner" ? "Net margin" : "Role scope"}</div>
              <div className="font-mono-num mt-1.5 text-[24px] font-semibold">
                {cmp ? `${cmp.kpis.netMarginPct.toFixed(1)}%` : user.role}
              </div>
            </div>
          </div>
        )
      )}

      <div>
        <h2 className="text-[17px] font-semibold">What would you like to do?</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((g) => (
            <button
              key={g.title}
              type="button"
              onClick={g.go}
              className="nc-neu-card nc-neu-card-hover nc-btn-press flex min-h-16 items-center justify-between gap-3 rounded-2xl p-4 text-left"
            >
              <div>
                <div className="font-semibold text-[#1E1B1C]">{g.title}</div>
                <div className="text-[12.5px] text-[#55514F]">{g.sub}</div>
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

  useEffect(() => { load(false); }, []);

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

  const { kpis, weeklyTrend, channels, alerts, departments, projects, executiveOrders } = data;
  const maxTrend = Math.max(...weeklyTrend.map((w: any) => w.revenueMinor), 1);
  const totalChannelRev = channels.reduce((s: number, c: any) => s + c.revenue_minor, 0) || 1;

  return (
    <div className="nc-glass-dark space-y-6 rounded-2xl p-5 text-[#F3EFEA] sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(239,233,222,0.09)] pb-5">
        <div>
          <div className="flex items-center gap-2 text-[12px] text-[#F59626]">
            <Activity className="h-3.5 w-3.5" /> Layer 4 · Executive CMP Cockpit
          </div>
          <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.02em]">Owner's overview</h1>
          <p className="mt-1 text-[13.5px] text-[#B5AEA7]">
            Consolidated multi-currency performance, 3-way settlement check, and live anomaly alerts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => load(true)} disabled={refreshing} className="nc-neu-dark-card inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-[13px] hover:border-[#F59626] disabled:opacity-60">
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh SQL
          </button>
          <button type="button" onClick={() => setModalOpen(true)} className="nc-neu-accent nc-btn-press inline-flex min-h-11 items-center rounded-xl px-4 text-[13.5px] font-semibold text-[#141112]">
            + Issue instruction
          </button>
        </div>
      </div>

      {/* Headline KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="nc-neu-dark-card rounded-2xl p-4">
          <div className="text-[12.5px] text-[#8E8780]">Consolidated revenue</div>
          <div className="font-mono-num mt-1.5 text-[24px] font-semibold">{formatMoney(kpis.revenueMinor, currency)}</div>
          <div className="mt-1 text-[12px] text-[#4CC38A]">Net margin: {kpis.netMarginPct.toFixed(1)}%</div>
        </div>
        <div className="nc-neu-dark-card rounded-2xl p-4">
          <div className="text-[12.5px] text-[#8E8780]">Orders &amp; AOV</div>
          <div className="font-mono-num mt-1.5 text-[24px] font-semibold">{kpis.ordersCount}</div>
          <div className="font-mono-num mt-1 text-[12px] text-[#B5AEA7]">AOV {formatMoney(kpis.aovMinor, currency)}</div>
        </div>
        <div className="nc-neu-dark-card rounded-2xl p-4">
          <div className="text-[12.5px] text-[#8E8780]">3-way settlement match</div>
          <div className="font-mono-num mt-1.5 text-[24px] font-semibold">
            {kpis.reconciliation.paidOrders}/{kpis.reconciliation.totalOrders}
          </div>
          <div className="mt-1 text-[12px] text-[#B5AEA7]">{kpis.reconciliation.courierBooked} parcels booked</div>
        </div>
        <div className="nc-neu-dark-card rounded-2xl p-4">
          <div className="text-[12.5px] text-[#8E8780]">Active projects</div>
          <div className="font-mono-num mt-1.5 text-[24px] font-semibold">{projects.length}</div>
          <div className="mt-1 text-[12px] text-[#B5AEA7]">{executiveOrders.filter((o: any) => o.status !== "Done").length} open instructions</div>
        </div>
      </div>

      {/* Main 2/3 Trend Chart + 1/3 Needs Attention Triage */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="nc-neu-dark-card rounded-2xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">12-week revenue trend</h2>
            <span className="font-mono-num text-[12px] text-[#8E8780]">{currency}</span>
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
            <div className="mb-2.5 text-[13px] font-medium text-[#B5AEA7]">Sales channel attribution</div>
            <div className="space-y-2.5">
              {channels.map((ch: any) => {
                const pct = Math.round((ch.revenue_minor / totalChannelRev) * 100);
                return (
                  <div key={ch.channel} className="grid grid-cols-12 items-center gap-3 text-[13px]">
                    <span className="col-span-4 truncate">{ch.channel}</span>
                    <div className="col-span-5 h-2 overflow-hidden rounded-full bg-[#262223]">
                      <div className="h-full bg-[#F59626]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="font-mono-num col-span-3 text-right text-[#B5AEA7]">{pct}% · {formatMoney(ch.revenue_minor, currency)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="nc-neu-dark-card rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">Needs attention</h2>
            <span className="rounded-md bg-[#262223] px-2 py-0.5 font-mono-num text-[12px] text-[#F59626]">{alerts.length}</span>
          </div>
          <div className="mt-3 divide-y divide-[rgba(239,233,222,0.08)]">
            {alerts.length ? alerts.map((a: any) => (
              <div key={a.id} className="flex items-start justify-between gap-3 py-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${a.severity === "critical" ? "text-[#E55353]" : "text-[#F59626]"}`} />
                  <div>
                    <div className="text-[13.5px] font-medium">{a.title}</div>
                    <div className="text-[12px] text-[#8E8780]">{a.detail}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(a.route)}
                  className="min-h-9 shrink-0 rounded-lg border border-[rgba(239,233,222,0.14)] bg-[#262223] px-2.5 text-[12px] font-medium hover:border-[#F59626]"
                >
                  {a.actionLabel}
                </button>
              </div>
            )) : (
              <div className="py-6 text-center text-[13.5px] text-[#8E8780]">All thresholds on track.</div>
            )}
          </div>
        </div>
      </div>

      {/* Team spend & open directives */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="nc-neu-dark-card rounded-2xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">Department spend vs budget</h2>
            <button type="button" onClick={() => onNavigate("departments")} className="text-[12.5px] text-[#F59626] hover:underline">Manage teams</button>
          </div>
          <div className="nc-neu-table-dark-wrap mt-3">
            <table className="nc-neu-table-dark text-[13px]">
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

        <div className="nc-neu-dark-card rounded-2xl p-5 lg:col-span-5">
          <h2 className="text-[16px] font-semibold">Executive instructions</h2>
          <div className="mt-3 space-y-2.5">
            {executiveOrders.map((o: any) => (
              <div key={o.id} className="nc-neu-dark-inset rounded-xl p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#F3EFEA]">{o.title}</span>
                  <span className="rounded-md bg-[#1C1819] px-2 py-0.5 text-[11px] text-[#F59626]">{o.status}</span>
                </div>
                <p className="mt-1 text-[12.5px] text-[#B5AEA7]">{o.directive}</p>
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
  const [connectors, setConnectors] = useState<any[]>(() => cachedConns?.connectors || []);
  const [events, setEvents] = useState<any[]>(() => cachedConns?.recentEvents || []);
  const [loading, setLoading] = useState(() => !cachedConns);
  const [busyProvider, setBusyProvider] = useState<string | null>(null);

  const load = (force = false) => {
    if (!getCachedData("/api/connectors") && !force) setLoading(true);
    cachedApi("/api/connectors", {
      force,
      onUpdate: (r) => {
        setConnectors(r.connectors || []);
        setEvents(r.recentEvents || []);
      }
    })
      .then((r) => { setConnectors(r.connectors || []); setEvents(r.recentEvents || []); })
      .catch((e) => onToast(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(false); }, []);

  async function runAction(provider: string, action: "connect" | "sync" | "disconnect") {
    setBusyProvider(provider);
    try {
      const res = await api(`/api/connectors/${encodeURIComponent(provider)}/${action}`, {
        method: "POST",
        body: JSON.stringify({})
      });
      onToast(
        action === "sync"
          ? res.deduplicated ? "Event deduplicated cleanly." : `${provider} synced new batch into CMP & Ledger.`
          : `${provider} ${action}ed.`
      );
      load(true);
    } catch (e: any) {
      onToast(e.message);
    } finally {
      setBusyProvider(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E3E0DB] pb-4">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em]">Connectors Hub (Layer 3 · CCE v1)</h1>
        <p className="mt-1 text-[14px] text-[#55514F]">
          Link existing storefronts, payment gateways, and couriers without migrating away from what already works.
        </p>
      </div>

      {loading ? (
        <ConnectorsSkeleton />
      ) : (
      <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {connectors.map((c) => {
          const isConnected = c.status === "Connected";
          return (
            <div key={c.id} className="nc-neu-card nc-neu-card-hover flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#1E1B1C]">{c.provider}</span>
                  <span className={`rounded-md px-2 py-0.5 text-[11.5px] font-medium ${isConnected ? "bg-[#E6F5ED] text-[#1E8A5C]" : "bg-[#EFECE7] text-[#55514F]"}`}>
                    {c.status}
                  </span>
                </div>
                <div className="mt-1 text-[12.5px] text-[#6B6C6E]">{c.category}</div>
                <div className="nc-neu-inset font-mono-num mt-3 rounded-xl px-3 py-2 text-[12px] text-[#504C4A]">
                  {c.account_label || "Not configured"}
                </div>
                <div className="mt-3 flex items-center justify-between text-[12px] text-[#6B6C6E]">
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
                      className="nc-neu-accent nc-btn-press min-h-11 flex-1 rounded-xl px-3 text-[13px] font-semibold text-[#1E1B1C]"
                    >
                      <RefreshCw className="mr-1 inline h-3.5 w-3.5" /> Sync now
                    </button>
                    <button
                      type="button"
                      disabled={busyProvider === c.provider}
                      onClick={() => runAction(c.provider, "disconnect")}
                      className="nc-neu-btn min-h-11 rounded-xl px-3 text-[13px] font-medium text-[#C24444]"
                    >
                      <Unplug className="mr-1 inline h-3.5 w-3.5" /> Disconnect
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={busyProvider === c.provider}
                    onClick={() => runAction(c.provider, "connect")}
                    className="min-h-11 w-full rounded-xl bg-[#1E1B1C] px-3 text-[13px] font-medium text-white hover:bg-[#322D2E]"
                  >
                    <Plug className="mr-1.5 inline h-3.5 w-3.5" /> Connect {c.provider}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="nc-neu-card rounded-2xl p-5">
        <h2 className="text-[16px] font-semibold">Recent CCE v1 ingestion log (idempotent)</h2>
        {events.length ? (
          <div className="nc-neu-table-wrap mt-3">
            <table className="nc-neu-table text-[13px]">
              <thead>
                <tr><th>Provider</th><th>External event ID</th><th>Type</th><th className="text-right">Processed at</th></tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td className="font-medium">{ev.provider}</td>
                    <td className="font-mono-num text-[12px]">{ev.external_event_id}</td>
                    <td>{ev.event_type}</td>
                    <td className="font-mono-num text-right text-[12px] text-[#6B6C6E]">{ev.processed_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-2 text-[13.5px] text-[#6B6C6E]">Trigger "Sync now" on WooCommerce or SSLCommerz above to inspect live ingestion events.</p>
        )}
      </div>
      </>
      )}
    </div>
  );
}
