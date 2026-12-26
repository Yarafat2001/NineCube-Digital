import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Compass,
  CornerDownLeft,
  Download,
  ExternalLink,
  Gauge,
  Globe2,
  Loader2,
  PackageSearch,
  Plug,
  Printer,
  Receipt,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trash2,
  Users,
  Wallet,
  type LucideIcon
} from "lucide-react";
import { api, AuthUser, cachedApi, CurrencyCode, downloadCsv, formatDate, formatMoney, getCachedData } from "../lib/api";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";
import { useBreadcrumbTrail } from "../components/WorkspaceBreadcrumb";
import {
  canAccessWorkspaceRoute,
  formatGuideTime,
  GUIDE_MAX_LENGTH,
  GuideAction,
  GuideMsg,
  guidePrompts,
  normalizeGuideMessage,
  workspaceWelcome
} from "../lib/guide";
import { CubeMark, ModalDialog, PlainWordsCallout } from "../components/CubeMark";
import { GuideMessageBody } from "../components/GuideMessageBody";
import {
  DepartmentDetailSkeleton,
  ListRowsSkeleton,
  MoneyProfitSkeleton,
  SkeletonBar,
  SolutionsCardsSkeleton,
  TableRowsSkeleton
} from "../components/Skeletons";

function kpiStatus(actual: number, target: number, lowerIsBetter: boolean) {
  const ratio = lowerIsBetter ? target / Math.max(actual, 0.0001) : actual / Math.max(target, 0.0001);
  if (ratio >= 0.95) return { label: "On track", cls: "bg-[#E6F5ED] text-[#1E8A5C]", bar: "bg-[#1E8A5C]", pct: 100 };
  if (ratio >= 0.8) return { label: "Needs review", cls: "bg-[#FFF3E3] text-[#A85F00]", bar: "bg-[#F59626]", pct: Math.round(ratio * 100) };
  return { label: "Behind", cls: "bg-[#FCEBEB] text-[#C24444]", bar: "bg-[#C24444]", pct: Math.max(12, Math.round(ratio * 100)) };
}

// ---------- TEAMS & BUDGETS ----------
export function TeamsBudgetsPage({
  currency,
  dismissed,
  onDismiss,
  onToast
}: {
  currency: CurrencyCode;
  dismissed: Record<string, boolean>;
  onDismiss: (k: string) => void;
  onToast: (msg: string) => void;
}) {
  const cachedDepts = getCachedData<{ departments?: any[] }>("/api/departments");
  const [depts, setDepts] = useState<any[]>(() => cachedDepts?.departments || []);
  const [loading, setLoading] = useState(() => !cachedDepts);
  const [selectedId, setSelectedId] = useState("sales");
  const [expOpen, setExpOpen] = useState(false);
  const [projOpen, setProjOpen] = useState(false);
  const [kpiEdit, setKpiEdit] = useState<any>(null);

  const today = new Date().toISOString().slice(0, 10);
  const [expForm, setExpForm] = useState({ description: "", category: "Operations", amountMinor: 5000, entryDate: today });
  const [projForm, setProjForm] = useState({ name: "", description: "", ownerName: "", budgetMinor: 25000, dueDate: today, status: "In progress" });
  const [kpiVal, setKpiVal] = useState(0);

  const load = (force = false) => {
    if (!getCachedData("/api/departments") && !force) setLoading(true);
    cachedApi("/api/departments", {
      force,
      onUpdate: (r) => setDepts(r.departments || [])
    })
      .then((r) => setDepts(r.departments || []))
      .catch((e) => onToast(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(false); }, []);

  const current = depts.find((d) => d.id === selectedId) || depts[0];

  useBreadcrumbTrail(current ? [{ label: current.name }] : []);

  async function saveExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!current) return;
    try {
      await api(`/api/departments/${current.id}/expenses`, { method: "POST", body: JSON.stringify({ ...expForm, amountMinor: Number(expForm.amountMinor) }) });
      onToast("Department expense recorded.");
      setExpOpen(false);
      setExpForm({ description: "", category: "Operations", amountMinor: 5000, entryDate: today });
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    if (!current) return;
    try {
      await api("/api/projects", { method: "POST", body: JSON.stringify({ ...projForm, departmentId: current.id, budgetMinor: Number(projForm.budgetMinor) }) });
      onToast("Project added & synced with CMP.");
      setProjOpen(false);
      setProjForm({ name: "", description: "", ownerName: "", budgetMinor: 25000, dueDate: today, status: "In progress" });
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function saveKpi(e: React.FormEvent) {
    e.preventDefault();
    if (!current || !kpiEdit) return;
    try {
      await api(`/api/departments/${current.id}/kpis/${kpiEdit.index}`, { method: "PATCH", body: JSON.stringify({ actualValue: Number(kpiVal) }) });
      onToast("KPI updated & logged.");
      setKpiEdit(null);
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function updateProjStatus(id: string, status: string) {
    try {
      await api(`/api/projects/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      onToast("Project status updated.");
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function updateOrderStatus(id: string, status: string) {
    try {
      await api(`/api/executive-orders/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      onToast("Instruction status updated.");
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E3E0DB] pb-4">
        <div>
          <h1 className="nc-page-title">Teams &amp; Budgets</h1>
          <p className="nc-text-sm mt-1 text-[#55514F]">All 7 departments, budget burn, direction-aware KPIs, projects, and executive instructions.</p>
        </div>
        <button type="button" onClick={() => setProjOpen(true)} className="nc-neu-accent nc-btn-press nc-text-xs min-h-11 rounded-xl px-4 font-semibold text-[#1E1B1C]">
          + Add project
        </button>
      </div>

      {!dismissed.departments && (
        <PlainWordsCallout
          text="Click any department row in the matrix below to manage its expenses, projects, KPIs, and owner instructions. Lower-is-better metrics (like Open Issues) automatically invert progress bars."
          onDismiss={() => onDismiss("departments")}
        />
      )}

      {/* 7-Department Matrix */}
      <div className="nc-neu-card nc-card-pad rounded-2xl">
        <div className="nc-neu-table-wrap">
          <table className="nc-neu-table nc-text-sm">
            <thead>
              <tr><th>Department</th><th className="text-right">Budget</th><th className="text-right">Spent</th><th>Utilization</th><th className="text-right">Projects</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <TableRowsSkeleton
                  rows={7}
                  columns={[
                    { width: "w-32", subWidth: "w-56" },
                    { width: "w-24", align: "right" },
                    { width: "w-24", align: "right" },
                    { width: "w-28" },
                    { width: "w-10", align: "right" }
                  ]}
                />
              ) : depts.map((d) => {
                const pct = d.budgetMinor > 0 ? Math.min(100, Math.round((d.spentMinor / d.budgetMinor) * 100)) : 0;
                const active = current?.id === d.id;
                return (
                  <tr key={d.id} onClick={() => setSelectedId(d.id)} className={`cursor-pointer ${active ? "bg-[#FFF3E3]/70" : ""}`}>
                    <td className="font-medium">
                      <span className={active ? "font-semibold text-[#9E5700]" : ""}>{d.name}</span>
                      <div className="nc-text-xs text-[#6B6C6E]">{d.summary}</div>
                    </td>
                    <td className="font-mono-num whitespace-nowrap text-right">{formatMoney(d.budgetMinor, currency)}</td>
                    <td className="font-mono-num whitespace-nowrap text-right">{formatMoney(d.spentMinor, currency)}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="nc-neu-inset h-2 w-24 overflow-hidden rounded-full"><div className={`h-full ${pct >= 100 ? "bg-[#C24444]" : "bg-[#F59626]"}`} style={{ width: `${pct}%` }} /></div>
                        <span className="font-mono-num nc-text-xs">{pct}%</span>
                      </div>
                    </td>
                    <td className="font-mono-num text-right">{d.projectCount}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {loading ? (
        <DepartmentDetailSkeleton />
      ) : current && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="nc-neu-card nc-card-pad space-y-4 rounded-2xl xl:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="nc-card-title">{current.name} · Budget &amp; Spending</h2>
              <button type="button" onClick={() => setExpOpen(true)} className="nc-neu-btn nc-text-xs min-h-10 rounded-xl px-3 font-medium">+ Record expense</button>
            </div>
            <div className="grid grid-cols-1 gap-3 min-[440px]:grid-cols-3">
              <div className="nc-neu-inset rounded-xl p-3"><div className="nc-text-xs text-[#6B6C6E]">Budget</div><div className="font-mono-num nc-text-sm font-semibold">{formatMoney(current.budgetMinor, currency)}</div></div>
              <div className="nc-neu-inset rounded-xl p-3"><div className="nc-text-xs text-[#6B6C6E]">Spent</div><div className="font-mono-num nc-text-sm font-semibold">{formatMoney(current.spentMinor, currency)}</div></div>
              <div className="nc-neu-inset rounded-xl p-3"><div className="nc-text-xs text-[#6B6C6E]">Remaining</div><div className="font-mono-num nc-text-sm font-semibold">{formatMoney(current.remainingMinor, currency)}</div></div>
            </div>

            <div className="nc-text-sm divide-y divide-[#E3E0DB]">
              {current.expenses.map((ex: any) => (
                <div key={ex.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div><div className="font-medium">{ex.description}</div><div className="nc-text-xs text-[#6B6C6E]">{formatDate(ex.entry_date)} · {ex.category}</div></div>
                  <span className="font-mono-num font-medium">{formatMoney(ex.amount_minor, currency)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="nc-neu-card nc-card-pad space-y-4 rounded-2xl xl:col-span-6">
            <h2 className="nc-card-title">KPIs (direction-aware)</h2>
            <div className="space-y-3">
              {current.kpis.map((k: any) => {
                const st = kpiStatus(k.actual, k.target, k.lowerIsBetter);
                return (
                  <div key={k.index} className="rounded-lg border border-[#E3E0DB] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[13.5px] font-medium">{k.label}</div>
                        <div className="font-mono-num text-[12px] text-[#6B6C6E]">
                          Actual: <strong className="text-[#1E1B1C]">{k.actual}</strong> · Goal: {k.lowerIsBetter ? "at most " : ""}{k.target}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-md px-2 py-0.5 text-[11.5px] font-medium ${st.cls}`}>{st.label}</span>
                        <button type="button" onClick={() => { setKpiEdit(k); setKpiVal(k.actual); }} className="min-h-9 rounded-lg border border-[#E3E0DB] px-2.5 text-[12px] font-medium hover:bg-[#EFECE7]">Update</button>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE7]">
                      <div className={`h-full ${st.bar}`} style={{ width: `${Math.min(100, st.pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#E3E0DB] pt-4">
              <h3 className="text-[14.5px] font-semibold">Projects ({current.projects.length}) &amp; Owner Instructions ({current.instructions.length})</h3>
              <div className="mt-2 space-y-2">
                {current.projects.map((p: any) => (
                  <div key={p.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#F7F5F2] p-3 text-[13px]">
                    <div><div className="font-medium">{p.name}</div><div className="text-[12px] text-[#6B6C6E]">{p.owner_name || "Unassigned"} · Due {p.due_date || "—"}</div></div>
                    <select aria-label="Project status" value={p.status} onChange={(e) => updateProjStatus(p.id, e.target.value)} className="min-h-9 rounded-lg border border-[#D9D5D0] bg-white px-2 text-[12px]">
                      {["Planned", "In progress", "Needs attention", "Delayed", "Done"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
                {current.instructions.map((o: any) => (
                  <div key={o.id} className="flex items-center justify-between gap-2 rounded-lg border border-[#F59626]/40 bg-[#FFF3E3]/50 p-3 text-[13px]">
                    <div><div className="font-medium">{o.title}</div><div className="text-[12px] text-[#55514F]">{o.directive}</div></div>
                    <select aria-label="Instruction status" value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value)} className="min-h-9 rounded-lg border border-[#D9D5D0] bg-white px-2 text-[12px]">
                      {["Sent", "In progress", "Stuck", "Done"].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <ModalDialog open={expOpen} onOpenChange={setExpOpen} title={`Record expense · ${current?.name || ""}`}>
        <form onSubmit={saveExpense} className="space-y-4">
          <div><label htmlFor="ex-desc" className="nc-text-xs mb-1 block font-medium">Description</label><input id="ex-desc" required value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} placeholder="Packaging boxes" className="nc-neu-input nc-body min-h-11 w-full rounded-lg px-3" /></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label htmlFor="ex-amt" className="nc-text-xs mb-1 block font-medium">Amount (BDT)</label><input id="ex-amt" type="number" min="1" required value={expForm.amountMinor} onChange={(e) => setExpForm({ ...expForm, amountMinor: Number(e.target.value) })} className="nc-neu-input nc-body min-h-11 w-full rounded-lg px-3" /></div>
            <div><label htmlFor="ex-dt" className="nc-text-xs mb-1 block font-medium">Date</label><input id="ex-dt" type="date" required value={expForm.entryDate} onChange={(e) => setExpForm({ ...expForm, entryDate: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-lg px-3" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setExpOpen(false)} className="nc-neu-btn nc-text-xs min-h-11 rounded-lg px-4">Cancel</button>
            <button type="submit" className="nc-neu-accent nc-text-xs min-h-11 rounded-lg px-5 font-semibold text-[#1E1B1C]">Save expense</button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog open={projOpen} onOpenChange={setProjOpen} title={`Add project · ${current?.name || ""}`}>
        <form onSubmit={saveProject} className="space-y-4">
          <div><label htmlFor="pj-name" className="nc-text-xs mb-1 block font-medium">Project name</label><input id="pj-name" required value={projForm.name} onChange={(e) => setProjForm({ ...projForm, name: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-lg px-3" /></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label htmlFor="pj-own" className="nc-text-xs mb-1 block font-medium">Owner</label><input id="pj-own" value={projForm.ownerName} onChange={(e) => setProjForm({ ...projForm, ownerName: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-lg px-3" /></div>
            <div><label htmlFor="pj-due" className="nc-text-xs mb-1 block font-medium">Due date</label><input id="pj-due" type="date" value={projForm.dueDate} onChange={(e) => setProjForm({ ...projForm, dueDate: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-lg px-3" /></div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setProjOpen(false)} className="nc-neu-btn nc-text-xs min-h-11 rounded-lg px-4">Cancel</button>
            <button type="submit" className="nc-neu-accent nc-text-xs min-h-11 rounded-lg px-5 font-semibold text-[#1E1B1C]">Add project</button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog open={Boolean(kpiEdit)} onOpenChange={(o) => !o && setKpiEdit(null)} title={`Update KPI: ${kpiEdit?.label || ""}`}>
        <form onSubmit={saveKpi} className="space-y-4">
          <div><label htmlFor="kp-v" className="mb-1 block text-[13px] font-medium">Current value</label><input id="kp-v" type="number" step="any" required value={kpiVal} onChange={(e) => setKpiVal(Number(e.target.value))} className="min-h-11 w-full rounded-lg border border-[#D9D5D0] px-3" /></div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setKpiEdit(null)} className="min-h-11 rounded-lg border border-[#D9D5D0] px-4">Cancel</button>
            <button type="submit" className="min-h-11 rounded-lg bg-[#F59626] px-5 font-semibold text-[#1E1B1C]">Save</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

// ---------- MONEY & PROFIT (Owner-only SQL Ledger) ----------
export function MoneyProfitPage({
  currency,
  onToast
}: {
  currency: CurrencyCode;
  onToast: (msg: string) => void;
}) {
  const [data, setData] = useState<any>(() => getCachedData("/api/finance/summary"));
  const [err, setErr] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ entryType: "expense", description: "", amountMinor: 5000, entryDate: today, departmentId: "operations", category: "Operations" });

  const load = (force = false) => {
    cachedApi("/api/finance/summary", {
      force,
      onUpdate: (r) => { setData(r); setErr(null); }
    })
      .then((r) => { setData(r); setErr(null); })
      .catch((e) => setErr(e.message));
  };
  useEffect(() => { load(false); }, []);

  async function saveTxn(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/finance/transactions", { method: "POST", body: JSON.stringify({ ...form, amountMinor: Number(form.amountMinor), departmentId: form.departmentId || null }) });
      onToast("Ledger entry recorded.");
      setForm({ entryType: "expense", description: "", amountMinor: 5000, entryDate: today, departmentId: "operations", category: "Operations" });
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  if (err) return <div className="rounded-xl border border-[#C24444]/30 bg-[#FCEBEB] p-6 text-[#C24444]">{err}</div>;
  if (!data) return <MoneyProfitSkeleton />;

  const totalDeptSpend = data.departmentSpend.reduce((s: number, d: any) => s + d.spentMinor, 0) || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E3E0DB] pb-4">
        <div>
          <h1 className="nc-page-title">Money &amp; Profit</h1>
          <p className="nc-text-sm mt-1 text-[#55514F]">Live SQL minor-unit ledger reconciled with settled invoices and storefront checkout.</p>
        </div>
        <button
          type="button"
          onClick={() => downloadCsv("/api/finance/export.csv", "ninecube-ledger.csv").catch((e) => onToast(e.message))}
          className="nc-neu-btn nc-text-xs inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 font-medium"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "0ms" }}><div className="nc-text-xs text-[#6B6C6E]">Settled revenue</div><div className="nc-kpi-value mt-1">{formatMoney(data.salesMinor, currency)}</div></div>
        <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "80ms" }}><div className="nc-text-xs text-[#6B6C6E]">Operating expenses</div><div className="nc-kpi-value mt-1">{formatMoney(data.expensesMinor, currency)}</div></div>
        <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "160ms" }}><div className="nc-text-xs text-[#6B6C6E]">Net profit ({data.marginPct.toFixed(1)}%)</div><div className={`nc-kpi-value mt-1 ${data.profitMinor >= 0 ? "text-[#1E8A5C]" : "text-[#C24444]"}`}>{formatMoney(data.profitMinor, currency)}</div></div>
        <div className="nc-neu-card nc-kpi-card nc-card-pad rounded-2xl" style={{ animationDelay: "240ms" }}><div className="nc-text-xs text-[#6B6C6E]">Receivables (unpaid)</div><div className="nc-kpi-value mt-1">{formatMoney(data.receivablesMinor, currency)}</div></div>
      </div>

      {/* 1 wide cashflow comparison + 1 ranked department spend list (replaces 7-color donut) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="nc-neu-card nc-card-pad rounded-2xl xl:col-span-7">
          <h2 className="nc-card-title">Ranked spend by department</h2>
          <div className="mt-4 space-y-3.5 sm:space-y-3">
            {[...data.departmentSpend].sort((a, b) => b.spentMinor - a.spentMinor).map((d) => {
              const share = Math.round((d.spentMinor / totalDeptSpend) * 100);
              return (
                <div key={d.id} className="nc-text-sm flex flex-col gap-1 sm:grid sm:grid-cols-12 sm:items-center sm:gap-3">
                  <span className="truncate font-medium sm:col-span-4">{d.name}</span>
                  <div className="nc-neu-inset h-2.5 overflow-hidden rounded-full sm:col-span-5"><div className="h-full bg-[#F59626]" style={{ width: `${share}%` }} /></div>
                  <span className="font-mono-num sm:col-span-3 sm:text-right">{formatMoney(d.spentMinor, currency)}</span>
                </div>
              );
            })}
          </div>
        </div>

        <form onSubmit={saveTxn} className="nc-neu-card nc-card-pad space-y-3 rounded-2xl xl:col-span-5">
          <h2 className="nc-card-title">Record ledger entry</h2>
          <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
            <div><label htmlFor="tx-t" className="nc-text-xs mb-1 block font-medium">Type</label><select id="tx-t" value={form.entryType} onChange={(e) => setForm({ ...form, entryType: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-2.5"><option value="expense">Expense</option><option value="income">Income</option></select></div>
            <div><label htmlFor="tx-d" className="nc-text-xs mb-1 block font-medium">Department</label><select id="tx-d" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-2.5">{data.departmentSpend.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
          </div>
          <div><label htmlFor="tx-desc" className="nc-text-xs mb-1 block font-medium">Description</label><input id="tx-desc" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Courier settlement / supplies" className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3" /></div>
          <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
            <div><label htmlFor="tx-a" className="nc-text-xs mb-1 block font-medium">Amount (BDT)</label><input id="tx-a" type="number" min="1" required value={form.amountMinor} onChange={(e) => setForm({ ...form, amountMinor: Number(e.target.value) })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3" /></div>
            <div><label htmlFor="tx-dt" className="nc-text-xs mb-1 block font-medium">Date</label><input id="tx-dt" type="date" required value={form.entryDate} onChange={(e) => setForm({ ...form, entryDate: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3" /></div>
          </div>
          <button type="submit" className="nc-neu-accent nc-btn-press nc-text-sm min-h-11 w-full rounded-xl font-semibold text-[#1E1B1C]">Save to SQL ledger</button>
        </form>
      </div>

      <div className="nc-neu-card nc-card-pad rounded-2xl">
        <h2 className="nc-card-title">Recent ledger entries</h2>
        <div className="nc-neu-table-wrap mt-3">
          <table className="nc-neu-table nc-text-sm">
            <thead><tr><th>Date</th><th>Description</th><th>Type</th><th className="text-right">Amount</th></tr></thead>
            <tbody>
              {data.entries.map((e: any) => (
                <tr key={e.id}>
                  <td className="font-mono-num nc-text-xs whitespace-nowrap text-[#55514F]">{formatDate(e.entry_date)}</td>
                  <td>{e.description}</td>
                  <td><span className={`rounded-md px-2 py-0.5 text-[12px] font-medium ${e.entry_type === "income" ? "bg-[#E6F5ED] text-[#1E8A5C]" : "bg-[#EFECE7] text-[#55514F]"}`}>{e.entry_type}</span></td>
                  <td className="font-mono-num whitespace-nowrap text-right font-medium">{formatMoney(e.amount_minor, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ---------- SOLUTIONS (8 SAAS + 14 CUSTOM + BUNDLES) ----------
export function SolutionsPage({ currency, onToast }: { currency: CurrencyCode; onToast: (msg: string) => void }) {
  const { saasModules: saas, scopedServices: custom, planTiers: bundles, loading } = useServiceConfiguration();
  const catalog = { saas, custom, bundles };
  const [tab, setTab] = useState<"saas" | "custom" | "bundles">("saas");
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [quoteNotes, setQuoteNotes] = useState("");

  useBreadcrumbTrail(
    [
      {
        label: tab === "saas" ? "Ready-made tools" : tab === "custom" ? "Done-for-you services" : "Bundled tiers",
        onClick: selected ? () => setSelected(null) : undefined
      },
      ...(selected ? [{ label: selected.name }] : [])
    ],
    () => {
      setTab("saas");
      setCat("all");
      setSelected(null);
    }
  );

  const items = tab === "saas" ? catalog.saas : catalog.custom;
  const filtered = items.filter((s) => (cat === "all" || s.cat === cat) && (!q.trim() || (s.name + " " + s.desc).toLowerCase().includes(q.toLowerCase())));

  async function selectPlan(s: any, plan?: any) {
    try {
      await api("/api/subscriptions", {
        method: "POST",
        body: JSON.stringify({ solutionId: s.id, solutionName: s.name, planName: plan ? plan.name : "Standard", priceMinor: plan ? plan.price : s.priceBDT || 0 })
      });
      onToast(`Saved ${s.name} to Billing & Subscriptions.`);
      setSelected(null);
    } catch (e: any) { onToast(e.message); }
  }

  async function sendQuote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    try {
      await api("/api/service-requests", { method: "POST", body: JSON.stringify({ serviceId: selected.id, serviceName: selected.name, notes: quoteNotes }) });
      onToast("Service request routed to NineCube CRM & logged.");
      setSelected(null);
      setQuoteNotes("");
    } catch (e: any) { onToast(e.message); }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E3E0DB] pb-4">
        <h1 className="nc-page-title">Find Tools &amp; Services</h1>
        <p className="nc-text-sm mt-1 text-[#55514F]">
          {catalog.saas.length} ready-made SaaS modules, {catalog.custom.length} done-for-you enablement services, and {catalog.bundles.length} bundled platform tiers.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="nc-neu-inset flex w-full flex-wrap gap-1.5 rounded-xl p-1.5 sm:w-fit">
          <button type="button" onClick={() => setTab("saas")} className={`nc-text-xs min-h-10 flex-1 rounded-lg px-3.5 font-medium sm:flex-initial ${tab === "saas" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>Ready-made tools ({catalog.saas.length})</button>
          <button type="button" onClick={() => setTab("custom")} className={`nc-text-xs min-h-10 flex-1 rounded-lg px-3.5 font-medium sm:flex-initial ${tab === "custom" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>Done-for-you services ({catalog.custom.length})</button>
          <button type="button" onClick={() => setTab("bundles")} className={`nc-text-xs min-h-10 flex-1 rounded-lg px-3.5 font-medium sm:flex-initial ${tab === "bundles" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"}`}>Bundled tiers ({catalog.bundles.length})</button>
        </div>
        {tab !== "bundles" && (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#6B6C6E]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools or services" className="nc-neu-input nc-text-sm min-h-11 w-full rounded-xl pl-9 pr-3" />
          </div>
        )}
      </div>

      {tab === "bundles" ? (
        loading ? (
          <SolutionsCardsSkeleton mode="bundles" />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {catalog.bundles.map((b) => (
              <div key={b.id} className="nc-neu-card nc-neu-card-hover nc-card-pad flex flex-col justify-between rounded-2xl">
                <div>
                  <h2 className="nc-card-title">{b.name}</h2>
                  <div className="nc-kpi-value mt-2">{formatMoney(b.monthlyMinorBDT, currency)}<span className="nc-text-xs font-sans font-normal text-[#6B6C6E]">/mo</span></div>
                  <p className="nc-text-sm mt-2 text-[#55514F]">{b.tagline}</p>
                  <p className="nc-text-xs mt-2 text-[#6B6C6E]">{b.limits}</p>
                  <ul className="nc-text-sm mt-3 space-y-1.5">{b.includes.map((x: string) => <li key={x} className="flex items-start gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E8A5C]" /><span>{x}</span></li>)}</ul>
                </div>
                <button type="button" onClick={() => selectPlan({ id: `bundle_${b.id}`, name: `${b.name} Bundle` }, { name: b.name, price: b.monthlyMinorBDT })} className="nc-text-xs mt-4 min-h-11 rounded-xl bg-[#1E1B1C] font-medium text-white hover:bg-[#322D2E]">Select {b.name}</button>
              </div>
            ))}
          </div>
        )
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {[["all", "All"], ["sell", "Selling"], ["stock", "Stock"], ["customers", "Customers"], ["money", "Money"], ["team", "Team"], ["grow", "Growing"]].map(([id, label]) => (
              <button key={id} type="button" onClick={() => setCat(id)} className={`nc-text-xs min-h-10 rounded-xl px-3.5 font-medium ${cat === id ? "bg-[#1E1B1C] text-white" : "nc-neu-btn text-[#55514F]"}`}>
                {label}
              </button>
            ))}
          </div>
          {loading ? (
            <SolutionsCardsSkeleton mode="cards" />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((s) => (
                <article key={s.id} className="nc-neu-card nc-neu-card-hover nc-card-pad flex flex-col justify-between rounded-2xl">
                  <div>
                    <div className="flex items-center justify-between"><span className="nc-text-xs text-[#6B6C6E]">{s.type || s.model}</span></div>
                    <h2 className="nc-card-title mt-1.5">{s.name}</h2>
                    <p className="nc-text-sm mt-1.5 text-[#55514F]">{s.desc}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#E3E0DB] pt-3">
                    <span className="font-mono-num nc-text-sm font-semibold">{s.priceBDT ? `${formatMoney(s.priceBDT, currency)}/mo` : s.price}</span>
                    <button type="button" onClick={() => setSelected(s)} className="nc-neu-accent nc-btn-press nc-text-xs min-h-10 rounded-xl px-3.5 font-semibold text-[#1E1B1C]">Details</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      <ModalDialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)} title={selected?.name || ""} description={selected?.desc}>
        {selected && (
          <div className="space-y-4">
            <ul className="space-y-1.5 text-[13.5px] text-[#55514F]">
              {selected.features?.map((f: string) => <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4 text-[#1E8A5C]" />{f}</li>)}
            </ul>
            {selected.priceBDT ? (
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => selectPlan(selected)} className="min-h-11 rounded-lg bg-[#F59626] px-5 font-semibold text-[#1E1B1C]">Save module choice</button>
              </div>
            ) : (
              <form onSubmit={sendQuote} className="space-y-3 border-t border-[#E3E0DB] pt-4">
                <label htmlFor="q-notes" className="block text-[13px] font-medium">Describe your scope or timeline</label>
                <textarea id="q-notes" required rows={3} value={quoteNotes} onChange={(e) => setQuoteNotes(e.target.value)} placeholder="Tell us what you need..." className="w-full rounded-lg border border-[#D9D5D0] p-3" />
                <div className="flex justify-end"><button type="submit" className="min-h-11 rounded-lg bg-[#F59626] px-5 font-semibold text-[#1E1B1C]">Submit quote request</button></div>
              </form>
            )}
          </div>
        )}
      </ModalDialog>
    </div>
  );
}

// ---------- MERCHANT CLUB ----------
export function MerchantClubPage({ user, currency, onToast }: { user: AuthUser; currency: CurrencyCode; onToast: (msg: string) => void }) {
  const cachedClub = getCachedData<{ application?: any; directory?: any[] }>("/api/club");
  const [app, setApp] = useState<any>(() => cachedClub?.application || null);
  const [directory, setDirectory] = useState<any[]>(() => cachedClub?.directory || []);
  const [loading, setLoading] = useState(() => !cachedClub);
  const [form, setForm] = useState(() => {
    const a = cachedClub?.application;
    if (a) {
      return {
        businessName: a.business_name,
        tradeRole: a.trade_role,
        marketFocus: a.market_focus,
        primaryInterest: a.primary_interest,
        annualVolume: a.annual_volume
      };
    }
    return {
      businessName: user.businessName,
      tradeRole: "Importer / Exporter",
      marketFocus: "South Asia & GCC",
      primaryInterest: "Cross-border sourcing & retail buyers",
      annualVolume: "$100k–$500k"
    };
  });

  const load = (force = false) => {
    if (!getCachedData("/api/club") && !force) setLoading(true);
    const applyClub = (r: any) => {
      setApp(r.application);
      setDirectory(r.directory || []);
      if (r.application) {
        setForm({
          businessName: r.application.business_name,
          tradeRole: r.application.trade_role,
          marketFocus: r.application.market_focus,
          primaryInterest: r.application.primary_interest,
          annualVolume: r.application.annual_volume
        });
      }
    };
    cachedApi("/api/club", { force, onUpdate: applyClub })
      .then(applyClub)
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(false); }, []);

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/club/apply", { method: "POST", body: JSON.stringify(form) });
      onToast("Merchant Club application persisted & logged.");
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function verifyDemo() {
    try {
      await api("/api/club/verify", { method: "POST" });
      onToast("Merchant Club status verified for testing.");
      load(true);
    } catch (e: any) { onToast(e.message); }
  }

  const isOwner = user.role === "Owner";

  return (
    <div className="space-y-6">
      <div className="nc-neu-card nc-card-pad rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="nc-page-title text-[#141213]">Merchant Club</h1>
            <p className="nc-text-sm mt-1 max-w-[60ch] text-[#54504E]">Verified B2B supplier, wholesaler, manufacturer, and cross-border trade network ({formatMoney(2500, currency)}/month*).</p>
          </div>
          <span className="nc-neu-inset nc-text-xs rounded-xl px-3.5 py-2 font-medium text-[#A85F00]">
            {loading ? <SkeletonBar className="h-4 w-28" /> : `Status: ${app ? app.status : "Not applied"}`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <form onSubmit={apply} className="nc-neu-card nc-card-pad space-y-3 rounded-2xl xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="nc-card-title">Membership intake</h2>
            {!isOwner && <span className="nc-text-xs text-[#706B68]">Owner-managed</span>}
          </div>
          <div><label htmlFor="mc-b" className="nc-text-xs mb-1 block font-medium">Business name</label><input id="mc-b" required disabled={!isOwner} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3 disabled:opacity-70" /></div>
          <div><label htmlFor="mc-r" className="nc-text-xs mb-1 block font-medium">Trade role</label><select id="mc-r" disabled={!isOwner} value={form.tradeRole} onChange={(e) => setForm({ ...form, tradeRole: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3 disabled:opacity-70"><option>Manufacturer</option><option>Supplier / Wholesaler</option><option>Distributor / Retailer</option><option>Importer / Exporter</option><option>Service Provider</option></select></div>
          <div><label htmlFor="mc-m" className="nc-text-xs mb-1 block font-medium">Target markets</label><input id="mc-m" required disabled={!isOwner} value={form.marketFocus} onChange={(e) => setForm({ ...form, marketFocus: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3 disabled:opacity-70" /></div>
          <div><label htmlFor="mc-i" className="nc-text-xs mb-1 block font-medium">Primary trade goal</label><input id="mc-i" required disabled={!isOwner} value={form.primaryInterest} onChange={(e) => setForm({ ...form, primaryInterest: e.target.value })} className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3 disabled:opacity-70" /></div>
          {isOwner ? (
            <div className="flex flex-wrap gap-2 pt-2">
              <button type="submit" className="nc-neu-accent nc-btn-press nc-text-sm min-h-11 flex-1 rounded-xl font-semibold text-[#1E1B1C]">{app ? "Update application" : "Submit application"}</button>
              {app && app.status !== "Verified Member" && (
                <button type="button" onClick={verifyDemo} className="nc-neu-btn nc-text-xs min-h-11 rounded-xl px-3 font-medium">Simulate verification</button>
              )}
            </div>
          ) : (
            <p className="nc-text-xs pt-2 text-[#706B68]">Ask the workspace Owner to submit or update your Merchant Club membership application.</p>
          )}
        </form>

        <div className="nc-neu-card nc-card-pad rounded-2xl xl:col-span-7">
          <h2 className="nc-card-title">Verified B2B member directory</h2>
          {loading ? (
            <div className="mt-3">
              <ListRowsSkeleton rows={4} withSub withAction />
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[#E3E0DB]">
              {directory.map((m) => (
                <div key={m.id} className="nc-text-sm flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold"><ShieldCheck className="h-4 w-4 text-[#1E8A5C]" /> {m.name}</div>
                    <div className="nc-text-xs text-[#55514F]">{m.role} · {m.category} · {m.country}</div>
                  </div>
                  <span className="nc-text-xs shrink-0 rounded-md bg-[#F7F5F2] px-2.5 py-1 text-[#55514F]">{m.market}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- ASK THE GUIDE (Persisted + Live Metrics + Role-Safe Actions) ----------
const GUIDE_QUICK_ACTIONS: { label: string; route: string; hint: string; icon: LucideIcon }[] = [
  { label: "Overview", route: "home", hint: "Checklist, alerts & live KPIs", icon: Compass },
  { label: "CMP cockpit", route: "cmp", hint: "Revenue, margin & alerts", icon: Gauge },
  { label: "Low stock", route: "store", hint: "SKUs below reorder", icon: PackageSearch },
  { label: "Invoices", route: "billing", hint: "Overdue & settlements", icon: Receipt },
  { label: "Support queue", route: "tickets", hint: "Tickets & first-reply SLA", icon: Ticket },
  { label: "Connectors", route: "connectors", hint: "Channels & HMAC webhooks", icon: Plug },
  { label: "Teams & budgets", route: "departments", hint: "Department budgets & KPIs", icon: Users },
  { label: "Money & profit", route: "finance", hint: "SQL margin view", icon: Wallet }
];

const GUIDE_CAPABILITIES: { label: string; route: string; icon: LucideIcon }[] = [
  { label: "Checklist, alerts and live KPIs", route: "home", icon: Compass },
  { label: "SKU balances, reorder alerts and orders", route: "store", icon: PackageSearch },
  { label: "Overdue invoices and settlement status", route: "billing", icon: Receipt },
  { label: "CMP revenue, margin and Needs Attention", route: "cmp", icon: Gauge },
  { label: "Channel sync & outgoing webhook deliveries", route: "connectors", icon: Plug },
  { label: "Support queue and first-reply SLA", route: "tickets", icon: Ticket }
];

export function AskGuidePage({
  user,
  onNavigate,
  onToast
}: {
  user: AuthUser;
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}) {
  const cachedChat = getCachedData<{ messages?: any[] }>("/api/guide/chat");
  const initialMessages = (() => {
    if (!cachedChat) return [];
    const list = (cachedChat.messages || []).map(normalizeGuideMessage).filter((m) => m.text);
    return list.length ? list : [workspaceWelcome(user.role, user.businessName || "your workspace")];
  })();

  const [messages, setMessages] = useState<GuideMsg[]>(() => initialMessages);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [loading, setLoading] = useState(() => !cachedChat);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const lastUserTextRef = useRef("");

  const tenantName = user.businessName || "your workspace";
  const prompts = guidePrompts(user.role);
  const quickActions = useMemo(
    () => GUIDE_QUICK_ACTIONS.filter((a) => canAccessWorkspaceRoute(user.role, a.route)),
    [user.role]
  );
  const capabilities = useMemo(
    () => GUIDE_CAPABILITIES.filter((c) => canAccessWorkspaceRoute(user.role, c.route)),
    [user.role]
  );
  const userInitials = (user.fullName || "You")
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function load(force = false) {
    if (!getCachedData("/api/guide/chat") && !force) setLoading(true);
    setError(null);
    const applyMessages = (r: { messages?: any[] }) => {
      const list = (r.messages || []).map(normalizeGuideMessage).filter((m) => m.text);
      setMessages(list.length ? list : [workspaceWelcome(user.role, tenantName)]);
    };
    try {
      const r = await cachedApi<{ messages: any[] }>("/api/guide/chat", {
        force,
        onUpdate: applyMessages
      });
      applyMessages(r);
    } catch (e: any) {
      setError(e?.message || "Could not load your conversation.");
      setMessages([workspaceWelcome(user.role, tenantName)]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.userId]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, busy, loading]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  async function ask(raw: string) {
    const text = raw.trim().slice(0, GUIDE_MAX_LENGTH);
    if (!text || busy || clearing) return;

    setInput("");
    setError(null);
    lastUserTextRef.current = text;
    setMessages((prev) => [...prev, { role: "user", text, createdAt: new Date().toISOString() }]);
    setBusy(true);

    try {
      const res = await api<{ reply: any }>("/api/guide/chat", {
        method: "POST",
        body: JSON.stringify({ text })
      });
      setMessages((prev) => [...prev, normalizeGuideMessage(res.reply)]);
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text:
            e?.message && !/request failed|failed to fetch|network/i.test(e.message)
              ? `I couldn't complete that check: ${e.message}`
              : "I couldn't reach the Guide service. Check your connection and try again.",
          actions: [{ label: "Retry", route: "retry" }],
          error: true,
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setBusy(false);
    }
  }

  async function clearConversation() {
    if (busy || loading || clearing) return;
    setError(null);
    setInput("");
    setMessages([workspaceWelcome(user.role, tenantName)]);
    onToast("Guide conversation cleared.");
    window.setTimeout(() => inputRef.current?.focus(), 0);
    setClearing(true);
    try {
      await api("/api/guide/chat", { method: "DELETE" });
    } catch {
      onToast("Cleared on screen, but the saved history could not be deleted.");
    } finally {
      setClearing(false);
    }
  }

  function handleAction(action: GuideAction) {
    if (action.route === "retry") {
      if (lastUserTextRef.current) void ask(lastUserTextRef.current);
      return;
    }
    if (canAccessWorkspaceRoute(user.role, action.route)) {
      onNavigate(action.route);
      return;
    }
    onToast("That action is not available for your role.");
  }

  const lastBotIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "bot") return i;
    }
    return -1;
  })();
  const lastBotSuggestions =
    lastBotIndex >= 0 ? messages[lastBotIndex].suggestions || [] : [];
  const showQuickPrompts = !loading && lastBotSuggestions.length === 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E3E0DB] pb-4">
        <div>
          <div className="nc-eyebrow flex items-center gap-1.5 text-[#A85F00]">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} /> Live workspace assistant
          </div>
          <h1 className="nc-page-title mt-1">Ask the Guide</h1>
          <p className="nc-text-sm mt-1 max-w-[72ch] text-[#55514F]">
            {user.role === "Owner"
              ? "Connected to live SQL revenue, stock ledger, orders, overdue invoices, outgoing webhooks, team budgets, and CMP alerts. Every answer is persisted, and actions are filtered to your Owner role."
              : user.role === "Inventory"
                ? "Connected to live SKU balances, reorder alerts, and fulfillment queues. Every answer is persisted, and actions are filtered to your Inventory role."
                : user.role === "Customer"
                  ? "Connected to your live orders, invoices, and support tickets. Every answer is persisted and scoped strictly to your Customer account."
                  : "Connected to live stock, orders, overdue invoices, team budgets, and support tickets. Every answer is persisted, and actions are filtered to your Staff role."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="nc-text-xs inline-flex items-center gap-1.5 rounded-lg border border-[#1E8A5C]/20 bg-[#E6F5ED] px-3 py-1.5 font-medium text-[#1E8A5C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1E8A5C]" />
            {user.role} · {tenantName}
          </span>
          <button
            type="button"
            onClick={clearConversation}
            disabled={busy || loading || clearing || messages.length <= 1}
            title="Clear conversation"
            className="nc-transition nc-text-xs inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#E3E0DB] bg-white px-3 font-medium text-[#55514F] hover:border-[#F59626] hover:text-[#1E1B1C] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Chat surface */}
        <section className="nc-neu-card flex h-[62dvh] min-h-[380px] flex-col overflow-hidden rounded-2xl bg-[#F8F5F0] font-sans sm:h-[68dvh] lg:col-span-8 lg:h-[min(680px,calc(100dvh-13rem))]">
          <div ref={scrollRef} aria-live="polite" className="nc-thin-scroll flex-1 space-y-3.5 overflow-y-auto p-4 sm:p-5">
            {loading && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-sans text-[12px] text-[#66605C]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#9E5700]" /> Loading your conversation…
                </div>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-16 animate-pulse rounded-xl border border-[#E0DCD4] bg-white"
                    style={{ width: i === 1 ? "70%" : "84%" }}
                  />
                ))}
              </div>
            )}

            {!loading && messages.length === 0 && (
              <div className="mx-auto max-w-[440px] rounded-2xl border border-[#E0DCD4] bg-white p-5 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4E4] text-[#9E5700]">
                  <Compass className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h2 className="font-display mt-3 text-[15px] font-semibold text-[#141213]">
                  Start with a live check
                </h2>
                <p className="mt-1 font-sans text-[12.5px] text-[#504C4A]">
                  {user.role === "Inventory"
                    ? "Ask about SKU balances, reorder points or the stock ledger."
                    : "Ask about stock, invoices, orders, outgoing webhooks or team budgets."}
                </p>
                <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
                  {prompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => void ask(p)}
                      className="nc-transition rounded-xl border border-[#ded7c8] bg-[#F8F5F0] px-2.5 py-1.5 font-sans text-[11px] font-medium text-[#504C4A] hover:border-[#f59e0b] hover:bg-[#FFF4E4] hover:text-[#141213]"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!loading &&
              messages.map((m, idx) => {
                const isLastBot = m.role === "bot" && idx === lastBotIndex;
                const actions = (m.actions || []).filter((a) =>
                  canAccessWorkspaceRoute(user.role, a.route)
                );
                return (
                  <React.Fragment key={m.id || `${m.role}-${idx}`}>
                    <div
                      className={`nc-stage-fade flex items-end gap-2 ${
                        m.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      {m.role === "bot" && (
                        <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#3f4038] bg-[#22231F]">
                          <CubeMark size={16} darkPanel />
                        </span>
                      )}
                      <div
                        className={`max-w-[84%] rounded-2xl px-4 py-3 font-sans text-[13.5px] ${
                          m.role === "user"
                            ? "rounded-br-md bg-[#22231F] text-[#F8F5F0] shadow-sm"
                            : m.error
                              ? "rounded-bl-md border border-[#C24444]/30 bg-[#FCEBEB] text-[#7A2323]"
                              : m.welcome
                                ? "rounded-bl-md border border-[#f59e0b]/40 bg-[#FFF8EF] text-[#141213]"
                                : "rounded-bl-md border border-[#E0DCD4] bg-white text-[#141213] shadow-[0_2px_10px_-4px_rgba(20,18,19,0.06)]"
                        }`}
                      >
                        {m.welcome && (
                          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#f59e0b]/25 pb-1.5">
                            <span className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E5700]">
                              <Sparkles className="h-3 w-3" /> {user.role} brief
                            </span>
                            <span className="font-mono-num text-[10px] font-medium text-[#66605C]">
                              Live
                            </span>
                          </div>
                        )}
                        <GuideMessageBody text={m.text} tone={m.error ? "error" : m.role} />

                        {actions.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2 border-t border-[#ECE7DE] pt-2.5">
                            {actions.map((a, aIdx) => (
                              <button
                                key={`${a.label}-${a.route}`}
                                type="button"
                                onClick={() => handleAction(a)}
                                className={`nc-transition inline-flex min-h-8 items-center gap-1.5 rounded-xl px-3 font-sans text-[11.5px] font-semibold ${
                                  aIdx === 0 && !m.error
                                    ? "nc-neu-accent text-[#141213]"
                                    : "border border-[#ded7c8] bg-[#F8F5F0] text-[#141213] hover:border-[#f59e0b] hover:bg-white"
                                }`}
                              >
                                <span>{a.label}</span>
                                <ArrowRight className="h-3 w-3" strokeWidth={2} />
                              </button>
                            ))}
                          </div>
                        )}

                        {m.createdAt && !m.welcome && (
                          <div
                            className={`font-mono-num mt-1.5 text-right text-[10px] ${
                              m.role === "user" ? "text-[#B5AEA7]" : "text-[#8E8780]"
                            }`}
                          >
                            {formatGuideTime(m.createdAt)}
                          </div>
                        )}
                      </div>
                      {m.role === "user" && (
                        <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#ded7c8] bg-[#EAE5DC] font-sans text-[10px] font-semibold text-[#141213]">
                          {userInitials}
                        </span>
                      )}
                    </div>

                    {isLastBot && !busy && m.suggestions && m.suggestions.length > 0 && (
                      <div className="ml-9 flex flex-wrap gap-1.5">
                        {m.suggestions.slice(0, 4).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => void ask(s)}
                            className="nc-transition rounded-xl border border-[#ded7c8] bg-white px-2.5 py-1.5 font-sans text-[11px] font-medium text-[#504C4A] hover:border-[#f59e0b] hover:bg-[#FFF4E4] hover:text-[#141213]"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </React.Fragment>
                );
              })}

            {busy && (
              <div className="flex items-end gap-2">
                <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#3f4038] bg-[#22231F]">
                  <CubeMark size={16} darkPanel />
                </span>
                <div className="rounded-2xl rounded-bl-md border border-[#E0DCD4] bg-white px-4 py-3">
                  <span className="flex items-center gap-1" aria-label="Guide is typing">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#9E5700]"
                        style={{ animationDelay: `${i * 140}ms`, animationDuration: "900ms" }}
                      />
                    ))}
                  </span>
                </div>
              </div>
            )}

            {error && !loading && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C24444]/25 bg-[#FCEBEB] px-3 py-2 font-sans text-[11.5px] text-[#7A2323]">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => void load()}
                  className="inline-flex min-h-7 items-center gap-1 rounded-lg bg-white px-2.5 font-semibold text-[#7A2323]"
                >
                  Retry <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>

          {/* Quick prompts — hidden when the latest reply already offers suggestions */}
          {showQuickPrompts && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#E0DCD4] bg-[#F2EEE6] px-3 py-2.5">
              {prompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => void ask(p)}
                  disabled={busy || clearing}
                  className="nc-transition rounded-xl border border-[#ded7c8] bg-white px-2.5 py-1.5 font-sans text-[11px] font-medium text-[#504C4A] hover:border-[#f59e0b] hover:bg-[#FFF4E4] hover:text-[#141213] disabled:opacity-50"
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void ask(input);
            }}
            className="border-t border-[#E0DCD4] bg-white p-3"
          >
            <div className="flex items-end gap-2 rounded-xl border border-[#CFC9BE] bg-[#FBF9F5] px-3 py-2 transition-colors focus-within:border-[#f59e0b] focus-within:bg-white">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={GUIDE_MAX_LENGTH}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void ask(input);
                  }
                }}
                placeholder={
                  user.role === "Inventory"
                    ? "Ask about SKU balances or reorder points…"
                    : "Ask about stock, invoices, orders, webhooks or the CMP…"
                }
                aria-label="Ask the guide"
                className="max-h-28 min-h-[34px] flex-1 resize-none bg-transparent py-1 font-sans text-[13.5px] leading-relaxed text-[#141213] outline-none placeholder:text-[#8E8780]"
              />
              <button
                type="submit"
                disabled={busy || clearing || !input.trim()}
                aria-label="Send message"
                className="nc-neu-accent mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#141213] transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.9} />
                ) : (
                  <Send className="h-4 w-4" strokeWidth={1.9} />
                )}
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between px-1 font-sans text-[10.5px] text-[#6E6966]">
              <span className="flex items-center gap-1">
                <CornerDownLeft className="h-3 w-3" /> Enter to send · Shift+Enter for new line
              </span>
              <span className="font-mono-num">
                {input.length}/{GUIDE_MAX_LENGTH}
              </span>
            </div>
          </form>
        </section>

        {/* Context rail */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="nc-neu-card rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold">Quick actions</h2>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8E8780]">
                Role-safe
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {quickActions.map((a) => {
                const Icon = a.icon;
                return (
                  <button
                    key={a.route}
                    type="button"
                    onClick={() => onNavigate(a.route)}
                    className="nc-transition flex items-center gap-2.5 rounded-xl border border-[#E3E0DB] bg-white/70 px-3 py-2.5 text-left hover:border-[#F59626] hover:bg-white"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF3E3] text-[#A85F00]">
                      <Icon className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-medium text-[#1E1B1C]">{a.label}</span>
                      <span className="block truncate text-[11px] text-[#8E8780]">{a.hint}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#B5AEA7]" strokeWidth={1.8} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E3E0DB] bg-white/70 p-4">
            <h2 className="text-[13px] font-semibold">What the Guide can see</h2>
            <ul className="mt-3 space-y-2">
              {capabilities.map((c) => {
                const Icon = c.icon;
                return (
                  <li key={c.label} className="flex items-start gap-2 text-[12px] text-[#55514F]">
                    <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A85F00]" strokeWidth={1.7} />
                    {c.label}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-2xl bg-[#141112] p-4 text-[#F3EFEA]">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#F59626]">
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.8} /> Recordable by default
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[#B5AEA7]">
              Every question and reply is persisted to your tenant. Actions are filtered by role, and every
              operational change is written to the immutable audit log.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

// ---------- AUDIT LOGS (Owner-only Immutable Trail) ----------
export function AuditLogsPage({ user }: { user?: AuthUser }) {
  const cachedLogs = getCachedData<{ logs?: any[] }>("/api/audit-logs");
  const [logs, setLogs] = useState<any[]>(() => cachedLogs?.logs || []);
  const [loading, setLoading] = useState(() => !cachedLogs);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    if (!getCachedData("/api/audit-logs")) setLoading(true);
    cachedApi("/api/audit-logs", {
      ttlMs: 12_000,
      onUpdate: (r) => setLogs(r.logs || [])
    })
      .then((r) => setLogs(r.logs || []))
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (err) return <div className="rounded-xl border border-[#C24444]/30 bg-[#FCEBEB] p-6 text-[#C24444]">{err}</div>;

  const printedAt = new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-[#E3E0DB] pb-4">
        <div>
          <h1 className="nc-page-title">Immutable Audit Logs</h1>
          <p className="nc-text-sm mt-1 text-[#55514F]">Every operational change, stock lock, payment settlement, void, and RBAC login recorded with actor and timestamp.</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          disabled={loading}
          className="nc-neu-btn nc-transition nc-text-xs inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold text-[#141213] disabled:opacity-50"
        >
          <Printer className="h-4 w-4" />
          <span>Print Audit Report</span>
        </button>
      </div>

      <div className="print-only-sheet nc-neu-card nc-card-pad rounded-2xl">
        {/* Print-Only Corporate Audit Report Letterhead */}
        <div className="print-only-meta print-letterhead print-avoid-break">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[10pt] font-semibold uppercase tracking-[0.1em] text-[#555555]">
                NineCube Digital · Governance &amp; Compliance Record
              </div>
              <h1 className="mt-1 text-[16pt] font-semibold text-[#111111]">
                Immutable Audit Trail Report
              </h1>
              <div className="mt-1 text-[9.5pt] text-[#444444]">
                Organization: <strong>{user?.businessName || "Registered Tenant"}</strong>
              </div>
            </div>
            <div className="text-right text-[9pt] text-[#444444]">
              <div>Prepared by: <strong>{user?.role || "Owner"}</strong></div>
              <div>Generated: <span className="font-mono-num">{printedAt}</span></div>
              <div>Entries: <strong className="font-mono-num">{logs.length}</strong></div>
            </div>
          </div>
        </div>

        <div className="nc-neu-table-wrap">
          <table className="nc-neu-table nc-text-sm">
            <thead>
              <tr><th>Timestamp</th><th>Actor / Role</th><th>Action</th><th>Entity</th><th>Payload diff</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <TableRowsSkeleton
                  rows={7}
                  dense
                  columns={[
                    { width: "w-32" },
                    { width: "w-28" },
                    { width: "w-36" },
                    { width: "w-32" },
                    { width: "w-48" }
                  ]}
                />
              ) : logs.map((l) => (
                <tr key={l.id}>
                  <td className="font-mono-num nc-text-xs whitespace-nowrap text-[#6B6C6E]">{l.created_at}</td>
                  <td><span className="font-medium">{l.actor_role}</span> <span className="font-mono-num text-[11.5px] text-[#6B6C6E]">{l.actor_user_id}</span></td>
                  <td className="font-mono-num font-medium text-[#A85F00]">{l.action}</td>
                  <td className="font-mono-num nc-text-xs">{l.entity_type} · {l.entity_id}</td>
                  <td className="print-wrap font-mono-num max-w-[200px] truncate text-[11.5px] text-[#55514F] sm:max-w-[320px] xl:max-w-[440px]">{l.after_json || l.before_json || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Print-Only Certification Footer */}
        <div className="print-only-meta print-footer-note print-avoid-break">
          <div className="flex items-center justify-between gap-4">
            <span>Certified append-only operational ledger export · NineCube Digital</span>
            <span>Confidential — Internal Audit Use Only</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- HELP DESK TICKETS ----------
export function TicketsPage({ user, onToast }: { user: AuthUser; onToast: (msg: string) => void }) {
  const cachedTickets = getCachedData<{ tickets?: any[] }>("/api/tickets");
  const [tickets, setTickets] = useState<any[]>(() => cachedTickets?.tickets || []);
  const [loading, setLoading] = useState(() => !cachedTickets);
  const [subject, setSubject] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  const load = (force = false) => {
    if (!getCachedData("/api/tickets") && !force) setLoading(true);
    cachedApi("/api/tickets", {
      force,
      onUpdate: (r) => setTickets(r.tickets || [])
    })
      .then((r) => setTickets(r.tickets || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(false); }, []);

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/tickets", { method: "POST", body: JSON.stringify({ subject, orderNumber }) });
      onToast("Help Desk ticket opened.");
      setSubject(""); setOrderNumber(""); load(true);
    } catch (e: any) { onToast(e.message); }
  }

  async function setStatus(id: string, status: string) {
    await api(`/api/tickets/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    onToast("Ticket status updated.");
    load(true);
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E3E0DB] pb-4">
        <h1 className="nc-page-title">Customer Help Desk</h1>
        <p className="nc-text-sm mt-1 text-[#55514F]">Order-linked support requests and resolution queue.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={submitTicket} className="nc-neu-card nc-card-pad space-y-3 rounded-2xl lg:col-span-4">
          <h2 className="nc-card-title">Open support ticket</h2>
          <div><label htmlFor="tk-ord" className="nc-text-xs mb-1 block font-medium">Order number (optional)</label><input id="tk-ord" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="NC-1024" className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3" /></div>
          <div><label htmlFor="tk-sub" className="nc-text-xs mb-1 block font-medium">Subject</label><textarea id="tk-sub" required rows={3} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Describe issue..." className="nc-neu-input nc-body w-full rounded-xl p-3" /></div>
          <button type="submit" className="nc-neu-accent nc-btn-press nc-text-sm min-h-11 w-full rounded-xl font-semibold text-[#1E1B1C]">Submit ticket</button>
        </form>
        <div className="nc-neu-card nc-card-pad rounded-2xl lg:col-span-8">
          <h2 className="nc-card-title">Ticket queue</h2>
          {loading ? (
            <div className="mt-3">
              <ListRowsSkeleton rows={4} withSub withAction />
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[#E3E0DB]">
              {tickets.map((t) => (
                <div key={t.id} className="nc-text-sm flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="font-medium"><span className="font-mono-num text-[#A85F00]">{t.ticket_number}</span> · {t.subject}</div>
                    <div className="nc-text-xs text-[#6B6C6E]">{t.customer_name} {t.order_number ? `· Order ${t.order_number}` : ""}</div>
                  </div>
                  {["Owner", "Staff"].includes(user.role) ? (
                    <select aria-label="Ticket status" value={t.status} onChange={(e) => setStatus(t.id, e.target.value)} className="nc-neu-input nc-text-xs min-h-9 rounded-lg px-2">
                      <option>Open</option><option>In Progress</option><option>Resolved</option>
                    </select>
                  ) : (
                    <span className="nc-text-xs rounded-md bg-[#EFECE7] px-2.5 py-1">{t.status}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- ACTIVATION & ACCOUNT ----------
export function ActivationAccountPage({
  mode,
  user,
  activation,
  onUpdateActivation,
  onToast
}: {
  mode: "activation" | "account";
  user: AuthUser;
  activation: Record<string, boolean>;
  onUpdateActivation: (next: Record<string, boolean>) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const steps = [
    ["business", "Verify business & role profile"],
    ["solution", "Review SaaS & enablement solutions"],
    ["setup", "Verify SKUs, team budgets & invoice defaults"],
    ["confirm", "Confirm production readiness sign-off"]
  ];

  if (mode === "activation") {
    return (
      <div className="space-y-6">
        <div className="border-b border-[#E3E0DB] pb-4">
          <h1 className="nc-page-title">Getting Started Checklist</h1>
          <p className="nc-text-sm mt-1 text-[#55514F]">Persisted per tenant in SQLite/PostgreSQL.</p>
        </div>
        <div className="nc-neu-card nc-card-pad divide-y divide-[#E3E0DB] rounded-2xl">
          {steps.map(([key, label]) => (
            <label key={key} className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-3">
              <span className="nc-body font-medium">{label}</span>
              <input
                type="checkbox"
                checked={Boolean(activation[key])}
                onChange={async (e) => {
                  await onUpdateActivation({ ...activation, [key]: e.target.checked });
                  onToast("Checklist updated.");
                }}
                className="h-6 w-6 shrink-0 accent-[#F59626]"
              />
            </label>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E3E0DB] pb-4">
        <h1 className="nc-page-title">My Account &amp; RBAC Identity</h1>
        <p className="nc-text-sm mt-1 text-[#55514F]">Active session and tenant boundaries.</p>
      </div>
      <div className="nc-neu-card nc-card-pad grid grid-cols-1 gap-4 rounded-2xl sm:grid-cols-2 lg:grid-cols-3">
        <div><div className="nc-text-xs text-[#6B6C6E]">Full name</div><div className="nc-body font-medium">{user.fullName}</div></div>
        <div><div className="nc-text-xs text-[#6B6C6E]">Email</div><div className="font-mono-num nc-body break-all">{user.email}</div></div>
        <div><div className="nc-text-xs text-[#6B6C6E]">Phone</div><div className="font-mono-num nc-body">{user.phone || "—"}</div></div>
        <div><div className="nc-text-xs text-[#6B6C6E]">Business tenant</div><div className="nc-body font-medium">{user.businessName} ({user.slug})</div></div>
        <div><div className="nc-text-xs text-[#6B6C6E]">Business type</div><div className="nc-body font-medium">{user.businessType || "—"}</div></div>
        <div><div className="nc-text-xs text-[#6B6C6E]">Current business stage</div><div className="nc-body font-medium">{user.stage || "—"}</div></div>
        <div><div className="nc-text-xs text-[#6B6C6E]">Assigned RBAC role</div><div className="nc-body font-semibold text-[#A85F00]">{user.role}</div></div>
        <div>
          <div className="nc-text-xs text-[#6B6C6E]">Platform scope</div>
          <div className="mt-0.5">
            {user.isPlatformAdmin ? (
              <span className="inline-flex items-center rounded-full border border-[#ABEFC6] bg-[#ECFDF3] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#067647]">
                Platform Admin (NineCube HQ)
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-[#E3E0DB] bg-[#FAF8F5] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#475467]">
                Merchant Tenant Workspace
              </span>
            )}
          </div>
        </div>
        <div><div className="nc-text-xs text-[#6B6C6E]">Account status</div><div className="nc-body font-medium">{user.storeStatus || "Live"}</div></div>
      </div>
    </div>
  );
}
