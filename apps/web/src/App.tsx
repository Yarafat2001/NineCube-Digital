import React, { useEffect, useState } from "react";
import { api, AuthUser, BillingSettings, CurrencyCode, invalidateForEventType, MerchantEntitlements } from "./lib/api";
import { AppBootSkeleton, KpiCardsSkeleton } from "./components/Skeletons";
import { canAccessWorkspaceRoute, hasWorkspaceNavAccess } from "./lib/guide";
import { warmPrimaryWorkspaceData } from "./lib/routePreload";
import { ServiceConfigurationProvider } from "./lib/ServiceConfigurationProvider";

import { PublicLanding } from "./components/PublicLanding";
import { AuthGate } from "./components/AuthGate";
import { WorkspaceShell } from "./components/WorkspaceShell";
import { FloatingGuideWidget } from "./components/FloatingGuideWidget";

import {
  HomePage,
  CmpCockpitPage,
  ConnectorsPage
} from "./pages/OverviewAndCmpPages";
import {
  StoreAdminPage,
  BillingInvoicesPage
} from "./pages/StoreAndBillingPages";
import { MerchantsAdminPage } from "./pages/MerchantsAdminPage";
import { HqExecutiveDashboard } from "./pages/HqExecutiveDashboard";
import {
  TeamsBudgetsPage,
  MoneyProfitPage,
  SolutionsPage,
  MerchantClubPage,
  AskGuidePage,
  AuditLogsPage,
  TicketsPage,
  ActivationAccountPage
} from "./pages/TeamsFinanceAndCatalogPages";

export function App() {
  const [view, setView] = useState<"loading" | "public" | "auth" | "app">("loading");
  const [authMode, setAuthMode] = useState<"roles" | "login" | "register">("login");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [entitlements, setEntitlements] = useState<MerchantEntitlements | null>(null);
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
      const res = await api<{ user: AuthUser; entitlements?: MerchantEntitlements; tenantState: any }>("/api/auth/me");
      setUser(res.user);
      setEntitlements(res.entitlements || null);
      setCurrency((res.user.defaultCurrency as CurrencyCode) || "BDT");
      setActivation(res.tenantState?.activation || {});
      setDismissed(res.tenantState?.dismissed || {});
      setBillingSettings(res.tenantState?.billingSettings || null);
      setView("app");
      setPage(
        res.user.isPlatformAdmin
          ? "hq-dashboard"
          : res.entitlements?.defaultRoute || "home"
      );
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

  useEffect(() => {
    if (view !== "app" || !user?.userId || typeof EventSource === "undefined") return;
    const es = new EventSource("/api/events/stream", { withCredentials: true });
    const onDomain = (msg: MessageEvent) => {
      try {
        const ev = JSON.parse(msg.data);
        if (ev?.eventType) {
          invalidateForEventType(ev.eventType);
          window.dispatchEvent(new CustomEvent("nc:domain-event", { detail: ev }));
        }
      } catch {
        // ignore malformed frame
      }
    };
    es.addEventListener("domain", onDomain);
    return () => {
      es.removeEventListener("domain", onDomain);
      es.close();
    };
  }, [view, user?.userId, user?.tenantId, user?.role]);

  async function trySandbox() {
    try {
      const res = await api<{ user: AuthUser }>("/api/auth/sandbox", { method: "POST" });
      setUser(res.user);
      setView("app");
      setPage(
        res.user.isPlatformAdmin
          ? "hq-merchants"
          : res.user.slug === "rexyl-textile"
            ? "merchants"
            : "home"
      );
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

  async function requirePublicSignUp() {
    setAuthMode("register");
    window.location.hash = "#/login";
    setView("auth");
    toast("Please sign up or sign in to access the workspace.");
  }

  return (
    <ServiceConfigurationProvider>
      {view === "loading" && <AppBootSkeleton />}

      {view === "public" && (
        <PublicLanding
          onGoLogin={() => { setAuthMode("login"); window.location.hash = "#/login"; setView("auth"); }}
          onGoSignUp={() => { setAuthMode("register"); window.location.hash = "#/login"; setView("auth"); }}
          onTrySandbox={requirePublicSignUp}
          onToast={toast}
        />
      )}

      {view === "auth" && (
        <AuthGate
          initialMode={authMode}
          onBackPublic={() => { window.location.hash = "#/"; setView("public"); }}
          onAuthenticated={async () => { await syncSession(); }}
          onToast={toast}
        />
      )}

      {view === "app" && user && (
        <WorkspaceShell
          user={user}
          entitlements={entitlements}
          page={page}
          currency={currency}
          onCurrencyChange={setCurrency}
          onNavigate={navigate}
          onLogout={handleLogout}
          onToast={toast}
        >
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
          {page === "cmp" && <CmpCockpitPage user={user} currency={currency} onNavigate={navigate} onToast={toast} />}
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
          {page === "merchants" && (
            <MerchantsAdminPage
              user={user}
              currency={currency}
              forcedTab={user.isPlatformAdmin ? "admin" : "mine"}
              onNavigate={navigate}
              onToast={toast}
            />
          )}
          {page === "hq-dashboard" && user.isPlatformAdmin && (
            <HqExecutiveDashboard
              currency={currency}
              onNavigate={navigate}
              onToast={toast}
            />
          )}
          {page === "hq-merchants" && user.isPlatformAdmin && (
            <MerchantsAdminPage
              user={user}
              currency={currency}
              forcedTab="admin"
              onNavigate={navigate}
              onToast={toast}
            />
          )}
          {page === "hq-catalog" && user.isPlatformAdmin && (
            <MerchantsAdminPage
              user={user}
              currency={currency}
              forcedTab="catalog"
              onNavigate={navigate}
              onToast={toast}
            />
          )}
          {page === "hq-inbox" && user.isPlatformAdmin && (
            <MerchantsAdminPage
              user={user}
              currency={currency}
              forcedTab="inbox"
              onNavigate={navigate}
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
        </WorkspaceShell>
      )}

      {/* Persistent Floating Guide Chatbot on both Public & Workspace surfaces (except AuthGate & dedicated Ask Guide page) */}
      {(view === "public" || (view === "app" && page !== "assistant")) && (
        <FloatingGuideWidget
          user={view === "app" ? user : null}
          onNavigateWorkspace={navigate}
          onGoAuth={() => { setAuthMode("login"); window.location.hash = "#/login"; setView("auth"); }}
          onGoSignUp={() => { setAuthMode("register"); window.location.hash = "#/login"; setView("auth"); }}
          onTrySandbox={view === "app" ? trySandbox : requirePublicSignUp}
          onOpenFullPage={view === "app" ? () => navigate("assistant") : undefined}
          onToast={toast}
        />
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
    </ServiceConfigurationProvider>
  );
}
