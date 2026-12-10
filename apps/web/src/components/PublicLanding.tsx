import React, { useEffect, useState } from "react";
import { ArrowRight, Check, Play, ShieldCheck } from "lucide-react";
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
import { BuildOrConnectFlow } from "./BuildOrConnectFlow";
import { ClientPortfolioSection } from "./ClientPortfolioSection";
import { CorporateNavbar, PublicPageId } from "./CorporateNavbar";
import { FourLayerInteractiveDemos, LayerKey } from "./FourLayerInteractiveDemos";
import { GovernancePolicySection, PolicyBriefModal, PolicyDocKey } from "./GovernancePolicySection";
import { InteractiveDemo } from "./InteractiveDemo";
import { MerchantClubSection } from "./MerchantClubSection";
import { OfflineOnlineBanner } from "./OfflineOnlineBanner";
import { PublicFooter } from "./PublicFooter";
import { ModernSolutionsShowcase } from "./ModernSolutionsShowcase";
import { PlatformWalkthroughModal } from "./PlatformWalkthroughModal";

const HERO_SCENES = [
  {
    id: "studio",
    label: "Showroom & online",
    caption: "Same stock, same orders, one team",
    image: "/images/sa-corp-commerce.jpg",
    alt: "Corporate operations team reviewing storefront and sales performance"
  },
  {
    id: "fulfillment",
    label: "Stock & delivery",
    caption: "Know what is on the shelf and on the way",
    image: "/images/sa-corp-fulfillment.jpg",
    alt: "Warehouse specialist scanning outbound parcels in fulfillment center"
  },
  {
    id: "trade",
    label: "Trade network",
    caption: "Verified buyers, suppliers, and partners",
    image: "/images/sa-corp-trade.jpg",
    alt: "Apparel and trade executives inspecting fabric swatches together"
  },
  {
    id: "executive",
    label: "Owner profit",
    caption: "See what the business really earned",
    image: "/images/sa-corp-executive.jpg",
    alt: "Executive team reviewing consolidated net margin in boardroom"
  }
];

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
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  // Dynamic shared service catalog & currency/tab state from SWR-backed ServiceConfigurationProvider
  const {
    saasModules: saasAll,
    scopedServices: customAll,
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
      if (
        ["home", "solutions", "platform", "club", "plans", "how-it-works", "governance", "contact"].includes(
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
    setPublicPage(page);
    window.location.hash = page === "home" ? "#/" : `#/${page}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroSceneIdx((i) => (i + 1) % HERO_SCENES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const currentHero = HERO_SCENES[heroSceneIdx];

  function markFailed(src: string) {
    setFailedImgs((prev) => ({ ...prev, [src]: true }));
  }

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
        {/* HOME ROUTE: Concise executive overview with quick-jump summary cards */}
        {publicPage === "home" && (
          <div>
            <section className="nc-section py-10 lg:py-16">
              <div className="nc-container nc-gutter">
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-14">
                  <div className="flex flex-col justify-center lg:col-span-6">
                    <p className="text-sm font-medium tracking-tight text-[#9A5200]">
                      Built for growing regional & cross-border businesses
                    </p>
                    <h1 className="font-display nc-h1 mt-3 text-[#141213]">
                      One organized system for sales, stock, teams, and profit.
                    </h1>
                    <p className="mt-4 max-w-[46ch] text-base leading-[1.6] text-[#4B4644] sm:text-[17px]">
                      Run your showroom and online store together. One stock count, one order list,
                      one team — and one clear view of what the business really earned.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3.5">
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
                          See a working day on NineCube
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Clean South Asian Corporate Visual Showcase */}
                  <div className="lg:col-span-6">
                    <figure className="nc-neu-card overflow-hidden rounded-2xl p-2 sm:p-2.5">
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#1C1819]">
                        {HERO_SCENES.map((scene, idx) => {
                          const active = idx === heroSceneIdx;
                          return (
                            <div
                              key={scene.id}
                              aria-hidden={!active}
                              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                                active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
                              }`}
                            >
                              {!failedImgs[scene.image] ? (
                                <img
                                  src={scene.image}
                                  alt={scene.alt}
                                  width={1408}
                                  height={768}
                                  referrerPolicy="no-referrer"
                                  fetchPriority={idx === 0 ? "high" : "auto"}
                                  loading={idx === 0 ? "eager" : "lazy"}
                                  decoding="async"
                                  onError={() => markFailed(scene.image)}
                                  className={`h-full w-full object-cover object-center ${active ? "nc-kb-zoom-in" : ""}`}
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#211D1E] to-[#3B2E22] p-6 text-[#F3EFEA]">
                                  <span className="font-display nc-h3">{scene.label}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#120F10]/80 via-[#120F10]/15 to-transparent" />

                        <div className="absolute inset-x-4 bottom-3.5 z-30 sm:inset-x-5 sm:bottom-4">
                          <p className="font-display text-sm font-medium text-white/95 drop-shadow sm:text-[15px]">
                            {currentHero.caption}
                          </p>
                        </div>
                      </div>

                      <figcaption
                        className="nc-no-scrollbar flex items-center gap-1 overflow-x-auto px-1 pt-2.5 pb-1"
                        role="tablist"
                        aria-label="Hero showcase scenes"
                      >
                        {HERO_SCENES.map((scene, idx) => {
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

                {/* Platform at a glance — live catalog counts, not vanity cards */}
                <div className="mt-10 border-t border-[#CFC9BE] pt-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="nc-eyebrow text-[#9A5200]">Platform at a glance</p>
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

                  <div className="mt-5 grid grid-cols-2 gap-y-6 sm:grid-cols-4 sm:gap-x-8">
                    {[
                      {
                        value: saasAll.length > 0 ? String(saasAll.length) : "—",
                        label: "Business tools",
                        sub: "Sell, stock, bill, and manage teams."
                      },
                      {
                        value: customAll.length > 0 ? String(customAll.length) : "—",
                        label: "Enablement services",
                        sub: "Setup, training, and custom builds."
                      },
                      {
                        value: "7",
                        label: "Departments",
                        sub: "Clear roles, budgets, and tasks."
                      },
                      {
                        value: "BDT + USD",
                        label: "Currencies",
                        sub: "Local and cross-border books."
                      }
                    ].map((stat, idx) => (
                      <div
                        key={stat.label}
                        className={`sm:border-l sm:border-[#D8D2C8] sm:pl-6 ${
                          idx === 0 ? "sm:border-l-0 sm:pl-0" : ""
                        }`}
                      >
                        <div
                          className={`font-mono-num font-semibold leading-none text-[#141213] ${
                            stat.value === "BDT + USD"
                              ? "text-xl sm:text-2xl"
                              : "text-3xl sm:text-4xl"
                          }`}
                        >
                          {stat.value}
                        </div>
                        <div className="mt-1.5 text-sm font-semibold text-[#141213]">{stat.label}</div>
                        <div className="mt-0.5 text-xs leading-snug text-[#6E6966]">{stat.sub}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Offline showroom → online store story banner */}
            <OfflineOnlineBanner onEnlist={jumpToEnlist} onTrySandbox={onTrySandbox} />

            {/* Enablement showcase — the former "Solutions" area */}
            <ModernSolutionsShowcase
              onTrySandbox={onTrySandbox}
              onEnlist={jumpToEnlist}
              onNavigatePlans={() => navigatePage("plans")}
              onNavigateSolutions={() => navigatePage("solutions")}
            />

            {/* Client systems portfolio */}
            <ClientPortfolioSection onEnlist={jumpToEnlist} />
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

        {/* DEDICATED MANAGE / PLATFORM ROUTE (Dynamic Non-Technical Headings + Reels) */}
        {publicPage === "platform" && (
          <FourLayerInteractiveDemos
            activeLayer={activeLayer}
            onSelectLayer={setActiveLayer}
            currency={currency}
            onTrySandbox={onTrySandbox}
            onEnlist={jumpToEnlist}
          />
        )}

        {/* DEDICATED MERCHANT CLUB ROUTE */}
        {publicPage === "club" && (
          <MerchantClubSection
            currency={currency}
            onEnlist={jumpToEnlist}
            onGoLogin={onGoLogin}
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
                  <p className="nc-eyebrow text-[#9E5700]">Onboarding Desk</p>
                  <h2 className="font-display nc-h2 mt-2 text-[#141213]">
                    Enlist your business on NineCube Digital.
                  </h2>
                  <p className="nc-body mt-3 text-[#504C4A]">
                    Share your sales channels and team workflow for a focused 45-minute rollout consultation.
                  </p>

                  <ul className="nc-text-sm mt-6 space-y-2.5 border-t border-[#DFDBD3] pt-5 text-[#2A2627]">
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-[#1E8A5C]" />
                      <span>Tailored software and enablement scope</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-[#1E8A5C]" />
                      <span>Live review of website, payment, and courier connectors</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-[#1E8A5C]" />
                      <span>Immediate access to an isolated free trial workspace</span>
                    </li>
                  </ul>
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