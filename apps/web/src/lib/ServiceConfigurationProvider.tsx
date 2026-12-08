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
    label: "01 · Implementation Consultancy",
    title: "Structured discovery to team handover",
    points: [
      "Week 1: Workflow mapping across sales, stock, and customer billing",
      "Week 2–3: Custom build, payment/courier setup & thorough testing",
      "Go-live: Staff role training, daily guides & dedicated support"
    ]
  },
  {
    stepNum: "02",
    label: "02 · Key Strengths",
    title: "Engineered for financial & operational accuracy",
    points: [
      "Exact BDT & USD financial records with zero rounding errors",
      "Oversell-proof stock locks and complete activity history logs",
      "Tested readiness for SSLCommerz, bKash, Stripe & Steadfast"
    ]
  },
  {
    stepNum: "03",
    label: "03 · Client Requirements",
    title: "What your team prepares before kickoff",
    points: [
      "Current product list (item codes, prices, and opening stock counts)",
      "Legal business name, tax registration & invoice footer details",
      "Team member roster mapped to Owner, Staff, and Warehouse roles"
    ]
  }
];

export const SERVICE_CONFIGURATION_COPY: ServiceConfigurationCopy = {
  solutions: {
    eyebrow: "Modular Software & Done-For-You Services",
    headlineTemplate: (moduleCount, serviceCount) =>
      `${moduleCount} business modules and ${serviceCount} enablement services built for South Asia.`,
    subtitle:
      "Start with the software you need, preview how each tool works, and add scoped services when your team wants hands-on setup.",
    modulesTabLabel: (count) => `Software Modules (${count})`,
    servicesTabLabel: (count) => `Scoped Services (${count})`,
    saasBadge: "Free trial ready",
    serviceBadge: "South Asia scope",
    previewCtaLabel: "Preview demo",
    customEyebrow: "Custom Software Solutions",
    customTitle: "Tailored engineering when off-the-shelf tools are not enough.",
    customSubtitle:
      "Built for South Asian wholesalers, multi-branch retailers, healthcare operators, and manufacturers needing custom workflows.",
    customEnlistCta: "Enlist your business",
    sampleShowcaseTitle: "Previous Sample Products Showcase",
    sampleShowcaseCaption: "Representative business systems delivered on NineCube architecture",
    sampleRequestCta: "Request similar scope",
    nextStepEyebrow: "Next Step",
    nextStepTitle: "Ready to bundle modules into a business plan?",
    nextStepSubtitle:
      "Compare monthly & yearly plans in BDT or USD, or use the Business Fit Selector for an instant recommendation.",
    nextStepCta: "Compare Plans & Fit Selector",
    saasCategories: [
      { id: "all", label: "All Modules" },
      { id: "sell", label: "Sell & Orders" },
      { id: "stock", label: "Stock" },
      { id: "team", label: "Teams" },
      { id: "customers", label: "Customers" },
      { id: "money", label: "Executive & Money" }
    ],
    serviceCategories: [
      { id: "all", label: "All Services" },
      { id: "grow", label: "Brand & Growth" },
      { id: "sell", label: "Store & Gateways" },
      { id: "team", label: "Software & Training" },
      { id: "money", label: "Accounting" }
    ]
  },
  plans: {
    eyebrow: "Plans & Enrollment",
    title: "Transparent plans in BDT and USD.",
    subtitle: "Start with a free trial workspace or enroll directly with monthly or yearly billing.",
    monthlyLabel: "Monthly",
    yearlyLabel: "Yearly (Save 20%)",
    recommendedBadge: "Recommended",
    buyNowLabel: "Buy Now",
    freeTrialLabel: "Start Free Trial",
    customScopeLabel: "Enlist for Custom Scope",
    fitSelectorEyebrow: "Business Fit Selector",
    fitSelectorTitle: "Find the right NineCube Digital setup for your business.",
    fitSelectorSubtitle:
      "Answer three quick business questions below to see which plan and enablement service match your current stage.",
    fitSetupQuestion: "1. What is your current website setup?",
    fitSetupOptions: [
      { id: "no-site", label: "No website yet" },
      { id: "existing-site", label: "Have Woo / Shopify" },
      { id: "custom-erp", label: "Custom / Multi-branch" }
    ],
    fitPriorityQuestion: "2. What is your top operational priority?",
    fitPriorityOptions: [
      { id: "launch", label: "Sell & track stock" },
      { id: "teams", label: "7-dept budgets & billing" },
      { id: "executive", label: "Profit cockpit & B2B trade" }
    ],
    fitVolumeQuestion: "3. Monthly order or invoice volume",
    fitVolumeOptions: [
      { id: "early", label: "Under 150 / month" },
      { id: "growing", label: "150 – 1,000 / month" },
      { id: "scaling", label: "1,000+ / month" }
    ],
    fitWhyHeading: "Why this fits your business",
    bridgeEyebrow: "Individual Tools & Services",
    bridgeTitle: "Want to inspect individual software modules or scoped services?",
    bridgeSubtitleTemplate: (moduleCount, serviceCount) =>
      `Browse all ${moduleCount} ready-made modules, ${serviceCount} enablement services, and custom software solutions with interactive previews.`
  },
  modals: {
    previewWorkflowTitle: "Interactive workflow preview",
    previewSteps: [
      {
        title: "Step 01 · Quick Business Configuration",
        body: (name) =>
          `Activate ${name} inside your NineCube Digital workspace with BDT & USD support and role permissions ready.`,
        accentClass: "text-[#9E5700]"
      },
      {
        title: "Step 02 · Live Team Execution",
        body: () =>
          "Your team executes daily tasks while every update records cleanly into your company ledger with zero manual spreadsheet merging.",
        accentClass: "text-[#9E5700]"
      },
      {
        title: "Step 03 · Owner Verification & Output",
        body: () =>
          "Results feed directly into Executive Reporting and audit logs so leadership sees exact margins and completion status.",
        accentClass: "text-[#1E8A5C]"
      }
    ],
    previewIncludedTitle: "What is included",
    previewInvestmentLabel: (currency) => `Indicative investment (${currency})`,
    buyModalSubtitle: (cycle) => `Plan Enrollment · ${cycle}`,
    buySelectedBillingLabel: (currency) => `Selected billing (${currency})`,
    buyWorkspaceReadyLabel: "Workspace setup opens immediately",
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
