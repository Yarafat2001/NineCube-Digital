import React, { useState } from "react";
import { ArrowLeft, Check, Eye, EyeOff, Lock, Shield, UserCheck } from "lucide-react";
import { api, ApiError, AuthUser } from "../lib/api";
import {
  BUSINESS_STAGES,
  BUSINESS_TYPES,
  FieldErrors,
  fieldErrorsFromApi,
  clearEnlistDraft,
  readEnlistDraft,
  validateRegistration
} from "../lib/businessProfile";
import { CubeMark } from "./CubeMark";

const DEMO_ROLES: { role: "Owner" | "Staff" | "Inventory" | "Customer"; name: string; scope: string }[] = [
  { role: "Staff", name: "Nadia Karim (Staff / Ops)", scope: "Orders, Invoices, Teams & Budgets, Help Desk (blocked from Owner P&L & Void)" },
  { role: "Inventory", name: "Rafiq Hasan (Inventory Lead)", scope: "SKUs, Pick/Pack, Atomic Stock Ledger (blocked from Finance & Invoicing)" },
  { role: "Customer", name: "Amina Chowdhury (Customer)", scope: "Scoped strictly to own Orders, Tickets, and Hosted Invoices" }
];

const AUTH_MODES: { id: "login" | "register" | "roles"; label: string }[] = [
  { id: "login", label: "Sign In" },
  { id: "register", label: "Create Account" },
  { id: "roles", label: "Testing & Sandbox" }
];

export function AuthGate({
  initialMode = "login",
  onAuthenticated,
  onBackPublic,
  onToast
}: {
  initialMode?: "roles" | "login" | "register";
  onAuthenticated: (user: AuthUser) => void;
  onBackPublic: () => void;
  onToast: (msg: string) => void;
}) {
  const [mode, setMode] = useState<"roles" | "login" | "register">(initialMode);

  React.useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);
  const [showPw, setShowPw] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [reg, setReg] = useState(() => {
    const draft = readEnlistDraft();
    return {
      fullName: draft.fullName || "",
      businessName: draft.businessName || "",
      email: draft.email || "",
      phone: draft.phone || "",
      businessType: draft.businessType || "",
      stage: draft.stage || BUSINESS_STAGES[0],
      password: ""
    };
  });
  const [regErrors, setRegErrors] = useState<FieldErrors>({});
  const [prefilled] = useState(() => {
    const draft = readEnlistDraft();
    return Boolean(draft.fullName || draft.businessName || draft.email || draft.phone);
  });

  function updateReg(field: keyof typeof reg, value: string) {
    setReg((prev) => ({ ...prev, [field]: value }));
    setRegErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function loginWithRole(role: "Owner" | "Staff" | "Inventory" | "Customer") {
    setBusy(true);
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ demoRole: role })
      });
      onToast(`Signed in as ${res.user.fullName} (${res.user.role})`);
      onAuthenticated(res.user);
    } catch (err: any) {
      onToast(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function quickEmailLogin(email: string, label: string, password = "NineCube2026!") {
    setBusy(true);
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      onToast(`Signed in as ${label}`);
      onAuthenticated(res.user);
    } catch (err: any) {
      onToast(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function launchSandbox() {
    setBusy(true);
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/sandbox", { method: "POST" });
      onToast("Isolated 24-hour sandbox provisioned.");
      onAuthenticated(res.user);
    } catch (err: any) {
      onToast(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      onToast(`Signed in as ${res.user.fullName}`);
      onAuthenticated(res.user);
    } catch (err: any) {
      onToast(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitRegister(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      fullName: reg.fullName.trim(),
      businessName: reg.businessName.trim(),
      email: reg.email.trim(),
      phone: reg.phone.trim(),
      businessType: reg.businessType,
      stage: reg.stage,
      password: reg.password
    };
    const validation = validateRegistration(payload, "all");
    if (Object.keys(validation).length > 0) {
      setRegErrors(validation);
      onToast("Please correct the highlighted registration fields.");
      return;
    }

    setBusy(true);
    setRegErrors({});
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      clearEnlistDraft();
      onToast(`Free account created for ${res.user.businessName}.`);
      onAuthenticated(res.user);
    } catch (err: any) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setRegErrors({ email: err.message });
        } else {
          setRegErrors(fieldErrorsFromApi(err));
        }
      }
      onToast(err.message || "Could not create your workspace.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-12">
      {/* Left dark panel: Real 3-Layer Ledger Flow Card */}
      <div className="flex flex-col justify-between bg-[#141112] p-5 text-[#F3EFEA] sm:p-8 lg:col-span-5 lg:p-10 xl:p-12">
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CubeMark size={30} darkPanel />
              <div>
                <div className="text-[15px] font-semibold">NineCube</div>
                <div className="text-[11px] text-[#8E8780]">Merchant Hub &amp; CMP</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onBackPublic}
              className="nc-text-xs inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[rgba(239,233,222,0.12)] px-3.5 text-[#B5AEA7] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Public site
            </button>
          </div>

          <h1 className="font-display mt-8 text-[clamp(1.75rem,1.25rem+1.75vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.03em] lg:mt-10">
            Run your business simply. Audit every number.
          </h1>
          <p className="nc-lead mt-4 max-w-[44ch] text-[#B5AEA7]">
            One recordable workspace connecting your storefront, stock ledger, invoices, 7-team budgets, and executive CMP cockpit.
          </p>

          <div className="nc-text-sm mt-7 space-y-3">
            {[
              ["5-role RBAC enforcement", "Owner, Staff, Inventory, Customer, and Guest strictly isolated."],
              ["Atomic stock & minor-unit math", "Zero oversells and zero floating-point rounding drift."],
              ["Immutable audit trail", "Every invoice void, restock, and connector change is logged."]
            ].map(([title, sub]) => (
              <div key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#F59626] text-[#141112]">
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <div>
                  <div className="font-medium text-[#F3EFEA]">{title}</div>
                  <div className="text-[#8E8780]">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Smoked-glass product artifact */}
        <div className="nc-glass-dark mt-8 hidden rounded-2xl p-4 lg:block">
          <div className="nc-text-xs flex items-center justify-between text-[#8E8780]">
            <span>Live record flow</span>
            <span className="font-mono-num text-[#4CC38A]">ACID · audit_logs</span>
          </div>
          <div className="nc-text-xs mt-3 space-y-2">
            <div className="nc-neu-dark-card flex items-center justify-between rounded-xl px-3 py-2">
              <span>1. Storefront Order NC-1024</span>
              <span className="font-mono-num text-[#F59626]">-1 SKU lock</span>
            </div>
            <div className="nc-neu-dark-card flex items-center justify-between rounded-xl px-3 py-2">
              <span>2. Hosted Pay Link IPN</span>
              <span className="font-mono-num text-[#4CC38A]">Settled BDT 5,400</span>
            </div>
            <div className="nc-neu-dark-card flex items-center justify-between rounded-xl px-3 py-2">
              <span>3. Layer 4 CMP Cockpit</span>
              <span className="font-mono-num text-[#B5AEA7]">Margin reconciled</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel: Testing Role Switcher / Sign in / Free Merchant Registration */}
      <div className="flex items-center justify-center bg-[#F3F0EA] p-4 sm:p-8 lg:col-span-7 lg:p-10 xl:p-12">
        <div className="w-full max-w-[620px]">
          <div className="nc-neu-inset mb-6 flex flex-wrap gap-1.5 rounded-xl p-1.5">
            {AUTH_MODES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={mode === id}
                onClick={() => setMode(id)}
                className={`nc-text-xs min-h-10 min-w-[110px] flex-1 rounded-lg px-3 font-medium transition-colors ${
                  mode === id
                    ? "nc-neu-card font-semibold text-[#A85F00] ring-1 ring-[#F59626]/45"
                    : "text-[#55514F] hover:text-[#1E1B1C]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === "roles" && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display nc-h3 text-[clamp(1.2rem,1.05rem+0.55vw,1.45rem)] font-semibold tracking-[-0.02em]">Choose your workspace</h2>
                <p className="nc-body mt-1 text-[#55514F]">
                  NineCube HQ Admin and Client Merchant Portals are strictly separated.
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => quickEmailLogin("admin@ninecubedigital.online", "NineCube HQ Admin")}
                  className="nc-neu-card nc-transition nc-btn-press nc-card-pad-sm flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-[#F0DFC8] bg-[#FFFDF9] text-left hover:border-[#F59626] disabled:opacity-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 shrink-0 text-[#067647]" strokeWidth={1.75} />
                      <span className="nc-text-sm font-semibold text-[#1E1B1C]">NineCube HQ Admin (Platform Control)</span>
                    </div>
                    <div className="nc-text-xs mt-0.5 text-[#55514F]">admin@ninecubedigital.online — Manage all merchants, service catalog, renewals, leads &amp; tickets</div>
                  </div>
                  <span className="nc-text-xs shrink-0 rounded-md bg-[#1E1B1C] px-2.5 py-1 font-medium text-white">HQ</span>
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => quickEmailLogin("md@rexyl.net", "Rexyl Managing Director", "ChangeMe!2026")}
                  className="nc-neu-card nc-transition nc-btn-press nc-card-pad-sm flex min-h-14 w-full items-center justify-between gap-3 rounded-xl text-left hover:border-[#F59626] disabled:opacity-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 shrink-0 text-[#A85F00]" strokeWidth={1.75} />
                      <span className="nc-text-sm font-semibold text-[#1E1B1C]">Rexyl Managing Director (MD)</span>
                    </div>
                    <div className="nc-text-xs mt-0.5 text-[#55514F]">md@rexyl.net — Sourcing Desk CRM alignment, SEO, Social, Inventory &amp; Billing</div>
                  </div>
                  <span className="nc-text-xs shrink-0 rounded-md border border-[#E3E0DB] bg-white px-2.5 py-1 font-medium">MD</span>
                </button>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    { email: "lead@rexyl.net", label: "Sourcing Lead", tag: "Lead" },
                    { email: "coordinator@rexyl.net", label: "Coordinator", tag: "Coord" },
                    { email: "finance@rexyl.net", label: "Finance", tag: "Finance" }
                  ].map((rx) => (
                    <button
                      key={rx.email}
                      type="button"
                      disabled={busy}
                      onClick={() => quickEmailLogin(rx.email, `Rexyl ${rx.label}`, "ChangeMe!2026")}
                      className="nc-neu-btn nc-transition nc-btn-press flex min-h-10 items-center justify-between rounded-lg px-3 text-[12px] font-medium text-[#1E1B1C]"
                    >
                      <span>{rx.label}</span>
                      <span className="text-[10.5px] text-[#6B6C6E]">{rx.tag}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E3E0DB] pt-4 space-y-2">
                <div className="nc-text-xs font-semibold uppercase tracking-wider text-[#6B6C6E]">Other Merchant Roles (RBAC Testing)</div>
                {DEMO_ROLES.map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    disabled={busy}
                    onClick={() => loginWithRole(item.role)}
                    className="nc-neu-card nc-transition nc-btn-press nc-card-pad-sm flex min-h-12 w-full items-center justify-between gap-3 rounded-xl text-left hover:border-[#F59626] disabled:opacity-50"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#6B6C6E]" strokeWidth={1.5} />
                        <span className="nc-text-sm font-medium text-[#1E1B1C]">{item.name}</span>
                      </div>
                      <div className="nc-text-xs mt-0.5 text-[#55514F]">{item.scope}</div>
                    </div>
                    <span className="nc-text-xs shrink-0 rounded-md border border-[#E3E0DB] bg-white px-2.5 py-1 font-medium">
                      Enter
                    </span>
                  </button>
                ))}
              </div>

              <div className="border-t border-[#E3E0DB] pt-4">
                <button
                  type="button"
                  disabled={busy}
                  onClick={launchSandbox}
                  className="nc-transition nc-text-sm min-h-11 w-full rounded-lg bg-[#1E1B1C] px-4 font-medium text-white hover:bg-[#322D2E]"
                >
                  Launch isolated 24-hour Sandbox tenant
                </button>
              </div>
            </div>
          )}

          {mode === "login" && (
            <form onSubmit={submitLogin} className="space-y-4">
              <h2 className="font-display text-[clamp(1.2rem,1.05rem+0.55vw,1.45rem)] font-semibold">Sign in to NineCube Digital</h2>
              <p className="nc-text-sm text-[#55514F]">Enter your workspace email and password to continue. You will be routed automatically to NineCube HQ or your Merchant Portal.</p>
              <div>
                <label htmlFor="l-email" className="nc-text-xs mb-1.5 block font-medium">Email</label>
                <input id="l-email" type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="nc-neu-input min-h-11 w-full rounded-lg px-3" />
              </div>
              <div>
                <label htmlFor="l-pw" className="nc-text-xs mb-1.5 block font-medium">Password</label>
                <div className="relative">
                  <input id="l-pw" type={showPw ? "text" : "password"} required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="nc-neu-input min-h-11 w-full rounded-lg px-3 pr-12" />
                  <button type="button" aria-label="Toggle password" onClick={() => setShowPw(!showPw)} className="absolute right-1 top-0.5 flex h-10 w-10 items-center justify-center text-[#55514F]">
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={busy} className="nc-neu-accent nc-transition nc-btn-press min-h-11 w-full rounded-lg font-semibold text-[#1E1B1C]">
                {busy ? "Signing in..." : "Sign in"}
              </button>
              <p className="nc-text-xs text-center text-[#55514F]">
                New to NineCube?{" "}
                <button type="button" onClick={() => setMode("register")} className="font-semibold text-[#A85F00] hover:underline">
                  Create free account
                </button>
              </p>
            </form>
          )}

          {mode === "register" && (
            <form onSubmit={submitRegister} noValidate className="space-y-4">
              <div>
                <span className="inline-flex rounded-full bg-[#FFF0E0] px-2.5 py-1 text-[11px] font-bold tracking-[0.04em] text-[#A85F00]">
                  FREE MERCHANT ACCOUNT
                </span>
                <h2 className="font-display mt-3 text-[clamp(1.35rem,1.1rem+0.7vw,1.65rem)] font-semibold tracking-[-0.02em] text-[#141213]">
                  Create your account
                </h2>
                <p className="nc-text-sm mt-1 text-[#55514F]">
                  Register first. Explore the workspace and choose solutions whenever you&apos;re ready.
                </p>
              </div>

              {prefilled ? (
                <div className="rounded-lg border border-[#F0C98A] bg-[#FFF6E9] px-3 py-2 text-[#7A4A00]">
                  <p className="nc-text-xs">
                    Your business details from the enlistment request are prefilled. Add a password to finish.
                  </p>
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-x-3.5 gap-y-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="r-name" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                    Your name *
                  </label>
                  <input
                    id="r-name"
                    name="fullName"
                    autoComplete="name"
                    required
                    value={reg.fullName}
                    onChange={(e) => updateReg("fullName", e.target.value)}
                    aria-invalid={Boolean(regErrors.fullName)}
                    placeholder="Full name"
                    className={`nc-neu-input min-h-11 w-full rounded-lg px-3 ${regErrors.fullName ? "border-[#B42318]" : ""}`}
                  />
                  {regErrors.fullName ? <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.fullName}</p> : null}
                </div>

                <div>
                  <label htmlFor="r-biz" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                    Business name *
                  </label>
                  <input
                    id="r-biz"
                    name="businessName"
                    autoComplete="organization"
                    required
                    value={reg.businessName}
                    onChange={(e) => updateReg("businessName", e.target.value)}
                    aria-invalid={Boolean(regErrors.businessName)}
                    placeholder="Business name"
                    className={`nc-neu-input min-h-11 w-full rounded-lg px-3 ${regErrors.businessName ? "border-[#B42318]" : ""}`}
                  />
                  {regErrors.businessName ? <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.businessName}</p> : null}
                </div>

                <div>
                  <label htmlFor="r-email" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                    Email address *
                  </label>
                  <input
                    id="r-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={reg.email}
                    onChange={(e) => updateReg("email", e.target.value)}
                    aria-invalid={Boolean(regErrors.email)}
                    placeholder="you@business.com"
                    className={`nc-neu-input min-h-11 w-full rounded-lg px-3 ${regErrors.email ? "border-[#B42318]" : ""}`}
                  />
                  {regErrors.email ? <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.email}</p> : null}
                </div>

                <div>
                  <label htmlFor="r-phone" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                    Phone number *
                  </label>
                  <input
                    id="r-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={reg.phone}
                    onChange={(e) => updateReg("phone", e.target.value)}
                    aria-invalid={Boolean(regErrors.phone)}
                    placeholder="+880..."
                    className={`nc-neu-input min-h-11 w-full rounded-lg px-3 ${regErrors.phone ? "border-[#B42318]" : ""}`}
                  />
                  {regErrors.phone ? <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.phone}</p> : null}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="r-type" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                    Business type *
                  </label>
                  <select
                    id="r-type"
                    name="businessType"
                    required
                    value={reg.businessType}
                    onChange={(e) => updateReg("businessType", e.target.value)}
                    aria-invalid={Boolean(regErrors.businessType)}
                    className={`nc-neu-input min-h-11 w-full rounded-lg px-3 ${regErrors.businessType ? "border-[#B42318]" : ""}`}
                  >
                    <option value="">Choose business type</option>
                    {BUSINESS_TYPES.map((bt) => (
                      <option key={bt} value={bt}>{bt}</option>
                    ))}
                  </select>
                  {regErrors.businessType ? <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.businessType}</p> : null}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="r-stage" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                    Current business stage
                  </label>
                  <select
                    id="r-stage"
                    name="stage"
                    value={reg.stage}
                    onChange={(e) => updateReg("stage", e.target.value)}
                    aria-invalid={Boolean(regErrors.stage)}
                    className={`nc-neu-input min-h-11 w-full rounded-lg px-3 ${regErrors.stage ? "border-[#B42318]" : ""}`}
                  >
                    {BUSINESS_STAGES.map((stage) => (
                      <option key={stage} value={stage}>{stage}</option>
                    ))}
                  </select>
                  {regErrors.stage ? <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.stage}</p> : null}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="r-pw" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                    Create password *
                  </label>
                  <div className="relative">
                    <input
                      id="r-pw"
                      name="password"
                      type={showRegPw ? "text" : "password"}
                      minLength={6}
                      autoComplete="new-password"
                      required
                      value={reg.password}
                      onChange={(e) => updateReg("password", e.target.value)}
                      aria-invalid={Boolean(regErrors.password)}
                      placeholder="At least 6 characters"
                      className={`nc-neu-input min-h-11 w-full rounded-lg px-3 pr-12 ${regErrors.password ? "border-[#B42318]" : ""}`}
                    />
                    <button
                      type="button"
                      aria-label={showRegPw ? "Hide password" : "Show password"}
                      onClick={() => setShowRegPw((v) => !v)}
                      className="absolute right-1 top-0.5 flex h-10 w-10 items-center justify-center text-[#55514F]"
                    >
                      {showRegPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {regErrors.password ? <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.password}</p> : null}
                </div>
              </div>

              <div className="rounded-xl border border-[#F0C98A] bg-[#FFF7EC] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#7A4A00]">
                Registration is free. You will not be asked to select a plan or enter payment details here.
              </div>

              <button
                type="submit"
                disabled={busy}
                className="nc-neu-accent nc-transition nc-btn-press min-h-11 w-full rounded-xl px-4 font-semibold text-[#141213] disabled:opacity-50"
              >
                {busy ? "Creating free account..." : "Create free account →"}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="nc-text-xs flex items-center gap-2 text-[#6B6C6E]">
                  <Lock className="h-3.5 w-3.5 shrink-0" /> Stored securely in the backend with scrypt password hashing &amp; HttpOnly session cookies.
                </div>
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="nc-text-xs font-semibold text-[#A85F00] hover:underline"
                >
                  Already have an account? Sign in
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
