import { prefetchApi, Role } from "./api";

const preloadedGroups = new Set<string>();

function loadOverviewModule() {
  return import("../pages/OverviewAndCmpPages");
}

function loadStoreBillingModule() {
  return import("../pages/StoreAndBillingPages");
}

function loadTeamsFinanceModule() {
  return import("../pages/TeamsFinanceAndCatalogPages");
}

export function preloadWorkspaceModule(routeId: string): void {
  if (["home", "cmp", "connectors"].includes(routeId)) {
    if (!preloadedGroups.has("overview")) {
      preloadedGroups.add("overview");
      void loadOverviewModule();
    }
    return;
  }
  if (["store", "billing"].includes(routeId)) {
    if (!preloadedGroups.has("store")) {
      preloadedGroups.add("store");
      void loadStoreBillingModule();
    }
    return;
  }
  if (["departments", "finance", "solutions", "club", "assistant", "audit", "tickets", "activation", "account"].includes(routeId)) {
    if (!preloadedGroups.has("teams")) {
      preloadedGroups.add("teams");
      void loadTeamsFinanceModule();
    }
  }
}

export function prefetchRouteData(routeId: string, role: Role): void {
  preloadWorkspaceModule(routeId);

  switch (routeId) {
    case "home":
      if (role === "Owner") void prefetchApi("/api/cmp/overview");
      if (["Owner", "Staff", "Inventory", "Customer"].includes(role)) void prefetchApi("/api/store/orders");
      if (["Owner", "Staff", "Customer"].includes(role)) void prefetchApi("/api/invoices");
      break;
    case "cmp":
      if (role === "Owner") void prefetchApi("/api/cmp/overview");
      break;
    case "connectors":
      if (role === "Owner") void prefetchApi("/api/connectors");
      break;
    case "store":
      if (["Owner", "Staff", "Inventory"].includes(role)) void prefetchApi("/api/store/products");
      if (["Owner", "Staff", "Inventory", "Customer"].includes(role)) void prefetchApi("/api/store/orders");
      break;
    case "billing":
      if (["Owner", "Staff", "Customer"].includes(role)) void prefetchApi("/api/invoices");
      break;
    case "merchants":
      if (["Owner", "Staff"].includes(role)) void prefetchApi("/api/subscriptions");
      if (role === "Owner") void prefetchApi("/api/admin/merchants");
      break;
    case "departments":
      if (["Owner", "Staff"].includes(role)) void prefetchApi("/api/departments");
      break;
    case "finance":
      if (role === "Owner") void prefetchApi("/api/finance/summary");
      break;
    case "solutions":
      void prefetchApi("/api/solutions", 300_000);
      break;
    case "club":
      if (["Owner", "Staff"].includes(role)) void prefetchApi("/api/club");
      break;
    case "assistant":
      if (["Owner", "Staff", "Inventory"].includes(role)) void prefetchApi("/api/guide/chat");
      break;
    case "audit":
      if (role === "Owner") void prefetchApi("/api/audit-logs");
      break;
    case "tickets":
      if (["Owner", "Staff", "Customer"].includes(role)) void prefetchApi("/api/tickets");
      break;
    default:
      break;
  }
}

export function warmPrimaryWorkspaceData(role: Role): void {
  const schedule = typeof window !== "undefined" && "requestIdleCallback" in window
    ? (fn: () => void) => (window as any).requestIdleCallback(fn, { timeout: 1200 })
    : (fn: () => void) => window.setTimeout(fn, 250);

  schedule(() => {
    void prefetchApi("/api/solutions", 300_000);
    if (role === "Owner") {
      preloadWorkspaceModule("store");
      preloadWorkspaceModule("departments");
      void prefetchApi("/api/departments");
      void prefetchApi("/api/store/products");
    } else if (role === "Staff") {
      preloadWorkspaceModule("store");
      void prefetchApi("/api/store/products");
      void prefetchApi("/api/departments");
    } else if (role === "Inventory") {
      preloadWorkspaceModule("store");
      void prefetchApi("/api/store/products");
    } else if (role === "Customer") {
      preloadWorkspaceModule("store");
      void prefetchApi("/api/tickets");
    }
  });
}
