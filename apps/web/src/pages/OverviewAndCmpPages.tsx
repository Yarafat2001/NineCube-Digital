import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Link2,
  PackagePlus,
  Plug,
  Receipt,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Unplug,
  Zap
} from "lucide-react";
import { api, AuthUser, cachedApi, CurrencyCode, formatDate, formatMoney, getCachedData } from "../lib/api";
import { ModalDialog, PlainWordsCallout } from "../components/CubeMark";
import { OutgoingWebhooksPanel } from "../components/OutgoingWebhooksPanel";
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
            <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "0ms" }}>
              <div className="nc-text-xs text-[#66605C]">{user.role === "Owner" ? "Consolidated revenue" : "Settled invoices"}</div>
              <div className="nc-kpi-value mt-1.5">
                {formatMoney(cmp ? cmp.kpis.revenueMinor : paidTotal, currency)}
              </div>
            </div>
            <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "80ms" }}>
              <div className="nc-text-xs text-[#66605C]">{user.role === "Owner" ? "Net profit" : "Outstanding invoices"}</div>
              <div className="nc-kpi-value mt-1.5">
                {formatMoney(cmp ? cmp.kpis.netProfitMinor : outstanding, currency)}
              </div>
            </div>
            <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "160ms" }}>
              <div className="nc-text-xs text-[#66605C]">Total orders</div>
              <div className="nc-kpi-value mt-1.5">{cmp ? cmp.kpis.ordersCount : orders.length}</div>
            </div>
            <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "240ms" }}>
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
  user,
  currency,
  onNavigate,
  onToast
}: {
  user?: AuthUser;
  currency: CurrencyCode;
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}) {
  const [data, setData] = useState<any>(() => getCachedData("/api/cmp/overview"));
  const [refreshing, setRefreshing] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [directive, setDirective] = useState({ departmentId: "operations", title: "", directive: "", priority: "High", dueDate: "2026-12-15" });

  // Quick-Action Toolbar State: Fast Inventory Restock & Merchant Status Check
  const [products, setProducts] = useState<any[]>(() => getCachedData<{ products?: any[] }>("/api/store/products")?.products || []);
  const [clubInfo, setClubInfo] = useState<any>(() => getCachedData<any>("/api/club"));
  const [connectors, setConnectors] = useState<any[]>(() => getCachedData<{ connectors?: any[] }>("/api/connectors")?.connectors || []);
  const [storeStatus, setStoreStatus] = useState<string>(user?.storeStatus || "Live");
  const [restockOpen, setRestockOpen] = useState(false);
  const [restockForm, setRestockForm] = useState({ productId: "", deltaQty: 10, reason: "restock" });
  const [restockBusy, setRestockBusy] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [statusChecking, setStatusChecking] = useState(false);

  const loadToolbarData = (force = false) => {
    cachedApi<{ products?: any[] }>("/api/store/products", {
      force,
      onUpdate: (r) => setProducts(r.products || [])
    })
      .then((r) => setProducts(r.products || []))
      .catch(() => {});

    cachedApi<any>("/api/club", {
      force,
      onUpdate: (r) => setClubInfo(r)
    })
      .then((r) => setClubInfo(r))
      .catch(() => {});

    cachedApi<{ connectors?: any[] }>("/api/connectors", {
      force,
      onUpdate: (r) => setConnectors(r.connectors || [])
    })
      .then((r) => setConnectors(r.connectors || []))
      .catch(() => {});
  };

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
    loadToolbarData(force);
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

  useEffect(() => {
    if (user?.storeStatus) setStoreStatus(user.storeStatus);
  }, [user?.storeStatus]);

  const lowStockProducts = products.filter((p) => Number(p.stock_qty) <= Number(p.reorder_point));
  const sortedProducts = [...products].sort((a, b) => Number(a.stock_qty) - Number(b.stock_qty));

  function openQuickRestock(preselectId?: string) {
    const defaultId = preselectId || lowStockProducts[0]?.id || sortedProducts[0]?.id || "";
    setRestockForm({ productId: defaultId, deltaQty: 10, reason: "restock" });
    setRestockOpen(true);
    if (!products.length) loadToolbarData(true);
  }

  async function submitQuickRestock(e?: React.FormEvent, overrideProductId?: string, overrideQty?: number) {
    if (e) e.preventDefault();
    const targetId = overrideProductId || restockForm.productId;
    const qty = Number(overrideQty ?? restockForm.deltaQty);
    if (!targetId || !Number.isFinite(qty) || qty === 0) {
      onToast("Select a product and enter a valid restock quantity.");
      return;
    }
    setRestockBusy(true);
    try {
      const res = await api<{ ok: boolean; stockQty: number }>(`/api/store/products/${encodeURIComponent(targetId)}/adjust`, {
        method: "POST",
        body: JSON.stringify({ deltaQty: qty, reason: restockForm.reason || "restock" })
      });
      const targetProd = products.find((p) => p.id === targetId);
      onToast(`Restocked ${targetProd ? targetProd.sku : "product"} — new balance: ${res.stockQty} units.`);
      setRestockOpen(false);
      load(true);
    } catch (err: any) {
      onToast(err.message || "Could not restock SKU.");
    } finally {
      setRestockBusy(false);
    }
  }

  async function runMerchantStatusCheck() {
    setStatusChecking(true);
    try {
      const [meRes, clubRes, connRes, prodRes] = await Promise.all([
        api<{ user: AuthUser }>("/api/auth/me").catch(() => null),
        api<any>("/api/club").catch(() => null),
        api<{ connectors?: any[] }>("/api/connectors").catch(() => null),
        api<{ products?: any[] }>("/api/store/products").catch(() => null)
      ]);
      if (meRes?.user?.storeStatus) setStoreStatus(meRes.user.storeStatus);
      if (clubRes) setClubInfo(clubRes);
      if (connRes?.connectors) setConnectors(connRes.connectors);
      if (prodRes?.products) setProducts(prodRes.products);
      onToast("Merchant status check refreshed cleanly.");
    } finally {
      setStatusChecking(false);
    }
  }

  async function updateMerchantStoreStatus(nextStatus: "Draft" | "Ready for review" | "Live") {
    setStatusChecking(true);
    try {
      await api("/api/store/settings", {
        method: "PATCH",
        body: JSON.stringify({
          businessName: user?.businessName || "Dhaka Thread & Co.",
          storeStatus: nextStatus,
          defaultCurrency: currency === "USD" ? "USD" : "BDT"
        })
      });
      setStoreStatus(nextStatus);
      onToast(`Storefront status updated to ${nextStatus}.`);
      load(true);
    } catch (err: any) {
      onToast(err.message || "Could not update storefront status.");
    } finally {
      setStatusChecking(false);
    }
  }

  async function verifyClubMemberNow() {
    setStatusChecking(true);
    try {
      const res = await api<any>("/api/club/verify", { method: "POST", body: JSON.stringify({}) });
      if (res?.application) {
        setClubInfo((prev: any) => ({ ...(prev || {}), application: res.application }));
        onToast("Merchant Club verification completed.");
      } else {
        onToast(res?.error || "Submit a Merchant Club application first.");
      }
      load(true);
    } catch (err: any) {
      onToast(err.message || "Verification check failed.");
    } finally {
      setStatusChecking(false);
    }
  }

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
  const connectedCount = connectors.filter((c) => c.status === "Connected").length;
  const clubStatusLabel = clubInfo?.application?.status || "Not applied";
  const selectedProduct = products.find((p) => p.id === restockForm.productId) || lowStockProducts[0] || sortedProducts[0];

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

      {/* Quick-Action Toolbar: Fast Inventory Restock & Merchant Status Check */}
      <div
        role="toolbar"
        aria-label="Cockpit quick actions"
        className="nc-neu-dark-inset flex flex-wrap items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="nc-text-xs mr-1 font-medium text-[#8E8780]">Quick desk</span>

          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new CustomEvent("nc:open-quick-actions", { detail: { tab: "inventory" } }));
            }}
            aria-label="Open instant inventory audit drawer"
            className="nc-neu-dark-card nc-transition nc-text-xs inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 font-medium text-[#F3EFEA] hover:border-[#F59626]"
          >
            <PackagePlus className="h-3.5 w-3.5 text-[#F59626]" />
            <span>Inventory audit</span>
            <span className="text-[#8E8780]" aria-hidden="true">·</span>
            <span className={`font-mono-num ${lowStockProducts.length ? "text-[#F59626]" : "text-[#4CC38A]"}`}>
              {lowStockProducts.length ? `${lowStockProducts.length} low` : `${products.length} stocked`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new CustomEvent("nc:open-quick-actions", { detail: { tab: "billing" } }));
            }}
            aria-label="Open instant merchant billing drawer"
            className="nc-neu-dark-card nc-transition nc-text-xs inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 font-medium text-[#F3EFEA] hover:border-[#F59626]"
          >
            <Receipt className="h-3.5 w-3.5 text-[#F59626]" />
            <span>Merchant billing</span>
            <span className="text-[#8E8780]" aria-hidden="true">·</span>
            <span className="font-mono-num text-[#B5AEA7]">
              Instant pay links
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStatusOpen(true);
              void runMerchantStatusCheck();
            }}
            className="nc-neu-dark-card nc-transition nc-text-xs inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 font-medium text-[#F3EFEA] hover:border-[#F59626]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#4CC38A]" />
            <span>Merchant status</span>
            <span className="text-[#8E8780]" aria-hidden="true">·</span>
            <span className="font-mono-num text-[#B5AEA7]">
              {storeStatus} / {clubStatusLabel}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate("store")}
            className="nc-text-xs inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[rgba(239,233,222,0.12)] px-2.5 text-[#B5AEA7] transition-colors hover:border-[#F59626]/60 hover:text-white"
          >
            <span>Stock ledger</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("club")}
            className="nc-text-xs inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[rgba(239,233,222,0.12)] px-2.5 text-[#B5AEA7] transition-colors hover:border-[#F59626]/60 hover:text-white"
          >
            <span>Merchant Club</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Headline KPIs */}
      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        <div className="nc-neu-dark-card nc-kpi-card nc-card-pad-sm rounded-2xl" style={{ animationDelay: "0ms" }}>
          <div className="nc-text-xs text-[#8E8780]">Consolidated revenue</div>
          <div className="nc-kpi-value mt-1.5">{formatMoney(kpis.revenueMinor, currency)}</div>
          <div className="nc-text-xs mt-1 text-[#4CC38A]">Net margin: {kpis.netMarginPct.toFixed(1)}%</div>
        </div>
        <div className="nc-neu-dark-card nc-kpi-card nc-card-pad-sm rounded-2xl" style={{ animationDelay: "80ms" }}>
          <div className="nc-text-xs text-[#8E8780]">Orders &amp; AOV</div>
          <div className="nc-kpi-value mt-1.5">{kpis.ordersCount}</div>
          <div className="font-mono-num nc-text-xs mt-1 text-[#B5AEA7]">AOV {formatMoney(kpis.aovMinor, currency)}</div>
        </div>
        <div className="nc-neu-dark-card nc-kpi-card nc-card-pad-sm rounded-2xl" style={{ animationDelay: "160ms" }}>
          <div className="nc-text-xs text-[#8E8780]">3-way settlement match</div>
          <div className="nc-kpi-value mt-1.5">
            {kpis.reconciliation.paidOrders}/{kpis.reconciliation.totalOrders}
          </div>
          <div className="nc-text-xs mt-1 text-[#B5AEA7]">{kpis.reconciliation.courierBooked} parcels booked</div>
        </div>
        <div className="nc-neu-dark-card nc-kpi-card nc-card-pad-sm rounded-2xl" style={{ animationDelay: "240ms" }}>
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

      {/* Fast Inventory Restock Modal */}
      <ModalDialog
        open={restockOpen}
        onOpenChange={setRestockOpen}
        title="Quick inventory restock"
        description="Updates live SQL stock count and appends to inventory_ledger and audit_logs."
      >
        <form onSubmit={(e) => void submitQuickRestock(e)} className="space-y-4">
          {lowStockProducts.length > 0 && (
            <div className="rounded-xl border border-[#F59626]/40 bg-[#FFF6E8] p-3">
              <div className="nc-text-xs font-semibold text-[#9E5700]">
                Low-stock attention ({lowStockProducts.length})
              </div>
              <div className="mt-2 divide-y divide-[#EFE0C6]">
                {lowStockProducts.slice(0, 3).map((lp) => (
                  <div key={lp.id} className="flex items-center justify-between gap-3 py-1.5 text-xs">
                    <span className="truncate font-medium text-[#1E1B1C]">
                      {lp.name} <span className="font-mono-num text-[#66605C]">({lp.sku})</span> — {lp.stock_qty} left
                    </span>
                    <button
                      type="button"
                      disabled={restockBusy}
                      onClick={() => void submitQuickRestock(undefined, lp.id, 10)}
                      className="nc-neu-accent nc-text-xs shrink-0 rounded-lg px-2.5 py-1 font-semibold text-[#1E1B1C] disabled:opacity-50"
                    >
                      +10 Now
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="qr-sku" className="mb-1 block text-[13px] font-medium">Product / SKU</label>
            <select
              id="qr-sku"
              value={restockForm.productId}
              onChange={(e) => setRestockForm({ ...restockForm, productId: e.target.value })}
              className="min-h-11 w-full rounded-lg border border-[#D9D5D0] bg-white px-3 text-sm"
            >
              {sortedProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — {p.stock_qty} in stock
                </option>
              ))}
            </select>
            {selectedProduct && (
              <p className="font-mono-num mt-1 text-xs text-[#66605C]">
                Current balance: {selectedProduct.stock_qty} · Reorder threshold: {selectedProduct.reorder_point}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="qr-qty" className="mb-1 block text-[13px] font-medium">Units to add</label>
              <input
                id="qr-qty"
                type="number"
                min={1}
                required
                value={restockForm.deltaQty}
                onChange={(e) => setRestockForm({ ...restockForm, deltaQty: Number(e.target.value) })}
                className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3 font-mono-num"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[5, 10, 25, 50].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRestockForm({ ...restockForm, deltaQty: preset })}
                    className={`font-mono-num rounded-lg border px-2.5 py-1 text-xs font-medium ${
                      restockForm.deltaQty === preset
                        ? "border-[#F59626] bg-[#FFF4E4] text-[#9A5200]"
                        : "border-[#D9D5D0] bg-white text-[#504C4A] hover:border-[#9E5700]"
                    }`}
                  >
                    +{preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="qr-reason" className="mb-1 block text-[13px] font-medium">Ledger reason</label>
              <select
                id="qr-reason"
                value={restockForm.reason}
                onChange={(e) => setRestockForm({ ...restockForm, reason: e.target.value })}
                className="min-h-11 w-full rounded-lg border border-[#D9D5D0] bg-white px-3 text-sm"
              >
                <option value="restock">Restock (+)</option>
                <option value="rto_return">Courier RTO return (+)</option>
                <option value="manual_adjustment">Manual count adjustment</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setRestockOpen(false);
                onNavigate("store");
              }}
              className="text-xs font-medium text-[#9A5200] hover:underline"
            >
              Open full stock ledger →
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={() => setRestockOpen(false)} className="min-h-11 rounded-lg border border-[#D9D5D0] px-4 text-sm">
                Cancel
              </button>
              <button
                type="submit"
                disabled={restockBusy || !products.length}
                className="min-h-11 rounded-lg bg-[#F59626] px-5 text-sm font-semibold text-[#1E1B1C] disabled:opacity-60"
              >
                {restockBusy ? "Updating..." : "Restock Now"}
              </button>
            </div>
          </div>
        </form>
      </ModalDialog>

      {/* Merchant Status Check Modal */}
      <ModalDialog
        open={statusOpen}
        onOpenChange={setStatusOpen}
        title="Merchant status & readiness check"
        description="Live verification across your storefront, Merchant Club membership, and channel connectors."
      >
        <div className="space-y-4">
          {/* Storefront Status */}
          <div className="rounded-xl border border-[#DFDBD3] bg-[#F8F6F2] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="nc-text-xs text-[#66605C]">Online storefront</div>
                <div className="nc-text-sm font-semibold text-[#1E1B1C]">
                  {user?.businessName || "Your Storefront"} · Status:{" "}
                  <span className={storeStatus === "Live" ? "text-[#197A50]" : "text-[#9E5700]"}>
                    {storeStatus}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {storeStatus !== "Live" ? (
                  <button
                    type="button"
                    disabled={statusChecking}
                    onClick={() => void updateMerchantStoreStatus("Live")}
                    className="nc-neu-accent nc-text-xs min-h-9 rounded-lg px-3 font-semibold text-[#1E1B1C]"
                  >
                    Publish Live
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={statusChecking}
                    onClick={() => void updateMerchantStoreStatus("Ready for review")}
                    className="nc-neu-btn nc-text-xs min-h-9 rounded-lg px-3 font-medium text-[#1E1B1C]"
                  >
                    Set Review
                  </button>
                )}
                {user?.slug && (
                  <a
                    href={`/shop/${user.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="nc-neu-btn nc-text-xs inline-flex min-h-9 items-center gap-1 rounded-lg px-3 font-medium text-[#1E1B1C]"
                  >
                    Open shop <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Merchant Club Verification Status */}
          <div className="rounded-xl border border-[#DFDBD3] bg-[#F8F6F2] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="nc-text-xs text-[#66605C]">Merchant Club trade verification</div>
                <div className="nc-text-sm font-semibold text-[#1E1B1C]">
                  {clubStatusLabel}
                  {clubInfo?.application?.trade_role ? ` · ${clubInfo.application.trade_role}` : ""}
                </div>
                {clubInfo?.application?.market_focus && (
                  <div className="nc-text-xs mt-0.5 text-[#55514F]">
                    Zone focus: {clubInfo.application.market_focus}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {clubStatusLabel === "Pending verification" && (
                  <button
                    type="button"
                    disabled={statusChecking}
                    onClick={() => void verifyClubMemberNow()}
                    className="nc-neu-accent nc-text-xs min-h-9 rounded-lg px-3 font-semibold text-[#1E1B1C]"
                  >
                    Verify Member
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setStatusOpen(false);
                    onNavigate("club");
                  }}
                  className="nc-neu-btn nc-text-xs min-h-9 rounded-lg px-3 font-medium text-[#1E1B1C]"
                >
                  Open Merchant Club
                </button>
              </div>
            </div>
          </div>

          {/* Connected Channels Check */}
          <div className="rounded-xl border border-[#DFDBD3] bg-[#F8F6F2] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="nc-text-xs text-[#66605C]">Channel connectors &amp; couriers</div>
                <div className="nc-text-sm font-semibold text-[#1E1B1C]">
                  {connectedCount} of {connectors.length} channels active
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStatusOpen(false);
                  onNavigate("connectors");
                }}
                className="nc-neu-btn nc-text-xs min-h-9 rounded-lg px-3 font-medium text-[#1E1B1C]"
              >
                Manage Connectors
              </button>
            </div>
            {connectors.length > 0 && (
              <div className="mt-3 divide-y divide-[#E5E0D6] text-xs">
                {connectors.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-1.5">
                    <span className="font-medium text-[#1E1B1C]">{c.provider}</span>
                    <span className={`font-mono-num ${c.status === "Connected" ? "text-[#197A50]" : "text-[#66605C]"}`}>
                      {c.status} · {c.events_synced} synced
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              disabled={statusChecking}
              onClick={() => void runMerchantStatusCheck()}
              className="nc-neu-btn inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium text-[#1E1B1C] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${statusChecking ? "animate-spin" : ""}`} />
              <span>Re-run status check</span>
            </button>
            <button
              type="button"
              onClick={() => setStatusOpen(false)}
              className="min-h-10 rounded-lg bg-[#1E1B1C] px-4 text-xs font-medium text-white hover:bg-[#322D2E]"
            >
              Done
            </button>
          </div>
        </div>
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

      <OutgoingWebhooksPanel onToast={onToast} />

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
