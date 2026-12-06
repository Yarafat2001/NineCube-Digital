import React, { useEffect, useState } from "react";
import { ArrowUpRight, Download, ExternalLink, PackagePlus, Printer, Send, Truck } from "lucide-react";
import { api, AuthUser, CurrencyCode, formatDate, formatMoney } from "../lib/api";
import { InfoPopover, ModalDialog, PlainWordsCallout } from "../components/CubeMark";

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
  const [products, setProducts] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [tab, setTab] = useState<"ops" | "ledger">("ops");

  const [addModal, setAddModal] = useState(false);
  const [adjustProd, setAdjustProd] = useState<any>(null);
  const [viewOrder, setViewOrder] = useState<any>(null);
  const [newProd, setNewProd] = useState({ sku: "", name: "", description: "", priceMinor: 2500, stockQty: 15, reorderPoint: 8 });
  const [adj, setAdj] = useState({ deltaQty: 10, reason: "restock" });

  const [shopSettings, setShopSettings] = useState({
    businessName: user.businessName,
    storeStatus: user.storeStatus || "Live",
    defaultCurrency: user.defaultCurrency || "BDT"
  });

  const load = () => {
    api("/api/store/products").then((r) => { setProducts(r.products || []); setLedger(r.ledger || []); }).catch(() => {});
    api("/api/store/orders").then((r) => setOrders(r.orders || [])).catch(() => {});
  };
  useEffect(() => { load(); }, []);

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
      load();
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
      load();
    } catch (e: any) { onToast(e.message); }
  }

  async function bookCourier(orderId: string) {
    try {
      const res = await api(`/api/store/orders/${orderId}/dispatch`, {
        method: "POST",
        body: JSON.stringify({ carrier: "Steadfast", zone: "Dhaka Metro" })
      });
      onToast(`Steadfast parcel booked: ${res.shipment.tracking_code}`);
      load();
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
          <h1 className="text-[26px] font-semibold tracking-[-0.02em]">My Online Shop &amp; Stock Ledger</h1>
          <p className="mt-1 text-[14px] text-[#55514F]">Manage SKUs, atomic inventory locks, orders, and 1-click Steadfast parcel booking.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/shop/${user.slug}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#E3E0DB] bg-white px-3.5 text-[13.5px] font-medium hover:bg-[#EFECE7]">
            Visit SSR shop <ArrowUpRight className="h-4 w-4" />
          </a>
          <button type="button" onClick={() => setAddModal(true)} className="min-h-11 rounded-lg bg-[#F59626] px-4 text-[13.5px] font-semibold text-[#1E1B1C] hover:bg-[#D97E0F]">
            <PackagePlus className="mr-1.5 inline h-4 w-4" /> Add product
          </button>
        </div>
      </div>

      {!dismissed.store && (
        <PlainWordsCallout
          text="Every product checkout runs inside an atomic database lock so parallel shoppers cannot oversell stock. Every adjustment is written to the Stock Ledger."
          onDismiss={() => onDismiss("store")}
        />
      )}

      <div className="nc-neu-inset flex gap-1.5 rounded-xl p-1.5 w-fit">
        <button type="button" onClick={() => setTab("ops")} className={`min-h-10 rounded-lg px-4 text-[13.5px] font-medium ${tab === "ops" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>
          Products &amp; orders
        </button>
        <button type="button" onClick={() => setTab("ledger")} className={`min-h-10 rounded-lg px-4 text-[13.5px] font-medium ${tab === "ledger" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>
          Inventory ledger ({ledger.length})
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="nc-neu-card rounded-2xl p-5"><div className="text-[12.5px] text-[#6B6C6E]">Active SKUs</div><div className="font-mono-num mt-1 text-[26px] font-semibold">{products.length}</div></div>
        <div className="nc-neu-card rounded-2xl p-5"><div className="text-[12.5px] text-[#6B6C6E]">Total orders</div><div className="font-mono-num mt-1 text-[26px] font-semibold">{orders.length}</div></div>
        <div className="nc-neu-card rounded-2xl p-5"><div className="text-[12.5px] text-[#6B6C6E]">Order GMV</div><div className="font-mono-num mt-1 text-[26px] font-semibold">{formatMoney(totalOrderGMV, currency)}</div></div>
      </div>

      {tab === "ops" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Products table (Fixes CODE th clipping via Radix InfoPopover) */}
          <div className="rounded-xl border border-[#E3E0DB] bg-white p-5 lg:col-span-6">
            <h2 className="text-[16px] font-semibold">Products</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead className="border-b border-[#E3E0DB] text-[#6B6C6E]">
                  <tr>
                    <th className="py-2.5 pr-3">Product</th>
                    <th className="py-2.5 pr-3"><InfoPopover label="Code" tip="Stock Keeping Unit (SKU) shared across SSR storefront, warehouse, and invoices." /></th>
                    <th className="py-2.5 pr-3 text-right">Price</th>
                    <th className="py-2.5 pr-3">Stock</th>
                    <th className="py-2.5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E0DB]">
                  {products.map((p) => {
                    const low = p.stock_qty <= p.reorder_point;
                    return (
                      <tr key={p.id}>
                        <td className="py-3 pr-3 font-medium">{p.name}</td>
                        <td className="font-mono-num whitespace-nowrap py-3 pr-3 text-[12px] text-[#55514F]">{p.sku}</td>
                        <td className="font-mono-num whitespace-nowrap py-3 pr-3 text-right">{formatMoney(p.price_minor, currency)}</td>
                        <td className="py-3 pr-3">
                          <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 font-mono-num text-[12px] font-medium ${low ? "bg-[#FFF3E3] text-[#A85F00]" : "bg-[#EFECE7] text-[#1E1B1C]"}`}>
                            {p.stock_qty}{low ? " · low" : ""}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {["Owner", "Inventory"].includes(user.role) && (
                            <button type="button" onClick={() => setAdjustProd(p)} className="min-h-9 rounded-lg border border-[#E3E0DB] px-2.5 text-[12px] font-medium hover:bg-[#EFECE7]">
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
          <div className="rounded-xl border border-[#E3E0DB] bg-white p-5 lg:col-span-6">
            <h2 className="text-[16px] font-semibold">Latest orders &amp; dispatch</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead className="border-b border-[#E3E0DB] text-[#6B6C6E]">
                  <tr><th className="py-2.5 pr-2">Order</th><th className="py-2.5 pr-2">Customer</th><th className="py-2.5 pr-2">Status</th><th className="py-2.5 pr-2 text-right">Total</th><th className="py-2.5"></th></tr>
                </thead>
                <tbody className="divide-y divide-[#E3E0DB]">
                  {orders.slice(0, 8).map((o) => (
                    <tr key={o.id} className="hover:bg-[#F7F5F2]/70">
                      <td className="font-mono-num whitespace-nowrap py-3 pr-2 font-medium">
                        <button type="button" onClick={() => setViewOrder(o)} className="cursor-pointer text-[#A85F00] underline decoration-[#E3E0DB] underline-offset-4 hover:text-[#1E1B1C]">
                          {o.order_number}
                        </button>
                      </td>
                      <td className="py-3 pr-2">
                        <div>{o.customer_name}</div>
                        <div className="text-[11.5px] text-[#6B6C6E]">{o.channel} · {o.payment_status}</div>
                      </td>
                      <td className="py-3 pr-2">
                        <span className={`inline-block rounded-md px-2 py-0.5 text-[12px] font-medium ${o.status === "Delivered" ? "bg-[#E6F5ED] text-[#1E8A5C]" : "bg-[#FFF3E3] text-[#A85F00]"}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="font-mono-num whitespace-nowrap py-3 pr-2 text-right">{formatMoney(o.total_minor, currency)}</td>
                      <td className="py-3 text-right">
                        {o.shipment ? (
                          <span className="font-mono-num text-[11.5px] text-[#1E8A5C]">{o.shipment.tracking_code}</span>
                        ) : (
                          <button type="button" onClick={() => bookCourier(o.id)} className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#E3E0DB] px-2.5 text-[12px] font-medium hover:bg-[#EFECE7]">
                            <Truck className="h-3.5 w-3.5" /> Steadfast
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Persisted Shop Details (Fixes dead Save button) */}
          {["Owner", "Staff"].includes(user.role) && (
            <form onSubmit={saveShopDetails} className="rounded-xl border border-[#E3E0DB] bg-white p-5 lg:col-span-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="st-name" className="mb-1 block text-[13px] font-medium">Shop display name</label>
                    <input id="st-name" value={shopSettings.businessName} onChange={(e) => setShopSettings({ ...shopSettings, businessName: e.target.value })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" />
                  </div>
                  <div>
                    <label htmlFor="st-stat" className="mb-1 block text-[13px] font-medium">Storefront status</label>
                    <select id="st-stat" value={shopSettings.storeStatus} onChange={(e) => setShopSettings({ ...shopSettings, storeStatus: e.target.value })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3">
                      <option value="Draft">Draft</option>
                      <option value="Ready for review">Ready for review</option>
                      <option value="Live">Live</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="st-cur" className="mb-1 block text-[13px] font-medium">Default currency</label>
                    <select id="st-cur" value={shopSettings.defaultCurrency} onChange={(e) => setShopSettings({ ...shopSettings, defaultCurrency: e.target.value as CurrencyCode })} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3">
                      <option value="BDT">BDT</option><option value="USD">USD</option><option value="AED">AED</option><option value="GBP">GBP</option><option value="EUR">EUR</option><option value="SGD">SGD</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="min-h-11 rounded-lg bg-[#1E1B1C] px-5 text-[13.5px] font-medium text-white hover:bg-[#322D2E]">
                  Save shop settings
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-[#E3E0DB] bg-white p-5">
          <h2 className="text-[16px] font-semibold">Append-only inventory ledger</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#E3E0DB] text-[#6B6C6E]">
                <tr><th className="py-2">SKU</th><th className="py-2">Product</th><th className="py-2">Reason</th><th className="py-2 text-right">Delta</th><th className="py-2 text-right">Balance after</th><th className="py-2">Timestamp</th></tr>
              </thead>
              <tbody className="divide-y divide-[#E3E0DB]">
                {ledger.map((l) => (
                  <tr key={l.id}>
                    <td className="font-mono-num py-2.5 text-[12px]">{l.sku}</td>
                    <td className="py-2.5">{l.product_name}</td>
                    <td className="py-2.5">{l.reason}</td>
                    <td className={`font-mono-num py-2.5 text-right font-medium ${l.delta_qty > 0 ? "text-[#1E8A5C]" : "text-[#C24444]"}`}>{l.delta_qty > 0 ? `+${l.delta_qty}` : l.delta_qty}</td>
                    <td className="font-mono-num py-2.5 text-right">{l.balance_after}</td>
                    <td className="font-mono-num py-2.5 text-[12px] text-[#6B6C6E]">{l.created_at}</td>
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
          <div className="space-y-4 text-[13.5px]">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F7F5F2] p-4">
              <div><div className="text-[12px] text-[#6B6C6E]">Customer</div><strong>{viewOrder.customer_name}</strong></div>
              <div><div className="text-[12px] text-[#6B6C6E]">Channel &amp; Gateway</div><strong>{viewOrder.channel} · {viewOrder.payment_gateway}</strong></div>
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
  onDismiss,
  onToast
}: {
  user: AuthUser;
  currency: CurrencyCode;
  dismissed: Record<string, boolean>;
  onDismiss: (k: string) => void;
  onToast: (msg: string) => void;
}) {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"invoices" | "subs">("invoices");
  const [createOpen, setCreateOpen] = useState(false);
  const [showAdvancedInv, setShowAdvancedInv] = useState(false);
  const [viewInv, setViewInv] = useState<any>(null);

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

  const load = () => {
    api("/api/invoices").then((r) => { setInvoices(r.invoices || []); setSubscriptions(r.subscriptions || []); }).catch((e) => onToast(e.message));
  };
  useEffect(() => { load(); }, []);

  async function submitInvoice(status: "Draft" | "Sent") {
    try {
      await api("/api/invoices", {
        method: "POST",
        body: JSON.stringify({ ...form, currencyCode: "BDT", status })
      });
      onToast(`Invoice saved as ${status}.`);
      setCreateOpen(false);
      setForm({ customerName: "", customerEmail: "", customerAddress: "", issueDate: today, dueDate: dueDefault, discountMinor: 0, taxRateBps: 0, note: "", lineItems: [{ desc: "", qty: 1, unitMinor: 5000 }] });
      load();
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
      load();
    } catch (e: any) { onToast(e.message); }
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
          <h1 className="text-[26px] font-semibold tracking-[-0.02em]">Billing &amp; Invoices</h1>
          <p className="mt-1 text-[14px] text-[#55514F]">Issue multi-currency invoices, share hosted pay links, and reconcile settlements.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/invoices/export.csv" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#E3E0DB] bg-white px-3.5 text-[13.5px] font-medium hover:bg-[#EFECE7]">
            <Download className="h-4 w-4" /> Export CSV
          </a>
          {["Owner", "Staff"].includes(user.role) && (
            <button type="button" onClick={() => setCreateOpen(true)} className="min-h-11 rounded-lg bg-[#F59626] px-4 text-[13.5px] font-semibold text-[#1E1B1C] hover:bg-[#D97E0F]">
              + New invoice
            </button>
          )}
        </div>
      </div>

      {!dismissed.billing && (
        <PlainWordsCallout
          text="Every invoice generates a secure hosted payment link (/pay/i/...). When paid—either by the customer online or recorded here—Money & Profit updates automatically."
          onDismiss={() => onDismiss("billing")}
        />
      )}

      <div className="nc-neu-inset flex gap-1.5 rounded-xl p-1.5 w-fit">
        <button type="button" onClick={() => setTab("invoices")} className={`min-h-11 rounded-lg px-4 text-[13.5px] font-medium ${tab === "invoices" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>
          Invoices ({invoices.length})
        </button>
        <button type="button" onClick={() => setTab("subs")} className={`min-h-11 rounded-lg px-4 text-[13.5px] font-medium ${tab === "subs" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>
          Saved plans ({subscriptions.length})
        </button>
      </div>

      {tab === "invoices" ? (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="nc-neu-card rounded-2xl p-4"><div className="text-[12.5px] text-[#6B6C6E]">Outstanding</div><div className="font-mono-num mt-1 text-[22px] font-semibold">{formatMoney(outstanding, currency)}</div></div>
            <div className="nc-neu-card rounded-2xl p-4"><div className="text-[12.5px] text-[#6B6C6E]">Overdue</div><div className="font-mono-num mt-1 text-[22px] font-semibold text-[#C24444]">{formatMoney(overdue, currency)}</div></div>
            <div className="nc-neu-card rounded-2xl p-4"><div className="text-[12.5px] text-[#6B6C6E]">Collected</div><div className="font-mono-num mt-1 text-[22px] font-semibold text-[#1E8A5C]">{formatMoney(collected, currency)}</div></div>
            <div className="nc-neu-card rounded-2xl p-4"><div className="text-[12.5px] text-[#6B6C6E]">In draft</div><div className="font-mono-num mt-1 text-[22px] font-semibold">{formatMoney(inDraft, currency)}</div></div>
          </div>

          <div className="nc-neu-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {["All", "Draft", "Sent", "Overdue", "Paid", "Void"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilter(st)}
                    className={`min-h-11 rounded-lg border px-3 text-[13px] font-medium ${filter === st ? "border-[#1E1B1C] bg-[#1E1B1C] text-white" : "border-[#E3E0DB] bg-white text-[#55514F]"}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoice or customer" aria-label="Search invoices" className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3 sm:w-64" />
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead className="border-b border-[#E3E0DB] text-[#6B6C6E]">
                  <tr><th className="py-2.5 pr-3">Invoice</th><th className="py-2.5 pr-3">Customer</th><th className="py-2.5 pr-3">Due</th><th className="py-2.5 pr-3">Status</th><th className="py-2.5 pr-3 text-right">Amount</th><th className="py-2.5">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-[#E3E0DB]">
                  {visible.map((inv) => (
                    <tr key={inv.id}>
                      <td className="font-mono-num whitespace-nowrap py-3 pr-3 font-medium">{inv.invoice_number}</td>
                      <td className="py-3 pr-3">{inv.customer_name}</td>
                      <td className="font-mono-num whitespace-nowrap py-3 pr-3 text-[12.5px] text-[#55514F]">{formatDate(inv.due_date)}</td>
                      <td className="py-3 pr-3">
                        <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[12px] font-medium ${
                          inv.status === "Paid" ? "bg-[#E6F5ED] text-[#1E8A5C]" : inv.status === "Overdue" ? "bg-[#FCEBEB] text-[#C24444]" : inv.status === "Sent" ? "bg-[#FFF3E3] text-[#A85F00]" : "bg-[#EFECE7] text-[#55514F]"
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="font-mono-num whitespace-nowrap py-3 pr-3 text-right font-medium">{formatMoney(inv.total_minor, currency)}</td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button type="button" onClick={() => setViewInv(inv)} className="min-h-9 rounded-lg border border-[#E3E0DB] px-2.5 text-[12px] font-medium hover:bg-[#EFECE7]">View</button>
                          <a href={`/pay/i/${inv.pay_token}`} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#E3E0DB] px-2.5 text-[12px] font-medium hover:bg-[#EFECE7]">
                            Pay link <ExternalLink className="h-3 w-3" />
                          </a>
                          {inv.status === "Draft" && ["Owner", "Staff"].includes(user.role) && (
                            <button type="button" onClick={() => invAction(inv.id, "send")} className="min-h-9 rounded-lg bg-[#F59626] px-2.5 text-[12px] font-semibold text-[#1E1B1C]">Send</button>
                          )}
                          {(inv.status === "Sent" || inv.status === "Overdue") && ["Owner", "Staff"].includes(user.role) && (
                            <button type="button" onClick={() => invAction(inv.id, "pay")} className="min-h-9 rounded-lg bg-[#F59626] px-2.5 text-[12px] font-semibold text-[#1E1B1C]">Mark paid</button>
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
      ) : (
        <div className="rounded-xl border border-[#E3E0DB] bg-white p-5">
          <h2 className="text-[16px] font-semibold">Selected NineCube SaaS &amp; bundle choices</h2>
          {subscriptions.length ? (
            <div className="mt-3 divide-y divide-[#E3E0DB]">
              {subscriptions.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-3 text-[13.5px]">
                  <div><strong>{s.solution_name}</strong> · {s.plan_name}<div className="text-[12px] text-[#6B6C6E]">Preferred: {s.preferred_method}</div></div>
                  <div className="font-mono-num font-medium">{formatMoney(s.price_minor, currency)}/mo</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-[13.5px] text-[#6B6C6E]">No modules added yet. Browse Find Tools &amp; Services to save a plan.</p>
          )}
        </div>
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

          <div className="flex items-center justify-between border-t border-[#E3E0DB] pt-4">
            <div className="font-mono-num text-[16px] font-semibold">Subtotal: {formatMoney(subtotalPreview, "BDT")}</div>
            <div className="flex gap-2">
              <button type="button" onClick={() => submitInvoice("Draft")} className="min-h-11 rounded-lg border border-[#D9D5D0] px-4 font-medium">Save draft</button>
              <button type="button" onClick={() => submitInvoice("Sent")} className="min-h-11 rounded-lg bg-[#F59626] px-5 font-semibold text-[#1E1B1C]">Create &amp; send</button>
            </div>
          </div>
        </div>
      </ModalDialog>

      {/* View / Print / Remind / Void Invoice Modal */}
      <ModalDialog open={Boolean(viewInv)} onOpenChange={(o) => !o && setViewInv(null)} title={viewInv ? `${viewInv.invoice_number} — ${viewInv.customer_name}` : ""} wide>
        {viewInv && (
          <div className="space-y-4">
            <div className="print-only-sheet rounded-xl border border-[#E3E0DB] p-6">
              <div className="flex justify-between">
                <div><div className="text-[12px] text-[#6B6C6E]">Issued by</div><strong className="text-[18px]">{user.businessName}</strong></div>
                <div className="text-right"><div className="font-mono-num text-[18px] font-semibold">{viewInv.invoice_number}</div><span className="text-[12.5px] text-[#55514F]">Status: {viewInv.status}</span></div>
              </div>
              <table className="mt-5 w-full text-left text-[13.5px]">
                <thead className="border-b border-[#E3E0DB] text-[#6B6C6E]"><tr><th className="py-2">Description</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Total</th></tr></thead>
                <tbody className="divide-y divide-[#E3E0DB]">
                  {viewInv.lineItems.map((li: any, idx: number) => (
                    <tr key={idx}><td className="py-2.5">{li.desc}</td><td className="font-mono-num py-2.5 text-right">{li.qty}</td><td className="font-mono-num py-2.5 text-right">{formatMoney(li.qty * li.unitMinor, currency)}</td></tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 flex justify-between border-t border-[#1E1B1C] pt-3 text-[16px] font-semibold">
                <span>Total</span>
                <span className="font-mono-num">{formatMoney(viewInv.total_minor, currency)}</span>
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
                {["Sent", "Overdue"].includes(viewInv.status) && (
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
