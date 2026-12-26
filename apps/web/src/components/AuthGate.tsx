import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  FlaskConical,
  Lock,
  ShieldCheck,
  UserCheck
} from "lucide-react";
import { api, ApiError, AuthUser } from "../lib/api";
import {
  BUSINESS_STAGES,
  BUSINESS_TYPES,
  FieldErrors,
  fieldErrorsFromApi,
  clearEnlistDraft,
  readEnlistDraft,
  validateLogin,
  validateRegistration
} from "../lib/businessProfile";
import { AuthPortal, AuthSystemVisual } from "./AuthSystemVisual";
import { CubeMark } from "./CubeMark";

const DEMO_ROLES: { role: "Staff" | "Inventory" | "Customer"; name: string; scope: string }[] = [
  { role: "Staff", name: "Nadia Karim (Staff / Ops)", scope: "Orders, Invoices, Teams & Budgets, Help Desk (blocked from Owner P&L & Void)" },
  { role: "Inventory", name: "Rafiq Hasan (Inventory Lead)", scope: "SKUs, Pick/Pack, Atomic Stock Ledger (blocked from Finance & Invoicing)" },
  { role: "Customer", name: "Amina Chowdhury (Customer)", scope: "Scoped strictly to own Orders, Tickets, and Hosted Invoices" }
];

const MERCHANT_MODES: { id: "login" | "register"; label: string }[] = [
  { id: "login", label: "Sign In" },
  { id: "register", label: "Create Account" }
];

const PORTAL_COPY: Record<
  AuthPortal,
  { subtitle: string; headlinePrefix: string; headlineAccent: string; headlineSuffix?: string; body: string; footerItems: [string, string, string] }
> = {
  merchant: {
    subtitle: "Business Enablement Platform",
    headlinePrefix: "Build. Manage. ",
    headlineAccent: "Grow.",
    headlineSuffix: " With clarity.",
    body: "We connect digital infrastructure, commerce management, and business operations so your organization moves forward with confidence.",
    footerItems: ["Digital enablement", "Connected operations", "Executive clarity"]
  },
  sandbox: {
    subtitle: "Interactive Evaluation Environment",
    headlinePrefix: "Explore every workflow ",
    headlineAccent: "without risk.",
    body: "Experience NineCube in an isolated evaluation workspace—verify role boundaries, operations, and reporting before committing.",
    footerItems: ["Isolated workspace", "Role-based access", "Zero live impact"]
  },
  admin: {
    subtitle: "NineCube HQ · Platform Control",
    headlinePrefix: "Platform governance ",
    headlineAccent: "with clarity.",
    body: "Central oversight for NineCube HQ administrators managing merchant tenants, service capabilities, and operational governance.",
    footerItems: ["Scoped HQ access", "Tenant governance", "Audited control"]
  }
};

export function AuthGate({
  portal = "merchant",
  initialMode = "login",
  onChangePortal,
  onAuthenticated,
  onBackPublic,
  onToast
}: {
  portal?: AuthPortal;
  initialMode?: "login" | "register";
  onChangePortal: (nextPortal: AuthPortal, nextMode?: "login" | "register") => void;
  onAuthenticated: (user: AuthUser) => void;
  onBackPublic: () => void;
  onToast: (msg: string) => void;
}) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [showPw, setShowPw] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);
  const [showAdminHint, setShowAdminHint] = useState(false);
  const [busy, setBusy] = useState(false);

  // Merchant / Admin login state & validation
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginErrors, setLoginErrors] = useState<FieldErrors>({});
  const [loginFormError, setLoginFormError] = useState<string | null>(null);

  // Merchant registration state & validation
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
  const [regFormError, setRegFormError] = useState<string | null>(null);
  const [prefilled] = useState(() => {
    const draft = readEnlistDraft();
    return Boolean(draft.fullName || draft.businessName || draft.email || draft.phone);
  });

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setLoginErrors({});
    setLoginFormError(null);
    setRegFormError(null);
    setShowPw(false);
    setShowAdminHint(false);
  }, [portal, mode]);

  function updateLoginField(field: "email" | "password", value: string) {
    if (field === "email") setLoginEmail(value);
    else setLoginPassword(value);
    setLoginFormError(null);
    setLoginErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function updateReg(field: keyof typeof reg, value: string) {
    setReg((prev) => ({ ...prev, [field]: value }));
    setRegFormError(null);
    setRegErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function loginWithRole(role: "Staff" | "Inventory" | "Customer") {
    setBusy(true);
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ demoRole: role })
      });
      onToast(`Signed in as ${res.user.fullName} (${res.user.role})`);
      onAuthenticated(res.user);
    } catch (err: any) {
      onToast(err.message || "Could not start demo session.");
    } finally {
      setBusy(false);
    }
  }

  async function quickEmailLogin(email: string, label: string, password = "NineCube2026!") {
    setBusy(true);
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, portal: "merchant" })
      });
      onToast(`Signed in as ${label}`);
      onAuthenticated(res.user);
    } catch (err: any) {
      onToast(err.message || "Could not sign in.");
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
      onToast(err.message || "Could not launch sandbox.");
    } finally {
      setBusy(false);
    }
  }

  async function submitLogin(e: React.FormEvent, targetPortal: "merchant" | "admin") {
    e.preventDefault();
    const payload = {
      email: loginEmail.trim(),
      password: loginPassword
    };
    const validation = validateLogin(payload);
    if (Object.keys(validation).length > 0) {
      setLoginErrors(validation);
      setLoginFormError("Please review the highlighted fields before continuing.");
      return;
    }

    setBusy(true);
    setLoginErrors({});
    setLoginFormError(null);
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: payload.email,
          password: payload.password,
          portal: targetPortal
        })
      });
      onToast(
        targetPortal === "admin"
          ? `Authenticated to NineCube HQ (${res.user.fullName})`
          : `Signed in as ${res.user.fullName}`
      );
      onAuthenticated(res.user);
    } catch (err: any) {
      const message = err?.message || "Unable to sign in. Check your credentials and try again.";
      setLoginFormError(message);
      if (err instanceof ApiError) {
        const mapped = fieldErrorsFromApi(err);
        if (Object.keys(mapped).length > 0) setLoginErrors(mapped);
      }
      onToast(message);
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
      setRegFormError("Please complete the highlighted fields to create your account.");
      onToast("Please correct the highlighted registration fields.");
      return;
    }

    setBusy(true);
    setRegErrors({});
    setRegFormError(null);
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      clearEnlistDraft();
      onToast(`Free account created for ${res.user.businessName}.`);
      onAuthenticated(res.user);
    } catch (err: any) {
      const message = err?.message || "Could not create your workspace.";
      setRegFormError(message);
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setRegErrors({ email: message });
        } else {
          setRegErrors(fieldErrorsFromApi(err));
        }
      }
      onToast(message);
    } finally {
      setBusy(false);
    }
  }

  const copy = PORTAL_COPY[portal];
  const isAdmin = portal === "admin";
  const isSandbox = portal === "sandbox";

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F3F0EA] lg:grid-cols-12">
      {/* Left dark corporate telemetry panel */}
      <aside
        className={`flex flex-col justify-between p-5 text-[#F3EFEA] sm:p-8 lg:col-span-5 lg:p-9 xl:p-11 ${
          isAdmin ? "nc-auth-grid-bg-admin" : "nc-auth-grid-bg"
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackPublic}
              className="inline-flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59626]"
            >
              <CubeMark size={30} darkPanel />
              <div>
                <div className="text-[15px] font-semibold tracking-[-0.02em] text-[#F8F5F0]">
                  NineCube <span className="font-normal text-[#9A928A]">Digital</span>
                </div>
                <div className="text-[11px] text-[#8E8780]">{copy.subtitle}</div>
              </div>
            </button>
            <button
              type="button"
              onClick={onBackPublic}
              className="nc-text-xs inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[rgba(243,239,234,0.14)] bg-[rgba(255,255,255,0.03)] px-3 text-[#C6BEB5] transition-colors hover:border-[rgba(243,239,234,0.28)] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Public site
            </button>
          </div>

          <h1 className="font-display mt-7 text-[clamp(1.7rem,1.25rem+1.6vw,2.55rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#FAF7F2] lg:mt-8">
            {copy.headlinePrefix}
            <span className={isAdmin ? "text-[#6EE7B7]" : "text-[#F6B23D]"}>{copy.headlineAccent}</span>
            {copy.headlineSuffix || ""}
          </h1>
          <p className="mt-3 max-w-[46ch] text-[14px] leading-[1.6] text-[#B5AEA7]">
            {copy.body}
          </p>

          {/* Dynamic corporate system telemetry animation */}
          <AuthSystemVisual portal={portal} />
        </div>

        {/* Clean architectural trust footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(243,239,234,0.10)] pt-4 text-[11.5px] text-[#9A928A]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {copy.footerItems.map((label) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                <Check className={`h-3 w-3 ${isAdmin ? "text-[#4CC38A]" : "text-[#F59626]"}`} strokeWidth={2.5} />
                <span>{label}</span>
              </span>
            ))}
          </div>
          <span className="font-mono-num text-[10.5px] text-[#78726B]">
            {isAdmin ? "/admin" : isSandbox ? "/sandbox" : "Merchant Portal"}
          </span>
        </div>
      </aside>

      {/* Right panel: Dedicated surface per portal (Merchant | Sandbox | Admin) */}
      <main className="flex flex-col items-center justify-center bg-[#F3F0EA] p-4 sm:p-8 lg:col-span-7 lg:p-10 xl:p-12">
        <div className="w-full max-w-[560px]">
          {/* ================= DEDICATED ADMIN PORTAL (/admin) ================= */}
          {isAdmin && (
            <div className="rounded-2xl border border-[#D8D3CA] bg-[#FFFEFA] p-6 shadow-[0_22px_54px_-28px_rgba(20,17,18,0.22)] sm:p-8">
              <div className="flex items-start justify-between gap-3 border-b border-[#ECE7DE] pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]">
                    <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <h2 className="font-display text-[clamp(1.25rem,1.08rem+0.55vw,1.5rem)] font-semibold tracking-[-0.02em] text-[#141213]">
                      NineCube HQ Admin Sign In
                    </h2>
                    <p className="nc-text-xs mt-0.5 text-[#55514F]">
                      Restricted platform administration console
                    </p>
                  </div>
                </div>
                <span className="font-mono-num shrink-0 rounded-md border border-[#D8D3CA] bg-[#F5F2EC] px-2 py-1 text-[11px] font-semibold text-[#141213]">
                  /admin
                </span>
              </div>

              <form onSubmit={(e) => submitLogin(e, "admin")} noValidate className="mt-6 space-y-4">
                {loginFormError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-[#F5C2C7] bg-[#FDF2F2] px-3.5 py-2.5 text-[12.5px] text-[#9B1C1C]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{loginFormError}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="admin-email" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                    Administrator email *
                  </label>
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={loginEmail}
                    onChange={(e) => updateLoginField("email", e.target.value)}
                    aria-invalid={Boolean(loginErrors.email)}
                    placeholder="admin@ninecubedigital.online"
                    className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 ${loginErrors.email ? "border-[#B42318]" : ""}`}
                  />
                  {loginErrors.email && <p className="nc-text-xs mt-1 text-[#B42318]">{loginErrors.email}</p>}
                </div>

                <div>
                  <label htmlFor="admin-pw" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      id="admin-pw"
                      name="password"
                      type={showPw ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={loginPassword}
                      onChange={(e) => updateLoginField("password", e.target.value)}
                      aria-invalid={Boolean(loginErrors.password)}
                      placeholder="Enter administrator password"
                      className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 pr-12 ${loginErrors.password ? "border-[#B42318]" : ""}`}
                    />
                    <button
                      type="button"
                      aria-label={showPw ? "Hide password" : "Show password"}
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-1 top-0.5 flex h-10 w-10 items-center justify-center text-[#55514F] hover:text-[#141213]"
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {loginErrors.password && <p className="nc-text-xs mt-1 text-[#B42318]">{loginErrors.password}</p>}
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="nc-transition nc-btn-press inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#141213] px-4 text-[13.5px] font-semibold text-[#FAF7F2] hover:bg-[#262224] disabled:opacity-50"
                >
                  <Lock className="h-4 w-4 text-[#4CC38A]" />
                  {busy ? "Verifying HQ credentials..." : "Sign in to NineCube HQ"}
                </button>

                <div className="rounded-xl border border-[#E6E1D8] bg-[#F8F6F1] px-3.5 py-2.5 text-[12px] text-[#55514F]">
                  Non-admin merchant accounts are automatically rejected here. Every HQ session is recorded in the platform audit ledger.
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12px]">
                  <button
                    type="button"
                    onClick={() => setShowAdminHint((v) => !v)}
                    className="font-medium text-[#66605C] hover:text-[#141213]"
                  >
                    {showAdminHint ? "Hide seeded dev reference" : "Seeded dev reference"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangePortal("merchant", "login")}
                    className="inline-flex items-center gap-1 font-semibold text-[#A85F00] hover:underline"
                  >
                    Merchant Portal <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {showAdminHint && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFD9CE] bg-[#F4F1EA] px-3.5 py-2.5 text-[12px] text-[#4B4644]">
                    <span>
                      Dev HQ email: <code className="font-mono-num font-semibold text-[#141213]">admin@ninecubedigital.online</code>
                    </span>
                    <button
                      type="button"
                      onClick={() => updateLoginField("email", "admin@ninecubedigital.online")}
                      className="rounded-md border border-[#CFC9BE] bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#141213] hover:border-[#141213]"
                    >
                      Fill email
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* ================= DEDICATED SANDBOX PORTAL (/sandbox) ================= */}
          {isSandbox && (
            <div className="rounded-2xl border border-[#D8D3CA] bg-[#FFFEFA] p-6 shadow-[0_22px_54px_-28px_rgba(20,17,18,0.22)] sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECE7DE] pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F0C98A] bg-[#FFF4E4] text-[#9A5200]">
                    <FlaskConical className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <h2 className="font-display text-[clamp(1.2rem,1.06rem+0.5vw,1.45rem)] font-semibold tracking-[-0.02em] text-[#141213]">
                      Testing &amp; Interactive Sandbox
                    </h2>
                    <p className="nc-text-xs mt-0.5 text-[#55514F]">
                      Isolated tenant evaluation and client RBAC role testing
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onChangePortal("merchant", "login")}
                  className="nc-text-xs inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#DBD5CA] bg-white px-3 font-medium text-[#3F3B39] hover:border-[#141213] hover:text-[#141213]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Merchant Sign In
                </button>
              </div>

              <div className="mt-5 space-y-5">
                {/* Primary isolated sandbox action */}
                <div className="rounded-xl border border-[#E7DFD1] bg-[#FAF7F1] p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="text-[13.5px] font-semibold text-[#141213]">24-Hour Isolated Sandbox Tenant</div>
                      <p className="nc-text-xs mt-0.5 text-[#55514F]">
                        Provisions a clean merchant workspace with dedicated database rows that expire automatically.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={launchSandbox}
                      className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-[13px] font-semibold text-[#141213] disabled:opacity-50"
                    >
                      {busy ? "Provisioning..." : "Launch Sandbox"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Seeded Client Merchant Portal */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11.5px] font-semibold text-[#55514F]">
                    <span>Client Merchant Demo · Rexyl Textile</span>
                    <span className="font-mono-num text-[11px] text-[#78726B]">Tenant workspace</span>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => quickEmailLogin("md@rexyl.net", "Rexyl Managing Director", "ChangeMe!2026")}
                    className="nc-transition flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-[#E2DDD4] bg-white px-3.5 py-2.5 text-left hover:border-[#F59626] disabled:opacity-50"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 shrink-0 text-[#A85F00]" strokeWidth={1.75} />
                        <span className="nc-text-sm font-semibold text-[#141213]">Rexyl Managing Director (MD)</span>
                      </div>
                      <div className="nc-text-xs mt-0.5 text-[#55514F]">
                        Sourcing Desk CRM, SEO, Social, Inventory &amp; Billing
                      </div>
                    </div>
                    <span className="nc-text-xs shrink-0 rounded-md border border-[#E3E0DB] bg-[#FAF8F4] px-2.5 py-1 font-semibold text-[#141213]">
                      Enter
                    </span>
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
                        className="nc-transition flex min-h-10 items-center justify-between rounded-xl border border-[#E2DDD4] bg-white px-3 text-[12px] font-medium text-[#1E1B1C] hover:border-[#F59626] disabled:opacity-50"
                      >
                        <span>{rx.label}</span>
                        <span className="text-[10.5px] text-[#6B6C6E]">{rx.tag}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Seeded RBAC Role Boundaries */}
                <div className="space-y-2 border-t border-[#ECE7DE] pt-4">
                  <div className="text-[11.5px] font-semibold text-[#55514F]">
                    RBAC Permission Testing · Dhaka Thread &amp; Co.
                  </div>
                  {DEMO_ROLES.map((item) => (
                    <button
                      key={item.role}
                      type="button"
                      disabled={busy}
                      onClick={() => loginWithRole(item.role)}
                      className="nc-transition flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-[#E2DDD4] bg-white px-3.5 py-2 text-left hover:border-[#F59626] disabled:opacity-50"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#66605C]" strokeWidth={1.75} />
                          <span className="nc-text-sm font-medium text-[#141213]">{item.name}</span>
                        </div>
                        <div className="nc-text-xs mt-0.5 text-[#55514F]">{item.scope}</div>
                      </div>
                      <span className="nc-text-xs shrink-0 rounded-md border border-[#E3E0DB] bg-[#FAF8F4] px-2.5 py-1 font-medium text-[#141213]">
                        Enter
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= MERCHANT PORTAL (Sign In | Create Account) ================= */}
          {portal === "merchant" && (
            <>
              <div className="rounded-2xl border border-[#D8D3CA] bg-[#FFFEFA] p-6 shadow-[0_22px_54px_-28px_rgba(20,17,18,0.22)] sm:p-8">
                {/* Clean 2-tab Merchant Switcher */}
                <div
                  role="tablist"
                  aria-label="Merchant authentication mode"
                  className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-[#E4DFD6] bg-[#F2EFE8] p-1"
                >
                  {MERCHANT_MODES.map(({ id, label }) => {
                    const selected = mode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => {
                          setMode(id);
                          onChangePortal("merchant", id);
                        }}
                        className={`nc-text-sm min-h-10 rounded-lg px-3 font-semibold transition-all duration-200 ${
                          selected
                            ? "bg-white text-[#141213] shadow-[0_2px_8px_-2px_rgba(20,17,18,0.12)] ring-1 ring-[#E4DFD6]"
                            : "text-[#5E5854] hover:text-[#141213]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {mode === "login" && (
                  <form onSubmit={(e) => submitLogin(e, "merchant")} noValidate className="space-y-4">
                    <div>
                      <h2 className="font-display text-[clamp(1.3rem,1.1rem+0.6vw,1.55rem)] font-semibold tracking-[-0.02em] text-[#141213]">
                        Sign in to your workspace
                      </h2>
                      <p className="nc-text-sm mt-1 text-[#55514F]">
                        Enter your business email and password to access your NineCube merchant portal.
                      </p>
                    </div>

                    {loginFormError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-[#F5C2C7] bg-[#FDF2F2] px-3.5 py-2.5 text-[12.5px] text-[#9B1C1C]"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{loginFormError}</span>
                      </div>
                    )}

                    <div>
                      <label htmlFor="l-email" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                        Email address *
                      </label>
                      <input
                        id="l-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={loginEmail}
                        onChange={(e) => updateLoginField("email", e.target.value)}
                        aria-invalid={Boolean(loginErrors.email)}
                        placeholder="you@business.com"
                        className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 ${loginErrors.email ? "border-[#B42318]" : ""}`}
                      />
                      {loginErrors.email && <p className="nc-text-xs mt-1 text-[#B42318]">{loginErrors.email}</p>}
                    </div>

                    <div>
                      <label htmlFor="l-pw" className="nc-text-xs mb-1.5 block font-semibold text-[#1E1B1C]">
                        Password *
                      </label>
                      <div className="relative">
                        <input
                          id="l-pw"
                          name="password"
                          type={showPw ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          value={loginPassword}
                          onChange={(e) => updateLoginField("password", e.target.value)}
                          aria-invalid={Boolean(loginErrors.password)}
                          placeholder="Enter your password"
                          className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 pr-12 ${loginErrors.password ? "border-[#B42318]" : ""}`}
                        />
                        <button
                          type="button"
                          aria-label={showPw ? "Hide password" : "Show password"}
                          onClick={() => setShowPw((v) => !v)}
                          className="absolute right-1 top-0.5 flex h-10 w-10 items-center justify-center text-[#55514F] hover:text-[#141213]"
                        >
                          {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {loginErrors.password && <p className="nc-text-xs mt-1 text-[#B42318]">{loginErrors.password}</p>}
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="nc-neu-accent nc-transition nc-btn-press min-h-11 w-full rounded-xl px-4 text-[14px] font-semibold text-[#141213] disabled:opacity-50"
                    >
                      {busy ? "Signing in..." : "Sign in"}
                    </button>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12.5px] text-[#55514F]">
                      <span>
                        New to NineCube?{" "}
                        <button
                          type="button"
                          onClick={() => {
                            setMode("register");
                            onChangePortal("merchant", "register");
                          }}
                          className="font-semibold text-[#A85F00] hover:underline"
                        >
                          Create free account
                        </button>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11.5px] text-[#78726B]">
                        <Lock className="h-3 w-3" /> Encrypted session
                      </span>
                    </div>
                  </form>
                )}

                {mode === "register" && (
                  <form onSubmit={submitRegister} noValidate className="space-y-4">
                    <div>
                      <h2 className="font-display text-[clamp(1.3rem,1.1rem+0.6vw,1.55rem)] font-semibold tracking-[-0.02em] text-[#141213]">
                        Create your free merchant account
                      </h2>
                      <p className="nc-text-sm mt-1 text-[#55514F]">
                        Register first. Explore the workspace and choose solutions whenever you&apos;re ready.
                      </p>
                    </div>

                    {prefilled && (
                      <div className="rounded-xl border border-[#F0C98A] bg-[#FFF6E9] px-3.5 py-2.5 text-[12px] text-[#7A4A00]">
                        Your business details from the enlistment request are prefilled. Add a password to finish.
                      </div>
                    )}

                    {regFormError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-[#F5C2C7] bg-[#FDF2F2] px-3.5 py-2.5 text-[12.5px] text-[#9B1C1C]"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{regFormError}</span>
                      </div>
                    )}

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
                          className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 ${regErrors.fullName ? "border-[#B42318]" : ""}`}
                        />
                        {regErrors.fullName && <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.fullName}</p>}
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
                          className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 ${regErrors.businessName ? "border-[#B42318]" : ""}`}
                        />
                        {regErrors.businessName && <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.businessName}</p>}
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
                          className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 ${regErrors.email ? "border-[#B42318]" : ""}`}
                        />
                        {regErrors.email && <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.email}</p>}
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
                          className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 ${regErrors.phone ? "border-[#B42318]" : ""}`}
                        />
                        {regErrors.phone && <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.phone}</p>}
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
                          className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 ${regErrors.businessType ? "border-[#B42318]" : ""}`}
                        >
                          <option value="">Choose business type</option>
                          {BUSINESS_TYPES.map((bt) => (
                            <option key={bt} value={bt}>{bt}</option>
                          ))}
                        </select>
                        {regErrors.businessType && <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.businessType}</p>}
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
                          className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 ${regErrors.stage ? "border-[#B42318]" : ""}`}
                        >
                          {BUSINESS_STAGES.map((stage) => (
                            <option key={stage} value={stage}>{stage}</option>
                          ))}
                        </select>
                        {regErrors.stage && <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.stage}</p>}
                      </div>

                      <div className="sm:col-span-2">
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <label htmlFor="r-pw" className="nc-text-xs font-semibold text-[#1E1B1C]">
                            Create password *
                          </label>
                          {reg.password.length > 0 && (
                            <span
                              className={`text-[11px] font-medium ${
                                reg.password.length >= 6 ? "text-[#197A50]" : "text-[#9A5200]"
                              }`}
                            >
                              {reg.password.length >= 6 ? "Meets minimum length" : `${6 - reg.password.length} more characters needed`}
                            </span>
                          )}
                        </div>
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
                            className={`nc-neu-input min-h-11 w-full rounded-xl px-3.5 pr-12 ${regErrors.password ? "border-[#B42318]" : ""}`}
                          />
                          <button
                            type="button"
                            aria-label={showRegPw ? "Hide password" : "Show password"}
                            onClick={() => setShowRegPw((v) => !v)}
                            className="absolute right-1 top-0.5 flex h-10 w-10 items-center justify-center text-[#55514F] hover:text-[#141213]"
                          >
                            {showRegPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                        {regErrors.password && <p className="nc-text-xs mt-1 text-[#B42318]">{regErrors.password}</p>}
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#F0C98A] bg-[#FFF7EC] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#7A4A00]">
                      Registration is free. You will not be asked to select a plan or enter payment details here.
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-[14px] font-semibold text-[#141213] disabled:opacity-50"
                    >
                      <span>{busy ? "Creating free account..." : "Create free account"}</span>
                      {!busy && <ArrowRight className="h-4 w-4" />}
                    </button>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <div className="nc-text-xs flex items-center gap-1.5 text-[#66605C]">
                        <Lock className="h-3.5 w-3.5 shrink-0" /> Persisted securely with scrypt &amp; HttpOnly cookies.
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMode("login");
                          onChangePortal("merchant", "login");
                        }}
                        className="nc-text-xs font-semibold text-[#A85F00] hover:underline"
                      >
                        Already have an account? Sign in
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Clean, separated secondary bar for Sandbox evaluation (keeps Merchant Sign In uncluttered & HQ Admin completely off the merchant screen) */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFD9CE] bg-[#FAF8F3] px-4 py-3 text-[12.5px]">
                <div className="flex items-center gap-2 text-[#4B4644]">
                  <FlaskConical className="h-4 w-4 shrink-0 text-[#9A5200]" strokeWidth={1.75} />
                  <span>Evaluating NineCube before signing up?</span>
                </div>
                <button
                  type="button"
                  onClick={() => onChangePortal("sandbox")}
                  className="inline-flex items-center gap-1 font-semibold text-[#141213] hover:text-[#9A5200]"
                >
                  Open Testing &amp; Sandbox <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
