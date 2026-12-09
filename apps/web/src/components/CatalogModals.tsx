import React, { useState } from "react";
import { Check, ShieldCheck, X } from "lucide-react";
import { api, CurrencyCode, formatMoney } from "../lib/api";
import { BundledTier, CatalogModule } from "../lib/solutionsCatalog";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";

export function ModuleServicePreviewModal({
  item,
  mode,
  currency: currencyOverride,
  showPricing = true,
  onClose,
  onTrySandbox,
  onEnlist
}: {
  item: CatalogModule | null;
  mode?: "saas" | "custom";
  currency?: CurrencyCode;
  showPricing?: boolean;
  onClose: () => void;
  onTrySandbox: () => void;
  onEnlist: (planTier?: string, note?: string) => void;
}) {
  const { copy, currency: contextCurrency, catalogTab, getModuleOrServicePrice } = useServiceConfiguration();
  const [simStep, setSimStep] = useState(0);

  if (!item) return null;

  const currency = currencyOverride ?? contextCurrency;
  const activeMode = mode ?? catalogTab;
  const activeStep = copy.modals.previewSteps[simStep] || copy.modals.previewSteps[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141112]/65 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={onClose}
    >
      <div
        className="nc-neu-card nc-card-pad max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#DFDBD3] pb-4">
          <div>
            <div className="nc-eyebrow text-[#9E5700]">
              Interactive Preview · {item.type || item.model}
            </div>
            <h3 id="preview-modal-title" className="font-display nc-h3 mt-1 text-[#141213]">
              {item.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="nc-neu-btn inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#141213]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="nc-body mt-4 text-[#504C4A]">{item.desc}</p>

        <div className="mt-5 rounded-xl border border-[#CFC9BE] bg-[#EAE6DF]/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="nc-text-xs font-semibold text-[#141213]">
              {copy.modals.previewWorkflowTitle}
            </span>
            <div className="flex gap-1.5">
              {["01 · Setup", "02 · Daily Action", "03 · Outcome"].map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setSimStep(idx)}
                  className={`font-mono-num nc-text-xs rounded-lg px-2.5 py-1 font-medium transition-colors ${
                    simStep === idx
                      ? "bg-[#141213] text-[#F8F5F0]"
                      : "bg-white text-[#504C4A] hover:text-[#141213]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-[#DFDBD3] bg-white p-4">
            <div className={`nc-text-xs font-semibold ${activeStep.accentClass}`}>
              {activeStep.title}
            </div>
            <p className="nc-text-sm mt-1 text-[#141213]">
              {activeStep.body(item.name)}
            </p>
          </div>
        </div>

        {item.features && item.features.length > 0 && (
          <div className="mt-5">
            <div className="nc-text-xs font-semibold text-[#141213]">
              {copy.modals.previewIncludedTitle}
            </div>
            <ul className="nc-text-sm mt-2.5 grid grid-cols-1 gap-2 text-[#2A2627] sm:grid-cols-2">
              {item.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DFDBD3] pt-4">
          {showPricing ? (
            <div>
              <div className="nc-text-xs text-[#6E6966]">
                {copy.modals.previewInvestmentLabel(currency)}
              </div>
              <div className="font-mono-num text-lg font-semibold text-[#141213]">
                {getModuleOrServicePrice(item, activeMode, currency)}
              </div>
            </div>
          ) : (
            <div className="nc-text-xs font-medium text-[#504C4A]">
              {activeMode === "saas"
                ? "Included in bundled plans · 14-day free trial"
                : "Scoped after a 45-minute workflow walkthrough"}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onTrySandbox();
              }}
              className="nc-neu-btn nc-text-xs min-h-10 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213]"
            >
              {copy.plans.freeTrialLabel}
            </button>
            <button
              type="button"
              onClick={() => {
                const name = item.name;
                onClose();
                onEnlist(undefined, `Interested in ${name} after previewing live demo.`);
              }}
              className="nc-neu-accent nc-text-xs min-h-10 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213]"
            >
              {copy.solutions.customEnlistCta}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PlanBuyModal({
  tier,
  billingCycle: billingCycleOverride,
  currency: currencyOverride,
  onClose,
  onGoSignUp,
  onToast
}: {
  tier: BundledTier | null;
  billingCycle?: "monthly" | "yearly";
  currency?: CurrencyCode;
  onClose: () => void;
  onGoSignUp: () => void;
  onToast: (msg: string) => void;
}) {
  const {
    copy,
    billingCycle: contextBillingCycle,
    currency: contextCurrency,
    getTierTotalPrice
  } = useServiceConfiguration();
  const billingCycle = billingCycleOverride ?? contextBillingCycle;
  const currency = currencyOverride ?? contextCurrency;
  const [buyForm, setBuyForm] = useState({
    name: "",
    email: "",
    phone: "",
    businessName: "",
    paymentChannel: "SSLCommerz / bKash"
  });
  const [submitting, setSubmitting] = useState(false);

  if (!tier) return null;

  async function submitBuyOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!tier) return;
    setSubmitting(true);
    try {
      const priceLabel = formatMoney(getTierTotalPrice(tier, billingCycle), currency);
      await api("/api/contact", {
        method: "POST",
        body: JSON.stringify({
          name: buyForm.name,
          email: buyForm.email,
          phone: buyForm.phone,
          businessName: buyForm.businessName,
          planTier: tier.id,
          notes: `BUY NOW ENROLLMENT: ${tier.name} (${billingCycle.toUpperCase()}, ${priceLabel} ${currency}) via ${buyForm.paymentChannel}.`
        })
      });
      onToast(`Enrollment logged for ${tier.name} (${billingCycle}). Complete workspace setup next.`);
      onClose();
      onGoSignUp();
    } catch (err: any) {
      onToast(err.message || "Could not process plan enrollment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141112]/65 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="buy-modal-title"
      onClick={onClose}
    >
      <div
        className="nc-neu-card nc-card-pad max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#DFDBD3] pb-4">
          <div>
            <div className="nc-eyebrow text-[#9E5700]">
              {copy.modals.buyModalSubtitle(billingCycle)}
            </div>
            <h3 id="buy-modal-title" className="font-display nc-h3 mt-1 text-[#141213]">
              Subscribe to {tier.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enrollment modal"
            className="nc-neu-btn inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#141213]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#EAE6DF]/75 p-4">
          <div>
            <div className="nc-text-xs font-medium text-[#6E6966]">
              {copy.modals.buySelectedBillingLabel(currency)}
            </div>
            <div className="nc-text-sm font-semibold text-[#141213]">
              {tier.name} · {billingCycle === "yearly" ? "Yearly (20% off)" : "Monthly"}
            </div>
          </div>
          <div className="font-mono-num text-right text-lg font-semibold text-[#141213]">
            {formatMoney(getTierTotalPrice(tier, billingCycle), currency)}
          </div>
        </div>

        <form onSubmit={submitBuyOrder} className="mt-4 space-y-3.5">
          <div>
            <label htmlFor="buy-name" className="nc-text-xs mb-1 block font-medium text-[#141213]">Full name *</label>
            <input
              id="buy-name"
              required
              value={buyForm.name}
              onChange={(e) => setBuyForm({ ...buyForm, name: e.target.value })}
              placeholder="Tariqul Islam"
              className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="buy-email" className="nc-text-xs mb-1 block font-medium text-[#141213]">Work email *</label>
              <input
                id="buy-email"
                type="email"
                required
                value={buyForm.email}
                onChange={(e) => setBuyForm({ ...buyForm, email: e.target.value })}
                placeholder="founder@company.com"
                className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
              />
            </div>
            <div>
              <label htmlFor="buy-phone" className="nc-text-xs mb-1 block font-medium text-[#141213]">Phone / WhatsApp *</label>
              <input
                id="buy-phone"
                required
                value={buyForm.phone}
                onChange={(e) => setBuyForm({ ...buyForm, phone: e.target.value })}
                placeholder="+880 17XX XXXXXX"
                className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
              />
            </div>
          </div>
          <div>
            <label htmlFor="buy-biz" className="nc-text-xs mb-1 block font-medium text-[#141213]">Business name *</label>
            <input
              id="buy-biz"
              required
              minLength={2}
              value={buyForm.businessName}
              onChange={(e) => setBuyForm({ ...buyForm, businessName: e.target.value })}
              placeholder="Your organization name"
              className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
            />
          </div>
          <div>
            <label htmlFor="buy-pay" className="nc-text-xs mb-1 block font-medium text-[#141213]">Preferred payment channel</label>
            <select
              id="buy-pay"
              value={buyForm.paymentChannel}
              onChange={(e) => setBuyForm({ ...buyForm, paymentChannel: e.target.value })}
              className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3"
            >
              <option value="SSLCommerz / bKash">SSLCommerz / bKash (BDT)</option>
              <option value="Stripe Card">Stripe Card (USD)</option>
              <option value="Corporate Bank Transfer">Corporate Bank Transfer</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <span className="nc-text-xs flex items-center gap-1.5 text-[#504C4A]">
              <ShieldCheck className="h-4 w-4 text-[#1E8A5C]" />
              <span>{copy.modals.buyWorkspaceReadyLabel}</span>
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="nc-neu-accent nc-text-sm min-h-11 whitespace-nowrap rounded-xl px-5 font-semibold text-[#141213] disabled:opacity-60"
            >
              {submitting ? "Processing..." : copy.modals.buyConfirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
