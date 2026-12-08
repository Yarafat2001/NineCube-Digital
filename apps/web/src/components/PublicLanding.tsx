import React, { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Play } from "lucide-react";
import { api } from "../lib/api";
import { useServiceConfiguration } from "../lib/ServiceConfigurationProvider";
import { PublicPlansRoute } from "../pages/PublicPlansRoute";
import { PublicSolutionsRoute } from "../pages/PublicSolutionsRoute";
import { BuildOrConnectFlow } from "./BuildOrConnectFlow";
import { CorporateNavbar, PublicPageId } from "./CorporateNavbar";
import { FourLayerInteractiveDemos, LayerKey } from "./FourLayerInteractiveDemos";
import { GovernancePolicySection, PolicyBriefModal, PolicyDocKey } from "./GovernancePolicySection";
import { InteractiveDemo } from "./InteractiveDemo";
import { MerchantClubSection } from "./MerchantClubSection";
import { PublicFooter } from "./PublicFooter";

const HERO_SCENES = [
  {
    id: "studio",
    num: "01",
    label: "Operations",
    caption: "Unified Operations & 7-Department Team Clarity",
    sub: "Storefronts, orders, billing & team budgets",
    image: "/images/enabler-omnichannel-studio.jpg",
    alt: "Enterprise commerce operations team reviewing channel performance"
  },
  {
    id: "fulfillment",
    num: "02",
    label: "Fulfillment",
    caption: "Warehouse Stock Control & Courier Dispatch",
    sub: "Live stock locks & Steadfast parcel tracking",
    image: "/images/enabler-fulfillment-hub.jpg",
    alt: "Modern enterprise e-commerce fulfillment center with parcel sorting conveyor"
  },
  {
    id: "executive",
    num: "03",
    label: "Executive",
    caption: "Owner Oversight Across BDT & USD Operations",
    sub: "Net margin, 3-way settlement checks & alerts",
    image: "/images/story-boutique.jpg",
    alt: "Retail brand operations and organized merchandise inventory"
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
    planTier: "Professional",
    notes: ""
  });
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
    setSubmitted(false);
    navigatePage("contact");
  }

  async function submitLead(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api("/api/contact", {
        method: "POST",
        body: JSON.stringify(lead)
      });
      setSubmitted(true);
      onToast("Business enlistment request received. Our onboarding team will follow up shortly.");
    } catch (err: any) {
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
            <section className="nc-section py-10 lg:py-14">
              <div className="nc-container nc-gutter">
                <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14">
                  <div className="flex flex-col justify-center lg:col-span-6">
                    <p className="nc-eyebrow text-[#9E5700]">
                      Business Enablement · Operations Control · South Asia B2B Trade
                    </p>
                    <h1 className="font-display nc-h1 mt-3.5 text-[#141213]">
                      Run your sales, stock, teams, and profit in one organized business system.
                    </h1>
                    <p className="nc-lead mt-4 max-w-[58ch] text-[#504C4A]">
                      NineCube Digital brings together modular software, done-for-you business services, channel connectors, and South Asia B2B trade — so founders stay in control without spreadsheets.
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
                      <button
                        type="button"
                        onClick={() => navigatePage("contact")}
                        className="nc-neu-accent nc-transition nc-btn-press nc-text-sm inline-flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 font-semibold text-[#141213] sm:w-auto"
                      >
                        <span>Enlist your business</span>
                        <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={onTrySandbox}
                        className="nc-neu-btn nc-transition nc-btn-press nc-text-sm inline-flex min-h-12 flex-1 items-center justify-center whitespace-nowrap rounded-xl px-5 font-medium text-[#141213] sm:flex-initial"
                      >
                        Start free trial
                      </button>
                      <button
                        type="button"
                        onClick={() => navigatePage("how-it-works")}
                        className="nc-transition nc-text-sm inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap px-2 font-medium text-[#504C4A] hover:text-[#141213]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current text-[#9E5700]" />
                        <span>See how it works</span>
                      </button>
                    </div>
                  </div>

                  {/* Dynamic 3-Scene Corporate Visual Frame */}
                  <div className="lg:col-span-6">
                    <figure className="nc-neu-card flex h-full flex-col overflow-hidden rounded-2xl p-2.5 sm:p-3">
                      <div className="relative aspect-[4/3] min-h-[250px] w-full flex-1 overflow-hidden rounded-xl bg-[#1C1819] sm:aspect-[16/10] lg:max-h-[500px]">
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

                        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#120F10]/85 via-[#120F10]/15 to-transparent" />

                        <div className="absolute inset-x-3 bottom-3 z-30 flex flex-col items-start justify-between gap-2.5 sm:inset-x-4 sm:bottom-4 sm:flex-row sm:flex-wrap sm:items-end">
                          <button
                            type="button"
                            onClick={() => navigatePage("how-it-works")}
                            aria-label="Watch workflow tour"
                            className="nc-transition nc-text-xs inline-flex min-h-9 items-center gap-2 whitespace-nowrap rounded-xl border border-white/25 bg-[#141112]/80 px-3 font-medium text-[#F8F5F0] backdrop-blur-md hover:border-[#F59626] hover:text-[#F59626]"
                          >
                            <Play className="h-3.5 w-3.5 fill-current text-[#F59626]" />
                            <span>Watch workflow tour</span>
                          </button>

                          <div
                            className="nc-no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-white/15 bg-[#141112]/75 p-1 backdrop-blur-md"
                            role="tablist"
                            aria-label="Hero scenes"
                          >
                            {HERO_SCENES.map((scene, idx) => (
                              <button
                                key={scene.id}
                                type="button"
                                role="tab"
                                aria-selected={idx === heroSceneIdx}
                                onClick={() => setHeroSceneIdx(idx)}
                                className={`font-mono-num shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors sm:text-[11.5px] ${
                                  idx === heroSceneIdx
                                    ? "bg-[#F59626] text-[#141213]"
                                    : "text-[#D8D2CA] hover:text-white"
                                }`}
                              >
                                {scene.num} {scene.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <figcaption className="flex flex-wrap items-center justify-between gap-3 px-2 pt-3 pb-1">
                        <div className="min-w-0 flex-1">
                          <div className="nc-text-xs font-medium text-[#6E6966]">{currentHero.sub}</div>
                          <div className="nc-text-sm mt-0.5 truncate font-semibold text-[#141213]">
                            {currentHero.caption}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigatePage("how-it-works")}
                          className="nc-neu-btn nc-transition nc-text-xs inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-3.5 font-medium text-[#141213]"
                        >
                          <span>Explore How It Works</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </figcaption>
                    </figure>
                  </div>
                </div>

                {/* 4-Column Dynamic Quick Navigation Cards */}
                <div className="mt-10 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      {
                        label: "Commerce Software",
                        val: `${saasAll.length} Modules`,
                        sub: "Storefront, stock, billing & teams",
                        onClick: () => {
                          setCatalogTab("saas");
                          navigatePage("solutions");
                        }
                      },
                      {
                        label: "Enablement Services",
                        val: `${customAll.length} Services`,
                        sub: "Advisory, brand, ERP & training",
                        onClick: () => {
                          setCatalogTab("custom");
                          navigatePage("solutions");
                        }
                      },
                      {
                        label: "Unified Workspace",
                        val: "4 Layers",
                        sub: "Daily ops to executive profit view",
                        onClick: () => navigatePage("platform")
                      },
                      {
                        label: "Regional & Global Billing",
                        val: "BDT & USD",
                        sub: "Exact multi-currency accounting",
                        onClick: () => navigatePage("plans")
                      }
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.onClick}
                      className="nc-neu-card nc-neu-card-hover nc-btn-press nc-card-pad-sm group flex flex-col justify-between rounded-2xl text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="nc-text-xs font-medium text-[#66605C] transition-colors group-hover:text-[#9A5200]">
                          {item.label}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#8A837D] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#9A5200]" />
                      </div>
                      <div className="nc-kpi-value mt-1.5 text-[#141213]">{item.val}</div>
                      <div className="nc-text-xs mt-1 text-[#4B4644]">{item.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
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
            <section className="nc-section bg-[#E7E3DC]">
              <div className="nc-container nc-gutter">
                <div className="mb-6 max-w-[70ch]">
                  <p className="nc-eyebrow text-[#9E5700]">End-to-End Business Lifecycle</p>
                  <h2 className="font-display nc-h2 mt-1.5 text-[#141213]">How It Works</h2>
                  <p className="nc-body mt-1.5 text-[#504C4A]">
                    Follow a product from master catalog and BDT &amp; USD checkout through bKash, Nagad &amp; Stripe sync, Steadfast delivery, and owner profit oversight.
                  </p>
                </div>
                <InteractiveDemo currency={currency} />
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
                        <button type="button" onClick={onTrySandbox} className="nc-neu-accent nc-text-sm min-h-11 rounded-xl px-4 font-semibold text-[#141213]">
                          Start free trial
                        </button>
                        <button type="button" onClick={() => setSubmitted(false)} className="nc-neu-btn nc-text-sm min-h-11 rounded-xl px-4 font-medium text-[#141213]">
                          Submit another request
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={submitLead} className="nc-neu-card nc-card-pad space-y-4 rounded-2xl">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="c-name" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Full name *</label>
                          <input
                            id="c-name"
                            required
                            value={lead.name}
                            onChange={(e) => setLead({ ...lead, name: e.target.value })}
                            placeholder="Tariqul Islam"
                            className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
                          />
                        </div>
                        <div>
                          <label htmlFor="c-email" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Work email *</label>
                          <input
                            id="c-email"
                            type="email"
                            required
                            value={lead.email}
                            onChange={(e) => setLead({ ...lead, email: e.target.value })}
                            placeholder="founder@company.com"
                            className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <label htmlFor="c-phone" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Phone / WhatsApp *</label>
                          <input
                            id="c-phone"
                            required
                            value={lead.phone}
                            onChange={(e) => setLead({ ...lead, phone: e.target.value })}
                            placeholder="+880 17XX XXXXXX"
                            className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
                          />
                        </div>
                        <div>
                          <label htmlFor="c-biz" className="nc-text-xs mb-1.5 block font-medium text-[#141213]">Organization *</label>
                          <input
                            id="c-biz"
                            required
                            minLength={2}
                            value={lead.businessName}
                            onChange={(e) => setLead({ ...lead, businessName: e.target.value })}
                            placeholder="Company name"
                            className="nc-neu-input nc-body min-h-11 w-full rounded-xl px-3.5"
                          />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-1">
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
                          Brief notes
                        </label>
                        <textarea
                          id="c-notes"
                          rows={3}
                          required
                          value={lead.notes}
                          onChange={(e) => setLead({ ...lead, notes: e.target.value })}
                          placeholder="Share your sales channels, team goals, or custom software requirements..."
                          className="nc-neu-input nc-body w-full rounded-xl p-3.5"
                        />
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
      />

      <PolicyBriefModal
        activeDoc={policyDoc}
        onClose={() => setPolicyDoc(null)}
        onSwitchDoc={(doc) => setPolicyDoc(doc)}
      />
    </div>
  );
}