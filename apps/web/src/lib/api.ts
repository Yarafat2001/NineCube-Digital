export type Role = "Guest" | "Customer" | "Staff" | "Inventory" | "Owner";
export type CurrencyCode = "BDT" | "USD" | "AED" | "GBP" | "EUR" | "SGD";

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
  defaultCurrency?: CurrencyCode;
  storeStatus?: string;
  isSandbox?: boolean;
}

export const CURRENCIES: Record<CurrencyCode, { code: CurrencyCode; symbol: string; decimals: number; rateFromBDT: number }> = {
  BDT: { code: "BDT", symbol: "৳", decimals: 0, rateFromBDT: 1 },
  USD: { code: "USD", symbol: "$", decimals: 2, rateFromBDT: 1 / 120 },
  AED: { code: "AED", symbol: "AED ", decimals: 2, rateFromBDT: 3.67 / 120 },
  GBP: { code: "GBP", symbol: "£", decimals: 2, rateFromBDT: 0.79 / 120 },
  EUR: { code: "EUR", symbol: "€", decimals: 2, rateFromBDT: 0.92 / 120 },
  SGD: { code: "SGD", symbol: "S$", decimals: 2, rateFromBDT: 1.34 / 120 }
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

function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export async function api<T = any>(path: string, init?: RequestInit): Promise<T> {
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
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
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
