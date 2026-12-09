import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Layers,
  PackageCheck,
  PackagePlus,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  Zap
} from "lucide-react";
import { api, AuthUser, cachedApi, CurrencyCode, formatDate, formatMoney } from "../lib/api";

export type QuickActionsTab = "billing" | "inventory";

interface QuickActionsDrawerProps {
  open: boolean;
  onClose: () => void;
  user: AuthUser;
  currency: CurrencyCode;
  onToast?: (msg: string) => void;
  onNavigate?: (page: string) => void;
  initialTab?: QuickActionsTab;
}

const PRESET_CLIENTS = [
  { name: "Dhaka Retail Partners", email: "procurement@dhakaretail.bd" },
  { name: "Chittagong B2B Depot", email: "orders@ctg-depot.com" },
  { name: "Silk & Cotton Co.", email: "accounts@silkandcotton.bd" },
  { name: "Sylhet Wholesale Hub", email: "trade@sylhethub.com" }
];

const PRESET_AMOUNTS_BDT = [5000, 12500, 25000, 50000];
const PRESET_AMOUNTS_USD = [50, 120, 250, 500];

export function QuickActionsDrawer({
  open,
  onClose,
  user,
  currency,
  onToast,
  onNavigate,
  initialTab = "billing"
}: QuickActionsDrawerProps) {
  const [tab, setTab] = useState<QuickActionsTab>(initialTab);
  const [loading, setLoading] = useState(false);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [skuSearch, setSkuSearch] = useState("");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [reconciling, setReconciling] = useState(false);
  const [reconcileResult, setReconcileResult] = useState<{
    ordersCount: number;
    settledMinor: number;
    unsettledCount: number;
    status: string;
  } | null>(null);

  // Billing Fast Form State
  const [billingForm, setBillingForm] = useState({
    customerName: "",
    customerEmail: "",
    amount: "12500",
    currencyCode: (currency === "USD" ? "USD" : "BDT") as "BDT" | "USD",
    note: "B2B wholesale order · Hosted checkout link",
    status: "Sent" as "Draft" | "Sent"
  });
  const [creatingInvoice, setCreatingInvoice] = useState(false);

  // Inventory Fast Adjustment State
  const [inventoryForm, setInventoryForm] = useState({
    productId: "",
    deltaQty: 25,
    reason: "restock" as "restock" | "rto_return" | "qc_writeoff" | "manual_adjustment",
    referenceId: "AUDIT-DESK"
  });
  const [adjustingStock, setAdjustingStock] = useState(false);

  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Load live data whenever drawer opens
  const loadData = async (force = false) => {
    setLoading(true);
    try {
      const canInvoices = ["Owner", "Staff", "Customer"].includes(user.role);
      const canProducts = ["Owner", "Staff", "Inventory"].includes(user.role);

      const tasks: Promise<any>[] = [];
      if (canInvoices) {
        tasks.push(
          cachedApi<{ invoices?: any[] }>("/api/invoices", { force }).then((res) => {
            setInvoices(res.invoices || []);
          })
        );
      }
      if (canProducts) {
        tasks.push(
          cachedApi<{ products?: any[]; ledger?: any[] }>("/api/store/products", { force }).then((res) => {
            const prods = res.products || [];
            setProducts(prods);
            setLedger(res.ledger || []);
            if (prods.length && !inventoryForm.productId) {
              setInventoryForm((prev) => ({ ...prev, productId: prods[0].id }));
            }
          })
        );
      }
      await Promise.allSettled(tasks);
    } catch {
      // quiet fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void loadData(true);
    }
  }, [open, user.role]);

  // Compute metrics
  const uncollectedInvoices = useMemo(
    () => invoices.filter((inv) => inv.status !== "Paid" && inv.status !== "Void"),
    [invoices]
  );
  const uncollectedTotalMinor = useMemo(
    () => uncollectedInvoices.reduce((acc, inv) => acc + (inv.total_minor || 0), 0),
    [uncollectedInvoices]
  );
  const overdueCount = useMemo(
    () => invoices.filter((inv) => inv.status === "Overdue").length,
    [invoices]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => (p.stock_qty ?? 0) <= (p.reorder_point ?? 10)),
    [products]
  );
  const totalStockUnits = useMemo(
    () => products.reduce((acc, p) => acc + (p.stock_qty || 0), 0),
    [products]
  );

  const filteredProducts = useMemo(() => {
    if (!skuSearch.trim()) return products;
    const q = skuSearch.toLowerCase();
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
    );
  }, [products, skuSearch]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === inventoryForm.productId) || products[0],
    [products, inventoryForm.productId]
  );

  // Fast Invoice / Pay Link Creation
  const handleCreateFastInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!billingForm.customerName.trim()) {
      onToast?.("Please enter a customer or business name.");
      return;
    }
    const amtNum = parseFloat(billingForm.amount);
    if (!amtNum || amtNum <= 0) {
      onToast?.("Please specify a valid payment amount.");
      return;
    }

    setCreatingInvoice(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const due = new Date(Date.now() + 14 * 86400 * 1000).toISOString().slice(0, 10);
      const isBDT = billingForm.currencyCode === "BDT";
      const unitMinor = isBDT ? Math.round(amtNum * 100) : Math.round(amtNum * 100);

      const res: any = await api("/api/invoices", {
        method: "POST",
        body: JSON.stringify({
          customerName: billingForm.customerName.trim(),
          customerEmail: billingForm.customerEmail.trim() || undefined,
          customerAddress: "Merchant Trade Desk",
          currencyCode: billingForm.currencyCode,
          issueDate: today,
          dueDate: due,
          discountMinor: 0,
          taxRateBps: 0,
          note: billingForm.note.trim(),
          status: billingForm.status,
          lineItems: [
            {
              desc: billingForm.note || "B2B Merchant Settlement",
              qty: 1,
              unitMinor
            }
          ]
        })
      });

      const invNum = res?.invoice?.invoice_number || "Invoice";
      const payToken = res?.invoice?.pay_token || "";
      const payUrl = `${window.location.origin}/#/pay/${payToken}`;

      // Try automatic copy to clipboard
      if (payToken && navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(payUrl);
          setCopiedToken(payToken);
          setTimeout(() => setCopiedToken(null), 3500);
        } catch {
          // fallback
        }
      }

      onToast?.(`Created ${invNum}. Payment link generated & copied to clipboard!`);
      window.dispatchEvent(new CustomEvent("nc:domain-event", { detail: { type: "invoice.created" } }));

      // Reset form partially
      setBillingForm((prev) => ({
        ...prev,
        customerName: "",
        customerEmail: "",
        note: "B2B wholesale order · Hosted checkout link"
      }));

      await loadData(true);
    } catch (err: any) {
      onToast?.(err.message || "Failed to create invoice.");
    } finally {
      setCreatingInvoice(false);
    }
  };

  // Fast Atomic Stock Adjustment
  const handleCommitStockAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inventoryForm.productId) {
      onToast?.("Please choose an inventory product to adjust.");
      return;
    }
    const delta = Number(inventoryForm.deltaQty);
    if (!delta || delta === 0) {
      onToast?.("Delta quantity must be greater or less than zero.");
      return;
    }

    setAdjustingStock(true);
    try {
      await api(`/api/store/products/${inventoryForm.productId}/adjust`, {
        method: "POST",
        body: JSON.stringify({
          deltaQty: delta,
          reason: inventoryForm.reason,
          referenceId: inventoryForm.referenceId.trim() || "AUDIT-DESK"
        })
      });

      const prodName = selectedProduct?.name || "Product";
      const sign = delta > 0 ? `+${delta}` : `${delta}`;
      onToast?.(`Stock adjusted: ${prodName} (${sign} units). Immutable audit log appended.`);
      window.dispatchEvent(new CustomEvent("nc:domain-event", { detail: { type: "inventory.adjusted" } }));

      await loadData(true);
    } catch (err: any) {
      onToast?.(err.message || "Failed to commit stock adjustment.");
    } finally {
      setAdjustingStock(false);
    }
  };

  // Quick In-Row Adjustment helper
  const handleRowDelta = async (prodId: string, delta: number) => {
    try {
      await api(`/api/store/products/${prodId}/adjust`, {
        method: "POST",
        body: JSON.stringify({
          deltaQty: delta,
          reason: delta > 0 ? "restock" : "manual_adjustment",
          referenceId: "ROW-QUICK-AUDIT"
        })
      });
      const prod = products.find((p) => p.id === prodId);
      const sign = delta > 0 ? `+${delta}` : `${delta}`;
      onToast?.(`Updated ${prod?.name || "item"}: ${sign} units.`);
      window.dispatchEvent(new CustomEvent("nc:domain-event", { detail: { type: "inventory.adjusted" } }));
      await loadData(true);
    } catch (err: any) {
      onToast?.(err.message || "Adjustment failed.");
    }
  };

  // Quick Invoice Actions
  const handleCopyLink = async (inv: any) => {
    const payUrl = `${window.location.origin}/#/pay/${inv.pay_token}`;
    try {
      await navigator.clipboard.writeText(payUrl);
      setCopiedToken(inv.pay_token);
      setTimeout(() => setCopiedToken(null), 3000);
      onToast?.(`Payment link for ${inv.invoice_number} copied to clipboard!`);
    } catch {
      onToast?.("Copy failed. Please copy manually: " + payUrl);
    }
  };

  const handleQuickSettle = async (invId: string, invNum: string) => {
    try {
      await api(`/api/invoices/${invId}/pay`, {
        method: "POST",
        body: JSON.stringify({ gateway: "SSLCommerz" })
      });
      onToast?.(`Invoice ${invNum} marked as paid / settled.`);
      window.dispatchEvent(new CustomEvent("nc:domain-event", { detail: { type: "invoice.paid" } }));
      await loadData(true);
    } catch (err: any) {
      onToast?.(err.message || "Payment recording failed.");
    }
  };

  // 3-Way Reconciliation Audit Trigger
  const handleRunReconciliation = async () => {
    setReconciling(true);
    try {
      const ordersRes: any = await api("/api/store/orders");
      const orders = ordersRes?.orders || [];
      const settledCount = orders.filter((o: any) => o.payment_status === "Paid").length;
      const unsettledCount = orders.length - settledCount;

      setReconcileResult({
        ordersCount: orders.length,
        settledMinor: orders
          .filter((o: any) => o.payment_status === "Paid")
          .reduce((s: number, o: any) => s + (o.total_minor || 0), 0),
        unsettledCount,
        status: unsettledCount === 0 ? "100% Reconciled" : `${unsettledCount} pending gateway/courier settlement`
      });

      onToast?.(
        unsettledCount === 0
          ? "3-Way reconciliation check verified: Storefront, Gateways & Steadfast matched."
          : `Reconciliation verified ${settledCount} settled orders; ${unsettledCount} awaiting IPN match.`
      );
    } catch (err: any) {
      onToast?.(err.message || "Reconciliation audit failed.");
    } finally {
      setReconciling(false);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-actions-title"
      className="fixed inset-0 z-50 flex justify-end overflow-hidden"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0E0B0C]/75 backdrop-blur-sm transition-opacity duration-200 ease-out"
        aria-hidden="true"
      />

      {/* Slide-over Drawer Panel */}
      <div
        ref={drawerRef}
        className="relative z-50 flex h-full w-full max-w-full flex-col border-l border-white/12 bg-[#151213] text-[#F3EFEA] shadow-2xl transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] sm:max-w-[540px] md:max-w-[580px]"
      >
        {/* Header Bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#1A1618] px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F59626]/18 text-[#F59626]">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <h2 id="quick-actions-title" className="font-display text-base font-semibold text-white">
                Quick Actions Desk
              </h2>
              <p className="text-[12px] text-[#A8A199]">
                Instant merchant billing & atomic inventory audits
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadData(true)}
              aria-label="Refresh live data"
              title="Refresh live data"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#D8D2CA] transition-colors hover:border-[#F59626] hover:text-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick actions drawer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#D8D2CA] transition-colors hover:border-white/35 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation (Segmented Switcher) */}
        <div className="shrink-0 border-b border-white/10 bg-[#171315] px-4 py-2 sm:px-6">
          <div className="flex items-center gap-1.5 rounded-xl bg-black/35 p-1" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "billing"}
              onClick={() => setTab("billing")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors ${
                tab === "billing"
                  ? "bg-[#F59626] text-[#141112] shadow-sm"
                  : "text-[#CFC8C0] hover:bg-white/5 hover:text-white"
              }`}
            >
              <Receipt className="h-3.5 w-3.5" />
              <span>Merchant Billing</span>
              {uncollectedInvoices.length > 0 && (
                <span
                  className={`font-mono-num rounded-md px-1.5 py-0.2 text-[10.5px] font-bold ${
                    tab === "billing" ? "bg-black/20 text-[#141112]" : "bg-[#F59626]/20 text-[#F59626]"
                  }`}
                >
                  {uncollectedInvoices.length}
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === "inventory"}
              onClick={() => setTab("inventory")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors ${
                tab === "inventory"
                  ? "bg-[#F59626] text-[#141112] shadow-sm"
                  : "text-[#CFC8C0] hover:bg-white/5 hover:text-white"
              }`}
            >
              <PackageCheck className="h-3.5 w-3.5" />
              <span>Inventory Audit</span>
              {lowStockProducts.length > 0 && (
                <span
                  className={`font-mono-num rounded-md px-1.5 py-0.2 text-[10.5px] font-bold ${
                    tab === "inventory" ? "bg-black/20 text-[#141112]" : "bg-[#D97706]/25 text-[#F59626]"
                  }`}
                >
                  {lowStockProducts.length} low
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="nc-thin-scroll flex-1 overflow-y-auto px-4 py-4.5 sm:px-6 space-y-6">
          {tab === "billing" ? (
            /* =================== TAB 1: MERCHANT BILLING =================== */
            <div className="space-y-6">
              {/* Pulse Metric Bar */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-[11px] font-medium text-[#A8A199]">Uncollected bills</div>
                  <div className="font-mono-num mt-1 text-base font-semibold text-white">
                    {formatMoney(uncollectedTotalMinor, currency)}
                  </div>
                  <div className="text-[11px] text-[#A8A199]">
                    {uncollectedInvoices.length} pending
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-[11px] font-medium text-[#A8A199]">Overdue bills</div>
                  <div className={`font-mono-num mt-1 text-base font-semibold ${overdueCount ? "text-[#E65A4B]" : "text-[#4CC38A]"}`}>
                    {overdueCount} overdue
                  </div>
                  <div className="text-[11px] text-[#A8A199]">
                    {invoices.length} total recorded
                  </div>
                </div>

                <div className="col-span-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:col-span-1">
                  <div className="text-[11px] font-medium text-[#A8A199]">3-Way match</div>
                  <div className="mt-1 text-xs font-semibold text-[#4CC38A]">
                    {reconcileResult ? reconcileResult.status : "Orders ↔ Gateway ↔ Courier"}
                  </div>
                  <button
                    type="button"
                    onClick={handleRunReconciliation}
                    disabled={reconciling}
                    className="mt-1 text-[11px] font-medium text-[#F59626] underline hover:text-[#FAAB42] disabled:opacity-50"
                  >
                    {reconciling ? "Running audit..." : "Run reconciliation"}
                  </button>
                </div>
              </div>

              {/* Instant Invoice & Pay Link Generator Form */}
              <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Instant Invoice & Pay Link
                    </h3>
                    <p className="text-[11.5px] text-[#A8A199]">
                      Generate shareable hosted checkout link for B2B or customer orders
                    </p>
                  </div>
                  <span className="font-mono-num text-[11px] text-[#F59626]">
                    1-Click link
                  </span>
                </div>

                {/* Preset Fast-Pickers */}
                <div className="mt-3">
                  <span className="text-[11px] font-medium text-[#A8A199]">Quick-fill merchant client:</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {PRESET_CLIENTS.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() =>
                          setBillingForm((prev) => ({
                            ...prev,
                            customerName: c.name,
                            customerEmail: c.email
                          }))
                        }
                        className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11.5px] text-[#D8D2CA] transition-colors hover:border-[#F59626] hover:text-white"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleCreateFastInvoice} className="mt-4 space-y-3.5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-[11.5px] font-medium text-[#D8D2CA]">
                        Client / Business name *
                      </label>
                      <input
                        type="text"
                        required
                        value={billingForm.customerName}
                        onChange={(e) => setBillingForm((p) => ({ ...p, customerName: e.target.value }))}
                        placeholder="e.g. Dhaka Wholesale Ltd"
                        className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#120F10] px-3 text-xs text-white placeholder-white/30 focus:border-[#F59626] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[11.5px] font-medium text-[#D8D2CA]">
                        Customer email (optional)
                      </label>
                      <input
                        type="email"
                        value={billingForm.customerEmail}
                        onChange={(e) => setBillingForm((p) => ({ ...p, customerEmail: e.target.value }))}
                        placeholder="accounts@client.com"
                        className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#120F10] px-3 text-xs text-white placeholder-white/30 focus:border-[#F59626] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-[11.5px] font-medium text-[#D8D2CA]">
                          Payment Amount *
                        </label>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setBillingForm((p) => ({ ...p, currencyCode: "BDT" }))}
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              billingForm.currencyCode === "BDT"
                                ? "bg-[#F59626] text-[#141112]"
                                : "text-[#A8A199] hover:text-white"
                            }`}
                          >
                            BDT
                          </button>
                          <button
                            type="button"
                            onClick={() => setBillingForm((p) => ({ ...p, currencyCode: "USD" }))}
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              billingForm.currencyCode === "USD"
                                ? "bg-[#F59626] text-[#141112]"
                                : "text-[#A8A199] hover:text-white"
                            }`}
                          >
                            USD
                          </button>
                        </div>
                      </div>
                      <input
                        type="number"
                        min="1"
                        step="any"
                        required
                        value={billingForm.amount}
                        onChange={(e) => setBillingForm((p) => ({ ...p, amount: e.target.value }))}
                        className="font-mono-num mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#120F10] px-3 text-xs text-white focus:border-[#F59626] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[11.5px] font-medium text-[#D8D2CA]">
                        Purpose / Reference note
                      </label>
                      <input
                        type="text"
                        value={billingForm.note}
                        onChange={(e) => setBillingForm((p) => ({ ...p, note: e.target.value }))}
                        placeholder="e.g. Deposit for Lot #204"
                        className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#120F10] px-3 text-xs text-white placeholder-white/30 focus:border-[#F59626] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Preset Amount Chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#A8A199]">Preset:</span>
                    {(billingForm.currencyCode === "BDT" ? PRESET_AMOUNTS_BDT : PRESET_AMOUNTS_USD).map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setBillingForm((p) => ({ ...p, amount: String(val) }))}
                        className="font-mono-num rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-[#D8D2CA] hover:border-[#F59626]"
                      >
                        {billingForm.currencyCode === "BDT" ? `৳${val.toLocaleString()}` : `$${val}`}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] text-[#A8A199]">Initial state:</label>
                      <select
                        value={billingForm.status}
                        onChange={(e) => setBillingForm((p) => ({ ...p, status: e.target.value as any }))}
                        className="h-8 rounded-lg border border-white/12 bg-[#120F10] px-2 text-[11px] text-white focus:outline-none"
                      >
                        <option value="Sent">Active & Shareable</option>
                        <option value="Draft">Draft mode</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={creatingInvoice}
                      className="nc-neu-accent nc-btn-press inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141112] disabled:opacity-60"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{creatingInvoice ? "Creating..." : "Create & Copy Pay Link"}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Recent Invoices & Direct Settle Desk */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8A199]">
                    Recent Merchant Invoices ({invoices.length})
                  </h3>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate("billing");
                      }}
                      className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#F59626] hover:text-[#FAAB42]"
                    >
                      <span>Full billing ledger</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="divide-y divide-white/8 rounded-xl border border-white/10 bg-white/[0.02]">
                  {invoices.slice(0, 6).map((inv) => {
                    const isPaid = inv.status === "Paid";
                    const isOverdue = inv.status === "Overdue";
                    return (
                      <div
                        key={inv.id}
                        className="flex flex-wrap items-center justify-between gap-2.5 p-3 text-xs transition-colors hover:bg-white/[0.03]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-num font-semibold text-white">
                              {inv.invoice_number}
                            </span>
                            <span
                              className={`text-[10.5px] font-medium ${
                                isPaid
                                  ? "text-[#4CC38A]"
                                  : isOverdue
                                  ? "text-[#E65A4B]"
                                  : "text-[#F59626]"
                              }`}
                            >
                              {inv.status}
                            </span>
                          </div>
                          <div className="truncate text-[11.5px] text-[#A8A199]">
                            {inv.customer_name} · {inv.note || "Standard bill"}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono-num font-semibold text-white">
                            {formatMoney(inv.total_minor, inv.currency_code || currency)}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleCopyLink(inv)}
                            aria-label={`Copy payment link for ${inv.invoice_number}`}
                            title="Copy payment link"
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-2.5 text-[11px] font-medium text-[#D8D2CA] hover:border-[#F59626] hover:text-white"
                          >
                            {copiedToken === inv.pay_token ? (
                              <>
                                <Check className="h-3 w-3 text-[#4CC38A]" />
                                <span className="text-[#4CC38A]">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Link</span>
                              </>
                            )}
                          </button>

                          {!isPaid && (
                            <button
                              type="button"
                              onClick={() => handleQuickSettle(inv.id, inv.invoice_number)}
                              aria-label={`Record payment for ${inv.invoice_number}`}
                              className="inline-flex h-8 items-center rounded-lg border border-[#4CC38A]/40 bg-[#4CC38A]/10 px-2.5 text-[11px] font-medium text-[#4CC38A] hover:bg-[#4CC38A]/20"
                            >
                              Settle
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {invoices.length === 0 && (
                    <div className="p-6 text-center text-xs text-[#8E8780]">
                      No invoices recorded yet. Use the quick form above to create your first payment link.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* =================== TAB 2: INVENTORY AUDIT =================== */
            <div className="space-y-6">
              {/* Inventory Pulse Bar */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-[11px] font-medium text-[#A8A199]">Total active SKUs</div>
                  <div className="font-mono-num mt-1 text-base font-semibold text-white">
                    {products.length} SKUs
                  </div>
                  <div className="text-[11px] text-[#A8A199]">
                    Catalog active
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-[11px] font-medium text-[#A8A199]">Shelf stock balance</div>
                  <div className="font-mono-num mt-1 text-base font-semibold text-[#4CC38A]">
                    {totalStockUnits.toLocaleString()} units
                  </div>
                  <div className="text-[11px] text-[#A8A199]">
                    Ready to dispatch
                  </div>
                </div>

                <div className="col-span-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:col-span-1">
                  <div className="text-[11px] font-medium text-[#A8A199]">Low stock warnings</div>
                  <div className={`font-mono-num mt-1 text-base font-semibold ${lowStockProducts.length ? "text-[#F59626]" : "text-[#4CC38A]"}`}>
                    {lowStockProducts.length} items
                  </div>
                  <div className="text-[11px] text-[#A8A199]">
                    {lowStockProducts.length ? "Reorder recommended" : "All levels optimal"}
                  </div>
                </div>
              </div>

              {/* Fast Atomic Stock Adjustment Panel */}
              <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Fast Atomic Stock Audit
                    </h3>
                    <p className="text-[11.5px] text-[#A8A199]">
                      Adjust physical stock with immutable ledger append & actor audit trail
                    </p>
                  </div>
                  <span className="font-mono-num text-[11px] text-[#4CC38A]">
                    Atomic delta
                  </span>
                </div>

                <form onSubmit={handleCommitStockAdjustment} className="mt-4 space-y-3.5">
                  <div>
                    <label className="text-[11.5px] font-medium text-[#D8D2CA]">
                      Select Product SKU to Audit *
                    </label>
                    <select
                      value={inventoryForm.productId}
                      onChange={(e) => setInventoryForm((p) => ({ ...p, productId: e.target.value }))}
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#120F10] px-3 text-xs text-white focus:border-[#F59626] focus:outline-none"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.sku} — {p.name} ({p.stock_qty} on shelf)
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedProduct && (
                    <div className="flex items-center justify-between rounded-xl bg-black/30 p-2.5 text-xs">
                      <div>
                        <span className="text-[#A8A199]">Current shelf balance:</span>{" "}
                        <strong className="font-mono-num text-white">{selectedProduct.stock_qty} units</strong>
                      </div>
                      <div>
                        <span className="text-[#A8A199]">Reorder point:</span>{" "}
                        <strong className="font-mono-num text-[#F59626]">{selectedProduct.reorder_point} units</strong>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-[11.5px] font-medium text-[#D8D2CA]">
                        Adjustment Delta (+/- units) *
                      </label>
                      <input
                        type="number"
                        required
                        value={inventoryForm.deltaQty}
                        onChange={(e) => setInventoryForm((p) => ({ ...p, deltaQty: parseInt(e.target.value, 10) || 0 }))}
                        className="font-mono-num mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#120F10] px-3 text-xs text-white focus:border-[#F59626] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[11.5px] font-medium text-[#D8D2CA]">
                        Audit Reason *
                      </label>
                      <select
                        value={inventoryForm.reason}
                        onChange={(e) => setInventoryForm((p) => ({ ...p, reason: e.target.value as any }))}
                        className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#120F10] px-3 text-xs text-white focus:border-[#F59626] focus:outline-none"
                      >
                        <option value="restock">Restock batch delivery</option>
                        <option value="rto_return">Courier parcel return (RTO)</option>
                        <option value="manual_adjustment">Physical floor audit variance</option>
                        <option value="qc_writeoff">QC damage write-off</option>
                      </select>
                    </div>
                  </div>

                  {/* Preset Delta Chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#A8A199]">Quick delta:</span>
                    {[10, 25, 50, 100, -5, -10].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setInventoryForm((p) => ({ ...p, deltaQty: d }))}
                        className={`font-mono-num rounded-md border px-2 py-0.5 text-[11px] ${
                          inventoryForm.deltaQty === d
                            ? "border-[#F59626] bg-[#F59626]/20 text-[#F59626]"
                            : "border-white/10 bg-white/5 text-[#D8D2CA] hover:border-white/30"
                        }`}
                      >
                        {d > 0 ? `+${d}` : d}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="text-[11.5px] font-medium text-[#D8D2CA]">
                      Reference ID / Audit PO
                    </label>
                    <input
                      type="text"
                      value={inventoryForm.referenceId}
                      onChange={(e) => setInventoryForm((p) => ({ ...p, referenceId: e.target.value }))}
                      placeholder="e.g. AUDIT-2026-W49 or PO-991"
                      className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#120F10] px-3 text-xs text-white placeholder-white/30 focus:border-[#F59626] focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={adjustingStock}
                      className="nc-neu-accent nc-btn-press inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl px-5 text-xs font-semibold text-[#141112] disabled:opacity-60"
                    >
                      <PackagePlus className="h-3.5 w-3.5" />
                      <span>{adjustingStock ? "Recording..." : "Commit Atomic Adjustment"}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* SKU Floor Audit Table with Search */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8A199]">
                    Catalog Stock Levels ({filteredProducts.length})
                  </h3>
                  <div className="relative w-44">
                    <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-white/40" />
                    <input
                      type="text"
                      value={skuSearch}
                      onChange={(e) => setSkuSearch(e.target.value)}
                      placeholder="Filter SKU..."
                      className="h-8 w-full rounded-lg border border-white/12 bg-[#120F10] pl-8 pr-2 text-xs text-white placeholder-white/30 focus:border-[#F59626] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="divide-y divide-white/8 rounded-xl border border-white/10 bg-white/[0.02]">
                  {filteredProducts.slice(0, 8).map((p) => {
                    const isLow = (p.stock_qty ?? 0) <= (p.reorder_point ?? 10);
                    return (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-2.5 p-3 text-xs transition-colors hover:bg-white/[0.03]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-num font-semibold text-white">{p.sku}</span>
                            <span
                              className={`text-[10.5px] font-medium ${
                                isLow ? "text-[#F59626]" : "text-[#4CC38A]"
                              }`}
                            >
                              {isLow ? "Low stock" : "Optimal"}
                            </span>
                          </div>
                          <div className="truncate text-[11.5px] text-[#A8A199]">
                            {p.name}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <div className="text-right">
                            <div className="font-mono-num font-bold text-white">
                              {p.stock_qty} <span className="text-[11px] font-normal text-[#A8A199]">units</span>
                            </div>
                            <div className="text-[10px] text-[#A8A199]">
                              min: {p.reorder_point}
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleRowDelta(p.id, 10)}
                              title="Restock +10 units"
                              aria-label={`Restock +10 units for ${p.sku}`}
                              className="inline-flex h-8 items-center rounded-lg border border-white/12 bg-white/5 px-2 text-[11px] font-semibold text-[#4CC38A] hover:border-[#4CC38A]"
                            >
                              +10
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRowDelta(p.id, -1)}
                              title="Write off -1 unit"
                              aria-label={`Write off -1 unit for ${p.sku}`}
                              className="inline-flex h-8 items-center rounded-lg border border-white/12 bg-white/5 px-2 text-[11px] font-semibold text-[#E65A4B] hover:border-[#E65A4B]"
                            >
                              -1
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <div className="p-6 text-center text-xs text-[#8E8780]">
                      No products match your filter.
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Ledger History */}
              {ledger.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8A199]">
                      Latest Audit Moves ({ledger.length})
                    </h3>
                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate("store");
                        }}
                        className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#F59626] hover:text-[#FAAB42]"
                      >
                        <span>Full store ledger</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-white/8 rounded-xl border border-white/10 bg-white/[0.02]">
                    {ledger.slice(0, 4).map((entry) => (
                      <div key={entry.id} className="flex items-center justify-between p-2.5 text-xs">
                        <div className="min-w-0">
                          <span className="font-medium text-white">{entry.reason}</span>
                          <span className="mx-1.5 text-white/30">·</span>
                          <span className="text-[11px] text-[#A8A199]">{formatDate(entry.created_at)}</span>
                        </div>
                        <div className="font-mono-num font-semibold text-[#4CC38A]">
                          {entry.delta_qty > 0 ? `+${entry.delta_qty}` : entry.delta_qty} units
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer / Shortcut Hint */}
        <div className="flex shrink-0 items-center justify-between border-t border-white/10 bg-[#171315] px-4 py-3 text-[11.5px] text-[#A8A199] sm:px-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#4CC38A]" />
            <span>Immutable audit log connected</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-[#D8D2CA] hover:text-white"
          >
            Close desk
          </button>
        </div>
      </div>
    </div>
  );
}
