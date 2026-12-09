import React, { createContext, useContext, useMemo, useState } from "react";
import { CurrencyCode, formatMoney } from "./api";
import {
  ALL_14_SERVICES_FALLBACK,
  ALL_8_SAAS_FALLBACK,
  BundledTier,
  CatalogModule,
  FALLBACK_BUNDLES,
  getServiceDisplayPrice,
  getTierMonthlyEquivalent,
  getTierPriceMinor,
  recommendPlanFit,
  SAMPLE_PRODUCTS,
  SampleProduct
} from "./solutionsCatalog";
import { useServiceData } from "./useServiceData";

export { useServiceData };

export interface ConsultancyPillar {
  stepNum: string;
  label: string;
  title: string;
  points: string[];
}

export interface CategoryOption {
  id: string;
  label: string;
}

export interface FitOption<T extends string> {
  id: T;
  label: string;
}

export interface ServiceConfigurationCopy {
  solutions: {
    eyebrow: string;
    headlineTemplate: (moduleCount: number, serviceCount: number) => string;
    subtitle: string;
    modulesTabLabel: (count: number) => string;
    servicesTabLabel: (count: number) => string;
    saasBadge: string;
    serviceBadge: string;
    previewCtaLabel: string;
    customEyebrow: string;
    customTitle: string;
    customSubtitle: string;
    customEnlistCta: string;
    sampleShowcaseTitle: string;
    sampleShowcaseCaption: string;
    sampleRequestCta: string;
    nextStepEyebrow: string;
    nextStepTitle: string;
    nextStepSubtitle: string;
    nextStepCta: string;
    saasCategories: CategoryOption[];
    serviceCategories: CategoryOption[];
  };
  plans: {
    eyebrow: string;
    title: string;
    subtitle: string;
    monthlyLabel: string;
    yearlyLabel: string;
    recommendedBadge: string;
    buyNowLabel: string;
    freeTrialLabel: string;
    customScopeLabel: string;
    fitSelectorEyebrow: string;
    fitSelectorTitle: string;
    fitSelectorSubtitle: string;
    fitSetupQuestion: string;
    fitSetupOptions: FitOption<"no-site" | "existing-site" | "custom-erp">[];
    fitPriorityQuestion: string;
    fitPriorityOptions: FitOption<"launch" | "teams" | "executive">[];
    fitVolumeQuestion: string;
    fitVolumeOptions: FitOption<"early" | "growing" | "scaling">[];
    fitWhyHeading: string;
    bridgeEyebrow: string;
    bridgeTitle: string;
    bridgeSubtitleTemplate: (moduleCount: number, serviceCount: number) => string;
  };
  modals: {
    previewWorkflowTitle: string;
    previewSteps: { title: string; body: (itemName: string) => string; accentClass: string }[];
    previewIncludedTitle: string;
    previewInvestmentLabel: (currency: CurrencyCode) => string;
    buyModalSubtitle: (cycle: "monthly" | "yearly") => string;
    buySelectedBillingLabel: (currency: CurrencyCode) => string;
    buyWorkspaceReadyLabel: string;
    buyConfirmLabel: string;
  };
}

export const CUSTOM_SOLUTIONS_PILLARS: ConsultancyPillar[] = [
  {
    stepNum: "01",
    label: "01 · Guided Setup",
    title: "Clear kickoff to confident team handover",
    points: [
      "Week 1: Understand how sales, warehouse stock, and billing work today",
      "Week 2–3: Configure pages, connect payments & couriers, and test together",
      "Go-live: Role-by-role staff training, daily guides & ongoing help"
    ]
  },
  {
    stepNum: "02",
    label: "02 · Built-In Reliability",
    title: "Designed for clean financial & stock records",
    points: [
      "Exact BDT & USD totals with zero rounding mistakes",
      "Prevents selling out-of-stock items with a complete activity log",
      "Ready to connect SSLCommerz, bKash, Stripe & Steadfast"
    ]
  },
  {
    stepNum: "03",
    label: "03 · Before We Start",
    title: "What your team prepares for onboarding",
    points: [
      "Current product list (item codes, prices, and opening stock counts)",
      "Registered business name, tax details & invoice footer notes",
      "Staff roster organized by Owner, Operations, and Warehouse roles"
    ]
  }
];

export const SERVICE_CONFIGURATION_COPY: ServiceConfigurationCopy = {
  solutions: {
    eyebrow: "Business Software & Hands-On Services",
    headlineTemplate: (moduleCount, serviceCount) =>
      `${moduleCount} ready-made software tools and ${serviceCount} hands-on setup services.`,
    subtitle:
      "Start with the software your team needs, preview each workflow live, and add hands-on setup when you want specialists to help.",
    modulesTabLabel: (count) => `Business Software (${count})`,
    servicesTabLabel: (count) => `Hands-On Services (${count})`,
    saasBadge: "Free trial ready",
    serviceBadge: "Guided setup",
    previewCtaLabel: "Preview walkthrough",
    customEyebrow: "Tailored Business Systems",
    customTitle: "Custom setups when standard workflows are not enough.",
    customSubtitle:
      "Designed for wholesalers, multi-branch retailers, healthcare operators, and manufacturers needing tailored approval and ordering rules.",
    customEnlistCta: "Enlist your business",
    sampleShowcaseTitle: "Real Business Examples",
    sampleShowcaseCaption: "Sample systems configured on NineCube Digital",
    sampleRequestCta: "Request similar setup",
    nextStepEyebrow: "Next Step",
    nextStepTitle: "Ready to pick a monthly or yearly plan?",
    nextStepSubtitle:
      "Compare simple bundles in BDT or USD, or use the Business Fit Selector for an instant recommendation.",
    nextStepCta: "Compare Plans & Fit Selector",
    saasCategories: [
      { id: "all", label: "All Software" },
      { id: "sell", label: "Selling Online" },
      { id: "stock", label: "Stock Control" },
      { id: "team", label: "Teams & Tasks" },
      { id: "customers", label: "Customer Care" },
      { id: "money", label: "Owner Profit" }
    ],
    serviceCategories: [
      { id: "all", label: "All Services" },
      { id: "grow", label: "Brand & Growth" },
      { id: "sell", label: "Store & Payments" },
      { id: "team", label: "Setup & Training" },
      { id: "money", label: "Accounting" }
    ]
  },
  plans: {
    eyebrow: "Plans & Enrollment",
    title: "Simple plans in BDT and USD.",
    subtitle: "Explore a free trial workspace or subscribe with monthly or yearly billing.",
    monthlyLabel: "Monthly",
    yearlyLabel: "Yearly (Save 20%)",
    recommendedBadge: "Recommended",
    buyNowLabel: "Choose Plan",
    freeTrialLabel: "Start Free Trial",
    customScopeLabel: "Request Custom Quote",
    fitSelectorEyebrow: "Business Fit Selector",
    fitSelectorTitle: "Find the right NineCube Digital setup for your team.",
    fitSelectorSubtitle:
      "Answer three simple questions below to see which plan and support service fit your stage.",
    fitSetupQuestion: "1. What is your current website setup?",
    fitSetupOptions: [
      { id: "no-site", label: "No website yet" },
      { id: "existing-site", label: "Have Woo / Shopify" },
      { id: "custom-erp", label: "Multi-branch / Custom" }
    ],
    fitPriorityQuestion: "2. What is your main daily goal?",
    fitPriorityOptions: [
      { id: "launch", label: "Sell & track stock" },
      { id: "teams", label: "Team budgets & billing" },
      { id: "executive", label: "Owner profit & trade" }
    ],
    fitVolumeQuestion: "3. Monthly order or invoice volume",
    fitVolumeOptions: [
      { id: "early", label: "Under 150 / month" },
      { id: "growing", label: "150 – 1,000 / month" },
      { id: "scaling", label: "1,000+ / month" }
    ],
    fitWhyHeading: "Why this fits your business",
    bridgeEyebrow: "Individual Tools & Services",
    bridgeTitle: "Want to inspect individual software tools or hands-on services?",
    bridgeSubtitleTemplate: (moduleCount, serviceCount) =>
      `Browse all ${moduleCount} business tools, ${serviceCount} setup services, and tailored business examples.`
  },
  modals: {
    previewWorkflowTitle: "Step-by-step team preview",
    previewSteps: [
      {
        title: "Step 01 · Simple Team Setup",
        body: (name) =>
          `Turn on ${name} inside your workspace with BDT & USD currencies and staff permissions ready.`,
        accentClass: "text-[#9E5700]"
      },
      {
        title: "Step 02 · Daily Staff Action",
        body: () =>
          "Your team updates orders, stock, and customer tickets in real time without copying rows into spreadsheets.",
        accentClass: "text-[#9E5700]"
      },
      {
        title: "Step 03 · Owner Overview & Verification",
        body: () =>
          "Updates flow straight into the Owner Profit Overview and activity record so leaders see clear results.",
        accentClass: "text-[#1E8A5C]"
      }
    ],
    previewIncludedTitle: "What is included",
    previewInvestmentLabel: (currency) => `Indicative plan rate (${currency})`,
    buyModalSubtitle: (cycle) => `Plan Subscription · ${cycle}`,
    buySelectedBillingLabel: (currency) => `Selected billing (${currency})`,
    buyWorkspaceReadyLabel: "Workspace opens immediately",
    buyConfirmLabel: "Confirm & Continue"
  }
};

export interface ServiceConfigurationContextValue {
  saasModules: CatalogModule[];
  scopedServices: CatalogModule[];
  planTiers: BundledTier[];
  customPillars: ConsultancyPillar[];
  sampleProducts: SampleProduct[];
  copy: ServiceConfigurationCopy;
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  billingCycle: "monthly" | "yearly";
  setBillingCycle: (cycle: "monthly" | "yearly") => void;
  catalogTab: "saas" | "custom";
  setCatalogTab: (tab: "saas" | "custom") => void;
  loading: boolean;
  isValidating: boolean;
  error?: Error;
  refreshConfig: () => Promise<void>;
  getModuleOrServicePrice: (item: CatalogModule, mode: "saas" | "custom", overrideCurrency?: CurrencyCode) => string;
  getTierMonthlyPrice: (tier: BundledTier, cycle?: "monthly" | "yearly") => number;
  getTierTotalPrice: (tier: BundledTier, cycle?: "monthly" | "yearly") => number;
  getBusinessFitRecommendation: (
    fitSetup: "no-site" | "existing-site" | "custom-erp",
    fitPriority: "launch" | "teams" | "executive",
    fitVolume: "early" | "growing" | "scaling"
  ) => { tier: BundledTier; servicePick: string; reason: string };
}

const DEFAULT_CONTEXT_VALUE: ServiceConfigurationContextValue = {
  saasModules: ALL_8_SAAS_FALLBACK,
  scopedServices: ALL_14_SERVICES_FALLBACK,
  planTiers: FALLBACK_BUNDLES,
  customPillars: CUSTOM_SOLUTIONS_PILLARS,
  sampleProducts: SAMPLE_PRODUCTS,
  copy: SERVICE_CONFIGURATION_COPY,
  currency: "BDT",
  setCurrency: () => {},
  billingCycle: "monthly",
  setBillingCycle: () => {},
  catalogTab: "saas",
  setCatalogTab: () => {},
  loading: false,
  isValidating: false,
  refreshConfig: async () => {},
  getModuleOrServicePrice: (item, mode, overrideCurrency = "BDT") =>
    item.priceBDT && mode === "saas"
      ? `${formatMoney(item.priceBDT, overrideCurrency)}/mo`
      : getServiceDisplayPrice(item, overrideCurrency),
  getTierMonthlyPrice: (tier, cycle = "monthly") => getTierMonthlyEquivalent(tier, cycle),
  getTierTotalPrice: (tier, cycle = "monthly") => getTierPriceMinor(tier, cycle),
  getBusinessFitRecommendation: (setup, priority, volume) =>
    recommendPlanFit(setup, priority, volume, FALLBACK_BUNDLES)
};

const ServiceConfigurationContext = createContext<ServiceConfigurationContextValue>(DEFAULT_CONTEXT_VALUE);

export function ServiceConfigurationProvider({ children }: { children: React.ReactNode }) {
  const {
    saasModules,
    scopedServices,
    planTiers,
    isLoading,
    isValidating,
    error,
    refreshConfig
  } = useServiceData();

  const [currency, setCurrency] = useState<CurrencyCode>("BDT");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [catalogTab, setCatalogTab] = useState<"saas" | "custom">("saas");

  const value = useMemo<ServiceConfigurationContextValue>(
    () => ({
      saasModules,
      scopedServices,
      planTiers,
      customPillars: CUSTOM_SOLUTIONS_PILLARS,
      sampleProducts: SAMPLE_PRODUCTS,
      copy: SERVICE_CONFIGURATION_COPY,
      currency,
      setCurrency,
      billingCycle,
      setBillingCycle,
      catalogTab,
      setCatalogTab,
      loading: isLoading,
      isValidating,
      error,
      refreshConfig,
      getModuleOrServicePrice: (item, mode, overrideCurrency) => {
        const activeCurrency = overrideCurrency || currency;
        return item.priceBDT && mode === "saas"
          ? `${formatMoney(item.priceBDT, activeCurrency)}/mo`
          : getServiceDisplayPrice(item, activeCurrency);
      },
      getTierMonthlyPrice: (tier, cycle) => getTierMonthlyEquivalent(tier, cycle || billingCycle),
      getTierTotalPrice: (tier, cycle) => getTierPriceMinor(tier, cycle || billingCycle),
      getBusinessFitRecommendation: (setup, priority, volume) =>
        recommendPlanFit(setup, priority, volume, planTiers)
    }),
    [
      saasModules,
      scopedServices,
      planTiers,
      currency,
      billingCycle,
      catalogTab,
      isLoading,
      isValidating,
      error,
      refreshConfig
    ]
  );

  return (
    <ServiceConfigurationContext.Provider value={value}>
      {children}
    </ServiceConfigurationContext.Provider>
  );
}

export function useServiceConfiguration(): ServiceConfigurationContextValue {
  return useContext(ServiceConfigurationContext);
}
