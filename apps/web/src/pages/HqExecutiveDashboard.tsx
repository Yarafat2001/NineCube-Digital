import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  Star,
  TrendingUp,
  Users
} from "lucide-react";
import { api, CurrencyCode, formatDate, formatMoney } from "../lib/api";

export function HqExecutiveDashboard({
  currency,
  onNavigate,
  onToast
}: {
  currency: CurrencyCode;
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyingId, setReplyingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api("/api/admin/dashboard");
      setData(res);
    } catch (e: any) {
      onToast(e.message || "Could not load HQ dashboard.");
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const onDomain = (ev: Event) => {
      const t = String((ev as CustomEvent)?.detail?.eventType || "");
      if (t.startsWith("subscription.") || t.startsWith("invoice.") || t.startsWith("auth.") || t.startsWith("ticket.")) {
        void load();
      }
    };
    window.addEventListener("nc:domain-event", onDomain);
    return () => window.removeEventListener("nc:domain-event", onDomain);
  }, [load]);

  async function submitReply(reviewId: string) {
    const text = (replyDrafts[reviewId] || "").trim();
    if (text.length < 2) return;
    setReplyingId(reviewId);
    try {
      await api(`/api/admin/reviews/${reviewId}/reply`, {
        method: "PATCH",
        body: JSON.stringify({ hqReply: text })
      });
      onToast("HQ reply saved.");
      setReplyDrafts((prev) => ({ ...prev, [reviewId]: "" }));
      await load();
    } catch (e: any) {
      onToast(e.message);
    } finally {
      setReplyingId(null);
    }
  }

  if (loading && !data) {
    return <div className="py-16 text-center text-[13px] text-[#6B6C6E]">Loading NineCube HQ Executive Summary...</div>;
  }

  const rev = data?.revenue || {};
  const m = data?.merchants || {};
  const s = data?.subscriptions || {};
  const f = data?.funnel || {};
  const r = data?.reviews || {};
  const tk = data?.tickets || {};
  const sh = data?.systemHealth || {};

  const kpiCardCls =
    "nc-neu-card nc-card-pad rounded-2xl border border-transparent transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#F59626]/50 hover:shadow-[0_10px_24px_-6px_rgba(30,27,28,0.12)] active:translate-y-0 active:scale-[0.99]";
  const sectionCardCls =
    "nc-neu-card nc-card-pad rounded-2xl space-y-3 border border-transparent transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#E6DDD0] hover:shadow-[0_10px_26px_-8px_rgba(30,27,28,0.10)]";
  const miniTileCls =
    "rounded-xl border border-[#E3E0DB] bg-[#FAF8F5] p-2.5 transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-[#F59626]/60 hover:bg-white hover:shadow-[0_4px_12px_-2px_rgba(30,27,28,0.08)] active:translate-y-0 active:scale-[0.98]";

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col justify-between gap-3 border-b border-[#E3E0DB] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="nc-page-title">NineCube HQ Executive Summary</h1>
          <p className="nc-text-sm mt-1 text-[#55514F]">
            Real-time revenue, paid/unpaid billing, trial &amp; renewal funnel, retention risk, merchant ratings, and support SLA.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate("hq-merchants")}
            className="nc-neu-accent nc-btn-press nc-text-xs min-h-10 rounded-xl px-4 font-semibold text-[#141112]"
          >
            Manage Merchants
          </button>
          <button
            type="button"
            onClick={load}
            className="nc-neu-btn nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 font-medium"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Live System Health Strip */}
      <div className="nc-neu-inset flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-[12px] text-[#55514F]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#067647]">
            <span className="h-2 w-2 rounded-full bg-[#12B76A]" />
            <Activity className="h-3.5 w-3.5" />
            System Live
          </span>
          <span>Database: <strong className="text-[#1E1B1C]">{sh.dbEngine || "—"}</strong></span>
          <span>
            Outbox:{" "}
            <strong className={sh.outboxFailed > 0 ? "text-[#B42318]" : "text-[#1E1B1C]"}>
              {sh.outboxPending || 0} pending · {sh.outboxFailed || 0} failed
            </strong>
          </span>
          <span>Processed events: <strong className="font-mono-num text-[#1E1B1C]">{sh.outboxProcessed || 0}</strong></span>
        </div>
        <span className="font-mono-num text-[11px] text-[#7D7975]">
          Uptime: {Math.floor((sh.uptimeSeconds || 0) / 60)}m {(sh.uptimeSeconds || 0) % 60}s
        </span>
      </div>

      {/* Revenue & Payment Status */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-[#6B6C6E]">
          <TrendingUp className="h-3.5 w-3.5 text-[#F59626]" />
          Revenue &amp; Payment Status
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className={kpiCardCls}>
            <div className="nc-text-xs text-[#6B6C6E]">Monthly Recurring (MRR)</div>
            <div className="nc-kpi-value mt-1.5 text-[#1E1B1C]">{formatMoney(rev.mrrMinor || 0, currency)}</div>
          </div>
          <div className={kpiCardCls}>
            <div className="nc-text-xs text-[#6B6C6E]">Annualized Run-Rate (ARR)</div>
            <div className="nc-kpi-value mt-1.5 text-[#1E1B1C]">{formatMoney(rev.arrMinor || 0, currency)}</div>
          </div>
          <div className={kpiCardCls}>
            <div className="nc-text-xs text-[#6B6C6E]">Collected (Settled)</div>
            <div className="nc-kpi-value mt-1.5 text-[#067647]">{formatMoney(rev.collectedMinor || 0, currency)}</div>
          </div>
          <div className={kpiCardCls}>
            <div className="nc-text-xs text-[#6B6C6E]">Unpaid Invoices ({s.unpaid || 0})</div>
            <div className="nc-kpi-value mt-1.5 text-[#B54708]">{formatMoney(rev.unpaidMinor || 0, currency)}</div>
          </div>
          <div className={kpiCardCls}>
            <div className="nc-text-xs text-[#6B6C6E]">Overdue Amount</div>
            <div className="nc-kpi-value mt-1.5 text-[#B42318]">{formatMoney(rev.overdueMinor || 0, currency)}</div>
          </div>
        </div>
      </section>

      {/* Merchant Lifecycle & Subscription Validity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={sectionCardCls}>
          <div className="flex items-center justify-between">
            <h2 className="nc-card-title flex items-center gap-2">
              <Users className="h-4 w-4 text-[#F59626]" />
              Registered Merchants ({m.total || 0})
            </h2>
            <button type="button" onClick={() => onNavigate("hq-merchants")} className="text-[12px] font-semibold text-[#A85F00] hover:underline">
              Open roster →
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-[12px]">
            {[
              ["Live", m.live || 0, "text-[#067647]"],
              ["Free Trial", m.trial || 0, "text-[#175CD3]"],
              ["Past Due", m.pastDue || 0, "text-[#B54708]"],
              ["Suspended", m.suspended || 0, "text-[#B42318]"],
              ["At Risk", m.atRisk || 0, "text-[#B54708]"],
              ["Churned", m.churned || 0, "text-[#6B6C6E]"],
              ["New (Month)", m.newThisMonth || 0, "text-[#1E1B1C]"],
              ["Trial→Paid", `${f.trialToPaidRate || 0}%`, "text-[#067647]"]
            ].map(([label, val, cls]) => (
              <div key={String(label)} className={miniTileCls}>
                <div className="text-[11px] text-[#6B6C6E]">{label}</div>
                <div className={`font-mono-num text-[17px] font-bold ${cls}`}>{val}</div>
              </div>
            ))}
          </div>
        </div>

        <div className={sectionCardCls}>
          <div className="flex items-center justify-between">
            <h2 className="nc-card-title flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#067647]" />
              Subscriptions &amp; Renewal Window
            </h2>
            <span className="font-mono-num text-[11.5px] text-[#6B6C6E]">{s.renewedCount || 0} renewed</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-[12px]">
            {[
              ["Active", s.active || 0, "text-[#067647]"],
              ["Paid Inv", s.paid || 0, "text-[#067647]"],
              ["Pending Pay", s.pendingPayment || 0, "text-[#175CD3]"],
              ["Cancelled", s.cancelled || 0, "text-[#6B6C6E]"],
              ["Due ≤ 7d", s.expiring7d || 0, "text-[#B42318]"],
              ["Due ≤ 14d", s.expiring14d || 0, "text-[#B54708]"],
              ["Due ≤ 30d", s.expiring30d || 0, "text-[#1E1B1C]"],
              ["Past Due", s.pastDue || 0, "text-[#B42318]"]
            ].map(([label, val, cls]) => (
              <div key={String(label)} className={miniTileCls}>
                <div className="text-[11px] text-[#6B6C6E]">{label}</div>
                <div className={`font-mono-num text-[17px] font-bold ${cls}`}>{val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lead Convince Funnel + Dynamic Ticket CRM Stats */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={sectionCardCls}>
          <div className="flex items-center justify-between">
            <h2 className="nc-card-title">Lead &amp; Convince Pipeline</h2>
            <button type="button" onClick={() => onNavigate("hq-inbox")} className="text-[12px] font-semibold text-[#A85F00] hover:underline">
              Open CRM inbox →
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 text-center">
            {[
              ["New", f.newLeads || 0],
              ["Contacted", f.contacted || 0],
              ["Demo", f.demo || 0],
              ["Proposal", f.proposal || 0],
              ["Won", f.won || 0],
              ["Lost", f.lost || 0]
            ].map(([stage, count]) => (
              <div key={String(stage)} className={miniTileCls}>
                <div className="text-[10.5px] text-[#6B6C6E]">{stage}</div>
                <div className="font-mono-num text-[16px] font-bold text-[#1E1B1C]">{count}</div>
              </div>
            ))}
          </div>
        </div>

        <div className={sectionCardCls}>
          <div className="flex items-center justify-between">
            <h2 className="nc-card-title flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#F59626]" />
              Support Ticket CRM &amp; SLA
            </h2>
            <span className="font-mono-num text-[11.5px] text-[#6B6C6E]">
              Avg resolve: {tk.avgResolutionHours || 0}h
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-[12px]">
            {[
              ["Open", tk.open || 0, "text-[#B54708]"],
              ["In Progress", tk.inProgress || 0, "text-[#175CD3]"],
              ["Resolved", tk.resolved || 0, "text-[#067647]"],
              ["Urgent Open", tk.urgent || 0, "text-[#B42318]"]
            ].map(([label, val, cls]) => (
              <div key={String(label)} className={miniTileCls}>
                <div className="text-[11px] text-[#6B6C6E]">{label}</div>
                <div className={`font-mono-num text-[17px] font-bold ${cls}`}>{val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Merchant Ratings & Reviews */}
      <div className="nc-neu-card nc-card-pad rounded-2xl space-y-4 border border-transparent transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#E6DDD0] hover:shadow-[0_10px_26px_-8px_rgba(30,27,28,0.10)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="nc-card-title flex items-center gap-2">
            <Star className="h-4 w-4 text-[#F59626]" />
            Merchant Ratings &amp; Reviews
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-[12px]">
            <span className="font-mono-num font-bold text-[#1E1B1C]">{r.avgRating || 0} / 5.0 ★ ({r.totalReviews || 0})</span>
            <span className="text-[#067647]">Positive: {r.positive || 0}</span>
            <span className="text-[#6B6C6E]">Neutral: {r.neutral || 0}</span>
            <span className="text-[#B42318]">Negative: {r.negative || 0}</span>
          </div>
        </div>

        {!r.latest?.length ? (
          <div className="rounded-xl border border-dashed border-[#D6D0C4] p-6 text-center text-[13px] text-[#6B6C6E]">
            No merchant ratings submitted yet. Registered Owners can submit 1–5 ★ feedback from their portal.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {r.latest.map((revItem: any) => (
              <div key={revItem.id} className="rounded-xl border border-[#E3E0DB] bg-[#FAF8F5] p-3.5 space-y-2 transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-[#F59626]/50 hover:bg-white hover:shadow-[0_6px_16px_-4px_rgba(30,27,28,0.08)]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[13px] text-[#1E1B1C]">{revItem.tenant_business_name || revItem.tenant_id}</div>
                    <div className="text-[11px] text-[#6B6C6E]">{formatDate(revItem.created_at)}{revItem.title ? ` · ${revItem.title}` : ""}</div>
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    revItem.sentiment === "negative"
                      ? "bg-[#FEF3F2] text-[#B42318]"
                      : revItem.sentiment === "positive"
                        ? "bg-[#ECFDF3] text-[#067647]"
                        : "bg-[#F2F4F7] text-[#475467]"
                  }`}>
                    {revItem.sentiment === "negative" && <AlertTriangle className="h-3 w-3" />}
                    {revItem.rating} ★
                  </span>
                </div>
                <p className="text-[12.5px] text-[#3E3B39]">{revItem.comment}</p>
                {revItem.hq_reply ? (
                  <div className="rounded-lg border border-[#F0DFC8] bg-[#FFFDF9] px-3 py-2 text-[11.5px] text-[#55514F]">
                    <strong className="text-[#1E1B1C]">HQ Reply:</strong> {revItem.hq_reply}
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      value={replyDrafts[revItem.id] || ""}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [revItem.id]: e.target.value }))}
                      placeholder="Write HQ response..."
                      className="nc-neu-input flex-1 rounded-lg px-2.5 py-1.5 text-[12px]"
                    />
                    <button
                      type="button"
                      disabled={replyingId === revItem.id}
                      onClick={() => submitReply(revItem.id)}
                      className="nc-neu-btn rounded-lg px-3 py-1.5 text-[11.5px] font-semibold"
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
