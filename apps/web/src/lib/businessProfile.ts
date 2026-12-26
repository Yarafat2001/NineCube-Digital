// Shared business metadata for public enlistment and account registration.
// Kept in one place so the public form, the registration form and API payloads
// always describe a business with the same options and validation rules.

export const BUSINESS_TYPES = [
  "Retail / E-commerce",
  "Fashion / Lifestyle",
  "Wholesale / Distribution",
  "Food / Restaurant",
  "Healthcare",
  "Professional Services",
  "Manufacturing",
  "Startup / Other"
] as const;

export const BUSINESS_STAGES = [
  "Planning to start",
  "Already selling",
  "Growing an existing business",
  "Managing multiple branches"
] as const;

export const PLAN_TIERS = ["Starter", "Growth", "Professional", "Enterprise"] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number];
export type BusinessStage = (typeof BUSINESS_STAGES)[number];
export type PlanTier = (typeof PLAN_TIERS)[number];

export interface BusinessProfileDraft {
  fullName?: string;
  businessName?: string;
  email?: string;
  phone?: string;
  businessType?: BusinessType;
  stage?: BusinessStage;
  planTier?: PlanTier;
}

export type FieldErrors = Record<string, string>;

const DRAFT_KEY = "nc.enlist.draft.v1";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

/** Persist the enlistment metadata so registration can start with the same details. */
export function saveEnlistDraft(draft: BusinessProfileDraft): void {
  try {
    const payload: BusinessProfileDraft = {
      fullName: clean(draft.fullName),
      businessName: clean(draft.businessName),
      email: clean(draft.email),
      phone: clean(draft.phone),
      businessType: isOneOf(BUSINESS_TYPES, draft.businessType) ? draft.businessType : undefined,
      stage: isOneOf(BUSINESS_STAGES, draft.stage) ? draft.stage : undefined,
      planTier: isOneOf(PLAN_TIERS, draft.planTier) ? draft.planTier : undefined
    };
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // session storage can be unavailable in restricted contexts
  }
}

export function readEnlistDraft(): BusinessProfileDraft {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return {
      fullName: clean(parsed?.fullName),
      businessName: clean(parsed?.businessName),
      email: clean(parsed?.email),
      phone: clean(parsed?.phone),
      businessType: isOneOf(BUSINESS_TYPES, parsed?.businessType) ? parsed.businessType : undefined,
      stage: isOneOf(BUSINESS_STAGES, parsed?.stage) ? parsed.stage : undefined,
      planTier: isOneOf(PLAN_TIERS, parsed?.planTier) ? parsed.planTier : undefined
    };
  } catch {
    return {};
  }
}

export function clearEnlistDraft(): void {
  try {
    window.sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export interface EnlistValues {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  businessType: string;
  stage: string;
  planTier: string;
  notes: string;
}

/** Client-side mirror of the /api/contact contract. */
export function validateEnlist(values: EnlistValues): FieldErrors {
  const errors: FieldErrors = {};

  if (clean(values.name).length < 2) {
    errors.name = "Enter your full name (at least 2 characters).";
  }
  if (clean(values.businessName).length < 2) {
    errors.businessName = "Enter your registered or trading business name.";
  }
  if (!EMAIL_RE.test(clean(values.email))) {
    errors.email = "Enter a valid email address.";
  }
  if (clean(values.phone).replace(/[^\d]/g, "").length < 6) {
    errors.phone = "Enter a phone number with at least 6 digits.";
  }
  if (!isOneOf(BUSINESS_TYPES, values.businessType)) {
    errors.businessType = "Choose the business type that fits best.";
  }
  if (!isOneOf(BUSINESS_STAGES, values.stage)) {
    errors.stage = "Choose your current business stage.";
  }
  if (!isOneOf(PLAN_TIERS, values.planTier)) {
    errors.planTier = "Choose a primary interest.";
  }
  if (clean(values.notes).length < 4) {
    errors.notes = "Add a short note so the onboarding team can prepare.";
  } else if (clean(values.notes).length > 1500) {
    errors.notes = "Keep your note under 1,500 characters.";
  }

  return errors;
}

export interface RegistrationValues {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  businessName: string;
  businessType: string;
  stage: string;
}

/** Client-side mirror of the /api/auth/register contract. */
export function validateRegistration(values: RegistrationValues, step: "all" | 1 | 2 = "all"): FieldErrors {
  const errors: FieldErrors = {};

  if (step === "all" || step === 1) {
    if (clean(values.fullName).length < 2) {
      errors.fullName = "Enter your full name (at least 2 characters).";
    }
    if (clean(values.phone).replace(/[^\d]/g, "").length < 6) {
      errors.phone = "Enter a phone number with at least 6 digits.";
    }
    if (!EMAIL_RE.test(clean(values.email))) {
      errors.email = "Enter a valid email address.";
    }
    if (values.password.length < 6) {
      errors.password = "Use at least 6 characters.";
    }
  }

  if (step === "all" || step === 2) {
    if (clean(values.businessName).length < 2) {
      errors.businessName = "Enter your registered or trading business name.";
    }
    if (!isOneOf(BUSINESS_TYPES, values.businessType)) {
      errors.businessType = "Choose the business type that fits best.";
    }
    if (!isOneOf(BUSINESS_STAGES, values.stage)) {
      errors.stage = "Choose your current business stage.";
    }
  }

  return errors;
}

export interface LoginValues {
  email: string;
  password: string;
}

/** Client-side validation for email/password sign-in on Merchant and Admin portals. */
export function validateLogin(values: LoginValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!EMAIL_RE.test(clean(values.email))) {
    errors.email = "Enter a valid workspace email address.";
  }
  if (!values.password || values.password.length < 6) {
    errors.password = "Enter your password (at least 6 characters).";
  }

  return errors;
}

/** Convert a Fastify/Zod validation payload into per-field messages. */
export function fieldErrorsFromApi(payload: unknown): FieldErrors {
  const issues = (payload as { issues?: { fieldErrors?: Record<string, string[]> } } | undefined)?.issues;
  const fieldErrors = issues?.fieldErrors || {};
  const errors: FieldErrors = {};
  for (const [field, messages] of Object.entries(fieldErrors)) {
    if (Array.isArray(messages) && messages.length > 0) {
      errors[field] = messages[0];
    }
  }
  return errors;
}
