import React, { useState } from "react";
import { ArrowLeft, Check, Eye, EyeOff, Lock, Shield, UserCheck } from "lucide-react";
import { api, AuthUser } from "../lib/api";
import { CubeMark } from "./CubeMark";

const BUSINESS_TYPES = [
  "Retail / E-commerce",
  "Fashion / Lifestyle",
  "Wholesale / Distribution",
  "Food / Restaurant",
  "Healthcare",
  "Professional Services",
  "Manufacturing",
  "Startup / Other"
];

const DEMO_ROLES: { role: "Owner" | "Staff" | "Inventory" | "Customer"; name: string; scope: string }[] = [
  { role: "Owner", name: "Tariq Rahman (Owner / MD)", scope: "Full Dark CMP Cockpit, Money & Profit, Connectors, Audit Logs, RBAC" },
  { role: "Staff", name: "Nadia Karim (Staff / Ops)", scope: "Orders, Invoices, Teams & Budgets, Help Desk (blocked from Owner P&L & Void)" },
  { role: "Inventory", name: "Rafiq Hasan (Inventory Lead)", scope: "SKUs, Pick/Pack, Atomic Stock Ledger (blocked from Finance & Invoicing)" },
  { role: "Customer", name: "Amina Chowdhury (Customer)", scope: "Scoped strictly to own Orders, Tickets, and Hosted Invoices" }
];

const AUTH_MODES: { id: "roles" | "login" | "register"; label: string }[] = [
  { id: "roles", label: "Testing Role Switcher" },
  { id: "login", label: "Email Sign In" },
  { id: "register", label: "Create Account" }
];

export function AuthGate({
  initialMode = "roles",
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
  const [regStep, setRegStep] = useState<1 | 2>(1);
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const [loginEmail, setLoginEmail] = useState("owner@dhakathread.com");
  const [loginPassword, setLoginPassword] = useState("NineCube2026!");

  const [reg, setReg] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    businessName: "",
    businessType: "Retail / E-commerce",
    stage: "Already selling"
  });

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
    setBusy(true);
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(reg)
      });
      onToast(`Workspace created for ${res.user.businessName}`);
      onAuthenticated(res.user);
    } catch (err: any) {
      onToast(err.message);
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

      {/* Right panel: Testing Role Switcher / Sign in / 2-step Register */}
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
            <div>
              <h2 className="font-display nc-h3 text-[clamp(1.2rem,1.05rem+0.55vw,1.45rem)] font-semibold tracking-[-0.02em]">Test any RBAC role immediately</h2>
              <p className="nc-body mt-1 text-[#55514F]">
                Select a seeded user on <span className="font-medium text-[#1E1B1C]">Dhaka Thread &amp; Co.</span> to verify permissions, UI boundaries, and recordability.
              </p>

              <div className="mt-5 space-y-2.5">
                {DEMO_ROLES.map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    disabled={busy}
                    onClick={() => loginWithRole(item.role)}
                    className="nc-neu-card nc-transition nc-btn-press nc-card-pad-sm flex min-h-14 w-full items-center justify-between gap-3 rounded-xl text-left hover:border-[#F59626] disabled:opacity-50"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 shrink-0 text-[#A85F00]" strokeWidth={1.5} />
                        <span className="nc-text-sm font-semibold text-[#1E1B1C]">{item.name}</span>
                      </div>
                      <div className="nc-text-xs mt-0.5 text-[#55514F]">{item.scope}</div>
                    </div>
                    <span className="nc-text-xs shrink-0 rounded-md border border-[#E3E0DB] bg-white px-2.5 py-1 font-medium">
                      Enter
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-5 border-t border-[#E3E0DB] pt-5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={launchSandbox}
                  className="nc-transition nc-text-sm min-h-12 w-full rounded-lg bg-[#1E1B1C] px-4 font-medium text-white hover:bg-[#322D2E]"
                >
                  Launch isolated 24-hour Sandbox tenant
                </button>
                <p className="nc-text-xs mt-2 text-center text-[#6B6C6E]">
                  Creates a fresh tenant workspace with its own database rows so your tests stay isolated.
                </p>
              </div>
            </div>
          )}

          {mode === "login" && (
            <form onSubmit={submitLogin} className="space-y-4">
              <h2 className="font-display text-[clamp(1.2rem,1.05rem+0.55vw,1.45rem)] font-semibold">Sign in to NineCube.Hub</h2>
              <p className="nc-text-sm text-[#55514F]">Demo password for seeded accounts: <code className="font-mono-num">NineCube2026!</code></p>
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
              <button type="submit" disabled={busy} className="nc-neu-accent min-h-11 w-full rounded-lg font-semibold text-[#1E1B1C]">
                {busy ? "Signing in..." : "Sign in"}
              </button>
            </form>
          )}

          {mode === "register" && (
            <form onSubmit={submitRegister} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[clamp(1.2rem,1.05rem+0.55vw,1.45rem)] font-semibold">Create free workspace</h2>
                <span className="font-mono-num nc-text-xs text-[#6B6C6E]">Step {regStep} of 2</span>
              </div>

              {regStep === 1 ? (
                <>
                  <div>
                    <label htmlFor="r-name" className="nc-text-xs mb-1.5 block font-medium">Your name</label>
                    <input id="r-name" required value={reg.fullName} onChange={(e) => setReg({ ...reg, fullName: e.target.value })} placeholder="Rahim Uddin" className="nc-neu-input min-h-11 w-full rounded-lg px-3" />
                  </div>
                  <div>
                    <label htmlFor="r-phone" className="nc-text-xs mb-1.5 block font-medium">Phone / WhatsApp</label>
                    <input id="r-phone" required value={reg.phone} onChange={(e) => setReg({ ...reg, phone: e.target.value })} placeholder="+880 1711 000000" className="nc-neu-input min-h-11 w-full rounded-lg px-3" />
                  </div>
                  <div>
                    <label htmlFor="r-email" className="nc-text-xs mb-1.5 block font-medium">Email</label>
                    <input id="r-email" type="email" required value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} placeholder="you@business.com" className="nc-neu-input min-h-11 w-full rounded-lg px-3" />
                  </div>
                  <div>
                    <label htmlFor="r-pw" className="nc-text-xs mb-1.5 block font-medium">Password (min 6 characters)</label>
                    <input id="r-pw" type="password" minLength={6} required value={reg.password} onChange={(e) => setReg({ ...reg, password: e.target.value })} className="nc-neu-input min-h-11 w-full rounded-lg px-3" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!reg.fullName.trim() || !reg.phone.trim() || !reg.email.trim() || reg.password.length < 6) {
                        onToast("Please complete all fields (password min 6 chars).");
                        return;
                      }
                      setRegStep(2);
                    }}
                    className="nc-neu-accent min-h-11 w-full rounded-lg font-semibold text-[#1E1B1C]"
                  >
                    Continue to business details
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <label htmlFor="r-biz" className="nc-text-xs mb-1.5 block font-medium">Business name</label>
                    <input id="r-biz" required value={reg.businessName} onChange={(e) => setReg({ ...reg, businessName: e.target.value })} placeholder="Rahim Fashion House" className="nc-neu-input min-h-11 w-full rounded-lg px-3" />
                  </div>
                  <div>
                    <span className="nc-text-xs mb-1.5 block font-medium">Business category</span>
                    <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
                      {BUSINESS_TYPES.map((bt) => (
                        <button
                          key={bt}
                          type="button"
                          onClick={() => setReg({ ...reg, businessType: bt })}
                          className={`nc-text-xs min-h-11 rounded-lg border px-3 text-left font-medium ${
                            reg.businessType === bt ? "border-[#F59626] bg-[#FFF3E3] text-[#1E1B1C]" : "border-[#D9D5D0] bg-white text-[#55514F]"
                          }`}
                        >
                          {bt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="r-stage" className="nc-text-xs mb-1.5 block font-medium">Current stage</label>
                    <select id="r-stage" value={reg.stage} onChange={(e) => setReg({ ...reg, stage: e.target.value })} className="nc-neu-input min-h-11 w-full rounded-lg px-3">
                      <option>Planning to start</option>
                      <option>Already selling</option>
                      <option>Growing an existing business</option>
                      <option>Managing multiple branches</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setRegStep(1)} className="nc-neu-btn min-h-11 rounded-lg px-4 font-medium">
                      Back
                    </button>
                    <button type="submit" disabled={busy} className="nc-neu-accent min-h-11 flex-1 rounded-lg font-semibold text-[#1E1B1C]">
                      {busy ? "Creating..." : "Create workspace"}
                    </button>
                  </div>
                </>
              )}
              <div className="nc-text-xs flex items-center gap-2 text-[#6B6C6E]">
                <Lock className="h-3.5 w-3.5 shrink-0" /> Stored with scrypt password hashing &amp; HttpOnly session cookies.
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
