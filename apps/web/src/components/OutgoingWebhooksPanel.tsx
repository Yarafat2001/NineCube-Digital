import React, { useEffect, useState } from "react";
import {
  Check,
  Copy,
  KeyRound,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
  Webhook,
  X
} from "lucide-react";
import { api, cachedApi, formatDate, getCachedData } from "../lib/api";
import { ModalDialog } from "./CubeMark";

export interface WebhookEventSpec {
  type: string;
  category: "Order" | "Inventory" | string;
  label: string;
  description: string;
}

export interface OutgoingWebhook {
  id: string;
  tenantId: string;
  name: string;
  targetUrl: string;
  events: string[];
  secretPreview: string;
  isActive: boolean;
  lastTriggeredAt: string | null;
  lastStatusCode: number | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  webhookName: string;
  targetUrl: string;
  outboxEventId: string | null;
  eventType: string;
  status: "delivered" | "failed";
  httpStatus: number | null;
  durationMs: number;
  responseExcerpt: string;
  isTest: boolean;
  createdAt: string;
}

interface WebhooksApiPayload {
  eventCatalog: WebhookEventSpec[];
  webhooks: OutgoingWebhook[];
  deliveries: WebhookDelivery[];
}

const DEFAULT_EVENT_CATALOG: WebhookEventSpec[] = [
  {
    type: "order.placed",
    category: "Order",
    label: "Order placed",
    description: "Triggered when a customer places a new storefront order."
  },
  {
    type: "shipment.booked",
    category: "Order",
    label: "Order dispatched",
    description: "Triggered when courier tracking is booked and an order moves to Shipped."
  },
  {
    type: "inventory.adjusted",
    category: "Inventory",
    label: "Stock adjusted",
    description: "Triggered on restocks, RTO returns, QC write-offs, or manual ledger adjustments."
  },
  {
    type: "inventory.below_reorder",
    category: "Inventory",
    label: "Low stock reorder alert",
    description: "Triggered when an active SKU drops at or below its reorder threshold."
  },
  {
    type: "product.created",
    category: "Inventory",
    label: "Product SKU created",
    description: "Triggered when a new SKU is added to the catalog and inventory ledger."
  }
];

function formatTimeShort(iso?: string | null): string {
  if (!iso) return "Never";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${formatDate(iso)} · ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

export function OutgoingWebhooksPanel({ onToast }: { onToast: (msg: string) => void }) {
  const cached = getCachedData<WebhooksApiPayload>("/api/connectors/webhooks");
  const [catalog, setCatalog] = useState<WebhookEventSpec[]>(() => cached?.eventCatalog || DEFAULT_EVENT_CATALOG);
  const [webhooks, setWebhooks] = useState<OutgoingWebhook[]>(() => cached?.webhooks || []);
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>(() => cached?.deliveries || []);
  const [loading, setLoading] = useState<boolean>(() => !cached);
  const [refreshing, setRefreshing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHook, setEditingHook] = useState<OutgoingWebhook | null>(null);
  const [formName, setFormName] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [formEvents, setFormEvents] = useState<string[]>(["order.placed", "inventory.adjusted"]);
  const [formActive, setFormActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ id: string; type: "delete" | "rotate" } | null>(null);
  const [revealedSecret, setRevealedSecret] = useState<{ name: string; secret: string } | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const applyPayload = (data: WebhooksApiPayload) => {
    if (Array.isArray(data?.eventCatalog) && data.eventCatalog.length > 0) {
      setCatalog(data.eventCatalog);
    }
    setWebhooks(data?.webhooks || []);
    setDeliveries(data?.deliveries || []);
  };

  const load = (force = false) => {
    if (force) setRefreshing(true);
    else if (!getCachedData("/api/connectors/webhooks")) setLoading(true);

    cachedApi<WebhooksApiPayload>("/api/connectors/webhooks", {
      force,
      onUpdate: (fresh) => applyPayload(fresh)
    })
      .then((res) => applyPayload(res))
      .catch((e: any) => onToast(e.message || "Failed to load outgoing webhooks"))
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    load(false);
    const onDomainEvent = () => load(true);
    window.addEventListener("nc:domain-event", onDomainEvent);
    return () => window.removeEventListener("nc:domain-event", onDomainEvent);
  }, []);

  const orderEvents = catalog.filter((e) => e.category === "Order");
  const inventoryEvents = catalog.filter((e) => e.category === "Inventory");
  const activeCount = webhooks.filter((w) => w.isActive).length;

  function openCreateModal() {
    setEditingHook(null);
    setFormName("");
    setFormUrl("");
    setFormEvents(["order.placed", "inventory.adjusted"]);
    setFormActive(true);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(hook: OutgoingWebhook) {
    setEditingHook(hook);
    setFormName(hook.name);
    setFormUrl(hook.targetUrl);
    setFormEvents(hook.events.length > 0 ? [...hook.events] : ["order.placed"]);
    setFormActive(hook.isActive);
    setFormError(null);
    setModalOpen(true);
  }

  function toggleEventSelection(eventType: string) {
    setFormEvents((prev) =>
      prev.includes(eventType) ? prev.filter((item) => item !== eventType) : [...prev, eventType]
    );
  }

  function selectCategoryEvents(categoryEvents: WebhookEventSpec[]) {
    const types = categoryEvents.map((e) => e.type);
    const allSelected = types.every((t) => formEvents.includes(t));
    if (allSelected) {
      setFormEvents((prev) => prev.filter((t) => !types.includes(t)));
    } else {
      setFormEvents((prev) => Array.from(new Set([...prev, ...types])));
    }
  }

  async function handleSaveWebhook(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const trimmedName = formName.trim();
    const trimmedUrl = formUrl.trim();
    if (trimmedName.length < 2) {
      setFormError("Provide an endpoint label of at least 2 characters.");
      return;
    }
    if (!trimmedUrl.toLowerCase().startsWith("https://")) {
      setFormError("Destination endpoint must use HTTPS (https://...).");
      return;
    }
    if (formEvents.length === 0) {
      setFormError("Select at least one order or inventory event to subscribe.");
      return;
    }

    setSaving(true);
    try {
      if (editingHook) {
        await api<{ webhook: OutgoingWebhook }>(`/api/connectors/webhooks/${encodeURIComponent(editingHook.id)}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: trimmedName,
            targetUrl: trimmedUrl,
            events: formEvents,
            isActive: formActive
          })
        });
        onToast(`Updated webhook "${trimmedName}".`);
      } else {
        const res = await api<{ webhook: OutgoingWebhook; signingSecret: string }>("/api/connectors/webhooks", {
          method: "POST",
          body: JSON.stringify({
            name: trimmedName,
            targetUrl: trimmedUrl,
            events: formEvents,
            isActive: formActive
          })
        });
        if (res.signingSecret) {
          setRevealedSecret({ name: res.webhook.name, secret: res.signingSecret });
          setCopiedSecret(false);
        }
        onToast(`Subscribed "${res.webhook.name}" to ${res.webhook.events.length} event(s).`);
      }
      setModalOpen(false);
      load(true);
    } catch (err: any) {
      setFormError(err.message || "Unable to save webhook configuration.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(hook: OutgoingWebhook) {
    setBusyId(hook.id);
    setConfirmAction(null);
    try {
      const next = !hook.isActive;
      await api(`/api/connectors/webhooks/${encodeURIComponent(hook.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: next })
      });
      onToast(`${hook.name} ${next ? "resumed" : "paused"}.`);
      load(true);
    } catch (err: any) {
      onToast(err.message || "Failed to update webhook status");
    } finally {
      setBusyId(null);
    }
  }

  async function handleTestDelivery(hook: OutgoingWebhook) {
    setBusyId(hook.id);
    setConfirmAction(null);
    try {
      const res = await api<{ delivery: WebhookDelivery }>(`/api/connectors/webhooks/${encodeURIComponent(hook.id)}/test`, {
        method: "POST",
        body: JSON.stringify({ eventType: hook.events[0] || "order.placed" })
      });
      const d = res.delivery;
      if (d.status === "delivered") {
        onToast(`Test ping delivered to ${hook.name} (HTTP ${d.httpStatus ?? 200} · ${d.durationMs}ms).`);
      } else {
        onToast(`Test delivery failed for ${hook.name}: ${d.responseExcerpt || "No response"}`);
      }
      load(true);
    } catch (err: any) {
      onToast(err.message || "Failed to send test ping");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRotateSecret(hook: OutgoingWebhook) {
    setBusyId(hook.id);
    setConfirmAction(null);
    try {
      const res = await api<{ webhook: OutgoingWebhook; signingSecret?: string }>(
        `/api/connectors/webhooks/${encodeURIComponent(hook.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ rotateSecret: true })
        }
      );
      if (res.signingSecret) {
        setRevealedSecret({ name: res.webhook.name, secret: res.signingSecret });
        setCopiedSecret(false);
      }
      onToast(`Rotated signing secret for ${hook.name}.`);
      load(true);
    } catch (err: any) {
      onToast(err.message || "Failed to rotate signing secret");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteWebhook(hook: OutgoingWebhook) {
    setBusyId(hook.id);
    setConfirmAction(null);
    try {
      await api(`/api/connectors/webhooks/${encodeURIComponent(hook.id)}`, {
        method: "DELETE"
      });
      onToast(`Removed webhook "${hook.name}".`);
      load(true);
    } catch (err: any) {
      onToast(err.message || "Failed to remove webhook");
    } finally {
      setBusyId(null);
    }
  }

  async function copySecretToClipboard() {
    if (!revealedSecret?.secret) return;
    try {
      await navigator.clipboard.writeText(revealedSecret.secret);
      setCopiedSecret(true);
      onToast("Signing secret copied to clipboard.");
    } catch {
      onToast("Copy failed — select and copy the secret manually.");
    }
  }

  return (
    <section className="nc-neu-card nc-card-pad space-y-5 rounded-2xl" aria-labelledby="outgoing-webhooks-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Webhook className="h-4 w-4 text-[#A85F00]" aria-hidden="true" />
            <h2 id="outgoing-webhooks-heading" className="nc-card-title text-[#1E1B1C]">
              Outgoing Webhooks (Real-Time Order &amp; Inventory Events)
            </h2>
          </div>
          <p className="nc-text-xs mt-1 text-[#55514F]">
            Push signed HTTPS JSON payloads whenever orders are placed, shipments dispatch, stock adjusts, or SKUs hit reorder thresholds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-num nc-text-xs rounded-lg border border-[#E3E0DB] bg-[#F7F5F2] px-2.5 py-1.5 text-[#55514F]">
            {activeCount} active · {webhooks.length} total
          </span>
          <button
            type="button"
            onClick={() => load(true)}
            disabled={refreshing}
            className="nc-neu-btn nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 font-medium text-[#1E1B1C]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="nc-btn-press nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#1E1B1C] px-3.5 font-semibold text-white hover:bg-[#322D2E]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add webhook</span>
          </button>
        </div>
      </div>

      {revealedSecret && (
        <div
          role="status"
          className="rounded-xl border border-[#F0DFC8] bg-[#FFFDF9] p-4 text-[#1E1B1C]"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#A85F00]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>One-time signing secret for {revealedSecret.name}</span>
              </div>
              <p className="nc-text-xs mt-1 text-[#55514F]">
                Store this secret safely now — it will be masked on subsequent views. Verify incoming requests using the{" "}
                <code className="font-mono-num rounded bg-[#F5EFE4] px-1 py-0.5 text-[#1E1B1C]">X-NineCube-Signature</code>{" "}
                HMAC-SHA256 header.
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <code className="font-mono-num nc-text-xs break-all rounded-lg border border-[#E6D6BC] bg-white px-3 py-2 font-medium text-[#1E1B1C]">
                  {revealedSecret.secret}
                </code>
                <button
                  type="button"
                  onClick={copySecretToClipboard}
                  className="nc-neu-accent nc-text-xs inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 font-semibold text-[#1E1B1C]"
                >
                  {copiedSecret ? <Check className="h-3.5 w-3.5 text-[#197A50]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedSecret ? "Copied" : "Copy secret"}</span>
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRevealedSecret(null)}
              aria-label="Dismiss signing secret banner"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E6D6BC] bg-white text-[#55514F] hover:text-[#1E1B1C]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="nc-neu-inset rounded-xl p-6 text-center text-xs text-[#6B6C6E]">
          Loading outgoing webhook endpoints...
        </div>
      ) : webhooks.length === 0 ? (
        <div className="nc-neu-inset flex flex-col items-start justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center">
          <div>
            <div className="nc-text-sm font-semibold text-[#1E1B1C]">No outgoing webhook endpoints configured</div>
            <p className="nc-text-xs mt-1 max-w-2xl text-[#55514F]">
              Connect your ERP, 3PL warehouse, or custom backend to receive real-time signed HTTPS notifications for{" "}
              <span className="font-mono-num">order.placed</span>, <span className="font-mono-num">shipment.booked</span>,{" "}
              <span className="font-mono-num">inventory.adjusted</span>, and <span className="font-mono-num">inventory.below_reorder</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="nc-neu-accent nc-btn-press nc-text-xs inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-4 font-semibold text-[#1E1B1C]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Configure first webhook</span>
          </button>
        </div>
      ) : (
        <div className="nc-neu-table-wrap">
          <table className="nc-neu-table nc-text-sm">
            <thead>
              <tr>
                <th>Endpoint &amp; Secret</th>
                <th>Subscribed Events</th>
                <th>Status</th>
                <th>Last Delivery</th>
                <th className="text-right">Controls</th>
              </tr>
            </thead>
            <tbody>
              {webhooks.map((hook) => {
                const isBusy = busyId === hook.id;
                const isConfirmDelete = confirmAction?.id === hook.id && confirmAction.type === "delete";
                const isConfirmRotate = confirmAction?.id === hook.id && confirmAction.type === "rotate";

                return (
                  <tr key={hook.id}>
                    <td className="align-top">
                      <div className="font-semibold text-[#1E1B1C]">{hook.name}</div>
                      <div
                        className="font-mono-num nc-text-xs mt-0.5 max-w-[280px] truncate text-[#55514F]"
                        title={hook.targetUrl}
                      >
                        {hook.targetUrl}
                      </div>
                      <div className="font-mono-num nc-text-xs mt-1 text-[#6B6C6E]">
                        Secret: {hook.secretPreview}
                      </div>
                    </td>

                    <td className="align-top">
                      <div className="flex max-w-[260px] flex-wrap gap-1.5">
                        {hook.events.map((ev) => (
                          <span
                            key={ev}
                            className="font-mono-num rounded-md border border-[#E3E0DB] bg-[#F7F5F2] px-2 py-0.5 text-[11px] font-medium text-[#322D2E]"
                          >
                            {ev}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="align-top">
                      <span
                        className={`nc-text-xs inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-medium ${
                          hook.isActive ? "bg-[#E6F5ED] text-[#1E8A5C]" : "bg-[#EFECE7] text-[#55514F]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${hook.isActive ? "bg-[#1E8A5C]" : "bg-[#8A8580]"}`}
                          aria-hidden="true"
                        />
                        <span>{hook.isActive ? "Active" : "Paused"}</span>
                      </span>
                    </td>

                    <td className="align-top">
                      {hook.lastTriggeredAt ? (
                        <div>
                          <div className="font-mono-num nc-text-xs flex items-center gap-1.5">
                            <span
                              className={`font-semibold ${
                                hook.lastError ? "text-[#C24444]" : "text-[#197A50]"
                              }`}
                            >
                              {hook.lastStatusCode ? `HTTP ${hook.lastStatusCode}` : hook.lastError ? "Failed" : "Delivered"}
                            </span>
                            <span className="text-[#6B6C6E]">· {formatTimeShort(hook.lastTriggeredAt)}</span>
                          </div>
                          {hook.lastError && (
                            <div className="nc-text-xs mt-0.5 max-w-[210px] truncate text-[#C24444]" title={hook.lastError}>
                              {hook.lastError}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="nc-text-xs text-[#6B6C6E]">Never triggered</span>
                      )}
                    </td>

                    <td className="align-top text-right">
                      {isConfirmDelete ? (
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <span className="nc-text-xs font-medium text-[#C24444]">Remove?</span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteWebhook(hook)}
                            className="min-h-8 rounded-lg bg-[#C24444] px-2.5 text-xs font-semibold text-white hover:bg-[#A63535]"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmAction(null)}
                            className="nc-neu-btn min-h-8 rounded-lg px-2.5 text-xs font-medium text-[#1E1B1C]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : isConfirmRotate ? (
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <span className="nc-text-xs font-medium text-[#A85F00]">Rotate secret?</span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRotateSecret(hook)}
                            className="nc-neu-accent min-h-8 rounded-lg px-2.5 text-xs font-semibold text-[#1E1B1C]"
                          >
                            Rotate
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmAction(null)}
                            className="nc-neu-btn min-h-8 rounded-lg px-2.5 text-xs font-medium text-[#1E1B1C]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleTestDelivery(hook)}
                            title="Send signed test event"
                            className="nc-neu-accent nc-text-xs inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 font-semibold text-[#1E1B1C] disabled:opacity-50"
                          >
                            <Send className="h-3 w-3" />
                            <span>Test</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleActive(hook)}
                            title={hook.isActive ? "Pause deliveries" : "Resume deliveries"}
                            className="nc-neu-btn nc-text-xs inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 font-medium text-[#1E1B1C] disabled:opacity-50"
                          >
                            {hook.isActive ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                            <span>{hook.isActive ? "Pause" : "Resume"}</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => openEditModal(hook)}
                            aria-label={`Edit ${hook.name}`}
                            title="Edit endpoint & event subscriptions"
                            className="nc-neu-btn inline-flex min-h-9 items-center justify-center rounded-lg px-2.5 text-xs text-[#1E1B1C] disabled:opacity-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmAction({ id: hook.id, type: "rotate" })}
                            aria-label={`Rotate secret for ${hook.name}`}
                            title="Rotate signing secret"
                            className="nc-neu-btn inline-flex min-h-9 items-center justify-center rounded-lg px-2.5 text-xs text-[#A85F00] disabled:opacity-50"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmAction({ id: hook.id, type: "delete" })}
                            aria-label={`Delete ${hook.name}`}
                            title="Delete webhook endpoint"
                            className="nc-neu-btn inline-flex min-h-9 items-center justify-center rounded-lg px-2.5 text-xs text-[#C24444] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="border-t border-[#E5E0D6] pt-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="nc-text-xs font-semibold uppercase tracking-wider text-[#6B6C6E]">
            Recent Webhook Deliveries
          </div>
          <span className="font-mono-num nc-text-xs text-[#6B6C6E]">{deliveries.length} latest attempt(s)</span>
        </div>

        {deliveries.length > 0 ? (
          <div className="nc-neu-table-wrap">
            <table className="nc-neu-table nc-text-sm">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Endpoint</th>
                  <th>Outcome</th>
                  <th className="text-right">Latency</th>
                  <th className="text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.slice(0, 12).map((d) => (
                  <tr key={d.id}>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-num nc-text-xs font-medium text-[#1E1B1C]">{d.eventType}</span>
                        {d.isTest && (
                          <span className="rounded border border-[#E3E0DB] bg-[#F7F5F2] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#6B6C6E]">
                            Test
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="nc-text-xs font-medium text-[#1E1B1C]">{d.webhookName}</div>
                      <div className="nc-text-xs max-w-[260px] truncate text-[#6B6C6E]" title={d.responseExcerpt}>
                        {d.responseExcerpt || d.targetUrl}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`font-mono-num nc-text-xs inline-flex items-center rounded-md px-2 py-0.5 font-medium ${
                          d.status === "delivered"
                            ? "bg-[#E6F5ED] text-[#1E8A5C]"
                            : "bg-[#FCEBEB] text-[#C24444]"
                        }`}
                      >
                        {d.status === "delivered"
                          ? `Delivered${d.httpStatus ? ` · ${d.httpStatus}` : ""}`
                          : `Failed${d.httpStatus ? ` · ${d.httpStatus}` : ""}`}
                      </span>
                    </td>
                    <td className="font-mono-num nc-text-xs text-right text-[#55514F]">{d.durationMs}ms</td>
                    <td className="font-mono-num nc-text-xs text-right text-[#6B6C6E]">{formatTimeShort(d.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="nc-text-xs text-[#6B6C6E]">
            Delivery attempts appear here after clicking <strong>Test</strong> on an endpoint or when real-time order and inventory events fire.
          </p>
        )}
      </div>

      <ModalDialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        wide
        title={editingHook ? `Edit webhook: ${editingHook.name}` : "Subscribe outgoing webhook endpoint"}
        description="Deliver signed real-time JSON events over HTTPS whenever orders or inventory change in this workspace."
      >
        <form onSubmit={handleSaveWebhook} className="space-y-4">
          {formError && (
            <div role="alert" className="rounded-xl border border-[#F2C6C6] bg-[#FCEBEB] px-3.5 py-2.5 text-xs font-medium text-[#A63535]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wh-name" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                Endpoint label
              </label>
              <input
                id="wh-name"
                type="text"
                required
                maxLength={100}
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Dhaka ERP Inventory Listener"
                className="nc-neu-inset nc-text-sm w-full rounded-xl px-3.5 py-2.5 text-[#1E1B1C] placeholder:text-[#8A8580] focus:outline-none focus:ring-2 focus:ring-[#F59626]/40"
              />
            </div>

            <div>
              <label htmlFor="wh-url" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                Destination HTTPS URL
              </label>
              <input
                id="wh-url"
                type="url"
                required
                maxLength={500}
                value={formUrl}
                onChange={(e) => setFormUrl(e.target.value)}
                placeholder="https://api.yourstore.com/webhooks/ninecube"
                className="nc-neu-inset font-mono-num nc-text-xs w-full rounded-xl px-3.5 py-2.5 text-[#1E1B1C] placeholder:text-[#8A8580] focus:outline-none focus:ring-2 focus:ring-[#F59626]/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#E3E0DB] bg-[#F8F6F2] p-3.5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="nc-text-xs font-semibold uppercase tracking-wider text-[#1E1B1C]">
                  Order &amp; Fulfillment Events
                </span>
                <button
                  type="button"
                  onClick={() => selectCategoryEvents(orderEvents)}
                  className="nc-text-xs font-medium text-[#A85F00] hover:underline"
                >
                  {orderEvents.every((e) => formEvents.includes(e.type)) ? "Clear order" : "Select all"}
                </button>
              </div>
              <div className="space-y-2">
                {orderEvents.map((ev) => {
                  const checked = formEvents.includes(ev.type);
                  return (
                    <label
                      key={ev.type}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 transition-colors ${
                        checked ? "border-[#F59626] bg-[#FFFDF9]" : "border-[#E5E0D6] bg-white hover:border-[#D4CEC3]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleEventSelection(ev.type)}
                        className="mt-0.5 h-4 w-4 rounded border-[#C7C1B8] accent-[#1E1B1C]"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="nc-text-xs font-semibold text-[#1E1B1C]">{ev.label}</span>
                          <code className="font-mono-num text-[11px] text-[#A85F00]">{ev.type}</code>
                        </div>
                        <p className="nc-text-xs mt-0.5 text-[#55514F]">{ev.description}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[#E3E0DB] bg-[#F8F6F2] p-3.5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="nc-text-xs font-semibold uppercase tracking-wider text-[#1E1B1C]">
                  Inventory &amp; Catalog Events
                </span>
                <button
                  type="button"
                  onClick={() => selectCategoryEvents(inventoryEvents)}
                  className="nc-text-xs font-medium text-[#A85F00] hover:underline"
                >
                  {inventoryEvents.every((e) => formEvents.includes(e.type)) ? "Clear inventory" : "Select all"}
                </button>
              </div>
              <div className="space-y-2">
                {inventoryEvents.map((ev) => {
                  const checked = formEvents.includes(ev.type);
                  return (
                    <label
                      key={ev.type}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 transition-colors ${
                        checked ? "border-[#F59626] bg-[#FFFDF9]" : "border-[#E5E0D6] bg-white hover:border-[#D4CEC3]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleEventSelection(ev.type)}
                        className="mt-0.5 h-4 w-4 rounded border-[#C7C1B8] accent-[#1E1B1C]"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="nc-text-xs font-semibold text-[#1E1B1C]">{ev.label}</span>
                          <code className="font-mono-num text-[11px] text-[#A85F00]">{ev.type}</code>
                        </div>
                        <p className="nc-text-xs mt-0.5 text-[#55514F]">{ev.description}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E0D6] pt-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1E1B1C]">
              <input
                type="checkbox"
                checked={formActive}
                onChange={(e) => setFormActive(e.target.checked)}
                className="h-4 w-4 rounded border-[#C7C1B8] accent-[#1E1B1C]"
              />
              <span>Deliver real-time events immediately (Active)</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="nc-neu-btn nc-text-xs min-h-10 rounded-xl px-4 font-medium text-[#1E1B1C]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="nc-btn-press nc-text-xs min-h-10 rounded-xl bg-[#1E1B1C] px-4 font-semibold text-white hover:bg-[#322D2E] disabled:opacity-60"
              >
                {saving ? "Saving..." : editingHook ? "Save changes" : "Create webhook"}
              </button>
            </div>
          </div>
        </form>
      </ModalDialog>
    </section>
  );
}
