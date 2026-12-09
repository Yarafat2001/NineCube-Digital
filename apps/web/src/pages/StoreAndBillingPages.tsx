import React, { useEffect, useState } from "react";
import { ArrowUpRight, Download, ExternalLink, PackagePlus, Printer, Send, Truck } from "lucide-react";
import { api, AuthUser, BillingSettings, cachedApi, CurrencyCode, downloadCsv, formatDate, formatMoney, getCachedData } from "../lib/api";
import { InfoPopover, ModalDialog, PlainWordsCallout } from "../components/CubeMark";
import { KpiCardsSkeleton, ListRowsSkeleton, TableRowsSkeleton } from "../components/Skeletons";
import { useBreadcrumbTrail } from "../components/WorkspaceBreadcrumb";

// ---------- MY ONLINE SHOP & ATOMIC STOCK LEDGER ----------
export function StoreAdminPage({
  user,
  currency,
  dismissed,
  onDismiss,
  onToast
}: {
  user: AuthUser;
  currency: CurrencyCode;
  dismissed: Record<string, boolean>;
  onDismiss: (k: string) => void;
  onToast: (msg: string) => void;
}) {
  const cachedProd = ["Owner", "Staff", "Inventory"].includes(user.role)
    ? getCachedData<{ products?: any[]; ledger?: any[] }>("/api/store/products")
    : null;
  const cachedOrders = getCachedData<{ orders?: any[] }>("/api/store/orders");
  const isWarmStore =
    (!["Owner", "Staff", "Inventory"].includes(user.role) || cachedProd !== null) &&
    cachedOrders !== null;

  const [products, setProducts] = useState<any[]>(() => cachedProd?.products || []);
  const [ledger, setLedger] = useState<any[]>(() => cachedProd?.ledger || []);
  const [orders, setOrders] = useState<any[]>(() => cachedOrders?.orders || []);
  const [loading, setLoading] = useState<boolean>(() => !isWarmStore);
  const [tab, setTab] = useState<"ops" | "ledger">("ops");

  const [addModal, setAddModal] = useState(false);
  const [adjustProd, setAdjustProd] = useState<any>(null);
  const [viewOrder, setViewOrder] = useState<any>(null);
  const [newProd, setNewProd] = useState({ sku: "", name: "", description: "", priceMinor: 2500, stockQty: 15, reorderPoint: 8 });
  const [adj, setAdj] = useState({ deltaQty: 10, reason: "restock" });

  useBreadcrumbTrail(
    [
      {
        label: tab === "ops" ? "Products & orders" : "Inventory ledger",
        onClick: viewOrder ? () => setViewOrder(null) : undefined
      },
      ...(viewOrder ? [{ label: viewOrder.order_number }] : [])
    ],
    () => {
      setTab("ops");
      setViewOrder(null);
    }
  );

  const [shopSettings, setShopSettings] = useState({
    businessName: user.businessName,
    storeStatus: user.storeStatus || "Live",
    defaultCurrency: user.defaultCurrency || "BDT"
  });

  const load = (force = false) => {
    const canViewProducts = ["Owner", "Staff", "Inventory"].includes(user.role);
    const hasWarm =
      (!canViewProducts || getCachedData("/api/store/products") !== null) &&
      getCachedData("/api/store/orders") !== null;
    if (!hasWarm && !force) setLoading(true);

    const reqs: Promise<any>[] = [];
    if (canViewProducts) {
      reqs.push(
        cachedApi("/api/store/products", {
          force,
          onUpdate: (r) => { setProducts(r.products || []); setLedger(r.ledger || []); }
        })
          .then((r) => { setProducts(r.products || []); setLedger(r.ledger || []); })
          .catch(() => {})
      );
    }
    reqs.push(
      cachedApi("/api/store/orders", {
        force,
        onUpdate: (r) => setOrders(r.orders || [])
      })
        .then((r) => setOrders(r.orders || []))
        .catch(() => {})
    );
    Promise.allSettled(reqs).finally(() => setLoading(false));
  };
  useEffect(() => { load(false); }, []);

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/store/products", {
        method: "POST",
        body: JSON.stringify({ ...newProd, priceMinor: Number(newProd.priceMinor), stockQty: Number(newProd.stockQty), reorderPoint: Number(newProd.reorderPoint) })
      });
      onToast("SKU added to atomic stock ledger.");
      setAddModal(false);
      setNewProd({ sku: "", name: "", description: "", priceMinor: 2500, stockQty: 15, reorderPoint: 8 });
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function submitAdjust(e: React.FormEvent) {
    e.preventDefault();
    if (!adjustProd) return;
    try {
      await api(`/api/store/products/${adjustProd.id}/adjust`, {
        method: "POST",
        body: JSON.stringify({ deltaQty: Number(adj.deltaQty), reason: adj.reason })
      });
      onToast(`Stock updated for ${adjustProd.sku}.`);
      setAdjustProd(null);
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function bookCourier(orderId: string) {
    try {
      const res = await api(`/api/store/orders/${orderId}/dispatch`, {
        method: "POST",
        body: JSON.stringify({ carrier: "Steadfast", zone: "Dhaka Metro" })
      });
      onToast(`Steadfast parcel booked: ${res.shipment.tracking_code}`);
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function saveShopDetails(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/store/settings", { method: "PATCH", body: JSON.stringify(shopSettings) });
      onToast("Shop settings saved to database & audit log.");
    } catch (e: any) { onToast(e.message); }
  }

  const totalOrderGMV = orders.reduce((s, o) => s + Number(o.total_minor || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E3E0DB] pb-4">
        <div>
          <h1 className="nc-page-title">My Online Shop &amp; Stock Ledger</h1>
          <p className="nc-text-sm mt-1 text-[#55514F]">Manage SKUs, atomic inventory locks, orders, and 1-click Steadfast parcel booking.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/shop/${user.slug}`} target="_blank" rel="noreferrer" className="nc-neu-btn nc-transition nc-text-xs inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 font-medium">
            Visit SSR shop <ArrowUpRight className="h-4 w-4" />
          </a>
          {["Owner", "Staff", "Inventory"].includes(user.role) && (
            <button type="button" onClick={() => setAddModal(true)} className="nc-neu-accent nc-btn-press nc-text-xs min-h-11 rounded-xl px-4 font-semibold text-[#1E1B1C]">
              <PackagePlus className="mr-1.5 inline h-4 w-4" /> Add product
            </button>
          )}
        </div>
      </div>

      {!dismissed.store && (
        <PlainWordsCallout
          text="Every product checkout runs inside an atomic database lock so parallel shoppers cannot oversell stock. Every adjustment is written to the Stock Ledger."
          onDismiss={() => onDismiss("store")}
        />
      )}

      <div className="nc-neu-inset flex w-full flex-wrap gap-1.5 rounded-xl p-1.5 sm:w-fit">
        <button type="button" onClick={() => setTab("ops")} className={`nc-text-xs min-h-10 flex-1 rounded-lg px-4 font-medium sm:flex-initial ${tab === "ops" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>
          Products &amp; orders
        </button>
        <button type="button" onClick={() => setTab("ledger")} className={`nc-text-xs min-h-10 flex-1 rounded-lg px-4 font-medium sm:flex-initial ${tab === "ledger" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>
          Inventory ledger ({ledger.length})
        </button>
      </div>

      {loading ? (
        <KpiCardsSkeleton count={3} />
      ) : (
        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-3">
          <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "0ms" }}><div className="nc-text-xs text-[#66605C]">Active SKUs</div><div className="nc-kpi-value mt-1">{products.length}</div></div>
          <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "80ms" }}><div className="nc-text-xs text-[#66605C]">Total orders</div><div className="nc-kpi-value mt-1">{orders.length}</div></div>
          <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "160ms" }}><div className="nc-text-xs text-[#66605C]">Order GMV</div><div className="nc-kpi-value mt-1">{formatMoney(totalOrderGMV, currency)}</div></div>
        </div>
      )}

      {tab === "ops" ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Products table */}
          <div className="nc-neu-card nc-card-pad rounded-2xl xl:col-span-6">
            <h2 className="nc-card-title">Products</h2>
            <div className="nc-neu-table-wrap mt-3">
              <table className="nc-neu-table nc-text-sm">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th><InfoPopover label="Code" tip="Stock Keeping Unit (SKU) shared across SSR storefront, warehouse, and invoices." /></th>
                    <th className="text-right">Price</th>
                    <th>Stock</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <TableRowsSkeleton
                      rows={5}
                      columns={[
                        { width: "w-32" },
                        { width: "w-16" },
                        { width: "w-20", align: "right" },
                        { width: "w-14", badge: true },
                        { width: "w-14", align: "right" }
                      ]}
                    />
                  ) : products.map((p) => {
                    const low = p.stock_qty <= p.reorder_point;
                    return (
                      <tr key={p.id}>
                        <td className="font-medium">{p.name}</td>
                        <td className="font-mono-num nc-text-xs whitespace-nowrap text-[#55514F]">{p.sku}</td>
                        <td className="font-mono-num whitespace-nowrap text-right">{formatMoney(p.price_minor, currency)}</td>
                        <td>
                          <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 font-mono-num text-[12px] font-medium ${low ? "bg-[#FFF3E3] text-[#A85F00]" : "bg-[#EFECE7] text-[#1E1B1C]"}`}>
                            {p.stock_qty}{low ? " · low" : ""}
                          </span>
                        </td>
                        <td className="text-right">
                          {["Owner", "Inventory"].includes(user.role) && (
                            <button type="button" onClick={() => setAdjustProd(p)} className="nc-neu-btn nc-text-xs min-h-9 rounded-lg px-2.5 font-medium">
                              Adjust
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Orders & Steadfast courier booking */}
          <div className="nc-neu-card nc-card-pad rounded-2xl xl:col-span-6">
            <h2 className="nc-card-title">Latest orders &amp; dispatch</h2>
            <div className="nc-neu-table-wrap mt-3">
              <table className="nc-neu-table nc-text-sm">
                <thead>
                  <tr><th>Order</th><th>Customer</th><th>Status</th><th className="text-right">Total</th><th></th></tr>
                </thead>
                <tbody>
                  {loading ? (
                    <TableRowsSkeleton
                      rows={5}
                      columns={[
                        { width: "w-20" },
                        { width: "w-28", subWidth: "w-24" },
                        { width: "w-20", badge: true },
                        { width: "w-20", align: "right" },
                        { width: "w-20", align: "right" }
                      ]}
                    />
                  ) : orders.slice(0, 8).map((o) => (
                    <tr key={o.id}>
                      <td className="font-mono-num whitespace-nowrap font-medium">
                        <button type="button" onClick={() => setViewOrder(o)} className="cursor-pointer text-[#A85F00] underline decoration-[#E3E0DB] underline-offset-4 hover:text-[#1E1B1C]">
                          {o.order_number}
                        </button>
                      </td>
                      <td>
                        <div>{o.customer_name}</div>
                        <div className="text-[11.5px] text-[#6B6C6E]">{o.channel} · {o.payment_status}</div>
                      </td>
                      <td>
                        <span className={`inline-block rounded-md px-2 py-0.5 text-[12px] font-medium ${o.status === "Delivered" ? "bg-[#E6F5ED] text-[#1E8A5C]" : "bg-[#FFF3E3] text-[#A85F00]"}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="font-mono-num whitespace-nowrap text-right">{formatMoney(o.total_minor, currency)}</td>
                      <td className="text-right">
                        {o.shipment ? (
                          <span className="font-mono-num text-[11.5px] text-[#1E8A5C]">{o.shipment.tracking_code}</span>
                        ) : ["Owner", "Staff", "Inventory"].includes(user.role) ? (
                          <button type="button" onClick={() => bookCourier(o.id)} className="nc-neu-btn inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[12px] font-medium">
                            <Truck className="h-3.5 w-3.5" /> Steadfast
                          </button>
                        ) : (
                          <span className="text-[12px] text-[#706B68]">Preparing</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Persisted Shop Details */}
          {["Owner", "Staff"].includes(user.role) && (
            <form onSubmit={saveShopDetails} className="nc-neu-card nc-card-pad rounded-2xl xl:col-span-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="st-name" className="nc-text-xs mb-1 block font-medium">Shop display name</label>
                    <input id="st-name" value={shopSettings.businessName} onChange={(e) => setShopSettings({ ...shopSettings, businessName: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3" />
                  </div>
                  <div>
                    <label htmlFor="st-stat" className="nc-text-xs mb-1 block font-medium">Storefront status</label>
                    <select id="st-stat" value={shopSettings.storeStatus} onChange={(e) => setShopSettings({ ...shopSettings, storeStatus: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3">
                      <option value="Draft">Draft</option>
                      <option value="Ready for review">Ready for review</option>
                      <option value="Live">Live</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="st-cur" className="nc-text-xs mb-1 block font-medium">Default currency</label>
                    <select id="st-cur" value={shopSettings.defaultCurrency === "USD" ? "USD" : "BDT"} onChange={(e) => setShopSettings({ ...shopSettings, defaultCurrency: e.target.value as CurrencyCode })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3">
                      <option value="BDT">BDT</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="nc-text-sm min-h-11 w-full rounded-xl bg-[#1E1B1C] px-5 font-medium text-white hover:bg-[#322D2E] sm:w-auto">
                  Save shop settings
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="nc-neu-card nc-card-pad rounded-2xl">
          <h2 className="nc-card-title">Append-only inventory ledger</h2>
          <div className="nc-neu-table-wrap mt-3">
            <table className="nc-neu-table nc-text-sm">
              <thead>
                <tr><th>SKU</th><th>Product</th><th>Reason</th><th className="text-right">Delta</th><th className="text-right">Balance after</th><th className="text-right">Timestamp</th></tr>
              </thead>
              <tbody>
                {loading ? (
                  <TableRowsSkeleton
                    rows={5}
                    dense
                    columns={[
                      { width: "w-16" },
                      { width: "w-32" },
                      { width: "w-24" },
                      { width: "w-12", align: "right" },
                      { width: "w-12", align: "right" },
                      { width: "w-28", align: "right" }
                    ]}
                  />
                ) : ledger.map((l) => (
                  <tr key={l.id}>
                    <td className="font-mono-num text-[12px]">{l.sku}</td>
                    <td>{l.product_name}</td>
                    <td>{l.reason}</td>
                    <td className={`font-mono-num text-right font-medium ${l.delta_qty > 0 ? "text-[#1E8A5C]" : "text-[#C24444]"}`}>{l.delta_qty > 0 ? `+${l.delta_qty}` : l.delta_qty}</td>
                    <td className="font-mono-num text-right">{l.balance_after}</td>
                    <td className="font-mono-num text-right text-[12px] text-[#6B6C6E]">{l.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalDialog open={addModal} onOpenChange={setAddModal} title="Add product to catalog" description="Creates SKU and initial inventory_ledger entry.">
        <form onSubmit={createProduct} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label htmlFor="p-sku" className="mb-1 block text-[13px] font-medium">SKU code</label><input id="p-sku" required value={newProd.sku} onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })} placeholder="DT-201" className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" /></div>
            <div><label htmlFor="p-name" className="mb-1 block text-[13px] font-medium">Product name</label><input id="p-name" required value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} placeholder="Silk Scarf" className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" /></div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div><label htmlFor="p-price" className="mb-1 block text-[13px] font-medium">Price (BDT)</label><input id="p-price" type="number" min="0" required value={newProd.priceMinor} onChange={(e) => setNewProd({ ...newProd, priceMinor: Number(e.target.value) })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" /></div>
            <div><label htmlFor="p-qty" className="mb-1 block text-[13px] font-medium">Opening stock</label><input id="p-qty" type="number" min="0" required value={newProd.stockQty} onChange={(e) => setNewProd({ ...newProd, stockQty: Number(e.target.value) })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" /></div>
            <div><label htmlFor="p-re" className="mb-1 block text-[13px] font-medium">Reorder alert</label><input id="p-re" type="number" min="0" required value={newProd.reorderPoint} onChange={(e) => setNewProd({ ...newProd, reorderPoint: Number(e.target.value) })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAddModal(false)} className="min-h-11 rounded-lg border border-[#D9D5D0] px-4">Cancel</button>
            <button type="submit" className="min-h-11 rounded-lg bg-[#F59626] px-5 font-semibold text-[#1E1B1C]">Add product</button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog open={Boolean(adjustProd)} onOpenChange={(o) => !o && setAdjustProd(null)} title={`Adjust stock: ${adjustProd?.name || ""}`}>
        <form onSubmit={submitAdjust} className="space-y-4">
          <div>
            <label htmlFor="adj-reason" className="mb-1 block text-[13px] font-medium">Reason</label>
            <select id="adj-reason" value={adj.reason} onChange={(e) => setAdj({ ...adj, reason: e.target.value })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3">
              <option value="restock">Restock (+)</option>
              <option value="rto_return">RTO return (+)</option>
              <option value="qc_writeoff">QC write-off (-)</option>
              <option value="manual_adjustment">Manual count adjustment</option>
            </select>
          </div>
          <div>
            <label htmlFor="adj-qty" className="mb-1 block text-[13px] font-medium">Quantity change (e.g. 10 or -2)</label>
            <input id="adj-qty" type="number" required value={adj.deltaQty} onChange={(e) => setAdj({ ...adj, deltaQty: Number(e.target.value) })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAdjustProd(null)} className="min-h-11 cursor-pointer rounded-lg border border-[#D9D5D0] px-4">Cancel</button>
            <button type="submit" className="min-h-11 cursor-pointer rounded-lg bg-[#F59626] px-5 font-semibold text-[#1E1B1C]">Record ledger move</button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog open={Boolean(viewOrder)} onOpenChange={(o) => !o && setViewOrder(null)} title={viewOrder ? `Order ${viewOrder.order_number} — Record Timeline` : ""}>
        {viewOrder && (
          <div className="nc-text-sm space-y-4">
            <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#F7F5F2] p-4 sm:grid-cols-2">
              <div><div className="nc-text-xs text-[#6B6C6E]">Customer</div><strong>{viewOrder.customer_name}</strong></div>
              <div><div className="nc-text-xs text-[#6B6C6E]">Channel &amp; Gateway</div><strong>{viewOrder.channel} · {viewOrder.payment_gateway}</strong></div>
            </div>
            <div>
              <h3 className="mb-2 text-[14px] font-semibold">Line items</h3>
              <div className="divide-y divide-[#E3E0DB] rounded-xl border border-[#E3E0DB] px-3.5">
                {(viewOrder.items || []).map((it: any, i: number) => (
                  <div key={i} className="flex justify-between py-2.5">
                    <span>{it.name} ({it.sku}) × {it.qty}</span>
                    <span className="font-mono-num font-medium">{formatMoney((it.price_minor || 0) * (it.qty || 1), currency)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="mb-2 text-[14px] font-semibold">3-Way Reconciliation Timeline</h3>
              <ol className="space-y-2 border-l-2 border-[#F59626] pl-4 text-[13px]">
                <li><strong>Order created</strong> — <span className="font-mono-num text-[#6B6C6E]">{formatDate(viewOrder.created_at)}</span> (atomic stock locked)</li>
                <li><strong>Courier dispatch</strong> — {viewOrder.shipment ? `${viewOrder.shipment.carrier} #${viewOrder.shipment.tracking_code} (${viewOrder.shipment.status})` : "Pending courier booking"}</li>
                <li><strong>Settlement status</strong> — {viewOrder.payment_status} via {viewOrder.payment_gateway}</li>
              </ol>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}

// ---------- BILLING & INVOICES ----------
export function BillingInvoicesPage({
  user,
  currency,
  dismissed,
  billingSettings,
  onBillingSettingsChange,
  onDismiss,
  onToast
}: {
  user: AuthUser;
  currency: CurrencyCode;
  dismissed: Record<string, boolean>;
  billingSettings?: BillingSettings | null;
  onBillingSettingsChange?: (next: BillingSettings) => void;
  onDismiss: (k: string) => void;
  onToast: (msg: string) => void;
}) {
  const cachedInv = getCachedData<{ invoices?: any[]; subscriptions?: any[] }>("/api/invoices");
  const [invoices, setInvoices] = useState<any[]>(() => cachedInv?.invoices || []);
  const [subscriptions, setSubscriptions] = useState<any[]>(() => cachedInv?.subscriptions || []);
  const [loading, setLoading] = useState(() => !cachedInv);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"invoices" | "subs" | "settings">("invoices");
  const [createOpen, setCreateOpen] = useState(false);
  const [showAdvancedInv, setShowAdvancedInv] = useState(false);
  const [viewInv, setViewInv] = useState<any>(null);

  useBreadcrumbTrail(
    tab === "invoices"
      ? [
          {
            label: filter !== "All" ? `Invoices · ${filter}` : "Invoices",
            onClick: viewInv || filter !== "All" ? () => { setViewInv(null); setFilter("All"); } : undefined
          },
          ...(viewInv ? [{ label: viewInv.invoice_number }] : [])
        ]
      : [{ label: tab === "subs" ? "My subscription" : "Billing settings" }],
    () => {
      setTab("invoices");
      setFilter("All");
      setViewInv(null);
    }
  );
  const [settingsForm, setSettingsForm] = useState<BillingSettings>({
    legalName: billingSettings?.legalName || user.businessName,
    taxId: billingSettings?.taxId || "",
    invoicePrefix: billingSettings?.invoicePrefix || "INV",
    defaultDueDays: billingSettings?.defaultDueDays ?? 14,
    footerNote: billingSettings?.footerNote || "Payable via hosted Stripe / SSLCommerz link or bank transfer."
  });
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (billingSettings) {
      setSettingsForm({
        legalName: billingSettings.legalName || user.businessName,
        taxId: billingSettings.taxId || "",
        invoicePrefix: billingSettings.invoicePrefix || "INV",
        defaultDueDays: billingSettings.defaultDueDays ?? 14,
        footerNote: billingSettings.footerNote || ""
      });
    }
  }, [billingSettings, user.businessName]);

  const today = new Date().toISOString().slice(0, 10);
  const dueDefault = new Date(Date.now() + 14 * 86400 * 1000).toISOString().slice(0, 10);
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerAddress: "",
    issueDate: today,
    dueDate: dueDefault,
    discountMinor: 0,
    taxRateBps: 0,
    note: "",
    lineItems: [{ desc: "", qty: 1, unitMinor: 5000 }]
  });

  const load = (force = false) => {
    if (!getCachedData("/api/invoices") && !force) setLoading(true);
    cachedApi("/api/invoices", {
      force,
      onUpdate: (r) => { setInvoices(r.invoices || []); setSubscriptions(r.subscriptions || []); }
    })
      .then((r) => { setInvoices(r.invoices || []); setSubscriptions(r.subscriptions || []); })
      .catch((e) => onToast(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(false); }, []);

  async function submitInvoice(status: "Draft" | "Sent") {
    try {
      await api("/api/invoices", {
        method: "POST",
        body: JSON.stringify({ ...form, currencyCode: "BDT", status })
      });
      onToast(`Invoice saved as ${status}.`);
      setCreateOpen(false);
      setForm({ customerName: "", customerEmail: "", customerAddress: "", issueDate: today, dueDate: dueDefault, discountMinor: 0, taxRateBps: 0, note: "", lineItems: [{ desc: "", qty: 1, unitMinor: 5000 }] });
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function invAction(id: string, action: "send" | "remind" | "pay" | "void") {
    try {
      const res = await api(`/api/invoices/${id}/${action}`, { method: "POST", body: JSON.stringify({ gateway: "SSLCommerz" }) });
      onToast(
        action === "remind"
          ? `Payment reminder queued (#${res.reminderCount}).`
          : action === "pay"
          ? "Payment settled & synced to Money & Profit."
          : `Invoice ${action}ed.`
      );
      setViewInv(null);
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function saveBillingSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await api<{ billingSettings: BillingSettings }>("/api/billing/settings", {
        method: "PATCH",
        body: JSON.stringify({ ...settingsForm, defaultDueDays: Number(settingsForm.defaultDueDays) })
      });
      if (res.billingSettings) {
        setSettingsForm(res.billingSettings);
        onBillingSettingsChange?.(res.billingSettings);
      }
      onToast("Billing settings saved & recorded in audit log.");
    } catch (e: any) {
      onToast(e.message);
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleExportInvoices() {
    try {
      await downloadCsv("/api/invoices/export.csv", "ninecube-invoices.csv");
    } catch (e: any) {
      onToast(e.message);
    }
  }

  const outstanding = invoices.filter((i) => i.status === "Sent" || i.status === "Overdue").reduce((s, i) => s + i.total_minor, 0);
  const overdue = invoices.filter((i) => i.status === "Overdue").reduce((s, i) => s + i.total_minor, 0);
  const collected = invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.total_minor, 0);
  const inDraft = invoices.filter((i) => i.status === "Draft").reduce((s, i) => s + i.total_minor, 0);

  const visible = invoices.filter((i) => {
    if (filter !== "All" && i.status !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return i.invoice_number.toLowerCase().includes(q) || i.customer_name.toLowerCase().includes(q);
    }
    return true;
  });

  const subtotalPreview = form.lineItems.reduce((s, li) => s + Number(li.qty || 0) * Number(li.unitMinor || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E3E0DB] pb-4">
        <div>
          <h1 className="nc-page-title">Billing &amp; Invoices</h1>
          <p className="nc-text-sm mt-1 text-[#55514F]">Issue multi-currency invoices, share hosted pay links, and reconcile settlements.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {["Owner", "Staff"].includes(user.role) && (
            <>
              <button
                type="button"
                onClick={handleExportInvoices}
                className="nc-neu-btn nc-text-xs inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 font-medium"
              >
                <Download className="h-4 w-4" /> Export CSV
              </button>
              <button type="button" onClick={() => setCreateOpen(true)} className="nc-neu-accent nc-btn-press nc-text-xs min-h-11 rounded-xl px-4 font-semibold text-[#1E1B1C]">
                + New invoice
              </button>
            </>
          )}
        </div>
      </div>

      {!dismissed.billing && (
        <PlainWordsCallout
          text="Every invoice generates a secure hosted payment link (/pay/i/...). When paid—either by the customer online or recorded here—Money & Profit updates automatically."
          onDismiss={() => onDismiss("billing")}
        />
      )}

      <div className="nc-neu-inset flex w-full flex-wrap gap-1.5 rounded-xl p-1.5 sm:w-fit">
        <button type="button" onClick={() => setTab("invoices")} className={`nc-text-xs min-h-11 flex-1 rounded-lg px-4 font-medium sm:flex-initial ${tab === "invoices" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>
          Invoices ({invoices.length})
        </button>
        {["Owner", "Staff"].includes(user.role) && (
          <>
            <button type="button" onClick={() => setTab("subs")} className={`nc-text-xs min-h-11 flex-1 rounded-lg px-4 font-medium sm:flex-initial ${tab === "subs" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>
              My subscription ({subscriptions.length})
            </button>
            <button type="button" onClick={() => setTab("settings")} className={`nc-text-xs min-h-11 flex-1 rounded-lg px-4 font-medium sm:flex-initial ${tab === "settings" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>
              Billing settings
            </button>
          </>
        )}
      </div>

      {tab === "invoices" ? (
        <>
          {loading ? (
            <KpiCardsSkeleton count={4} compact />
          ) : (
            <div className="grid grid-cols-1 gap-4 min-[440px]:grid-cols-2 xl:grid-cols-4">
              <div className="nc-neu-card nc-kpi-card nc-card-pad-sm rounded-2xl" style={{ animationDelay: "0ms" }}><div className="nc-text-xs text-[#66605C]">Outstanding</div><div className="nc-kpi-value mt-1">{formatMoney(outstanding, currency)}</div></div>
              <div className="nc-neu-card nc-kpi-card nc-card-pad-sm rounded-2xl" style={{ animationDelay: "80ms" }}><div className="nc-text-xs text-[#66605C]">Overdue</div><div className="nc-kpi-value mt-1 text-[#B83A3A]">{formatMoney(overdue, currency)}</div></div>
              <div className="nc-neu-card nc-kpi-card nc-card-pad-sm rounded-2xl" style={{ animationDelay: "160ms" }}><div className="nc-text-xs text-[#66605C]">Collected</div><div className="nc-kpi-value mt-1 text-[#197A50]">{formatMoney(collected, currency)}</div></div>
              <div className="nc-neu-card nc-kpi-card nc-card-pad-sm rounded-2xl" style={{ animationDelay: "240ms" }}><div className="nc-text-xs text-[#66605C]">In draft</div><div className="nc-kpi-value mt-1">{formatMoney(inDraft, currency)}</div></div>
            </div>
          )}

          <div className="nc-neu-card nc-card-pad rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {["All", "Draft", "Sent", "Overdue", "Paid", "Void"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilter(st)}
                    className={`nc-text-xs min-h-10 rounded-lg border px-3 font-medium ${filter === st ? "border-[#1E1B1C] bg-[#1E1B1C] text-white" : "border-[#E3E0DB] bg-white text-[#55514F]"}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoice or customer" aria-label="Search invoices" className="nc-neu-input nc-text-sm min-h-11 w-full rounded-xl px-3.5 sm:w-64" />
            </div>

            <div className="nc-neu-table-wrap mt-4">
              <table className="nc-neu-table nc-text-sm">
                <thead>
                  <tr><th>Invoice</th><th>Customer</th><th>Due</th><th>Status</th><th className="text-right">Amount</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {loading ? (
                    <TableRowsSkeleton
                      rows={5}
                      columns={[
                        { width: "w-24" },
                        { width: "w-32" },
                        { width: "w-24" },
                        { width: "w-16", badge: true },
                        { width: "w-24", align: "right" },
                        { width: "w-36" }
                      ]}
                    />
                  ) : visible.map((inv) => (
                    <tr key={inv.id}>
                      <td className="font-mono-num whitespace-nowrap font-medium">{inv.invoice_number}</td>
                      <td>{inv.customer_name}</td>
                      <td className="font-mono-num whitespace-nowrap text-[12.5px] text-[#55514F]">{formatDate(inv.due_date)}</td>
                      <td>
                        <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[12px] font-medium ${
                          inv.status === "Paid" ? "bg-[#E6F5ED] text-[#1E8A5C]" : inv.status === "Overdue" ? "bg-[#FCEBEB] text-[#C24444]" : inv.status === "Sent" ? "bg-[#FFF3E3] text-[#A85F00]" : "bg-[#EFECE7] text-[#55514F]"
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="font-mono-num whitespace-nowrap text-right font-medium">{formatMoney(inv.total_minor, currency)}</td>
                      <td>
                        <div className="flex flex-wrap gap-1.5">
                          <button type="button" onClick={() => setViewInv(inv)} className="nc-neu-btn min-h-9 rounded-lg px-2.5 text-[12px] font-medium">View</button>
                          <a href={`/pay/i/${inv.pay_token}`} target="_blank" rel="noreferrer" className="nc-neu-btn inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-[12px] font-medium">
                            Pay link <ExternalLink className="h-3 w-3" />
                          </a>
                          {inv.status === "Draft" && ["Owner", "Staff"].includes(user.role) && (
                            <button type="button" onClick={() => invAction(inv.id, "send")} className="nc-neu-accent min-h-9 rounded-lg px-2.5 text-[12px] font-semibold text-[#1E1B1C]">Send</button>
                          )}
                          {(inv.status === "Sent" || inv.status === "Overdue") && ["Owner", "Staff"].includes(user.role) && (
                            <button type="button" onClick={() => invAction(inv.id, "pay")} className="nc-neu-accent min-h-9 rounded-lg px-2.5 text-[12px] font-semibold text-[#1E1B1C]">Mark paid</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : tab === "subs" ? (
        <div className="nc-neu-card nc-card-pad rounded-2xl">
          <h2 className="nc-card-title">Selected NineCube SaaS &amp; bundle choices</h2>
          {loading ? (
            <div className="mt-3">
              <ListRowsSkeleton rows={3} withSub />
            </div>
          ) : subscriptions.length ? (
            <div className="mt-3 divide-y divide-[#E3E0DB]">
              {subscriptions.map((s) => (
                <div key={s.id} className="nc-text-sm flex flex-wrap items-center justify-between gap-2 py-3">
                  <div><strong>{s.solution_name}</strong> · {s.plan_name}<div className="nc-text-xs text-[#6B6C6E]">Preferred: {s.preferred_method}</div></div>
                  <div className="font-mono-num font-medium">{formatMoney(s.price_minor, currency)}/mo</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="nc-text-sm mt-2 text-[#6B6C6E]">No modules added yet. Browse Find Tools &amp; Services to save a plan.</p>
          )}
        </div>
      ) : (
        <form onSubmit={saveBillingSettings} className="nc-neu-card nc-card-pad max-w-[760px] space-y-4 rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3E0DB] pb-3">
            <div>
              <h2 className="nc-card-title">Invoice &amp; tax defaults</h2>
              <p className="nc-text-xs text-[#55514F]">Applied automatically to new invoice numbers, tax IDs, and hosted payment links.</p>
            </div>
            {user.role !== "Owner" && (
              <span className="nc-text-xs font-medium text-[#706B68]">Read-only for Staff (Owner editable)</span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bs-legal" className="mb-1 block text-[13px] font-medium">Legal business name</label>
              <input id="bs-legal" required disabled={user.role !== "Owner"} value={settingsForm.legalName} onChange={(e) => setSettingsForm({ ...settingsForm, legalName: e.target.value })} className="nc-neu-input min-h-11 w-full rounded-xl px-3 disabled:opacity-70" />
            </div>
            <div>
              <label htmlFor="bs-tax" className="mb-1 block text-[13px] font-medium">BIN / VAT / Tax ID</label>
              <input id="bs-tax" disabled={user.role !== "Owner"} value={settingsForm.taxId} onChange={(e) => setSettingsForm({ ...settingsForm, taxId: e.target.value })} placeholder="BIN-00481920-0102" className="nc-neu-input min-h-11 w-full rounded-xl px-3 disabled:opacity-70" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bs-prefix" className="mb-1 block text-[13px] font-medium">Invoice number prefix</label>
              <input id="bs-prefix" required disabled={user.role !== "Owner"} value={settingsForm.invoicePrefix} onChange={(e) => setSettingsForm({ ...settingsForm, invoicePrefix: e.target.value })} placeholder="INV" className="nc-neu-input font-mono-num min-h-11 w-full rounded-xl px-3 disabled:opacity-70" />
            </div>
            <div>
              <label htmlFor="bs-due" className="mb-1 block text-[13px] font-medium">Default payment terms (days)</label>
              <input id="bs-due" type="number" min="0" max="180" required disabled={user.role !== "Owner"} value={settingsForm.defaultDueDays} onChange={(e) => setSettingsForm({ ...settingsForm, defaultDueDays: Number(e.target.value) })} className="nc-neu-input font-mono-num min-h-11 w-full rounded-xl px-3 disabled:opacity-70" />
            </div>
          </div>
          <div>
            <label htmlFor="bs-footer" className="mb-1 block text-[13px] font-medium">Default invoice footer note</label>
            <textarea id="bs-footer" rows={2} disabled={user.role !== "Owner"} value={settingsForm.footerNote} onChange={(e) => setSettingsForm({ ...settingsForm, footerNote: e.target.value })} className="nc-neu-input w-full rounded-xl p-3 disabled:opacity-70" />
          </div>
          {user.role === "Owner" && (
            <div className="flex justify-end">
              <button type="submit" disabled={savingSettings} className="nc-neu-accent nc-btn-press min-h-11 rounded-xl px-5 text-[13.5px] font-semibold text-[#1E1B1C] disabled:opacity-60">
                {savingSettings ? "Saving..." : "Save billing settings"}
              </button>
            </div>
          )}
        </form>
      )}

      {/* Progressive disclosure Create Invoice Modal */}
      <ModalDialog open={createOpen} onOpenChange={setCreateOpen} title="New invoice" description="Generates an itemized invoice and hosted pay link (/pay/i/...)." wide>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label htmlFor="i-cname" className="mb-1 block text-[13px] font-medium">Customer name *</label><input id="i-cname" required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} placeholder="Rahman Traders" className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" /></div>
            <div><label htmlFor="i-cemail" className="mb-1 block text-[13px] font-medium">Customer email</label><input id="i-cemail" type="email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} placeholder="ap@rahman.bd" className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" /></div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label htmlFor="i-iss" className="mb-1 block text-[13px] font-medium">Issue date</label><input id="i-iss" type="date" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" /></div>
            <div><label htmlFor="i-due" className="mb-1 block text-[13px] font-medium">Due date</label><input id="i-due" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" /></div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[13px] font-medium">Line items</span>
              <button type="button" onClick={() => setForm({ ...form, lineItems: [...form.lineItems, { desc: "", qty: 1, unitMinor: 0 }] })} className="min-h-9 rounded-lg border border-[#E3E0DB] px-3 text-[12.5px] font-medium">+ Add item</button>
            </div>
            <div className="space-y-2">
              {form.lineItems.map((li, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input aria-label="Item description" placeholder="Item or service" value={li.desc} onChange={(e) => {
                    const next = [...form.lineItems]; next[idx].desc = e.target.value; setForm({ ...form, lineItems: next });
                  }} className="min-h-11 rounded-lg border border-[#D9D5D0] px-3 sm:col-span-6" />
                  <input aria-label="Quantity" type="number" min="1" value={li.qty} onChange={(e) => {
                    const next = [...form.lineItems]; next[idx].qty = Number(e.target.value); setForm({ ...form, lineItems: next });
                  }} className="min-h-11 rounded-lg border border-[#D9D5D0] px-3 sm:col-span-2" />
                  <input aria-label="Unit price" type="number" min="0" value={li.unitMinor} onChange={(e) => {
                    const next = [...form.lineItems]; next[idx].unitMinor = Number(e.target.value); setForm({ ...form, lineItems: next });
                  }} className="min-h-11 rounded-lg border border-[#D9D5D0] px-3 sm:col-span-4" />
                </div>
              ))}
            </div>
          </div>

          <button type="button" onClick={() => setShowAdvancedInv(!showAdvancedInv)} className="text-[13px] font-medium text-[#A85F00] underline underline-offset-4">
            {showAdvancedInv ? "Hide additional invoice options" : "Additional invoice options (address, discount, tax, note)"}
          </button>

          {showAdvancedInv && (
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E3E0DB] bg-[#F7F5F2] p-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label htmlFor="i-addr" className="mb-1 block text-[13px] font-medium">Customer address</label><input id="i-addr" value={form.customerAddress} onChange={(e) => setForm({ ...form, customerAddress: e.target.value })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] bg-white px-3" /></div>
              <div><label htmlFor="i-disc" className="mb-1 block text-[13px] font-medium">Discount (BDT)</label><input id="i-disc" type="number" min="0" value={form.discountMinor} onChange={(e) => setForm({ ...form, discountMinor: Number(e.target.value) })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] bg-white px-3" /></div>
              <div><label htmlFor="i-tax" className="mb-1 block text-[13px] font-medium">Tax (bps, e.g. 500 = 5%)</label><input id="i-tax" type="number" min="0" value={form.taxRateBps} onChange={(e) => setForm({ ...form, taxRateBps: Number(e.target.value) })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] bg-white px-3" /></div>
              <div className="sm:col-span-2"><label htmlFor="i-note" className="mb-1 block text-[13px] font-medium">Note to customer</label><input id="i-note" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] bg-white px-3" /></div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3E0DB] pt-4">
            <div className="font-mono-num nc-card-title">Subtotal: {formatMoney(subtotalPreview, "BDT")}</div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <button type="button" onClick={() => submitInvoice("Draft")} className="nc-text-xs min-h-11 flex-1 rounded-lg border border-[#D9D5D0] px-4 font-medium sm:flex-initial">Save draft</button>
              <button type="button" onClick={() => submitInvoice("Sent")} className="nc-text-xs min-h-11 flex-1 rounded-lg bg-[#F59626] px-5 font-semibold text-[#1E1B1C] sm:flex-initial">Create &amp; send</button>
            </div>
          </div>
        </div>
      </ModalDialog>

      {/* View / Print / Remind / Void Invoice Modal */}
      <ModalDialog open={Boolean(viewInv)} onOpenChange={(o) => !o && setViewInv(null)} title={viewInv ? `${viewInv.invoice_number} — ${viewInv.customer_name}` : ""} wide>
        {viewInv && (
          <div className="space-y-4">
            <div className="print-only-sheet nc-card-pad rounded-xl border border-[#E3E0DB] bg-white">
              {/* Formal Corporate Invoice Letterhead */}
              <div className="print-letterhead print-avoid-break flex flex-wrap items-start justify-between gap-4 border-b border-[#E3E0DB] pb-4">
                <div>
                  <div className="nc-eyebrow text-[#6B6C6E]">
                    Tax Invoice &amp; Settlement Statement
                  </div>
                  <strong className="nc-card-title mt-1 block text-[#141213]">
                    {settingsForm.legalName || user.businessName}
                  </strong>
                  {settingsForm.taxId && (
                    <div className="font-mono-num nc-text-xs mt-0.5 text-[#55514F]">
                      Tax / BIN: {settingsForm.taxId}
                    </div>
                  )}
                </div>
                <div className="sm:text-right">
                  <div className="font-mono-num nc-card-title text-[#141213]">
                    {viewInv.invoice_number}
                  </div>
                  <div className="mt-1">
                    <span className="print-status-badge inline-block rounded border border-[#D9D5D0] bg-[#F7F5F2] px-2 py-0.5 text-[11.5px] font-semibold text-[#1E1B1C]">
                      {viewInv.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Billing Counterparty & Dates */}
              <div className="print-avoid-break nc-text-sm mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="nc-eyebrow text-[#6B6C6E]">Bill To</div>
                  <div className="mt-1 font-semibold text-[#141213]">{viewInv.customer_name}</div>
                  {viewInv.customer_email && <div className="text-[#55514F]">{viewInv.customer_email}</div>}
                  {viewInv.customer_address && (
                    <div className="print-wrap mt-0.5 text-[#55514F]">{viewInv.customer_address}</div>
                  )}
                </div>
                <div className="sm:text-right">
                  <div className="nc-eyebrow text-[#6B6C6E]">Invoice Dates</div>
                  <div className="mt-1 text-[#55514F]">
                    Issued: <span className="font-mono-num font-medium text-[#141213]">{formatDate(viewInv.created_at)}</span>
                  </div>
                  <div className="text-[#55514F]">
                    Due: <span className="font-mono-num font-medium text-[#141213]">{formatDate(viewInv.due_date)}</span>
                  </div>
                  <div className="text-[#55514F]">
                    Currency: <span className="font-mono-num font-medium text-[#141213]">{currency}</span>
                  </div>
                </div>
              </div>

              {/* Itemized Line Items Table */}
              <div className="mt-5 overflow-x-auto">
                <table className="nc-text-sm min-w-[440px] w-full text-left">
                  <thead className="border-b border-[#E3E0DB] text-[#6B6C6E]">
                    <tr>
                      <th className="py-2 pr-3">Description</th>
                      <th className="py-2 px-2 text-right">Qty</th>
                      <th className="py-2 px-2 text-right">Unit Price</th>
                      <th className="py-2 pl-2 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E0DB]">
                    {viewInv.lineItems.map((li: any, idx: number) => (
                      <tr key={idx}>
                        <td className="print-wrap py-2.5 pr-3 text-[#141213]">{li.desc}</td>
                        <td className="font-mono-num whitespace-nowrap py-2.5 px-2 text-right text-[#55514F]">{li.qty}</td>
                        <td className="font-mono-num whitespace-nowrap py-2.5 px-2 text-right text-[#55514F]">
                          {formatMoney(li.unitMinor, currency)}
                        </td>
                        <td className="font-mono-num whitespace-nowrap py-2.5 pl-2 text-right font-medium text-[#141213]">
                          {formatMoney(li.qty * li.unitMinor, currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Summary */}
              <div className="print-totals-box print-avoid-break mt-4 ml-auto max-w-[300px] space-y-1.5 border-t border-[#E3E0DB] pt-3 text-[13px]">
                {typeof viewInv.subtotal_minor === "number" && (
                  <div className="flex justify-between text-[#55514F]">
                    <span>Subtotal</span>
                    <span className="font-mono-num">{formatMoney(viewInv.subtotal_minor, currency)}</span>
                  </div>
                )}
                {Number(viewInv.discount_minor || 0) > 0 && (
                  <div className="flex justify-between text-[#55514F]">
                    <span>Discount</span>
                    <span className="font-mono-num">−{formatMoney(viewInv.discount_minor, currency)}</span>
                  </div>
                )}
                {Number(viewInv.tax_minor || 0) > 0 && (
                  <div className="flex justify-between text-[#55514F]">
                    <span>Tax</span>
                    <span className="font-mono-num">{formatMoney(viewInv.tax_minor, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#1E1B1C] pt-2 text-[16px] font-semibold text-[#141213]">
                  <span>Total Due</span>
                  <span className="font-mono-num">{formatMoney(viewInv.total_minor, currency)}</span>
                </div>
              </div>

              {viewInv.note && (
                <div className="print-avoid-break mt-4 rounded-lg border border-[#E3E0DB] bg-[#FAF9F6] p-3 text-[12.5px] text-[#55514F]">
                  <strong className="text-[#141213]">Note: </strong>
                  <span className="print-wrap">{viewInv.note}</span>
                </div>
              )}

              {/* Print-Only Formal Verification Footer */}
              <div className="print-only-meta print-footer-note print-avoid-break">
                <div className="flex items-center justify-between gap-4">
                  <span>
                    Generated via NineCube Digital · Record Ref: {viewInv.invoice_number}
                  </span>
                  <span>
                    Printed: {new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                </div>
                {settingsForm.footerNote && (
                  <div className="mt-1">{settingsForm.footerNote}</div>
                )}
              </div>
            </div>

            <div className="no-print flex flex-wrap justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <a href={`/pay/i/${viewInv.pay_token}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#E3E0DB] px-3.5 text-[13px] font-medium hover:bg-[#EFECE7]">
                  Open hosted pay link <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#E3E0DB] px-3.5 text-[13px] font-medium hover:bg-[#EFECE7]">
                  <Printer className="h-4 w-4" /> Print PDF
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {["Owner", "Staff"].includes(user.role) && ["Sent", "Overdue"].includes(viewInv.status) && (
                  <>
                    <button type="button" onClick={() => invAction(viewInv.id, "remind")} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#E3E0DB] px-3.5 text-[13px] font-medium hover:bg-[#EFECE7]">
                      <Send className="h-3.5 w-3.5" /> Send reminder ({viewInv.reminder_count || 0})
                    </button>
                    <button type="button" onClick={() => invAction(viewInv.id, "pay")} className="min-h-11 rounded-lg bg-[#F59626] px-4 text-[13px] font-semibold text-[#1E1B1C]">
                      Record payment
                    </button>
                  </>
                )}
                {user.role === "Owner" && viewInv.status !== "Void" && (
                  <button type="button" onClick={() => invAction(viewInv.id, "void")} className="min-h-11 rounded-lg border border-[#C24444]/40 px-3.5 text-[13px] font-medium text-[#C24444] hover:bg-[#FCEBEB]">
                    Void (Owner)
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
