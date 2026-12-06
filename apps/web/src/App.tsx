import React, { lazy, Suspense, useEffect, useState } from "react";
import { api, AuthUser, BillingSettings, CurrencyCode } from "./lib/api";
import { AppBootSkeleton, KpiCardsSkeleton } from "./components/Skeletons";
import { canAccessWorkspaceRoute, hasWorkspaceNavAccess } from "./lib/guide";
import { warmPrimaryWorkspaceData } from "./lib/routePreload";

const PublicLanding = lazy(() => import("./components/PublicLanding").then((m) => ({ default: m.PublicLanding })));
const AuthGate = lazy(() => import("./components/AuthGate").then((m) => ({ default: m.AuthGate })));
const WorkspaceShell = lazy(() => import("./components/WorkspaceShell").then((m) => ({ default: m.WorkspaceShell })));
const FloatingGuideWidget = lazy(() => import("./components/FloatingGuideWidget").then((m) => ({ default: m.FloatingGuideWidget })));

const HomePage = lazy(() => import("./pages/OverviewAndCmpPages").then((m) => ({ default: m.HomePage })));
const CmpCockpitPage = lazy(() => import("./pages/OverviewAndCmpPages").then((m) => ({ default: m.CmpCockpitPage })));
const ConnectorsPage = lazy(() => import("./pages/OverviewAndCmpPages").then((m) => ({ default: m.ConnectorsPage })));
const StoreAdminPage = lazy(() => import("./pages/StoreAndBillingPages").then((m) => ({ default: m.StoreAdminPage })));
const BillingInvoicesPage = lazy(() => import("./pages/StoreAndBillingPages").then((m) => ({ default: m.BillingInvoicesPage })));
const TeamsBudgetsPage = lazy(() => import("./pages/TeamsFinanceAndCatalogPages").then((m) => ({ default: m.TeamsBudgetsPage })));
const MoneyProfitPage = lazy(() => import("./pages/TeamsFinanceAndCatalogPages").then((m) => ({ default: m.MoneyProfitPage })));
const SolutionsPage = lazy(() => import("./pages/TeamsFinanceAndCatalogPages").then((m) => ({ default: m.SolutionsPage })));
const MerchantClubPage = lazy(() => import("./pages/TeamsFinanceAndCatalogPages").then((m) => ({ default: m.MerchantClubPage })));
const AskGuidePage = lazy(() => import("./pages/TeamsFinanceAndCatalogPages").then((m) => ({ default: m.AskGuidePage })));
const AuditLogsPage = lazy(() => import("./pages/TeamsFinanceAndCatalogPages").then((m) => ({ default: m.AuditLogsPage })));
const TicketsPage = lazy(() => import("./pages/TeamsFinanceAndCatalogPages").then((m) => ({ default: m.TicketsPage })));
const ActivationAccountPage = lazy(() => import("./pages/TeamsFinanceAndCatalogPages").then((m) => ({ default: m.ActivationAccountPage })));

export function App() {
  const [view, setView] = useState<"loading" | "public" | "auth" | "app">("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [page, setPage] = useState<string>("home");
  const [currency, setCurrency] = useState<CurrencyCode>("BDT");
  const [activation, setActivation] = useState<Record<string, boolean>>({});
  const [dismissed, setDismissed] = useState<Record<string, boolean>>({});
  const [billingSettings, setBillingSettings] = useState<BillingSettings | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const toast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const syncSession = async () => {
    try {
      const res = await api<{ user: AuthUser; tenantState: any }>("/api/auth/me");
      setUser(res.user);
      setCurrency((res.user.defaultCurrency as CurrencyCode) || "BDT");
      setActivation(res.tenantState?.activation || {});
      setDismissed(res.tenantState?.dismissed || {});
      setBillingSettings(res.tenantState?.billingSettings || null);
      setView("app");
      setPage("home");
      warmPrimaryWorkspaceData(res.user.role);
    } catch {
      const hash = window.location.hash;
      if (hash.includes("login") || hash.includes("merchant")) {
        setView("auth");
      } else {
        setView("public");
      }
    }
  };

  useEffect(() => {
    syncSession();
    const onHash = () => {
      if (!user) {
        const h = window.location.hash;
        setView(h.includes("login") || h.includes("merchant") ? "auth" : "public");
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  async function trySandbox() {
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/sandbox", { method: "POST" });
      setUser(res.user);
      setView("app");
      setPage("home");
      warmPrimaryWorkspaceData(res.user.role);
      toast("Isolated 24-hour Sandbox started.");
    } catch (e: any) {
      toast(e.message);
    }
  }

  async function handleLogout() {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
    setPage("home");
    setView("auth");
    toast("Signed out cleanly.");
  }

  async function dismissHelp(key: string) {
    setDismissed((d) => ({ ...d, [key]: true }));
    await api("/api/onboarding/dismiss-help", { method: "POST", body: JSON.stringify({ key }) }).catch(() => {});
  }

  async function updateActivation(next: Record<string, boolean>) {
    setActivation(next);
    await api("/api/onboarding/activation", { method: "PATCH", body: JSON.stringify(next) }).catch(() => {});
  }

  function navigate(nextPage: string) {
    if (!user) return;
    if (!hasWorkspaceNavAccess(user.role, nextPage)) {
      toast(`Role '${user.role}' does not have permission for '${nextPage}'.`);
      return;
    }
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      {view === "loading" && <AppBootSkeleton />}

      <Suspense fallback={<AppBootSkeleton />}>
        {view === "public" && (
          <PublicLanding
            onGoLogin={() => { window.location.hash = "#/login"; setView("auth"); }}
            onTrySandbox={trySandbox}
            onToast={toast}
          />
        )}

        {view === "auth" && (
          <AuthGate
            onBackPublic={() => { window.location.hash = "#/"; setView("public"); }}
            onAuthenticated={async () => { await syncSession(); }}
            onToast={toast}
          />
        )}

        {view === "app" && user && (
          <WorkspaceShell
            user={user}
            page={page}
            currency={currency}
            onCurrencyChange={setCurrency}
            onNavigate={navigate}
            onLogout={handleLogout}
          >
            <Suspense fallback={<KpiCardsSkeleton count={4} />}>
              {page === "home" && (
                <HomePage
                  user={user}
                  currency={currency}
                  activation={activation}
                  dismissed={dismissed}
                  onDismiss={dismissHelp}
                  onNavigate={navigate}
                />
              )}
              {page === "cmp" && <CmpCockpitPage currency={currency} onNavigate={navigate} onToast={toast} />}
              {page === "connectors" && <ConnectorsPage onToast={toast} />}
              {page === "store" && <StoreAdminPage user={user} currency={currency} dismissed={dismissed} onDismiss={dismissHelp} onToast={toast} />}
              {page === "billing" && (
                <BillingInvoicesPage
                  user={user}
                  currency={currency}
                  dismissed={dismissed}
                  billingSettings={billingSettings}
                  onBillingSettingsChange={setBillingSettings}
                  onDismiss={dismissHelp}
                  onToast={toast}
                />
              )}
              {page === "departments" && <TeamsBudgetsPage currency={currency} dismissed={dismissed} onDismiss={dismissHelp} onToast={toast} />}
              {page === "finance" && <MoneyProfitPage currency={currency} onToast={toast} />}
              {page === "solutions" && <SolutionsPage currency={currency} onToast={toast} />}
              {page === "club" && <MerchantClubPage user={user} currency={currency} onToast={toast} />}
              {page === "assistant" && canAccessWorkspaceRoute(user.role, "assistant") && (
                <AskGuidePage user={user} onNavigate={navigate} onToast={toast} />
              )}
              {page === "audit" && <AuditLogsPage user={user} />}
              {page === "tickets" && <TicketsPage user={user} onToast={toast} />}
              {page === "activation" && <ActivationAccountPage mode="activation" user={user} activation={activation} onUpdateActivation={updateActivation} onToast={toast} />}
              {page === "account" && <ActivationAccountPage mode="account" user={user} activation={activation} onUpdateActivation={updateActivation} onToast={toast} />}
            </Suspense>
          </WorkspaceShell>
        )}
      </Suspense>

      {/* Persistent Floating Guide Chatbot on both Public & Workspace surfaces (except AuthGate & dedicated Ask Guide page) */}
      {(view === "public" || (view === "app" && page !== "assistant")) && (
        <Suspense fallback={null}>
          <FloatingGuideWidget
            user={view === "app" ? user : null}
            onNavigateWorkspace={navigate}
            onGoAuth={() => { window.location.hash = "#/login"; setView("auth"); }}
            onTrySandbox={trySandbox}
            onOpenFullPage={view === "app" ? () => navigate("assistant") : undefined}
            onToast={toast}
          />
        </Suspense>
      )}

      {/* Top-right ToastViewport: never collides with bottom-right Floating Guide or mobile bottom nav */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="no-print nc-text-sm fixed right-3 top-16 z-50 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[#F59626]/45 bg-[#141112] px-4 py-3 text-[#F3EFEA] shadow-lg sm:right-5 sm:top-20 sm:max-w-[360px]"
        >
          {toastMsg}
        </div>
      )}
    </>
  );
}
