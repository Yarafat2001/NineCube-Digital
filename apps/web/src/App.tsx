import React, { useEffect, useState } from "react";
import { api, AuthUser, BillingSettings, CurrencyCode, invalidateForEventType, MerchantEntitlements } from "./lib/api";
import { AppBootSkeleton, KpiCardsSkeleton } from "./components/Skeletons";
import { canAccessWorkspaceRoute, hasWorkspaceNavAccess } from "./lib/guide";
import { warmPrimaryWorkspaceData } from "./lib/routePreload";
import { ServiceConfigurationProvider } from "./lib/ServiceConfigurationProvider";

import { PublicLanding } from "./components/PublicLanding";
import { AuthGate } from "./components/AuthGate";
import type { AuthPortal } from "./components/AuthSystemVisual";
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

function resolveAuthLocation(): { view: "public" | "auth"; portal: AuthPortal; mode: "login" | "register" } {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === "/admin" || path.startsWith("/admin/") || hash.includes("/admin") || hash === "#admin") {
    return { view: "auth", portal: "admin", mode: "login" };
  }
  if (path === "/sandbox" || path.startsWith("/sandbox/") || hash.includes("/sandbox") || hash === "#sandbox") {
    return { view: "auth", portal: "sandbox", mode: "login" };
  }
  if (path === "/signup" || path === "/register" || hash.includes("/signup") || hash.includes("/register")) {
    return { view: "auth", portal: "merchant", mode: "register" };
  }
  if (path === "/login" || hash.includes("login") || hash.includes("merchant")) {
    return { view: "auth", portal: "merchant", mode: "login" };
  }
  return { view: "public", portal: "merchant", mode: "login" };
}

export function App() {
  const [view, setView] = useState<"loading" | "public" | "auth" | "app">("loading");
  const [authPortal, setAuthPortal] = useState<AuthPortal>("merchant");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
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
      const loc = resolveAuthLocation();
      setAuthPortal(loc.portal);
      setAuthMode(loc.mode);
      setView(loc.view);
    }
  };

  function openAuth(nextPortal: AuthPortal, nextMode: "login" | "register" = "login") {
    setAuthPortal(nextPortal);
    setAuthMode(nextMode);
    setView("auth");
    if (nextPortal === "admin") {
      window.history.replaceState(null, "", "/admin");
    } else if (nextPortal === "sandbox") {
      window.history.replaceState(null, "", "/sandbox");
    } else if (nextMode === "register") {
      if (window.location.pathname !== "/") window.history.replaceState(null, "", "/#/signup");
      else window.location.hash = "#/signup";
    } else {
      if (window.location.pathname !== "/") window.history.replaceState(null, "", "/#/login");
      else window.location.hash = "#/login";
    }
  }

  function returnToPublic() {
    if (window.location.pathname !== "/") {
      window.history.replaceState(null, "", "/#/");
    } else {
      window.location.hash = "#/";
    }
    setView("public");
  }

  useEffect(() => {
    syncSession();
    const onRouteChange = () => {
      if (!user) {
        const loc = resolveAuthLocation();
        setAuthPortal(loc.portal);
        setAuthMode(loc.mode);
        setView(loc.view);
      }
    };
    window.addEventListener("hashchange", onRouteChange);
    window.addEventListener("popstate", onRouteChange);
    return () => {
      window.removeEventListener("hashchange", onRouteChange);
      window.removeEventListener("popstate", onRouteChange);
    };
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
    const wasAdmin = Boolean(user?.isPlatformAdmin);
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
    setPage("home");
    openAuth(wasAdmin ? "admin" : "merchant", "login");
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
    <ServiceConfigurationProvider>
      {view === "loading" && <AppBootSkeleton />}

      {view === "public" && (
        <PublicLanding
          onGoLogin={() => openAuth("merchant", "login")}
          onGoSignUp={() => openAuth("merchant", "register")}
          onTrySandbox={() => openAuth("sandbox")}
          onToast={toast}
        />
      )}

      {view === "auth" && (
        <AuthGate
          portal={authPortal}
          initialMode={authMode}
          onChangePortal={(nextPortal, nextMode) => openAuth(nextPortal, nextMode || "login")}
          onBackPublic={returnToPublic}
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
          onGoAuth={() => openAuth("merchant", "login")}
          onGoSignUp={() => openAuth("merchant", "register")}
          onTrySandbox={view === "app" ? trySandbox : async () => { openAuth("sandbox"); }}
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
