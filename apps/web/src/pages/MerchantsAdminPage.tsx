import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Blocks,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Inbox,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
  Tag,
  Users
} from "lucide-react";
import { api, AuthUser, CurrencyCode, downloadCsv, formatDate, formatMoney } from "../lib/api";
import { ModalDialog } from "../components/CubeMark";
import { useBreadcrumbTrail } from "../components/WorkspaceBreadcrumb";

const PLAN_TIERS = ["Starter", "Growth", "Professional", "Enterprise"] as const;
const STORE_STATUSES = ["Live", "Trial", "Past Due", "Suspended"] as const;
const REQUEST_STATUSES = ["Submitted", "In Review", "Walkthrough Scheduled", "Quoted", "Completed", "Declined", "Closed"] as const;
const PAYMENT_METHODS = ["bKash / Nagad", "SSLCommerz", "Bank transfer", "Card / Stripe"] as const;

const TIER_MONTHLY_BDT: Record<string, number> = {
  Starter: 5000,
  Growth: 12500,
  Professional: 24000,
  Enterprise: 48000
};

function healthBadge(health: string, days: number | null) {
  if (health === "expired") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#B42318] border border-[#FECDCA]">
        <AlertTriangle className="h-3 w-3" />
        {days !== null && days < 0 ? `Expired (${Math.abs(days)}d ago)` : "Action needed"}
      </span>
    );
  }
  if (health === "expiring_soon") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-semibold text-[#B54708] border border-[#FEDF89]">
        <RefreshCw className="h-3 w-3" />
        Expiring in {days}d
      </span>
    );
  }
  if (health === "pending") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#175CD3] border border-[#B2DDFF]">
        Pending payment
      </span>
    );
  }
  if (health === "cancelled") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#475467] border border-[#D0D5DD]">
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-semibold text-[#067647] border border-[#ABEFC6]">
      <CheckCircle2 className="h-3 w-3" />
      {days !== null ? `Active · ${days}d left` : "Active"}
    </span>
  );
}

function storeStatusBadge(status: string) {
  if (status === "Live") {
    return <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-semibold text-[#067647] border border-[#ABEFC6]">Live</span>;
  }
  if (status === "Trial") {
    return <span className="rounded-full bg-[#EFF8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#175CD3] border border-[#B2DDFF]">Trial</span>;
  }
  if (status === "Past Due") {
    return <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-semibold text-[#B54708] border border-[#FEDF89]">Past Due</span>;
  }
  return <span className="rounded-full bg-[#FEF3F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#B42318] border border-[#FECDCA]">{status}</span>;
}

export function MerchantsAdminPage({
  user,
  currency,
  forcedTab,
  onNavigate,
  onToast
}: {
  user: AuthUser;
  currency: CurrencyCode;
  forcedTab?: "admin" | "catalog" | "inbox" | "mine";
  onNavigate: (page: string) => void;
  onToast: (msg: string) => void;
}) {
  const isOwner = Boolean(user.isPlatformAdmin);
  const [tab, setTab] = useState<"admin" | "catalog" | "inbox" | "mine">(
    forcedTab || (isOwner ? "admin" : "mine")
  );

  useEffect(() => {
    if (forcedTab) {
      setTab(forcedTab);
    }
  }, [forcedTab]);

  // Platform HQ Catalog & Inbox state
  const [catalogData, setCatalogData] = useState<any>(null);
  const [catalogCat, setCatalogCat] = useState("all");
  const [catalogKind, setCatalogKind] = useState("all");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);
  const [selectedCatalogIds, setSelectedCatalogIds] = useState<string[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoDesc, setPromoDesc] = useState("");
  const [promoType, setPromoType] = useState<"percent" | "fixed">("percent");
  const [promoVal, setPromoVal] = useState("15");
  const [promoTier, setPromoTier] = useState("All");
  const [promoMaxUses, setPromoMaxUses] = useState("");
  const [promoExpiry, setPromoExpiry] = useState("");
  const [promoSaving, setPromoSaving] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isCreatingItem, setIsCreatingItem] = useState(false);
  const [editKind, setEditKind] = useState<"bundle" | "saas" | "custom">("saas");
  const [editCategory, setEditCategory] = useState("grow");
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPrice, setEditPrice] = useState<string>("");
  const [editPriceLabel, setEditPriceLabel] = useState<string>("");
  const [editFeaturesText, setEditFeaturesText] = useState<string>("");
  const [editActive, setEditActive] = useState<boolean>(true);
  const [editAdminNote, setEditAdminNote] = useState<string>("");
  const [catalogSaving, setCatalogSaving] = useState(false);

  const [inboxData, setInboxData] = useState<any>(null);
  const [outboxEvents, setOutboxEvents] = useState<any[]>([]);

  // My Subscriptions state
  const [myData, setMyData] = useState<any>(null);
  const [myLoading, setMyLoading] = useState(true);
  const [renewSub, setRenewSub] = useState<any>(null);
  const [renewPlanOnly, setRenewPlanOnly] = useState(false);
  const [subMonths, setSubMonths] = useState<1 | 3 | 12>(1);
  const [subMethod, setSubMethod] = useState<string>("SSLCommerz");
  const [subSaving, setSubSaving] = useState(false);

  // Admin Merchants state
  const [adminData, setAdminData] = useState<any>(null);
  const [adminLoading, setAdminLoading] = useState(isOwner);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [planFilter, setPlanFilter] = useState("All");

  // Manage Merchant modal state
  const [selectedMerchantId, setSelectedMerchantId] = useState<string | null>(null);
  const [merchantDetail, setMerchantDetail] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editPlan, setEditPlan] = useState<string>("Professional");
  const [editStatus, setEditStatus] = useState<string>("Live");
  const [editRenewsAt, setEditRenewsAt] = useState<string>("");
  const [editNotes, setEditNotes] = useState<string>("");
  const [adminMonths, setAdminMonths] = useState<1 | 3 | 12>(1);
  const [adminMethod, setAdminMethod] = useState<string>("Bank transfer");
  const [adminRenewMode, setAdminRenewMode] = useState<"activate_paid" | "issue_invoice">("activate_paid");
  const [adminSaving, setAdminSaving] = useState(false);

  useBreadcrumbTrail(
    [
      {
        label:
          tab === "admin"
            ? "Registered merchants"
            : tab === "catalog"
              ? "Service catalog & categories"
              : tab === "inbox"
                ? "Leads & tickets inbox"
                : "My services & renewals"
      }
    ],
    () => setTab(isOwner ? "admin" : "mine")
  );

  const loadHqData = useCallback(async () => {
    if (!isOwner) return;
    try {
      const [catRes, inbRes, outRes, prmRes] = await Promise.all([
        api(`/api/admin/catalog${showDeleted ? "?includeDeleted=true" : ""}`),
        api("/api/admin/inbox"),
        api("/api/admin/outbox"),
        api("/api/admin/promos")
      ]);
      setCatalogData(catRes);
      setInboxData(inbRes);
      setOutboxEvents(outRes.events || []);
      setPromos(prmRes.promos || []);
    } catch {
      // non-blocking secondary tabs
    }
  }, [isOwner, showDeleted]);

  const loadMySubscriptions = useCallback(async () => {
    setMyLoading(true);
    try {
      const res = await api("/api/subscriptions");
      setMyData(res);
    } catch (e: any) {
      onToast(e.message || "Could not load subscriptions.");
    } finally {
      setMyLoading(false);
    }
  }, [onToast]);

  const loadAdminMerchants = useCallback(async () => {
    if (!isOwner) return;
    setAdminLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "All") params.set("status", statusFilter);
      if (planFilter !== "All") params.set("plan", planFilter);
      const qs = params.toString();
      const res = await api(`/api/admin/merchants${qs ? `?${qs}` : ""}`);
      setAdminData(res);
    } catch (e: any) {
      onToast(e.message || "Could not load registered merchants.");
    } finally {
      setAdminLoading(false);
    }
  }, [isOwner, search, statusFilter, planFilter, onToast]);

  useEffect(() => {
    loadMySubscriptions();
  }, [loadMySubscriptions]);

  useEffect(() => {
    if (!isOwner) return;
    void loadHqData();
  }, [isOwner, loadHqData]);

  useEffect(() => {
    if (!isOwner) return;
    const t = setTimeout(() => {
      void loadAdminMerchants();
    }, 150);
    return () => clearTimeout(t);
  }, [isOwner, loadAdminMerchants]);

  // Real-time SSE auto-refresh when payments, renewals, or orders happen
  useEffect(() => {
    const onDomainEvent = (ev: Event) => {
      const eventType = String((ev as CustomEvent)?.detail?.eventType || "");
      if (
        eventType.startsWith("subscription.") ||
        eventType.startsWith("invoice.") ||
        eventType.startsWith("auth.")
      ) {
        void loadMySubscriptions();
        if (isOwner) void loadAdminMerchants();
      }
    };
    window.addEventListener("nc:domain-event", onDomainEvent);
    return () => window.removeEventListener("nc:domain-event", onDomainEvent);
  }, [isOwner, loadMySubscriptions, loadAdminMerchants]);

  async function copyPayLink(payToken: string) {
    const url = `${window.location.origin}/pay/i/${payToken}`;
    try {
      await navigator.clipboard.writeText(url);
      onToast("Payment link copied to clipboard.");
    } catch {
      onToast(url);
    }
  }

  async function openMerchantDetail(tenantId: string) {
    setSelectedMerchantId(tenantId);
    setDetailLoading(true);
    try {
      const res = await api(`/api/admin/merchants/${tenantId}`);
      setMerchantDetail(res);
      setEditPlan(res.merchant.planTier || "Professional");
      setEditStatus(res.merchant.storeStatus || "Live");
      setEditRenewsAt(res.merchant.renewsAt ? String(res.merchant.renewsAt).slice(0, 10) : "");
      setEditNotes(res.merchant.notes || "");
    } catch (e: any) {
      onToast(e.message || "Failed to load merchant details.");
      setSelectedMerchantId(null);
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleSaveMerchant() {
    if (!selectedMerchantId) return;
    setAdminSaving(true);
    try {
      await api(`/api/admin/merchants/${selectedMerchantId}`, {
        method: "PATCH",
        body: JSON.stringify({
          planTier: editPlan,
          storeStatus: editStatus,
          renewsAt: editRenewsAt ? new Date(`${editRenewsAt}T23:59:59.000Z`).toISOString() : null,
          notes: editNotes
        })
      });
      onToast("Merchant account updated.");
      await Promise.all([loadAdminMerchants(), loadMySubscriptions(), openMerchantDetail(selectedMerchantId)]);
    } catch (e: any) {
      onToast(e.message);
    } finally {
      setAdminSaving(false);
    }
  }

  async function handleAdminRenew() {
    if (!selectedMerchantId) return;
    setAdminSaving(true);
    try {
      const res = await api(`/api/admin/merchants/${selectedMerchantId}/renew`, {
        method: "POST",
        body: JSON.stringify({
          planTier: editPlan,
          months: adminMonths,
          preferredMethod: adminMethod,
          mode: adminRenewMode
        })
      });
      if (res.invoice?.payToken) {
        onToast(`Renewal invoice ${res.invoice.invoiceNumber} created with hosted pay link.`);
      } else {
        onToast(`Renewed ${editPlan} for ${adminMonths} month(s) and set Live.`);
      }
      await Promise.all([loadAdminMerchants(), loadMySubscriptions(), openMerchantDetail(selectedMerchantId)]);
    } catch (e: any) {
      onToast(e.message);
    } finally {
      setAdminSaving(false);
    }
  }

  async function handleSelfRenew(e: React.FormEvent) {
    e.preventDefault();
    if (!renewSub) return;
    setSubSaving(true);
    try {
      const endpoint = renewPlanOnly ? "/api/subscriptions/plan/renew" : `/api/subscriptions/${renewSub.id}/renew`;
      const res = await api(endpoint, {
        method: "POST",
        body: JSON.stringify({
          months: subMonths,
          preferredMethod: subMethod,
          generateInvoice: true
        })
      });
      if (res.invoice?.payToken) {
        onToast(`Renewal invoice ${res.invoice.invoiceNumber} ready. Open the pay link to settle.`);
      } else {
        onToast(`Renewed ${renewSub.solutionName} for ${subMonths} month(s).`);
      }
      setRenewSub(null);
      setRenewPlanOnly(false);
      await Promise.all([loadMySubscriptions(), isOwner ? loadAdminMerchants() : Promise.resolve()]);
    } catch (e: any) {
      onToast(e.message);
    } finally {
      setSubSaving(false);
    }
  }

  async function toggleAutoRenew(sub: any) {
    try {
      await api(`/api/subscriptions/${sub.id}`, {
        method: "PATCH",
        body: JSON.stringify({ autoRenew: !sub.autoRenew })
      });
      onToast(`Auto-renew ${!sub.autoRenew ? "enabled" : "paused"} for ${sub.solutionName}.`);
      await loadMySubscriptions();
    } catch (e: any) {
      onToast(e.message);
    }
  }

  async function toggleCancelSub(sub: any) {
    const nextStatus = sub.status === "Cancelled" ? "Active" : "Cancelled";
    try {
      await api(`/api/subscriptions/${sub.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus })
      });
      onToast(`${sub.solutionName} marked ${nextStatus}.`);
      await Promise.all([loadMySubscriptions(), isOwner ? loadAdminMerchants() : Promise.resolve()]);
    } catch (e: any) {
      onToast(e.message);
    }
  }

  async function updateRequestStatus(requestId: string, status: string) {
    try {
      await api(`/api/admin/service-requests/${requestId}`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      onToast(`Service request moved to '${status}'.`);
      await Promise.all([loadAdminMerchants(), loadMySubscriptions(), loadHqData()]);
    } catch (e: any) {
      onToast(e.message);
    }
  }

  async function updateTicketStatus(ticketId: string, status: string) {
    try {
      await api(`/api/admin/tickets/${ticketId}`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      onToast(`Ticket moved to '${status}'.`);
      await loadHqData();
    } catch (e: any) {
      onToast(e.message);
    }
  }

  function openCreateCatalogModal() {
    setIsCreatingItem(true);
    setEditingItem({ id: "__new__" });
    setEditKind("saas");
    setEditCategory("grow");
    setEditName("");
    setEditDesc("");
    setEditPrice("");
    setEditPriceLabel("");
    setEditFeaturesText("");
    setEditActive(true);
    setEditAdminNote("");
  }

  function openEditCatalogModal(item: any) {
    setIsCreatingItem(false);
    setEditingItem(item);
    setEditKind(item.kind || "saas");
    setEditCategory(item.category || "grow");
    setEditName(item.name || "");
    setEditDesc(item.description || "");
    setEditPrice(item.priceMinor !== null && item.priceMinor !== undefined ? String(item.priceMinor) : "");
    setEditPriceLabel(item.priceLabel || "");
    setEditFeaturesText(Array.isArray(item.features) ? item.features.join("\n") : "");
    setEditActive(Boolean(item.isActive));
    setEditAdminNote(item.adminNote || "");
  }

  async function saveCatalogItem(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    setCatalogSaving(true);
    const features = editFeaturesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const parsedPrice = editPrice.trim() === "" ? null : Number(editPrice);

    try {
      if (isCreatingItem) {
        await api("/api/admin/catalog", {
          method: "POST",
          body: JSON.stringify({
            itemKind: editKind,
            category: editKind === "bundle" ? "bundles" : editCategory,
            name: editName.trim(),
            description: editDesc.trim(),
            priceMinor: parsedPrice,
            priceLabel: editPriceLabel.trim(),
            features,
            isActive: editActive
          })
        });
        onToast(`Added '${editName.trim()}' to live catalog.`);
      } else {
        await api(`/api/admin/catalog/${editingItem.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            itemKind: editKind,
            category: editKind === "bundle" ? "bundles" : editCategory,
            name: editName.trim(),
            description: editDesc.trim(),
            priceMinor: parsedPrice,
            priceLabel: editPriceLabel.trim() || null,
            features,
            isActive: editActive,
            adminNote: editAdminNote
          })
        });
        onToast(`Updated '${editName.trim() || editingItem.name}'.`);
      }
      setEditingItem(null);
      setIsCreatingItem(false);
      await loadHqData();
    } catch (e: any) {
      onToast(e.message);
    } finally {
      setCatalogSaving(false);
    }
  }

  async function toggleCatalogActive(item: any) {
    try {
      await api(`/api/admin/catalog/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          itemKind: item.kind,
          isActive: !item.isActive
        })
      });
      onToast(`${item.name} ${!item.isActive ? "activated" : "paused"}.`);
      await loadHqData();
    } catch (e: any) {
      onToast(e.message);
    }
  }

  async function restoreCatalogItem(item: any) {
    try {
      await api(`/api/admin/catalog/${item.id}/restore`, { method: "POST" });
      onToast(`Restored '${item.name}' to live catalog.`);
      await loadHqData();
    } catch (e: any) {
      onToast(e.message);
    }
  }

  async function runBulkCatalogAction(action: "activate" | "pause" | "delete" | "restore") {
    if (!selectedCatalogIds.length) return;
    if (action === "delete" && !window.confirm(`Remove ${selectedCatalogIds.length} selected service(s)?`)) return;
    try {
      await api("/api/admin/catalog/bulk", {
        method: "POST",
        body: JSON.stringify({ action, itemIds: selectedCatalogIds })
      });
      onToast(`Bulk ${action} completed for ${selectedCatalogIds.length} item(s).`);
      setSelectedCatalogIds([]);
      await loadHqData();
    } catch (e: any) {
      onToast(e.message);
    }
  }

  async function createPromo(e: React.FormEvent) {
    e.preventDefault();
    setPromoSaving(true);
    try {
      await api("/api/admin/promos", {
        method: "POST",
        body: JSON.stringify({
          code: promoCode.trim().toUpperCase(),
          description: promoDesc.trim(),
          discountType: promoType,
          discountValue: Number(promoVal || 0),
          appliesToTier: promoTier,
          maxUses: promoMaxUses.trim() ? Number(promoMaxUses) : null,
          validUntil: promoExpiry ? new Date(`${promoExpiry}T23:59:59.000Z`).toISOString() : null,
          isActive: true
        })
      });
      onToast(`Promo code '${promoCode.trim().toUpperCase()}' created.`);
      setPromoModalOpen(false);
      setPromoCode("");
      setPromoDesc("");
      setPromoMaxUses("");
      setPromoExpiry("");
      await loadHqData();
    } catch (e: any) {
      onToast(e.message);
    } finally {
      setPromoSaving(false);
    }
  }

  async function togglePromo(p: any) {
    try {
      await api(`/api/admin/promos/${p.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !p.is_active })
      });
      await loadHqData();
    } catch (e: any) {
      onToast(e.message);
    }
  }

  async function deletePromo(p: any) {
    if (!window.confirm(`Delete promo code '${p.code}'?`)) return;
    try {
      await api(`/api/admin/promos/${p.id}`, { method: "DELETE" });
      onToast(`Deleted promo '${p.code}'.`);
      await loadHqData();
    } catch (e: any) {
      onToast(e.message);
    }
  }

  async function deleteCatalogItem(item: any) {
    if (!window.confirm(`Remove '${item.name}' from the live catalog? Historical subscriptions remain safe.`)) return;
    try {
      await api(`/api/admin/catalog/${item.id}`, { method: "DELETE" });
      onToast(`Removed '${item.name}' from catalog.`);
      await loadHqData();
    } catch (e: any) {
      onToast(e.message);
    }
  }

  async function retryOutboxEvent(eventId: string) {
    try {
      await api(`/api/admin/outbox/${eventId}/retry`, { method: "POST" });
      onToast("Outbox event queued for retry.");
      await Promise.all([loadHqData(), loadAdminMerchants()]);
    } catch (e: any) {
      onToast(e.message);
    }
  }

  const summary = adminData?.summary || {
    totalMerchants: 0,
    activeMerchants: 0,
    expiringSoon: 0,
    pastDue: 0,
    mrrMinor: 0,
    pendingRequests: 0
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col justify-between gap-3 border-b border-[#E3E0DB] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="nc-page-title">{isOwner ? "NineCube Admin Control" : "My Services & Renewals"}</h1>
          <p className="nc-text-sm mt-1 text-[#55514F]">
            {isOwner
              ? "Monitor every NineCube service category, registered merchant account, renewal, lead, ticket, and live outbox event."
              : "Manage your active NineCube plan, subscriptions, renewals, and custom service requests."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isOwner ? (
            tab === "catalog" ? (
              <button
                type="button"
                onClick={openCreateCatalogModal}
                className="nc-neu-accent nc-btn-press nc-text-xs min-h-10 rounded-xl px-4 font-semibold text-[#141112]"
              >
                + Add Service / Tier
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate("hq-catalog")}
                className="nc-neu-btn nc-text-xs min-h-10 rounded-xl px-3.5 font-medium text-[#1E1B1C]"
              >
                Manage catalog
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("solutions")}
              className="nc-neu-btn nc-text-xs min-h-10 rounded-xl px-3.5 font-medium text-[#1E1B1C]"
            >
              Browse plans &amp; modules
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              void loadMySubscriptions();
              if (isOwner) {
                void loadAdminMerchants();
                void loadHqData();
              }
            }}
            className="nc-neu-btn nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 font-medium text-[#1E1B1C]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Mode Tabs (hidden when HQ sidebar routes directly via forcedTab) */}
      {isOwner && !forcedTab && (
        <div className="nc-neu-inset flex w-full flex-wrap gap-1.5 rounded-xl p-1.5 sm:w-fit">
          <button
            type="button"
            onClick={() => setTab("admin")}
            className={`nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-lg px-4 font-semibold ${
              tab === "admin" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Registered merchants ({summary.totalMerchants})
          </button>
          <button
            type="button"
            onClick={() => setTab("catalog")}
            className={`nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-lg px-4 font-semibold ${
              tab === "catalog" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"
            }`}
          >
            <Blocks className="h-3.5 w-3.5" />
            Service catalog ({catalogData?.summary?.totalOfferings || 26})
          </button>
          <button
            type="button"
            onClick={() => setTab("inbox")}
            className={`nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-lg px-4 font-semibold ${
              tab === "inbox" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            Leads &amp; tickets ({(inboxData?.summary?.openRequests || 0) + (inboxData?.summary?.openTickets || 0)})
          </button>
          <button
            type="button"
            onClick={() => setTab("mine")}
            className={`nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-lg px-4 font-semibold ${
              tab === "mine" ? "nc-neu-card text-[#1E1B1C]" : "text-[#55514F]"
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            My services &amp; renewals
          </button>
        </div>
      )}

      {/* ---------------- TAB 1: ADMIN MERCHANT MANAGEMENT PANEL ---------------- */}
      {tab === "admin" && isOwner && (
        <div className="space-y-6">
          {/* Live System Oversight Telemetry Strip */}
          {adminData?.systemHealth && (
            <div className="nc-neu-inset flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-[12px] text-[#55514F]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#067647]">
                  <span className="h-2 w-2 rounded-full bg-[#12B76A]" />
                  <Activity className="h-3.5 w-3.5" />
                  Live Oversight
                </span>
                <span>DB: <strong className="text-[#1E1B1C]">{adminData.systemHealth.dbEngine}</strong></span>
                <span>
                  Outbox:{" "}
                  <strong className={adminData.systemHealth.outboxFailed > 0 ? "text-[#B42318]" : "text-[#1E1B1C]"}>
                    {adminData.systemHealth.outboxPending} pending · {adminData.systemHealth.outboxFailed} failed
                  </strong>
                </span>
                <span>Unpaid invoices: <strong className="font-mono-num text-[#1E1B1C]">{adminData.systemHealth.unpaidInvoicesCount} ({formatMoney(adminData.systemHealth.unpaidInvoicesMinor, currency)})</strong></span>
                <span>Sandboxes: <strong className="font-mono-num text-[#1E1B1C]">{adminData.systemHealth.sandboxTenants}</strong></span>
              </div>
              <span className="font-mono-num text-[11px] text-[#7D7975]">
                Uptime: {Math.floor(adminData.systemHealth.uptimeSeconds / 60)}m {adminData.systemHealth.uptimeSeconds % 60}s
              </span>
            </div>
          )}

          {/* Operational SaaS KPI Strip (clickable quick-filters) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <button
              type="button"
              onClick={() => setStatusFilter("All")}
              className={`nc-neu-card nc-card-pad rounded-2xl text-left transition-all ${statusFilter === "All" ? "ring-2 ring-[#F59626]" : "hover:bg-[#FAF8F5]"}`}
            >
              <div className="nc-text-xs text-[#6B6C6E]">Registered merchants</div>
              <div className="nc-kpi-value mt-1.5">{summary.totalMerchants}</div>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("Live")}
              className={`nc-neu-card nc-card-pad rounded-2xl text-left transition-all ${statusFilter === "Live" ? "ring-2 ring-[#12B76A]" : "hover:bg-[#FAF8F5]"}`}
            >
              <div className="nc-text-xs text-[#6B6C6E]">Active / Live</div>
              <div className="nc-kpi-value mt-1.5 text-[#067647]">{summary.activeMerchants}</div>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("Expiring")}
              className={`nc-neu-card nc-card-pad rounded-2xl text-left transition-all ${statusFilter === "Expiring" ? "ring-2 ring-[#F79009]" : "hover:bg-[#FAF8F5]"}`}
            >
              <div className="nc-text-xs text-[#6B6C6E]">Expiring ≤ 14 days</div>
              <div className="nc-kpi-value mt-1.5 text-[#B54708]">{summary.expiringSoon}</div>
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("Past Due")}
              className={`nc-neu-card nc-card-pad rounded-2xl text-left transition-all ${statusFilter === "Past Due" ? "ring-2 ring-[#F04438]" : "hover:bg-[#FAF8F5]"}`}
            >
              <div className="nc-text-xs text-[#6B6C6E]">Past due / Suspended</div>
              <div className="nc-kpi-value mt-1.5 text-[#B42318]">{summary.pastDue}</div>
            </button>
            <div className="nc-neu-card nc-card-pad rounded-2xl">
              <div className="nc-text-xs text-[#6B6C6E]">Platform MRR</div>
              <div className="nc-kpi-value mt-1.5">{formatMoney(summary.mrrMinor, currency)}</div>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#6B6C6E]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search merchant, owner name, email, or phone..."
                className="nc-neu-input nc-text-sm min-h-11 w-full rounded-xl pl-9 pr-3"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="nc-neu-input nc-text-xs min-h-11 rounded-xl px-3 font-medium"
            >
              <option value="All">All statuses</option>
              <option value="Expiring">Expiring ≤ 14 days</option>
              {STORE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="nc-neu-input nc-text-xs min-h-11 rounded-xl px-3 font-medium"
            >
              <option value="All">All plans</option>
              {PLAN_TIERS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <button
              type="button"
              onClick={() => downloadCsv("/api/admin/merchants/export.csv", "ninecube-merchants.csv").catch((e) => onToast(e.message))}
              className="nc-neu-btn nc-text-xs inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 font-medium text-[#1E1B1C]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>

          {/* Registered Merchants Table */}
          <div className="nc-neu-card overflow-hidden rounded-2xl">
            <div className="border-b border-[#E3E0DB] px-5 py-3.5 flex items-center justify-between">
              <h2 className="nc-card-title">Registered Merchant Accounts</h2>
              <span className="nc-text-xs text-[#6B6C6E]">{adminData?.merchants?.length || 0} shown</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3E0DB] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6B6C6E]">
                    <th className="px-5 py-3">Merchant &amp; Owner</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Renewal</th>
                    <th className="px-4 py-3 text-right">MRR</th>
                    <th className="px-4 py-3 text-center">Subs / Reqs</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE9E3] text-[13px]">
                  {adminLoading ? (
                    <tr><td colSpan={7} className="px-5 py-8 text-center text-[#6B6C6E]">Loading registered merchants...</td></tr>
                  ) : !adminData?.merchants?.length ? (
                    <tr><td colSpan={7} className="px-5 py-8 text-center text-[#6B6C6E]">No merchants match your filter.</td></tr>
                  ) : (
                    adminData.merchants.map((m: any) => (
                      <tr key={m.id} className="hover:bg-[#FAF8F5]/80 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-[#1E1B1C]">{m.businessName}</div>
                          <div className="text-[12px] text-[#6B6C6E]">
                            {m.owner ? `${m.owner.fullName} · ${m.owner.email}` : m.slug}
                          </div>
                          {m.owner?.phone && <div className="text-[11px] text-[#7D7975] font-mono-num">{m.owner.phone}</div>}
                          {m.externalUrl && (
                            <a
                              href={m.externalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#A85F00] hover:underline"
                            >
                              Live system
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-medium">{m.planTier}</td>
                        <td className="px-4 py-3.5">{storeStatusBadge(m.storeStatus)}</td>
                        <td className="px-4 py-3.5">
                          <div className="text-[12px] text-[#1E1B1C] mb-1">{formatDate(m.renewsAt)}</div>
                          {healthBadge(m.renewalHealth, m.daysUntilRenewal)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono-num font-semibold">
                          {formatMoney(m.mrrMinor, currency)}
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono-num text-[12px] text-[#55514F]">
                          {m.activeSubscriptions} subs · {m.openServiceRequests} req
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => openMerchantDetail(m.id)}
                            className="nc-neu-accent nc-btn-press nc-text-xs min-h-9 rounded-xl px-3.5 font-semibold text-[#1E1B1C]"
                          >
                            Manage &amp; Renew
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Client Service Requests Triage Queue */}
          <div className="nc-neu-card overflow-hidden rounded-2xl">
            <div className="border-b border-[#E3E0DB] px-5 py-3.5 flex items-center justify-between">
              <h2 className="nc-card-title">Client Service Requests Queue</h2>
              <span className="nc-text-xs text-[#6B6C6E]">{summary.pendingRequests} open</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3E0DB] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6B6C6E]">
                    <th className="px-5 py-3">Client / Business</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Notes</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE9E3] text-[13px]">
                  {!adminData?.serviceRequests?.length ? (
                    <tr><td colSpan={5} className="px-5 py-6 text-center text-[#6B6C6E]">No service requests submitted yet.</td></tr>
                  ) : (
                    adminData.serviceRequests.map((r: any) => (
                      <tr key={r.id}>
                        <td className="px-5 py-3">
                          <div className="font-medium text-[#1E1B1C]">{r.business_name || r.requester_name}</div>
                          <div className="text-[11px] text-[#6B6C6E]">{r.requester_email}</div>
                        </td>
                        <td className="px-4 py-3 font-medium">{r.service_name}</td>
                        <td className="px-4 py-3 max-w-[260px] truncate text-[12px] text-[#55514F]">{r.notes}</td>
                        <td className="px-4 py-3 text-[12px] text-[#6B6C6E]">{formatDate(r.created_at)}</td>
                        <td className="px-5 py-3 text-right">
                          <select
                            value={r.status}
                            onChange={(e) => updateRequestStatus(r.id, e.target.value)}
                            className="nc-neu-input rounded-lg px-2.5 py-1.5 text-[12px] font-medium"
                          >
                            {REQUEST_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- TAB 2: NINE CUBE SERVICE CATALOG & CATEGORIES ---------------- */}
      {tab === "catalog" && isOwner && (
        <div className="space-y-6 pb-20">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
            {(catalogData?.categories || []).map((c: any) => (
              <button
                key={c.category}
                type="button"
                onClick={() => setCatalogCat(catalogCat === c.category ? "all" : c.category)}
                className={`nc-neu-card rounded-2xl p-3.5 text-left transition-all ${
                  catalogCat === c.category ? "ring-2 ring-[#F59626]" : "hover:bg-[#FAF8F5]"
                }`}
              >
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6C6E]">{c.category}</div>
                <div className="font-mono-num text-[20px] font-bold text-[#1E1B1C] mt-1">{c.offerings}</div>
                <div className="text-[11px] text-[#55514F] mt-0.5">
                  {c.activeSubscriptions} subs · {c.openRequests} req
                </div>
              </button>
            ))}
          </div>

          {/* Promo / Coupon & Discount Rules Card (high visibility above service table) */}
          <div className="nc-neu-card overflow-hidden rounded-2xl border border-[#F0DFC8]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D8] bg-gradient-to-r from-[#FFF9F0] via-[#FFFDF9] to-white px-5 py-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FEDF89] bg-[#FEF0C7]/70 text-[#B54708]">
                  <Tag className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="nc-card-title">Promo Codes &amp; Renewal Discounts</h2>
                    <span className="inline-flex items-center rounded-full border border-[#ABEFC6] bg-[#ECFDF3] px-2 py-0.5 text-[11px] font-semibold text-[#067647]">
                      {promos.filter((p: any) => Boolean(p.is_active)).length} active
                    </span>
                    {promos.length > 0 && (
                      <span className="inline-flex items-center rounded-full border border-[#E3E0DB] bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-[#55514F]">
                        {promos.reduce((acc: number, p: any) => acc + Number(p.used_count || 0), 0)} used
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[12px] text-[#6B6C6E]">
                    Time-limited launch discounts for Starter–Enterprise plans &amp; renewals.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPromoModalOpen(true)}
                className="nc-neu-accent nc-btn-press nc-text-xs inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-4 font-semibold text-[#141112]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Promo Code
              </button>
            </div>

            {!promos.length ? (
              <div className="flex flex-col items-center justify-between gap-4 bg-white px-6 py-5 sm:flex-row">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-dashed border-[#E3CFC0] bg-[#FAF8F5] text-[#B54708]">
                    <Tag className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[13.5px] font-semibold text-[#1E1B1C]">No launch discounts configured yet</div>
                    <div className="text-[12px] text-[#6B6C6E]">
                      Create a percentage or fixed-amount coupon with optional expiry dates, usage caps, and tier limits.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPromoModalOpen(true)}
                  className="shrink-0 cursor-pointer rounded-xl border border-[#FEDF89] bg-[#FFFAEB] px-3.5 py-2 text-[12px] font-semibold text-[#B54708] transition-all duration-150 hover:border-[#FEC84B] hover:bg-[#FEF0C7] active:scale-[0.98]"
                >
                  Create first promo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 bg-[#FAF8F5]/60 p-4 md:grid-cols-2 xl:grid-cols-3">
                {promos.map((p: any) => {
                  const used = Number(p.used_count || 0);
                  const maxUses = p.max_uses !== null && p.max_uses !== undefined ? Number(p.max_uses) : null;
                  const pct = maxUses && maxUses > 0 ? Math.min(100, Math.round((used / maxUses) * 100)) : null;
                  return (
                    <div
                      key={p.id}
                      className={`group flex flex-col justify-between rounded-xl border bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-150 hover:shadow-[0_4px_12px_rgba(16,24,40,0.06)] ${
                        p.is_active ? "border-[#E6E0D5]" : "border-[#E3E0DB] opacity-80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#F59626]/70 bg-[#FFF9F0] px-2.5 py-1 font-mono-num text-[13px] font-bold tracking-wide text-[#1E1B1C]">
                              {p.code}
                            </span>
                            <button
                              type="button"
                              title="Copy promo code"
                              onClick={() => {
                                navigator.clipboard?.writeText(p.code).catch(() => {});
                                onToast(`Copied '${p.code}' to clipboard.`);
                              }}
                              className="cursor-pointer rounded-md p-1 text-[#6B6C6E] transition-colors hover:bg-[#F5F3EF] hover:text-[#1E1B1C]"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {p.description && (
                            <p className="mt-1.5 line-clamp-1 text-[12px] text-[#6B6C6E]">{p.description}</p>
                          )}
                        </div>
                        <span className="shrink-0 rounded-lg border border-[#ABEFC6] bg-[#ECFDF3] px-2.5 py-1 font-mono-num text-[12px] font-bold text-[#067647]">
                          {p.discount_type === "percent" ? `${p.discount_value}% OFF` : `${formatMoney(p.discount_value, currency)} OFF`}
                        </span>
                      </div>

                      <div className="mt-3.5 space-y-2 border-t border-dashed border-[#ECE9E3] pt-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                          <span className="rounded-md bg-[#F2F4F7] px-2 py-0.5 font-medium text-[#344054]">
                            {p.applies_to_tier === "All" ? "All Tiers" : `${p.applies_to_tier} Plan`}
                          </span>
                          <span className="text-[#6B6C6E]">
                            {p.valid_until ? `Expires ${formatDate(p.valid_until)}` : "No expiry"}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-[#6B6C6E]">
                            <span>Usage</span>
                            <span className="font-mono-num font-semibold text-[#1E1B1C]">
                              {used} / {maxUses ?? "∞"}
                            </span>
                          </div>
                          {pct !== null && (
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECE9E3]">
                              <div
                                className="h-full rounded-full bg-[#F59626] transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => togglePromo(p)}
                          className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all duration-150 active:scale-[0.98] ${
                            p.is_active
                              ? "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647] hover:bg-[#D1FADF]"
                              : "border-[#D0D5DD] bg-[#F2F4F7] text-[#475467] hover:bg-[#E4E7EC]"
                          }`}
                        >
                          {p.is_active ? "Active" : "Paused"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePromo(p)}
                          className="cursor-pointer rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-2.5 py-1 text-[11.5px] font-semibold text-[#B42318] transition-all duration-150 hover:border-[#FDA29B] hover:bg-[#FEE4E2] active:scale-[0.98]"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[["all", "All types"], ["bundle", "Bundled tiers"], ["saas", "SaaS modules"], ["custom", "Custom services"]].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCatalogKind(id)}
                  className={`nc-text-xs min-h-10 rounded-xl px-3.5 font-medium ${
                    catalogKind === id ? "bg-[#1E1B1C] text-white" : "nc-neu-btn text-[#55514F]"
                  }`}
                >
                  {label}
                </button>
              ))}
              <label className="ml-1 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#E3E0DB] bg-white px-3 text-[12px] font-medium text-[#55514F]">
                <input
                  type="checkbox"
                  checked={showDeleted}
                  onChange={(e) => setShowDeleted(e.target.checked)}
                  className="h-4 w-4 accent-[#F59626]"
                />
                Show removed
              </label>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#6B6C6E]" />
                <input
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search services, tiers..."
                  className="nc-neu-input nc-text-sm min-h-10 w-full rounded-xl pl-9 pr-3"
                />
              </div>
              <button
                type="button"
                onClick={() => downloadCsv("/api/admin/catalog/export.csv", "ninecube-service-catalog.csv").catch((e) => onToast(e.message))}
                className="nc-neu-btn nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 font-medium text-[#1E1B1C]"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            </div>
          </div>

          {selectedCatalogIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F0DFC8] bg-[#FFFDF9] px-4 py-2.5 text-[12.5px]">
              <span className="font-semibold text-[#1E1B1C]">{selectedCatalogIds.length} selected</span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => runBulkCatalogAction("activate")}
                  className="cursor-pointer rounded-lg border border-[#ABEFC6] bg-[#ECFDF3] px-3 py-1.5 text-[12px] font-semibold text-[#067647] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-150 hover:border-[#75E0A7] hover:bg-[#D1FADF] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17B26A]/40"
                >
                  Activate
                </button>
                <button
                  type="button"
                  onClick={() => runBulkCatalogAction("pause")}
                  className="cursor-pointer rounded-lg border border-[#FEDF89] bg-[#FFFAEB] px-3 py-1.5 text-[12px] font-semibold text-[#B54708] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-150 hover:border-[#FEC84B] hover:bg-[#FEF0C7] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F79009]/40"
                >
                  Pause
                </button>
                <button
                  type="button"
                  onClick={() => runBulkCatalogAction("restore")}
                  className="cursor-pointer rounded-lg border border-[#B2DDFF] bg-[#EFF8FF] px-3 py-1.5 text-[12px] font-semibold text-[#175CD3] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-150 hover:border-[#84CAFF] hover:bg-[#D1E9FF] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E90FA]/40"
                >
                  Restore
                </button>
                <button
                  type="button"
                  onClick={() => runBulkCatalogAction("delete")}
                  className="cursor-pointer rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-3 py-1.5 text-[12px] font-semibold text-[#B42318] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-150 hover:border-[#FDA29B] hover:bg-[#FEE4E2] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F04438]/40"
                >
                  Remove
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCatalogIds([])}
                  className="cursor-pointer rounded-lg border border-transparent px-2.5 py-1.5 text-[12px] font-medium text-[#6B6C6E] transition-all duration-150 hover:border-[#E3E0DB] hover:bg-[#F5F3EF] hover:text-[#1E1B1C] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B6C6E]/30"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          <div className="nc-neu-card overflow-hidden rounded-2xl">
            <div className="border-b border-[#E3E0DB] px-5 py-3.5 flex items-center justify-between">
              <h2 className="nc-card-title">All NineCube Service Offerings</h2>
              <span className="nc-text-xs text-[#6B6C6E]">
                {catalogData?.summary?.activeOfferings || 0} active · {catalogData?.summary?.pausedOfferings || 0} paused
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3E0DB] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6B6C6E]">
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label="Select all visible services"
                        checked={Boolean(
                          (catalogData?.items || []).length > 0 &&
                          (catalogData?.items || []).every((i: any) => selectedCatalogIds.includes(i.id))
                        )}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCatalogIds((catalogData?.items || []).map((i: any) => i.id));
                          } else {
                            setSelectedCatalogIds([]);
                          }
                        }}
                        className="h-4 w-4 accent-[#F59626]"
                      />
                    </th>
                    <th className="px-4 py-3">Service / Tier</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3 text-center">Adoption</th>
                    <th className="px-4 py-3 text-right">MRR</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE9E3] text-[13px]">
                  {(catalogData?.items || [])
                    .filter((i: any) => {
                      if (catalogCat !== "all" && i.category !== catalogCat) return false;
                      if (catalogKind !== "all" && i.kind !== catalogKind) return false;
                      if (catalogSearch.trim()) {
                        const hay = `${i.name} ${i.category} ${i.model} ${i.description || ""}`.toLowerCase();
                        if (!hay.includes(catalogSearch.trim().toLowerCase())) return false;
                      }
                      return true;
                    })
                    .map((item: any) => (
                      <tr key={item.id} className={`hover:bg-[#FAF8F5]/80 ${item.isDeleted ? "opacity-65 bg-[#FAF8F5]" : ""}`}>
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            aria-label={`Select ${item.name}`}
                            checked={selectedCatalogIds.includes(item.id)}
                            onChange={(e) => {
                              setSelectedCatalogIds((prev) =>
                                e.target.checked ? [...prev, item.id] : prev.filter((id) => id !== item.id)
                              );
                            }}
                            className="h-4 w-4 accent-[#F59626]"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#1E1B1C] flex items-center gap-2">
                            <span className={item.isDeleted ? "line-through text-[#6B6C6E]" : ""}>{item.name}</span>
                            {item.isDeleted && (
                              <span className="rounded bg-[#FEF3F2] px-1.5 py-0.5 text-[10px] font-semibold text-[#B42318]">Removed</span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#6B6C6E]">{item.model}{item.adminNote ? ` · ${item.adminNote}` : ""}</div>
                        </td>
                        <td className="px-4 py-3 capitalize text-[12px] text-[#55514F]">{item.category}</td>
                        <td className="px-4 py-3 font-mono-num text-[12px]">
                          {item.priceMinor !== null ? `${formatMoney(item.priceMinor, currency)}/mo` : item.priceLabel}
                        </td>
                        <td className="px-4 py-3 text-center font-mono-num text-[12px] text-[#55514F]">
                          {item.kind === "custom" ? `${item.openRequests}/${item.totalRequests} req` : `${item.activeSubscriptions} active`}
                        </td>
                        <td className="px-4 py-3 text-right font-mono-num font-semibold">
                          {item.mrrMinor > 0 ? formatMoney(item.mrrMinor, currency) : "—"}
                        </td>
                        <td className="px-4 py-3">
                          {item.isDeleted ? (
                            <span className="rounded-full bg-[#FEF3F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#B42318] border border-[#FECDCA]">Removed</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleCatalogActive(item)}
                              title={item.isActive ? "Click to pause" : "Click to activate"}
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition-colors ${
                                item.isActive
                                  ? "bg-[#ECFDF3] text-[#067647] border-[#ABEFC6] hover:bg-[#D1FADF]"
                                  : "bg-[#F2F4F7] text-[#475467] border-[#D0D5DD] hover:bg-[#E4E7EC]"
                              }`}
                            >
                              {item.isActive ? "Active" : "Paused"}
                            </button>
                          )}
                        </td>
                        <td className="px-5 py-3 text-right">
                          {item.isDeleted ? (
                            <button
                              type="button"
                              onClick={() => restoreCatalogItem(item)}
                              className="nc-text-xs min-h-8 cursor-pointer rounded-lg border border-[#B2DDFF] bg-[#EFF8FF] px-3 font-semibold text-[#175CD3] transition-all duration-150 hover:border-[#84CAFF] hover:bg-[#D1E9FF] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E90FA]/40"
                            >
                              Restore
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditCatalogModal(item)}
                                className="nc-neu-btn nc-text-xs min-h-8 rounded-lg px-3 font-semibold text-[#1E1B1C]"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteCatalogItem(item)}
                                className="nc-text-xs min-h-8 cursor-pointer rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-2.5 font-semibold text-[#B42318] transition-all duration-150 hover:border-[#FDA29B] hover:bg-[#FEE4E2] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F04438]/40"
                              >
                                Remove
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          <ModalDialog
            open={promoModalOpen}
            onOpenChange={setPromoModalOpen}
            title="Create Promo / Discount Code"
            description="Create a time-limited or usage-capped discount code for renewals."
          >
            <form onSubmit={createPromo} className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-medium text-[#55514F] mb-1">Promo Code</label>
                  <input required value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="LAUNCH20" className="nc-neu-input w-full rounded-xl px-3 py-2 font-mono-num text-[13px] uppercase" />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#55514F] mb-1">Applies To Tier</label>
                  <select value={promoTier} onChange={(e) => setPromoTier(e.target.value)} className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]">
                    <option value="All">All Tiers</option>
                    {PLAN_TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-medium text-[#55514F] mb-1">Discount Type</label>
                  <select value={promoType} onChange={(e) => setPromoType(e.target.value as "percent" | "fixed")} className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]">
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (BDT)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#55514F] mb-1">Discount Value</label>
                  <input required type="number" min={1} max={promoType === "percent" ? 100 : 10000000} value={promoVal} onChange={(e) => setPromoVal(e.target.value)} className="nc-neu-input w-full rounded-xl px-3 py-2 font-mono-num text-[13px]" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-medium text-[#55514F] mb-1">Max Uses (optional)</label>
                  <input type="number" min={1} value={promoMaxUses} onChange={(e) => setPromoMaxUses(e.target.value)} placeholder="Unlimited" className="nc-neu-input w-full rounded-xl px-3 py-2 font-mono-num text-[13px]" />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#55514F] mb-1">Expiry Date (optional)</label>
                  <input type="date" value={promoExpiry} onChange={(e) => setPromoExpiry(e.target.value)} className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]" />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#55514F] mb-1">Description</label>
                <input value={promoDesc} onChange={(e) => setPromoDesc(e.target.value)} placeholder="Launch discount for annual renewals" className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setPromoModalOpen(false)} className="nc-neu-btn min-h-10 rounded-xl px-4 text-[13px]">Cancel</button>
                <button type="submit" disabled={promoSaving} className="nc-neu-accent nc-btn-press min-h-10 rounded-xl px-5 text-[13px] font-semibold text-[#141112]">
                  {promoSaving ? "Creating..." : "Create Promo"}
                </button>
              </div>
            </form>
          </ModalDialog>
        </div>
      )}

      {/* ---------------- TAB 3: CROSS-TENANT LEADS, TICKETS & OUTBOX ---------------- */}
      {tab === "inbox" && isOwner && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="nc-neu-card nc-card-pad rounded-2xl">
              <div className="nc-text-xs text-[#6B6C6E]">Open service requests</div>
              <div className="nc-kpi-value mt-1.5 text-[#B54708]">{inboxData?.summary?.openRequests || 0}</div>
            </div>
            <div className="nc-neu-card nc-card-pad rounded-2xl">
              <div className="nc-text-xs text-[#6B6C6E]">Public #contact leads</div>
              <div className="nc-kpi-value mt-1.5">{inboxData?.summary?.publicLeads || 0}</div>
            </div>
            <div className="nc-neu-card nc-card-pad rounded-2xl">
              <div className="nc-text-xs text-[#6B6C6E]">Open support tickets</div>
              <div className="nc-kpi-value mt-1.5 text-[#B42318]">{inboxData?.summary?.openTickets || 0}</div>
            </div>
            <div className="nc-neu-card nc-card-pad rounded-2xl">
              <div className="nc-text-xs text-[#6B6C6E]">Outbox events tracked</div>
              <div className="nc-kpi-value mt-1.5">{outboxEvents.length}</div>
            </div>
          </div>

          {/* All Support Tickets Across Merchants */}
          <div className="nc-neu-card overflow-hidden rounded-2xl">
            <div className="border-b border-[#E3E0DB] px-5 py-3.5">
              <h2 className="nc-card-title">All Merchant Support Tickets</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3E0DB] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6B6C6E]">
                    <th className="px-5 py-3">Ticket / Merchant</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE9E3] text-[13px]">
                  {!inboxData?.tickets?.length ? (
                    <tr><td colSpan={5} className="px-5 py-6 text-center text-[#6B6C6E]">No support tickets across any merchant yet.</td></tr>
                  ) : (
                    inboxData.tickets.map((tk: any) => (
                      <tr key={tk.id}>
                        <td className="px-5 py-3">
                          <div className="font-mono-num font-semibold text-[#1E1B1C]">{tk.ticket_number}</div>
                          <div className="text-[11px] text-[#6B6C6E]">{tk.tenant_business_name || tk.tenant_id}</div>
                        </td>
                        <td className="px-4 py-3 text-[12px]">{tk.customer_name}</td>
                        <td className="px-4 py-3 text-[12px] text-[#55514F]">{tk.subject}</td>
                        <td className="px-4 py-3 text-[12px] text-[#6B6C6E]">{formatDate(tk.created_at)}</td>
                        <td className="px-5 py-3 text-right">
                          <select
                            value={tk.status}
                            onChange={(e) => updateTicketStatus(tk.id, e.target.value)}
                            className="nc-neu-input rounded-lg px-2.5 py-1.5 text-[12px] font-medium"
                          >
                            {["Open", "In Progress", "Resolved"].map((st) => <option key={st} value={st}>{st}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* All Leads & Service Requests */}
          <div className="nc-neu-card overflow-hidden rounded-2xl">
            <div className="border-b border-[#E3E0DB] px-5 py-3.5">
              <h2 className="nc-card-title">All Public Leads &amp; Service Requests</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3E0DB] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6B6C6E]">
                    <th className="px-5 py-3">Source / Client</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Notes</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE9E3] text-[13px]">
                  {!inboxData?.serviceRequests?.length ? (
                    <tr><td colSpan={4} className="px-5 py-6 text-center text-[#6B6C6E]">No leads or service requests yet.</td></tr>
                  ) : (
                    inboxData.serviceRequests.map((r: any) => (
                      <tr key={r.id}>
                        <td className="px-5 py-3">
                          <div className="font-semibold text-[#1E1B1C]">{r.tenant_business_name || r.business_name || r.requester_name}</div>
                          <div className="text-[11px] text-[#6B6C6E]">{r.tenant_id ? "Registered Merchant" : "Public Lead"} · {r.requester_email}</div>
                        </td>
                        <td className="px-4 py-3 text-[12px] font-medium">{r.service_name}</td>
                        <td className="px-4 py-3 max-w-[280px] truncate text-[12px] text-[#55514F]">{r.notes}</td>
                        <td className="px-5 py-3 text-right">
                          <select
                            value={r.status}
                            onChange={(e) => updateRequestStatus(r.id, e.target.value)}
                            className="nc-neu-input rounded-lg px-2.5 py-1.5 text-[12px] font-medium"
                          >
                            {REQUEST_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cross-Tenant Outbox Monitor */}
          <div className="nc-neu-card overflow-hidden rounded-2xl">
            <div className="border-b border-[#E3E0DB] px-5 py-3.5">
              <h2 className="nc-card-title">Cross-Tenant Event Outbox Monitor</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3E0DB] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6B6C6E]">
                    <th className="px-5 py-3">Event</th>
                    <th className="px-4 py-3">Tenant</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE9E3] text-[12.5px]">
                  {!outboxEvents.length ? (
                    <tr><td colSpan={5} className="px-5 py-6 text-center text-[#6B6C6E]">No outbox events recorded yet.</td></tr>
                  ) : (
                    outboxEvents.slice(0, 15).map((ev: any) => (
                      <tr key={ev.id}>
                        <td className="px-5 py-2.5 font-mono-num font-medium text-[#1E1B1C]">{ev.event_type}</td>
                        <td className="px-4 py-2.5 text-[#55514F]">{ev.tenant_business_name || ev.tenant_id}</td>
                        <td className="px-4 py-2.5">
                          <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                            ev.status === "failed"
                              ? "bg-[#FEF3F2] text-[#B42318]"
                              : ev.status === "processed"
                                ? "bg-[#ECFDF3] text-[#067647]"
                                : "bg-[#FFF7ED] text-[#B54708]"
                          }`}>
                            {ev.status}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-[#6B6C6E]">{formatDate(ev.created_at)}</td>
                        <td className="px-5 py-2.5 text-right">
                          {ev.status === "failed" ? (
                            <button
                              type="button"
                              onClick={() => retryOutboxEvent(ev.id)}
                              className="nc-neu-btn rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                            >
                              Retry
                            </button>
                          ) : (
                            <span className="text-[11px] text-[#98A2B3]">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: CREATE / EDIT SERVICE CATALOG OFFERING ---------------- */}
      <ModalDialog
        open={Boolean(editingItem)}
        onOpenChange={(o) => {
          if (!o) {
            setEditingItem(null);
            setIsCreatingItem(false);
          }
        }}
        title={isCreatingItem ? "Add New Service / Tier" : `Edit ${editingItem?.name || "Service"}`}
        description="Changes sync immediately to the live public site & Find Tools & Services."
      >
        {editingItem && (
          <form onSubmit={saveCatalogItem} className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[12px] font-medium text-[#55514F] mb-1">Type</label>
                <select
                  disabled={!isCreatingItem}
                  value={editKind}
                  onChange={(e) => setEditKind(e.target.value as "bundle" | "saas" | "custom")}
                  className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]"
                >
                  <option value="bundle">Bundled Tier</option>
                  <option value="saas">SaaS Module</option>
                  <option value="custom">Custom / Done-for-you Service</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#55514F] mb-1">Category</label>
                <select
                  disabled={editKind === "bundle"}
                  value={editKind === "bundle" ? "bundles" : editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]"
                >
                  <option value="bundles">Bundles</option>
                  <option value="sell">Selling</option>
                  <option value="stock">Stock</option>
                  <option value="customers">Customers</option>
                  <option value="money">Money</option>
                  <option value="team">Team</option>
                  <option value="grow">Growing</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#55514F] mb-1">Name</label>
              <input
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="e.g., AI WhatsApp Automation"
                className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#55514F] mb-1">Description / Tagline</label>
              <textarea
                rows={2}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder="Short business-facing description..."
                className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[12px] font-medium text-[#55514F] mb-1">Monthly Price (BDT)</label>
                <input
                  type="number"
                  min={0}
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  placeholder="Blank = quote / default"
                  className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px] font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#55514F] mb-1">Price Label (Custom Services)</label>
                <input
                  value={editPriceLabel}
                  onChange={(e) => setEditPriceLabel(e.target.value)}
                  placeholder="e.g., From ৳15,000"
                  className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#55514F] mb-1">Features / Included Items (one per line)</label>
              <textarea
                rows={3}
                value={editFeaturesText}
                onChange={(e) => setEditFeaturesText(e.target.value)}
                placeholder={"24/7 WhatsApp bot\nCRM sync\nMonthly reporting"}
                className="nc-neu-input w-full rounded-xl px-3 py-2 text-[12.5px]"
              />
            </div>
            <label className="flex items-center justify-between rounded-xl border border-[#E3E0DB] p-3 cursor-pointer">
              <span className="text-[13px] font-medium text-[#1E1B1C]">Active / Visible to merchants &amp; public site</span>
              <input
                type="checkbox"
                checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)}
                className="h-5 w-5 accent-[#F59626]"
              />
            </label>
            {!isCreatingItem && (
              <div>
                <label className="block text-[12px] font-medium text-[#55514F] mb-1">Internal HQ Note</label>
                <textarea
                  rows={2}
                  value={editAdminNote}
                  onChange={(e) => setEditAdminNote(e.target.value)}
                  placeholder="SLA terms, delivery owner, or rollout note..."
                  className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]"
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setIsCreatingItem(false);
                }}
                className="nc-neu-btn min-h-10 rounded-xl px-4 text-[13px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={catalogSaving}
                className="nc-neu-accent nc-btn-press min-h-10 rounded-xl px-5 text-[13px] font-semibold text-[#1E1B1C]"
              >
                {catalogSaving ? "Saving..." : isCreatingItem ? "Add to Catalog" : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* ---------------- TAB 4: MY SERVICES & RENEWALS (MERCHANT SELF-SERVICE) ---------------- */}
      {tab === "mine" && (
        <div className="space-y-6">
          {/* Active Platform Plan Card */}
          <div className="nc-neu-card nc-card-pad rounded-2xl flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#F59626]" />
                <span className="nc-card-title">{myData?.tenant?.businessName || user.businessName}</span>
                {myData?.tenant && storeStatusBadge(myData.tenant.storeStatus)}
              </div>
              <div className="nc-text-sm text-[#55514F]">
                Current plan: <strong className="text-[#1E1B1C]">{myData?.tenant?.planTier || "Professional"}</strong>
                {myData?.tenant?.monthlyRateMinor ? (
                  <> · <span className="font-mono-num">{formatMoney(myData.tenant.monthlyRateMinor, currency)}/mo</span></>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                <span className="nc-text-xs text-[#6B6C6E]">Next renewal: <strong>{formatDate(myData?.tenant?.renewsAt)}</strong></span>
                {myData?.tenant && healthBadge(myData.tenant.renewalHealth, myData.tenant.daysUntilRenewal)}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate("billing")}
                className="nc-neu-btn nc-text-xs min-h-10 rounded-xl px-4 font-medium"
              >
                View invoices
              </button>
              <button
                type="button"
                onClick={() => {
                  const firstSub = myData?.subscriptions?.[0];
                  if (firstSub && !firstSub.hasPendingInvoice) {
                    setRenewPlanOnly(false);
                    setRenewSub(firstSub);
                    setSubMonths(1);
                    setSubMethod(firstSub.preferredMethod || "SSLCommerz");
                  } else if (firstSub?.hasPendingInvoice && firstSub.payToken) {
                    window.open(`/pay/i/${firstSub.payToken}`, "_blank", "noreferrer");
                  } else {
                    setRenewPlanOnly(true);
                    setRenewSub({
                      id: "plan",
                      solutionName: `NineCube ${myData?.tenant?.planTier || "Professional"} Plan`,
                      priceMinor: myData?.tenant?.monthlyRateMinor || TIER_MONTHLY_BDT[myData?.tenant?.planTier || "Professional"] || 24000
                    });
                    setSubMonths(1);
                    setSubMethod("SSLCommerz");
                  }
                }}
                className="nc-neu-accent nc-btn-press nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 font-semibold text-[#1E1B1C]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {myData?.subscriptions?.[0]?.hasPendingInvoice ? "Pay pending renewal" : "Renew service"}
              </button>
            </div>
          </div>

          {/* Connected External System & Aligned Business Pillars */}
          <div className="space-y-3">
            {myData?.tenant?.externalUrl && (
              <div className="nc-neu-card nc-card-pad flex flex-col gap-2 rounded-2xl border border-[#E3E0DB] bg-[#FAF8F5] sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6C6E]">Independent External System</div>
                  <div className="font-mono-num text-[13px] font-medium text-[#1E1B1C] mt-0.5 break-all">
                    {myData.tenant.externalUrl}
                  </div>
                  <p className="mt-1 text-[12px] text-[#55514F]">
                    Your live operational system runs independently. This portal manages only your NineCube packages, services, billing, renewals, ratings, and support.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  key: "seo",
                  title: "SEO Management",
                  desc: "Search indexing, keywords & B2B buyer organic visibility.",
                  matchIds: ["seo"],
                  route: "solutions"
                },
                {
                  key: "social",
                  title: "Social Media Marketing",
                  desc: "LinkedIn, Meta & Google campaign management & ROAS.",
                  matchIds: ["social", "marketing"],
                  route: "solutions"
                },
                {
                  key: "inventory",
                  title: "Inventory System",
                  desc: "SKU balances, reorder alerts & append-only stock ledger.",
                  matchIds: ["inventory", "orders"],
                  route: "store"
                },
                {
                  key: "billing",
                  title: "Billing & Invoicing",
                  desc: "Quotes, BDT/USD invoices, /pay/i/ links & reconciliation.",
                  matchIds: ["accountingpro", "integration"],
                  route: "billing"
                }
              ].map((pillar) => {
                const matched = (myData?.subscriptions || []).find((s: any) => pillar.matchIds.includes(s.solutionId));
                const active = matched && matched.status === "Active";
                return (
                  <div key={pillar.key} className="nc-neu-card nc-card-pad flex flex-col justify-between rounded-2xl">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-bold text-[#1E1B1C]">{pillar.title}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold border ${
                          active
                            ? "bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]"
                            : matched
                              ? "bg-[#FFF7ED] text-[#B54708] border-[#FEDF89]"
                              : "bg-[#F2F4F7] text-[#475467] border-[#D0D5DD]"
                        }`}>
                          {active ? "Active" : matched ? matched.status : "Not enabled"}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[12px] text-[#55514F]">{pillar.desc}</p>
                      {matched && (
                        <div className="mt-2 font-mono-num text-[11.5px] text-[#6B6C6E]">
                          {formatMoney(matched.priceMinor, currency)}/mo · Renews {formatDate(matched.renewsAt)}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(pillar.route)}
                      className="nc-neu-btn nc-text-xs mt-3 min-h-9 rounded-xl px-3 font-semibold text-[#1E1B1C]"
                    >
                      {pillar.route === "store"
                        ? "Open Inventory"
                        : pillar.route === "billing"
                          ? "Open Billing"
                          : "Manage Service"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Subscriptions & Modules */}
          <div className="nc-neu-card overflow-hidden rounded-2xl">
            <div className="border-b border-[#E3E0DB] px-5 py-3.5 flex items-center justify-between">
              <h2 className="nc-card-title">Active Subscriptions &amp; Modules</h2>
              <span className="nc-text-xs text-[#6B6C6E]">{myData?.subscriptions?.length || 0} total</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3E0DB] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6B6C6E]">
                    <th className="px-5 py-3">Service / Module</th>
                    <th className="px-4 py-3">Billing</th>
                    <th className="px-4 py-3">Renewal Health</th>
                    <th className="px-4 py-3">Auto-Renew</th>
                    <th className="px-4 py-3">Invoice</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE9E3] text-[13px]">
                  {myLoading ? (
                    <tr><td colSpan={6} className="px-5 py-8 text-center text-[#6B6C6E]">Loading subscriptions...</td></tr>
                  ) : !myData?.subscriptions?.length ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-[#6B6C6E]">
                        No active subscriptions yet. Choose a plan or module in <strong>Find tools &amp; services</strong>.
                      </td>
                    </tr>
                  ) : (
                    myData.subscriptions.map((sub: any) => (
                      <tr key={sub.id} className="hover:bg-[#FAF8F5]/80">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-[#1E1B1C]">{sub.solutionName}</div>
                          <div className="text-[12px] text-[#6B6C6E]">{sub.planName} · {sub.preferredMethod}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-mono-num font-semibold">{formatMoney(sub.priceMinor, currency)}/mo</div>
                          <div className="text-[11px] capitalize text-[#6B6C6E]">{sub.billingCycle}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="text-[12px] text-[#1E1B1C] mb-1">{formatDate(sub.renewsAt)}</div>
                          {healthBadge(sub.renewalHealth, sub.daysUntilRenewal)}
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleAutoRenew(sub)}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition-colors ${
                              sub.autoRenew
                                ? "bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]"
                                : "bg-[#F2F4F7] text-[#475467] border-[#D0D5DD]"
                            }`}
                          >
                            {sub.autoRenew ? "ON" : "OFF"}
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-[12px]">
                          {sub.payToken ? (
                            <a
                              href={`/pay/i/${sub.payToken}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#A85F00] hover:underline"
                            >
                              {sub.invoiceNumber || "Pay link"}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-[#98A2B3]">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            {sub.hasPendingInvoice && sub.payToken ? (
                              <a
                                href={`/pay/i/${sub.payToken}`}
                                target="_blank"
                                rel="noreferrer"
                                className="nc-neu-accent nc-btn-press nc-text-xs inline-flex min-h-9 items-center gap-1 rounded-lg px-3 font-semibold text-[#1E1B1C]"
                              >
                                Pay now
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setRenewPlanOnly(false);
                                  setRenewSub(sub);
                                  setSubMonths(1);
                                  setSubMethod(sub.preferredMethod || "SSLCommerz");
                                }}
                                className="nc-neu-accent nc-btn-press nc-text-xs min-h-9 rounded-lg px-3 font-semibold text-[#1E1B1C]"
                              >
                                Renew
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleCancelSub(sub)}
                              className="nc-neu-btn nc-text-xs min-h-9 rounded-lg px-2.5 text-[#55514F]"
                            >
                              {sub.status === "Cancelled" ? "Reactivate" : "Cancel"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* My Service Requests */}
          <div className="nc-neu-card overflow-hidden rounded-2xl">
            <div className="border-b border-[#E3E0DB] px-5 py-3.5">
              <h2 className="nc-card-title">My Custom Service Requests</h2>
            </div>
            <div className="divide-y divide-[#ECE9E3]">
              {!myData?.serviceRequests?.length ? (
                <div className="px-5 py-6 text-center text-[13px] text-[#6B6C6E]">No custom service requests submitted yet.</div>
              ) : (
                myData.serviceRequests.map((r: any) => (
                  <div key={r.id} className="flex flex-col justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center">
                    <div>
                      <div className="font-semibold text-[13.5px] text-[#1E1B1C]">{r.service_name}</div>
                      <div className="text-[12px] text-[#6B6C6E]">{r.notes} · {formatDate(r.created_at)}</div>
                    </div>
                    <span className="w-fit rounded-full border border-[#E3E0DB] bg-[#FAF8F5] px-3 py-1 text-[11px] font-semibold text-[#475467]">
                      {r.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ---------------- MODAL: SELF-SERVICE RENEWAL ---------------- */}
      <ModalDialog
        open={Boolean(renewSub)}
        onOpenChange={(o) => !o && setRenewSub(null)}
        title={`Renew ${renewSub?.solutionName || "Service"}`}
        description="Extends your renewal date and generates a hosted payment link (/pay/i/...)."
      >
        {renewSub && (
          <form onSubmit={handleSelfRenew} className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {([1, 3, 12] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSubMonths(m)}
                  className={`rounded-xl border p-3 text-center transition-colors ${
                    subMonths === m
                      ? "border-[#F59626] bg-[#FFF7ED] text-[#1E1B1C]"
                      : "border-[#E3E0DB] bg-white text-[#55514F]"
                  }`}
                >
                  <div className="text-[14px] font-bold">{m} {m === 1 ? "Month" : "Months"}</div>
                  <div className="font-mono-num text-[12px] mt-0.5">
                    {formatMoney(Number(renewSub.priceMinor || 0) * m, currency)}
                  </div>
                </button>
              ))}
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#55514F] mb-1">Payment method</label>
              <select
                value={subMethod}
                onChange={(e) => setSubMethod(e.target.value)}
                className="nc-neu-input w-full rounded-xl px-3 py-2.5 text-[13px]"
              >
                {PAYMENT_METHODS.map((pm) => <option key={pm} value={pm}>{pm}</option>)}
              </select>
            </div>
            <div className="flex items-center justify-between border-t border-[#E3E0DB] pt-4">
              <div>
                <div className="text-[11px] text-[#6B6C6E]">Total payable</div>
                <div className="font-mono-num text-[18px] font-bold text-[#1E1B1C]">
                  {formatMoney(Number(renewSub.priceMinor || 0) * subMonths, currency)}
                </div>
              </div>
              <button
                type="submit"
                disabled={subSaving}
                className="nc-neu-accent nc-btn-press min-h-11 rounded-xl px-5 font-semibold text-[#1E1B1C] disabled:opacity-60"
              >
                {subSaving ? "Generating..." : "Confirm & Issue Invoice"}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* ---------------- MODAL: ADMIN MANAGE & RENEW MERCHANT ---------------- */}
      <ModalDialog
        open={Boolean(selectedMerchantId)}
        onOpenChange={(o) => !o && setSelectedMerchantId(null)}
        title={merchantDetail?.merchant?.businessName || "Manage Merchant"}
        description="Update plan tier, operational status, renewal date, or renew this merchant's subscription."
        wide
      >
        {detailLoading || !merchantDetail ? (
          <div className="py-10 text-center text-[13px] text-[#6B6C6E]">Loading merchant profile...</div>
        ) : (
          <div className="space-y-6">
            {merchantDetail.merchant?.externalUrl && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F0DFC8] bg-[#FFFDF9] px-4 py-2.5 text-[12px]">
                <span className="truncate font-mono-num text-[#1E1B1C]">
                  Live system: <strong>{merchantDetail.merchant.externalUrl}</strong>
                </span>
                <div className="flex gap-2">
                  <a
                    href={merchantDetail.merchant.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#A85F00] hover:underline"
                  >
                    Open site <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={`${String(merchantDetail.merchant.externalUrl).replace(/\/$/, "")}/desk`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#A85F00] hover:underline"
                  >
                    Open desk <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            )}
            {/* Edit Account Controls */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[12px] font-medium text-[#55514F] mb-1">Plan Tier</label>
                <select value={editPlan} onChange={(e) => setEditPlan(e.target.value)} className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]">
                  {PLAN_TIERS.map((p) => (
                    <option key={p} value={p}>{p} ({formatMoney(TIER_MONTHLY_BDT[p], currency)}/mo)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#55514F] mb-1">Account Status</label>
                <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]">
                  {STORE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#55514F] mb-1">Next Renewal Date</label>
                <input
                  type="date"
                  value={editRenewsAt}
                  onChange={(e) => setEditRenewsAt(e.target.value)}
                  className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#55514F] mb-1">Internal Operator Notes</label>
              <textarea
                rows={2}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Billing contact, SLA terms, or renewal follow-up notes..."
                className="nc-neu-input w-full rounded-xl px-3 py-2 text-[13px]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={adminSaving}
                onClick={handleSaveMerchant}
                className="nc-neu-btn min-h-10 rounded-xl px-4 text-[13px] font-semibold text-[#1E1B1C]"
              >
                {adminSaving ? "Saving..." : "Save account changes"}
              </button>
            </div>

            {/* Quick Service Renewal Panel */}
            <div className="rounded-2xl border border-[#F0DFC8] bg-[#FFFDF9] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-bold text-[#1E1B1C]">Renew Merchant Service</h3>
                <span className="font-mono-num text-[14px] font-bold text-[#A85F00]">
                  {formatMoney((TIER_MONTHLY_BDT[editPlan] || 0) * adminMonths, currency)}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#6B6C6E] mb-1">Renewal Term</label>
                  <select value={adminMonths} onChange={(e) => setAdminMonths(Number(e.target.value) as 1 | 3 | 12)} className="nc-neu-input w-full rounded-lg px-2.5 py-2 text-[12px]">
                    <option value={1}>1 Month (Monthly)</option>
                    <option value={3}>3 Months (Quarterly)</option>
                    <option value={12}>12 Months (Annual)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6B6C6E] mb-1">Payment Method</label>
                  <select value={adminMethod} onChange={(e) => setAdminMethod(e.target.value)} className="nc-neu-input w-full rounded-lg px-2.5 py-2 text-[12px]">
                    {PAYMENT_METHODS.map((pm) => <option key={pm} value={pm}>{pm}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6B6C6E] mb-1">Settlement Mode</label>
                  <select value={adminRenewMode} onChange={(e) => setAdminRenewMode(e.target.value as any)} className="nc-neu-input w-full rounded-lg px-2.5 py-2 text-[12px]">
                    <option value="activate_paid">Mark Paid &amp; Set Live</option>
                    <option value="issue_invoice">Issue Payable Invoice</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={adminSaving}
                  onClick={handleAdminRenew}
                  className="nc-neu-accent nc-btn-press inline-flex min-h-10 items-center gap-1.5 rounded-xl px-5 text-[13px] font-semibold text-[#1E1B1C]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {adminRenewMode === "activate_paid" ? "Renew & Activate Now" : "Send Renewal Invoice"}
                </button>
              </div>
            </div>

            {/* Merchant Members & Active Subscriptions */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E3E0DB] p-3.5">
                <div className="text-[12px] font-bold text-[#1E1B1C] mb-2">Team Members ({merchantDetail.members?.length || 0})</div>
                <div className="space-y-1.5 text-[12px]">
                  {merchantDetail.members?.map((mem: any) => (
                    <div key={mem.user_id} className="flex items-center justify-between gap-2">
                      <span className="truncate text-[#1E1B1C]">{mem.full_name} ({mem.email})</span>
                      <span className="shrink-0 rounded bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-semibold">{mem.role}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-[#E3E0DB] p-3.5">
                <div className="text-[12px] font-bold text-[#1E1B1C] mb-2">Subscriptions ({merchantDetail.subscriptions?.length || 0})</div>
                <div className="space-y-1.5 text-[12px]">
                  {!merchantDetail.subscriptions?.length ? (
                    <div className="text-[#6B6C6E]">No subscriptions yet — renew above to activate.</div>
                  ) : (
                    merchantDetail.subscriptions.map((sub: any) => (
                      <div key={sub.id} className="flex items-center justify-between gap-2">
                        <span className="truncate text-[#1E1B1C]">{sub.solutionName}</span>
                        <span className="shrink-0 font-mono-num text-[11px] text-[#6B6C6E]">{sub.status} · {formatDate(sub.renewsAt)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Invoices & Audit Trail */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E3E0DB] p-3.5">
                <div className="text-[12px] font-bold text-[#1E1B1C] mb-2">Recent Invoices ({merchantDetail.invoices?.length || 0})</div>
                <div className="space-y-1.5 text-[12px] max-h-36 overflow-y-auto">
                  {!merchantDetail.invoices?.length ? (
                    <div className="text-[#6B6C6E]">No invoices recorded.</div>
                  ) : (
                    merchantDetail.invoices.map((inv: any) => (
                      <div key={inv.id} className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <a
                            href={`/pay/i/${inv.pay_token}`}
                            target="_blank"
                            rel="noreferrer"
                            className="truncate font-medium text-[#A85F00] hover:underline"
                          >
                            {inv.invoice_number}
                          </a>
                          <button
                            type="button"
                            title="Copy payment link"
                            onClick={() => copyPayLink(inv.pay_token)}
                            className="shrink-0 rounded p-0.5 text-[#6B6C6E] hover:bg-[#F2F4F7] hover:text-[#1E1B1C]"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="shrink-0 font-mono-num text-[11px] text-[#55514F]">
                          {formatMoney(inv.total_minor, currency)} · {inv.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-[#E3E0DB] p-3.5">
                <div className="text-[12px] font-bold text-[#1E1B1C] mb-2">Recent Audit Trail ({merchantDetail.auditLogs?.length || 0})</div>
                <div className="space-y-1.5 text-[11.5px] max-h-36 overflow-y-auto">
                  {!merchantDetail.auditLogs?.length ? (
                    <div className="text-[#6B6C6E]">No audit events yet.</div>
                  ) : (
                    merchantDetail.auditLogs.map((aud: any) => (
                      <div key={aud.id} className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono-num text-[#1E1B1C]">{aud.action}</span>
                        <span className="shrink-0 text-[#6B6C6E]">{formatDate(aud.created_at)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
