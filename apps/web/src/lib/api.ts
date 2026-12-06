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

export async function api<T = any>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    credentials: "include",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers || {})
    },
    ...init
  });
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}
