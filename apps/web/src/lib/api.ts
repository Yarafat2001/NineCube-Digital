export type Role = "Guest" | "Customer" | "Staff" | "Inventory" | "Owner";
export type CurrencyCode = "BDT" | "USD";

export interface MerchantEntitlements {
  businessType: string;
  profileLabel: string;
  defaultRoute: string;
  externalUrl: string | null;
  storeStatus: string;
  accessState: "active" | "past_due" | "suspended";
  departmentScope?: string | null;
  allowedRoutes?: string[] | null;
  canManageRenewals?: boolean;
  activeSolutionIds: string[];
  pastDueSolutionIds: string[];
  pillars: {
    seo: boolean;
    social: boolean;
    inventory: boolean;
    billing: boolean;
    connectors: boolean;
  };
  moduleLabels: Record<string, string>;
  groupLabels?: Record<string, string>;
  hiddenModules: string[];
  recommendedModules: string[];
}

export interface AuthUser {
  userId: string;
  email: string;
  fullName: string;
  phone?: string;
  role: Role;
  tenantId: string;
  slug: string;
  businessName: string;
  businessType: string;
  stage?: string;
  defaultCurrency?: CurrencyCode;
  storeStatus?: string;
  isSandbox?: boolean;
  isPlatformAdmin?: boolean;
}

export const ACTIVE_CURRENCIES: CurrencyCode[] = ["BDT", "USD"];

export const CURRENCIES: Record<CurrencyCode, { code: CurrencyCode; symbol: string; decimals: number; rateFromBDT: number }> = {
  BDT: { code: "BDT", symbol: "৳", decimals: 0, rateFromBDT: 1 },
  USD: { code: "USD", symbol: "$", decimals: 2, rateFromBDT: 1 / 120 }
};

export function formatMoney(amountMinorBDT: number, currency: CurrencyCode = "BDT"): string {
  const c = CURRENCIES[currency] || CURRENCIES.BDT;
  const val = Number(amountMinorBDT || 0) * c.rateFromBDT;
  return `${c.symbol}${val.toLocaleString("en-US", {
    minimumFractionDigits: c.decimals,
    maximumFractionDigits: c.decimals
  })}`;
}

export function formatDate(isoOrDate?: string | null): string {
  if (!isoOrDate) return "—";
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

const TOKEN_STORAGE_KEY = "nc_session_token";
const DEFAULT_CACHE_TTL_MS = 25_000;

interface CacheEntry<T = any> {
  data: T;
  updatedAt: number;
}

const responseCache = new Map<string, CacheEntry>();
const inflightGet = new Map<string, Promise<any>>();

function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getCacheScope(): string {
  return getStoredToken() || "cookie_session";
}

function makeCacheKey(path: string): string {
  return `${getCacheScope()}::${path}`;
}

export function clearApiCache(): void {
  responseCache.clear();
  inflightGet.clear();
}

export function invalidateApiPrefix(prefixes: string | string[]): void {
  const list = Array.isArray(prefixes) ? prefixes : [prefixes];
  const scopePrefix = `${getCacheScope()}::`;
  for (const key of Array.from(responseCache.keys())) {
    if (!key.startsWith(scopePrefix)) continue;
    const reqPath = key.slice(scopePrefix.length);
    if (list.some((p) => reqPath.startsWith(p))) {
      responseCache.delete(key);
    }
  }
}

export function invalidateForEventType(eventType: string): void {
  if (!eventType) return;
  if (eventType.startsWith("order.") || eventType.startsWith("inventory.") || eventType.startsWith("product.") || eventType.startsWith("shipment.")) {
    invalidateApiPrefix(["/api/store/", "/api/invoices", "/api/cmp/overview", "/api/connectors", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (eventType.startsWith("invoice.")) {
    invalidateApiPrefix(["/api/invoices", "/api/finance/", "/api/cmp/overview", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (eventType.startsWith("department.") || eventType.startsWith("kpi.") || eventType.startsWith("project.") || eventType.startsWith("executive_order.")) {
    invalidateApiPrefix(["/api/departments", "/api/finance/", "/api/cmp/overview", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (eventType.startsWith("finance.")) {
    invalidateApiPrefix(["/api/finance/", "/api/cmp/overview", "/api/departments", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (eventType.startsWith("connector.")) {
    invalidateApiPrefix(["/api/connectors", "/api/cmp/overview", "/api/finance/", "/api/store/", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (eventType.startsWith("ticket.")) {
    invalidateApiPrefix(["/api/tickets", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (eventType.startsWith("club.")) {
    invalidateApiPrefix(["/api/club", "/api/events/", "/api/audit-logs"]);
    return;
  }
  invalidateApiPrefix(["/api/cmp/overview", "/api/events/", "/api/audit-logs"]);
}

function invalidateForMutation(path: string): void {
  if (path.startsWith("/api/auth/")) {
    clearApiCache();
    return;
  }
  if (path.startsWith("/api/store/")) {
    invalidateApiPrefix(["/api/store/", "/api/cmp/overview", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (path.startsWith("/api/invoices") || path.startsWith("/api/subscriptions") || path.startsWith("/api/admin/")) {
    invalidateApiPrefix(["/api/invoices", "/api/subscriptions", "/api/admin/", "/api/finance/", "/api/cmp/overview", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (path.startsWith("/api/billing/settings")) {
    invalidateApiPrefix(["/api/auth/me", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (path.startsWith("/api/departments") || path.startsWith("/api/projects") || path.startsWith("/api/executive-orders")) {
    invalidateApiPrefix(["/api/departments", "/api/finance/", "/api/cmp/overview", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (path.startsWith("/api/finance/")) {
    invalidateApiPrefix(["/api/finance/", "/api/cmp/overview", "/api/departments", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (path.startsWith("/api/connectors") || path.startsWith("/api/events/")) {
    invalidateApiPrefix(["/api/connectors", "/api/cmp/overview", "/api/finance/", "/api/store/", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (path.startsWith("/api/tickets")) {
    invalidateApiPrefix(["/api/tickets", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (path.startsWith("/api/club")) {
    invalidateApiPrefix(["/api/club", "/api/events/", "/api/audit-logs"]);
    return;
  }
  if (path.startsWith("/api/guide/chat")) {
    invalidateApiPrefix(["/api/guide/chat"]);
    return;
  }
  if (path.startsWith("/api/onboarding/")) {
    invalidateApiPrefix(["/api/auth/me"]);
  }
}

function setStoredToken(token: string | null): void {
  try {
    const prev = getStoredToken();
    if (prev !== token) {
      clearApiCache();
    }
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export class ApiError extends Error {
  status: number;
  issues?: unknown;

  constructor(message: string, status: number, issues?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.issues = issues;
  }
}

async function rawFetchJson<T = any>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(path, {
    credentials: "include",
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {})
    }
  });
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (path === "/api/auth/logout") {
    setStoredToken(null);
  } else if (res.ok && typeof data?.token === "string") {
    setStoredToken(data.token);
  }
  if (!res.ok) {
    if (res.status === 401 && path === "/api/auth/me") {
      setStoredToken(null);
    }
    throw new ApiError(data?.error || `Request failed (${res.status})`, res.status, data?.issues);
  }
  return data as T;
}

export async function api<T = any>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method || "GET").toUpperCase();
  const isPlainGet = method === "GET" && !init?.body && !init?.headers && !init?.signal;

  if (isPlainGet) {
    const key = makeCacheKey(path);
    const pending = inflightGet.get(key);
    if (pending) return pending as Promise<T>;

    const req = rawFetchJson<T>(path, init)
      .then((data) => {
        if (makeCacheKey(path) === key) {
          responseCache.set(key, { data, updatedAt: Date.now() });
        }
        return data;
      })
      .finally(() => {
        inflightGet.delete(key);
      });

    inflightGet.set(key, req);
    return req;
  }

  const data = await rawFetchJson<T>(path, init);
  if (method !== "GET") {
    invalidateForMutation(path);
  }
  return data;
}

export function getCachedData<T = any>(path: string, maxAgeMs?: number): T | null {
  const entry = responseCache.get(makeCacheKey(path));
  if (!entry) return null;
  if (typeof maxAgeMs === "number" && Date.now() - entry.updatedAt > maxAgeMs) {
    return null;
  }
  return entry.data as T;
}

export async function cachedApi<T = any>(
  path: string,
  options: { ttlMs?: number; force?: boolean; onUpdate?: (fresh: T) => void } = {}
): Promise<T> {
  const ttlMs = options.ttlMs ?? DEFAULT_CACHE_TTL_MS;
  const key = makeCacheKey(path);
  const entry = responseCache.get(key);

  if (!options.force && entry) {
    const age = Date.now() - entry.updatedAt;
    if (age < ttlMs) {
      return entry.data as T;
    }
    // Stale cache exists: serve immediately and revalidate in background
    void api<T>(path)
      .then((fresh) => {
        options.onUpdate?.(fresh);
      })
      .catch(() => {});
    return entry.data as T;
  }

  return api<T>(path);
}

export function prefetchApi(path: string, ttlMs = DEFAULT_CACHE_TTL_MS): Promise<void> {
  const entry = responseCache.get(makeCacheKey(path));
  if (entry && Date.now() - entry.updatedAt < ttlMs) {
    return Promise.resolve();
  }
  return api(path).then(() => undefined).catch(() => undefined);
}

export interface BillingSettings {
  legalName: string;
  taxId: string;
  invoicePrefix: string;
  defaultDueDays: number;
  footerNote: string;
}

export async function downloadCsv(path: string, filename: string): Promise<void> {
  const token = getStoredToken();
  const res = await fetch(path, {
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  if (!res.ok) {
    const text = await res.text();
    let message = `Export failed (${res.status})`;
    try {
      const parsed = JSON.parse(text);
      if (parsed?.error) message = parsed.error;
    } catch {
      // keep fallback error
    }
    throw new Error(message);
  }
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
