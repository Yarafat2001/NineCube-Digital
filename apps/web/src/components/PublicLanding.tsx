import React, { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Check, Globe2, Mail, MapPin, Phone, Play, ShieldCheck } from "lucide-react";
import { api, ApiError } from "../lib/api";
import {
  BUSINESS_STAGES,
  BUSINESS_TYPES,
  BusinessStage,
  BusinessType,
  FieldErrors,
  PlanTier,
  fieldErrorsFromApi,
  saveEnlistDraft,
  validateEnlist
} from "../lib/businessProfile";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";
import { PublicPlansRoute } from "../pages/PublicPlansRoute";
import { PublicSolutionsRoute } from "../pages/PublicSolutionsRoute";
import { AboutUsSection } from "./AboutUsSection";
import { BuildOrConnectFlow } from "./BuildOrConnectFlow";
import { ClientPortfolioSection } from "./ClientPortfolioSection";
import { CorporateNavbar, PublicPageId } from "./CorporateNavbar";
import { EcommerceIqSection } from "./EcommerceIqSection";
import { FourLayerInteractiveDemos, LayerKey } from "./FourLayerInteractiveDemos";
import { GovernancePolicySection, PolicyBriefModal, PolicyDocKey } from "./GovernancePolicySection";
import { InteractiveDemo } from "./InteractiveDemo";
import { OfflineOnlineBanner } from "./OfflineOnlineBanner";
import { PublicFooter } from "./PublicFooter";
import { ModernSolutionsShowcase } from "./ModernSolutionsShowcase";
import { PlatformWalkthroughModal } from "./PlatformWalkthroughModal";
import { DYNAMIC_WORKFLOW_SCENES, DynamicWorkflowVisual } from "./DynamicWorkflowVisual";

const PROFESSIONS = [
  "Retail Showrooms",
  "Textile & Garment Exporters",
  "Wholesale Suppliers",
  "Multi-Branch Shops",
  "Fashion & Lifestyle Brands",
  "Manufacturing Houses"
];

const KNOWLEDGE_RESOURCES = [
  {
    id: "omnichannel",
    topic: "Showroom & Online",
    summary: "Share one stock count everywhere.",
    targetLayer: "l1" as LayerKey,
    targetPage: "manage-storefront" as PublicPageId
  },
  {
    id: "fulfillment",
    topic: "Stock & Delivery",
    summary: "Pack faster and track every parcel.",
    targetLayer: "l2" as LayerKey,
    targetPage: "manage-inventory" as PublicPageId
  },
  {
    id: "teams",
    topic: "Channel Connectors",
    summary: "Sync webshops, payments & couriers.",
    targetLayer: "l3" as LayerKey,
    targetPage: "manage-connectors" as PublicPageId
  },
  {
    id: "profit",
    topic: "Daily Profit",
    summary: "Know what you earned each day.",
    targetLayer: "l4" as LayerKey,
    targetPage: "manage-executive" as PublicPageId
  }
];

const LAYER_TO_PAGE: Record<LayerKey, PublicPageId> = {
  l1: "manage-storefront",
  l2: "manage-inventory",
  l3: "manage-connectors",
  l4: "manage-executive"
};

const PAGE_TO_HASH: Record<PublicPageId, string> = {
  home: "#/",
  solutions: "#/solutions",
  platform: "#/manage/storefront",
  "manage-storefront": "#/manage/storefront",
  "manage-inventory": "#/manage/inventory",
  "manage-connectors": "#/manage/connectors",
  "manage-executive": "#/manage/executive",
  "ecommerce-iq": "#/ecommerce-iq",
  plans: "#/plans",
  "how-it-works": "#/how-it-works",
  about: "#/about",
  governance: "#/governance",
  contact: "#/contact"
};

interface LiveMetrics {
  registeredBusinesses: number;
  registeredUsers: number;
  servicesDelivered: number;
  ordersFulfilled: number;
}

export function PublicLanding({
  onGoLogin,
  onGoSignUp,
  onTrySandbox,
  onToast
}: {
  onGoLogin: () => void;
  onGoSignUp: () => void;
  onTrySandbox: () => void;
  onToast: (msg: string) => void;
}) {
  const [publicPage, setPublicPage] = useState<PublicPageId>("home");
  const [heroSceneIdx, setHeroSceneIdx] = useState(0);
  const [activeLayer, setActiveLayer] = useState<LayerKey>("l1");
  const [policyDoc, setPolicyDoc] = useState<PolicyDocKey>(null);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  // Typewriter profession animation state
  const [profIdx, setProfIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Live registration & service totals (aCommerce-style)
  const [liveMetrics, setLiveMetrics] = useState<LiveMetrics | null>(null);

  useEffect(() => {
    const fullText = PROFESSIONS[profIdx];
    let delay = isDeleting ? 28 : 52;

    if (!isDeleting && typedChars === fullText.length) {
      delay = 2100;
    } else if (isDeleting && typedChars === 0) {
      delay = 180;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting && typedChars < fullText.length) {
        setTypedChars((c) => c + 1);
      } else if (!isDeleting && typedChars === fullText.length) {
        setIsDeleting(true);
      } else if (isDeleting && typedChars > 0) {
        setTypedChars((c) => c - 1);
      } else {
        setIsDeleting(false);
        setProfIdx((prev) => (prev + 1) % PROFESSIONS.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [profIdx, typedChars, isDeleting]);

  const typedProfession = PROFESSIONS[profIdx].slice(0, typedChars);

  useEffect(() => {
    let active = true;
    api<{ ok: boolean; metrics: LiveMetrics }>("/api/public/live-metrics")
      .then((res) => {
        if (active && res?.metrics) {
          setLiveMetrics(res.metrics);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [publicPage]);

  // Dynamic shared service catalog & currency/tab state from SWR-backed ServiceConfigurationProvider
  const {
    currency,
    setCurrency,
    setCatalogTab
  } = useServiceConfiguration();

  const [lead, setLead] = useState({
    name: "",
    email: "",
    phone: "",
    businessName: "",
    businessType: "Retail / E-commerce",
    stage: "Already selling",
    planTier: "Professional",
    notes: ""
  });
  const [leadErrors, setLeadErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace("#/", "").replace("#", "");
      if (hash === "" || hash === "top") {
        setPublicPage("home");
        return;
      }
      if (hash === "manage/storefront" || hash === "manage-storefront" || hash === "platform") {
        setActiveLayer("l1");
        setPublicPage("manage-storefront");
        return;
      }
      if (hash === "manage/inventory" || hash === "manage-inventory") {
        setActiveLayer("l2");
        setPublicPage("manage-inventory");
        return;
      }
      if (hash === "manage/connectors" || hash === "manage-connectors") {
        setActiveLayer("l3");
        setPublicPage("manage-connectors");
        return;
      }
      if (hash === "manage/executive" || hash === "manage-executive") {
        setActiveLayer("l4");
        setPublicPage("manage-executive");
        return;
      }
      if (hash === "ecommerce-iq" || hash === "club") {
        setPublicPage("ecommerce-iq");
        return;
      }
      if (
        ["home", "solutions", "plans", "how-it-works", "about", "governance", "contact"].includes(
          hash
        )
      ) {
        setPublicPage(hash as PublicPageId);
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  function navigatePage(page: PublicPageId) {
    if (page === "manage-storefront") setActiveLayer("l1");
    if (page === "manage-inventory") setActiveLayer("l2");
    if (page === "manage-connectors") setActiveLayer("l3");
    if (page === "manage-executive") setActiveLayer("l4");
    setPublicPage(page);
    window.location.hash = PAGE_TO_HASH[page] || "#/";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectManageLayer(layer: LayerKey) {
    setActiveLayer(layer);
    const targetPage = LAYER_TO_PAGE[layer];
    setPublicPage(targetPage);
    window.location.hash = PAGE_TO_HASH[targetPage];
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroSceneIdx((i) => (i + 1) % DYNAMIC_WORKFLOW_SCENES.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, []);

  const currentHero = DYNAMIC_WORKFLOW_SCENES[heroSceneIdx];

  function jumpToEnlist(planTier?: string, notePrefix?: string, prefillEmail?: string) {
    setLead((prev) => ({
      ...prev,
      ...(planTier ? { planTier } : {}),
      ...(notePrefix ? { notes: notePrefix } : {}),
      ...(prefillEmail ? { email: prefillEmail } : {})
    }));
    if (prefillEmail) {
      onToast("Email prefilled in the business enlistment form.");
    }
    setLeadErrors({});
    setSubmitted(false);
    navigatePage("contact");
  }

  async function submitLead(e: React.FormEvent) {
    e.preventDefault();
    const validation = validateEnlist(lead);
    if (Object.keys(validation).length > 0) {
      setLeadErrors(validation);
      onToast("Please correct the highlighted fields before enlisting.");
      return;
    }

    setSubmitting(true);
    setLeadErrors({});
    try {
      await api("/api/contact", {
        method: "POST",
        body: JSON.stringify(lead)
      });
      saveEnlistDraft({
        fullName: lead.name,
        businessName: lead.businessName,
        email: lead.email,
        phone: lead.phone,
        businessType: lead.businessType as BusinessType,
        stage: lead.stage as BusinessStage,
        planTier: lead.planTier as PlanTier
      });
      setSubmitted(true);
      onToast("Business enlistment request received. Our onboarding team will follow up shortly.");
    } catch (err: any) {
      if (err instanceof ApiError) {
        setLeadErrors(fieldErrorsFromApi(err));
      }
      onToast(err.message || "Could not submit your request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="nc-landing flex min-h-screen flex-col bg-[#E7E3DC] text-[#141213]">
      <CorporateNavbar
        currentPublicPage={publicPage}
        onNavigatePublicPage={navigatePage}
        onSelectSolutionTab={setCatalogTab}
        onSelectPlatformLayer={setActiveLayer}
        onGoLogin={onGoLogin}
        onGoSignUp={onGoSignUp}
        onBookWalkthrough={jumpToEnlist}
      />

      <main className="flex-1">
        {/* HOME ROUTE */}
        {publicPage === "home" && (
          <div>
            <section className="nc-section py-10 lg:py-14">
              <div className="nc-container nc-gutter">
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-14">
                  <div className="flex flex-col justify-center lg:col-span-6">
                    <p className="text-sm font-semibold tracking-tight text-[#9A5200]">
                      Built for growing regional &amp; cross-border businesses
                    </p>

                    <h1 className="font-display nc-h1 mt-3 text-[#141213]">
                      One organized system for sales, stock, teams, and profit.
                    </h1>

                    {/* Refined Profession Typing Animation */}
                    <div
                      className="mt-4 flex min-h-9 flex-wrap items-center gap-2 text-sm font-medium text-[#4B4644] sm:text-base"
                      aria-live="polite"
                    >
                      <span>Designed for</span>
                      <span className="inline-flex min-h-8 items-center rounded-md border border-[#F59626]/30 bg-gradient-to-r from-[#F59626]/14 via-[#F59626]/7 to-transparent px-2.5 py-0.5 shadow-[inset_0_-2px_0_#F59626] transition-colors duration-200">
                        <span className="font-display font-semibold tracking-tight text-[#141213]">
                          {typedProfession}
                        </span>
                        <span
                          className="nc-caret-smooth ml-1 inline-block h-[1.05em] w-[2px] rounded-full bg-[#D97E0F]"
                          aria-hidden="true"
                        />
                      </span>
                    </div>

                    <p className="mt-4 max-w-[44ch] text-base leading-[1.6] text-[#4B4644] sm:text-[17px]">
                      Offline to online — keep the showroom, add the reach, with one stock count and clear daily profit.
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => navigatePage("contact")}
                        className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 text-sm font-semibold text-[#141213]"
                      >
                        <span>Enlist your business</span>
                        <ArrowRight className="h-4 w-4" strokeWidth={1.85} />
                      </button>
                      <button
                        type="button"
                        onClick={onTrySandbox}
                        className="nc-neu-btn nc-transition nc-btn-press inline-flex min-h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-6 text-sm font-medium text-[#141213]"
                      >
                        Start free trial
                      </button>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => setWalkthroughOpen(true)}
                        className="nc-transition group inline-flex items-center gap-2 whitespace-nowrap py-1 text-sm font-medium text-[#504C4A] hover:text-[#141213]"
                      >
                        <Play className="h-3.5 w-3.5 fill-[#9A5200] text-[#9A5200] transition-transform duration-150 group-hover:scale-110" />
                        <span className="underline decoration-[#CFC9BE] underline-offset-4 group-hover:decoration-[#9A5200]">
                          Watch how a working day runs
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Hero Dynamic Zoom-in Photography + Animated Business Flow Simulation */}
                  <div className="lg:col-span-6">
                    <figure className="nc-neu-card overflow-hidden rounded-2xl p-2 sm:p-2.5">
                      <DynamicWorkflowVisual
                        scene={currentHero}
                        aspectClass="aspect-[16/10]"
                      />

                      <figcaption
                        className="nc-no-scrollbar flex items-center gap-1 overflow-x-auto px-1 pt-2.5 pb-1"
                        role="tablist"
                        aria-label="Hero showcase scenes"
                      >
                        {DYNAMIC_WORKFLOW_SCENES.map((scene, idx) => {
                          const active = idx === heroSceneIdx;
                          return (
                            <button
                              key={scene.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setHeroSceneIdx(idx)}
                              className={`nc-transition flex-1 shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium ${
                                active
                                  ? "bg-[#141213] font-semibold text-[#F8F5F0] shadow-sm"
                                  : "text-[#554F4C] hover:bg-[#EAE6DF]/70 hover:text-[#141213]"
                              }`}
                            >
                              <span>{scene.label}</span>
                            </button>
                          );
                        })}
                      </figcaption>
                    </figure>
                  </div>
                </div>

                {/* Light, Plain-Language Skill & Knowledge Strip (No heavy paragraphs, no card boxes) */}
                <div className="mt-9 border-t border-[#CFC9BE] pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-[#9A5200]" />
                      <p className="nc-eyebrow text-[#9A5200]">Skill &amp; Knowledge Guides</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCatalogTab("saas");
                        navigatePage("solutions");
                      }}
                      className="nc-transition inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#9A5200] hover:text-[#141213]"
                    >
                      <span>Explore enablement</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {KNOWLEDGE_RESOURCES.map((res, idx) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => {
                          setActiveLayer(res.targetLayer);
                          navigatePage(res.targetPage);
                        }}
                        className={`nc-transition group text-left lg:border-l lg:border-[#D8D2C8] lg:pl-6 ${
                          idx === 0 ? "lg:border-l-0 lg:pl-0" : ""
                        }`}
                      >
                        <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141213] group-hover:text-[#9A5200]">
                          <span>{res.topic}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#9A5200] opacity-70 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:opacity-100" />
                        </div>
                        <p className="mt-1 text-xs text-[#504C4A]">{res.summary}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Offline to online hero companion banner & verified cross-border client ticker */}
            <OfflineOnlineBanner onEnlist={jumpToEnlist} onTrySandbox={onTrySandbox} />

            {/* aCommerce-style Live Registration & Service Delivery Band */}
            <section
              aria-label="Live regional platform registration and service totals"
              className="border-t border-[#2E292B] bg-[#141112] py-10 text-[#F3EFEA] lg:py-12"
            >
              <div className="nc-container nc-gutter">
                <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#F59626]">
                      <Globe2 className="h-3.5 w-3.5 text-[#F59626]" />
                      <span>Live Business Network</span>
                    </div>
                    <h2 className="font-display mt-2 text-xl font-semibold text-white sm:text-2xl">
                      Businesses running and delivering every day.
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={onGoSignUp}
                      className="nc-neu-accent-dark nc-transition nc-btn-press inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-[#141213]"
                    >
                      <span>Register your business</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigatePage("contact")}
                      className="nc-transition inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/20 px-4 text-xs font-medium text-[#F3EFEA] hover:border-[#F59626]/70 hover:bg-white/5"
                    >
                      <span>Request onboarding</span>
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-y-6 lg:grid-cols-4 lg:gap-x-8">
                  {[
                    {
                      value: liveMetrics ? liveMetrics.registeredBusinesses.toLocaleString() : "—",
                      label: "Registered Businesses",
                      sub: "Active client accounts"
                    },
                    {
                      value: liveMetrics ? liveMetrics.registeredUsers.toLocaleString() : "—",
                      label: "Registered Users",
                      sub: "Owners and staff"
                    },
                    {
                      value: liveMetrics ? liveMetrics.servicesDelivered.toLocaleString() : "—",
                      label: "Services Delivered",
                      sub: "Websites and setups"
                    },
                    {
                      value: liveMetrics ? liveMetrics.ordersFulfilled.toLocaleString() : "—",
                      label: "Orders Delivered",
                      sub: "Showroom and online"
                    }
                  ].map((metric, idx) => (
                    <div
                      key={metric.label}
                      className={`lg:border-l lg:border-white/10 lg:pl-7 ${
                        idx === 0 ? "lg:border-l-0 lg:pl-0" : ""
                      }`}
                    >
                      <div className="font-mono-num text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                        {metric.value}
                      </div>
                      <div className="mt-1.5 text-sm font-semibold text-[#F59626]">
                        {metric.label}
                      </div>
                      <div className="mt-0.5 text-xs text-[#B5AEA7]">{metric.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Enablement showcase */}
            <ModernSolutionsShowcase
              onTrySandbox={onTrySandbox}
              onEnlist={jumpToEnlist}
              onNavigatePlans={() => navigatePage("plans")}
              onNavigateSolutions={() => navigatePage("solutions")}
            />

            {/* Service & Website System Prototypes (featuring Rexyl Textile Limited) */}
            <ClientPortfolioSection onEnlist={jumpToEnlist} onTrySandbox={onTrySandbox} />
          </div>
        )}

        {/* DEDICATED SOLUTIONS ROUTE */}
        {publicPage === "solutions" && (
          <PublicSolutionsRoute
            onNavigatePlans={() => navigatePage("plans")}
            onTrySandbox={onTrySandbox}
            onEnlist={jumpToEnlist}
          />
        )}

        {/* DEDICATED SEPARATE MANAGE PAGES (Storefront, Inventory, Connectors, Executive) */}
        {(publicPage === "platform" ||
          publicPage === "manage-storefront" ||
          publicPage === "manage-inventory" ||
          publicPage === "manage-connectors" ||
          publicPage === "manage-executive") && (
          <FourLayerInteractiveDemos
            activeLayer={activeLayer}
            onSelectLayer={selectManageLayer}
            currency={currency}
            onTrySandbox={onTrySandbox}
            onEnlist={jumpToEnlist}
          />
        )}

        {/* DEDICATED ECOMMERCE IQ ROUTE */}
        {publicPage === "ecommerce-iq" && (
          <EcommerceIqSection
            currency={currency}
            onEnlist={jumpToEnlist}
            onGoLogin={onGoLogin}
          />
        )}

        {/* DEDICATED ABOUT US ROUTE */}
        {publicPage === "about" && (
          <AboutUsSection
            onContact={() => navigatePage("contact")}
            onTrySandbox={onTrySandbox}
          />
        )}

        {/* DEDICATED PLANS ROUTE */}
        {publicPage === "plans" && (
          <PublicPlansRoute
            onNavigateSolutions={(tab) => {
              if (tab) setCatalogTab(tab);
              navigatePage("solutions");
            }}
            onTrySandbox={onTrySandbox}
            onGoSignUp={onGoSignUp}
            onEnlist={jumpToEnlist}
            onToast={onToast}
          />
        )}

        {/* DEDICATED HOW IT WORKS ROUTE (Concise 1-Line Subtitle Above Reels, Zero Extra Cards Below) */}
        {publicPage === "how-it-works" && (
          <div>
            <BuildOrConnectFlow onEnlist={jumpToEnlist} onTrySandbox={onTrySandbox} />
            <section className="nc-section nc-platform-section border-t border-[#CFC9BE] bg-[#E7E3DC]">
              <div className="nc-container nc-gutter nc-platform-frame mx-auto">
                {/* Same compact authoring block as the Manage page so the
                    heading, cards, and screen share one fitted frame. */}
                <div className="mx-auto flex w-full flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
                  <div className="max-w-[60ch] lg:max-w-none lg:flex-1">
                    <p className="nc-eyebrow nc-platform-eyebrow text-[#9E5700]">End-to-End Business Flow</p>
                    <h2 className="font-display nc-h2 nc-platform-title mt-2 text-balance text-[#141213] lg:max-w-[46rem]">
                      How It Works
                    </h2>
                    <p className="nc-body nc-platform-subtitle mt-2 max-w-[56ch] text-[#4B4644] lg:max-w-[80ch]">
                      Follow a product from catalog to checkout, courier delivery, and owner profit.
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={onTrySandbox}
                      className="nc-neu-btn nc-transition nc-btn-press nc-text-xs inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141213] lg:min-h-9 lg:px-3.5"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#1E8A5C]" />
                      <span>Start free trial</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        jumpToEnlist("Professional", "Interested in the end-to-end business flow on NineCube Digital.")
                      }
                      className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-5 font-semibold text-[#141213] lg:min-h-9 lg:px-4 lg:text-[12.5px]"
                    >
                      <span>Enlist your business</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <InteractiveDemo currency={currency} onTrySandbox={onTrySandbox} />
              </div>
            </section>
          </div>
        )}

        {/* DEDICATED GOVERNANCE ROUTE */}
        {publicPage === "governance" && (
          <div>
            <GovernancePolicySection onOpenPolicy={(doc) => setPolicyDoc(doc)} />
          </div>
        )}

        {/* DEDICATED CONTACT / ENLIST ROUTE */}
        {publicPage === "contact" && (
          <section className="border-t border-[#CFC9BE] bg-[#DFDAD1] nc-section py-12">
            <div className="nc-container nc-gutter">
              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-5">
                  <p className="nc-eyebrow text-[#9E5700]">Contact &amp; Onboarding Desk</p>
                  <h1 className="font-display nc-h2 mt-2 text-[#141213]">
                    Speak with our team or enlist your business.
                  </h1>
                  <p className="nc-body mt-3 text-[#504C4A]">
                    Share your sales channels and team goals for a focused rollout consultation tailored to your operations.
                  </p>

                  <ul className="nc-text-sm mt-6 space-y-2.5 border-t border-[#CFC9BE] pt-5 text-[#2A2627]">
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-[#1E8A5C]" />
                      <span>Tailored software and website enablement scope</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-[#1E8A5C]" />
                      <span>Direct review of showroom, webshop, payment &amp; courier flow</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-[#1E8A5C]" />
                      <span>Immediate access to an isolated free trial workspace</span>
                    </li>
                  </ul>

                  <div className="nc-neu-card mt-6 space-y-3 rounded-2xl p-5 text-sm text-[#2A2627]">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#9E5700]">
                      Direct Business Desk
                    </div>
                    <div className="flex items-center gap-2.5 text-xs">
                      <Mail className="h-4 w-4 shrink-0 text-[#9E5700]" />
                      <a href="mailto:hello@ninecube.digital" className="font-medium hover:underline">
                        hello@ninecube.digital
                      </a>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs">
                      <Phone className="h-4 w-4 shrink-0 text-[#9E5700]" />
                      <span>Sun – Thu · 9:30 AM – 6:30 PM (BST)</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs">
                      <MapPin className="h-4 w-4 shrink-0 text-[#9E5700]" />
                      <span>Dhaka Operations Desk · South Asia Trade Network</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  {submitted ? (
                    <div className="nc-neu-card nc-card-pad rounded-2xl">
                      <div className="nc-eyebrow text-[#1E8A5C]">Enlistment confirmed</div>
                      <h3 className="font-display nc-card-title mt-2 text-[#141213]">
                        Thank you, {lead.name}. Your business request is logged.
                      </h3>
                      <p className="nc-body mt-2 text-[#504C4A]">
                        Our team will follow up at <strong className="text-[#141213]">{lead.email}</strong> regarding the <strong className="text-[#141213]">{lead.planTier}</strong> scope.
                      </p>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button type="button" onClick={onGoSignUp} className="nc-neu-accent nc-text-sm min-h-11 rounded-xl px-4 font-semibold text-[#141213]">
                          Create free account
                        </button>
                        <button type="button" onClick={onTrySandbox} className="nc-neu-btn nc-text-sm min-h-11 rounded-xl px-4 font-medium text-[#141213]">
                          Start free trial
                        </button>
                        <button type="button" onClick={() => setSubmitted(false)} className="nc-neu-btn nc-text-sm min-h-11 rounded-xl px-4 font-medium text-[#141213]">
                          Submit another request
                        </button>
                      </div>
                      <p className="nc-text-xs mt-3 text-[#6E6966]">
                        Creating an account reuses the details you just submitted.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={submitLead} noValidate className="nc-neu-card nc-card-pad space-y-4 rounded-2xl">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="c-name" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Your name *</label>
                          <input
                            id="c-name"
                            required
                            minLength={2}
                            value={lead.name}
                            onChange={(e) => {
                              setLead({ ...lead, name: e.target.value });
                              if (leadErrors.name) setLeadErrors((prev) => ({ ...prev, name: "" }));
                            }}
                            aria-invalid={Boolean(leadErrors.name)}
                            placeholder="Full name"
                            className={`nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5 ${leadErrors.name ? "border-[#B42318]" : ""}`}
                          />
                          {leadErrors.name ? <p className="nc-text-xs mt-1 text-[#B42318]">{leadErrors.name}</p> : null}
                        </div>
                        <div>
                          <label htmlFor="c-biz" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Business name *</label>
                          <input
                            id="c-biz"
                            required
                            minLength={2}
                            value={lead.businessName}
                            onChange={(e) => {
                              setLead({ ...lead, businessName: e.target.value });
                              if (leadErrors.businessName) setLeadErrors((prev) => ({ ...prev, businessName: "" }));
                            }}
                            aria-invalid={Boolean(leadErrors.businessName)}
                            placeholder="Business or trading name"
                            className={`nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5 ${leadErrors.businessName ? "border-[#B42318]" : ""}`}
                          />
                          {leadErrors.businessName ? <p className="nc-text-xs mt-1 text-[#B42318]">{leadErrors.businessName}</p> : null}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="c-email" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Email address *</label>
                          <input
                            id="c-email"
                            type="email"
                            required
                            value={lead.email}
                            onChange={(e) => {
                              setLead({ ...lead, email: e.target.value });
                              if (leadErrors.email) setLeadErrors((prev) => ({ ...prev, email: "" }));
                            }}
                            aria-invalid={Boolean(leadErrors.email)}
                            placeholder="you@business.com"
                            className={`nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5 ${leadErrors.email ? "border-[#B42318]" : ""}`}
                          />
                          {leadErrors.email ? <p className="nc-text-xs mt-1 text-[#B42318]">{leadErrors.email}</p> : null}
                        </div>
                        <div>
                          <label htmlFor="c-phone" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Phone number *</label>
                          <input
                            id="c-phone"
                            required
                            value={lead.phone}
                            onChange={(e) => {
                              setLead({ ...lead, phone: e.target.value });
                              if (leadErrors.phone) setLeadErrors((prev) => ({ ...prev, phone: "" }));
                            }}
                            aria-invalid={Boolean(leadErrors.phone)}
                            placeholder="+880 17XX XXXXXX"
                            className={`nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5 ${leadErrors.phone ? "border-[#B42318]" : ""}`}
                          />
                          {leadErrors.phone ? <p className="nc-text-xs mt-1 text-[#B42318]">{leadErrors.phone}</p> : null}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <label htmlFor="c-biztype" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Business type *</label>
                          <select
                            id="c-biztype"
                            required
                            value={lead.businessType}
                            onChange={(e) => {
                              setLead({ ...lead, businessType: e.target.value });
                              if (leadErrors.businessType) setLeadErrors((prev) => ({ ...prev, businessType: "" }));
                            }}
                            aria-invalid={Boolean(leadErrors.businessType)}
                            className={`nc-neu-input nc-body min-h-11 w-full rounded-xl px-3 ${leadErrors.businessType ? "border-[#B42318]" : ""}`}
                          >
                            <option value="">Choose business type</option>
                            {BUSINESS_TYPES.map((type) => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>
                          {leadErrors.businessType ? <p className="nc-text-xs mt-1 text-[#B42318]">{leadErrors.businessType}</p> : null}
                        </div>
                        <div>
                          <label htmlFor="c-stage" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Current business stage</label>
                          <select
                            id="c-stage"
                            value={lead.stage}
                            onChange={(e) => {
                              setLead({ ...lead, stage: e.target.value });
                              if (leadErrors.stage) setLeadErrors((prev) => ({ ...prev, stage: "" }));
                            }}
                            aria-invalid={Boolean(leadErrors.stage)}
                            className={`nc-neu-input nc-body min-h-11 w-full rounded-xl px-3 ${leadErrors.stage ? "border-[#B42318]" : ""}`}
                          >
                            {BUSINESS_STAGES.map((stage) => (
                              <option key={stage} value={stage}>{stage}</option>
                            ))}
                          </select>
                          {leadErrors.stage ? <p className="nc-text-xs mt-1 text-[#B42318]">{leadErrors.stage}</p> : null}
                        </div>
                        <div>
                          <label htmlFor="c-tier" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Primary interest</label>
                          <select
                            id="c-tier"
                            value={lead.planTier}
                            onChange={(e) => setLead({ ...lead, planTier: e.target.value })}
                            className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3"
                          >
                            <option value="Starter">Starter</option>
                            <option value="Growth">Growth</option>
                            <option value="Professional">Professional</option>
                            <option value="Enterprise">Enterprise</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="c-notes" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">
                          Brief notes *
                        </label>
                        <textarea
                          id="c-notes"
                          rows={3}
                          required
                          value={lead.notes}
                          onChange={(e) => {
                            setLead({ ...lead, notes: e.target.value });
                            if (leadErrors.notes) setLeadErrors((prev) => ({ ...prev, notes: "" }));
                          }}
                          aria-invalid={Boolean(leadErrors.notes)}
                          placeholder="Share your sales channels, team goals, or custom software requirements..."
                          className={`nc-neu-input nc-body w-full rounded-xl p-3.5 ${leadErrors.notes ? "border-[#B42318]" : ""}`}
                        />
                        {leadErrors.notes ? <p className="nc-text-xs mt-1 text-[#B42318]">{leadErrors.notes}</p> : null}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="nc-text-xs text-[#6E6966]">Direct advisory response · No spam.</span>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-6 font-semibold text-[#141213] disabled:opacity-60 sm:w-auto"
                        >
                          {submitting ? "Submitting..." : "Enlist your business"}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <PublicFooter
        onNavigatePage={navigatePage}
        onSelectCatalogTab={setCatalogTab}
        onSelectPlatformLayer={setActiveLayer}
        onOpenPolicy={(doc) => setPolicyDoc(doc)}
        onEnlist={jumpToEnlist}
        onGoLogin={onGoLogin}
        onGoSignUp={onGoSignUp}
        onTrySandbox={onTrySandbox}
        currency={currency}
        setCurrency={setCurrency}
      />

      <PolicyBriefModal
        activeDoc={policyDoc}
        onClose={() => setPolicyDoc(null)}
        onSwitchDoc={(doc) => setPolicyDoc(doc)}
      />

      <PlatformWalkthroughModal
        open={walkthroughOpen}
        onClose={() => setWalkthroughOpen(false)}
        onTrySandbox={onTrySandbox}
        onExplorePlatform={() => navigatePage("platform")}
      />
    </div>
  );
}