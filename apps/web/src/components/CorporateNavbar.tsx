import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Globe2,
  Layers,
  Menu,
  ShieldCheck,
  X
} from "lucide-react";
import { CURRENCIES, CurrencyCode } from "../lib/api";
import { CubeMark } from "./CubeMark";

export type NavSectionId =
  | "how-it-works"
  | "platform"
  | "solutions"
  | "club"
  | "plans"
  | "governance"
  | "contact";

interface CorporateNavbarProps {
  currency: CurrencyCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  activeSection: NavSectionId | null;
  onSelectSolutionTab: (tab: "saas" | "custom") => void;
  onSelectPlatformLayer: (layer: "l1" | "l2" | "l3" | "l4") => void;
  onGoLogin: () => void;
  onTrySandbox: () => void;
  onBookWalkthrough: (planTier?: string, note?: string) => void;
}

export function CorporateNavbar({
  currency,
  onCurrencyChange,
  activeSection,
  onSelectSolutionTab,
  onSelectPlatformLayer,
  onGoLogin,
  onTrySandbox,
  onBookWalkthrough
}: CorporateNavbarProps) {
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [openMenu, setOpenMenu] = useState<"solutions" | "manage" | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileMenu(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  function navigateToSection(id: string) {
    setOpenMenu(null);
    setMobileMenu(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  const isSolutionsActive = activeSection === "solutions";
  const isManageActive = activeSection === "platform" || activeSection === "governance";
  const isHowItWorksActive = activeSection === "how-it-works";

  return (
    <>
      {/* Dismissible Dark Corporate Onboarding Bar (Non-Sticky — keeps mobile sticky height low) */}
      {showAnnouncement && (
        <div className="border-b border-white/10 bg-[#141112] text-[#F3EFEA]">
          <div className="nc-container nc-gutter nc-text-xs flex items-center justify-between gap-3 py-2">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 sm:flex-nowrap">
              <span className="font-mono-num shrink-0 font-semibold text-[#F59626]">Onboarding</span>
              <span className="hidden text-white/30 sm:inline" aria-hidden="true">·</span>
              <span className="line-clamp-1 text-[#E6E0D8] sm:truncate">
                NineCube Commerce Management is open for founding brands.
              </span>
              <button
                type="button"
                onClick={() => onBookWalkthrough("Professional", "Requesting a 45-minute founding brand walkthrough. ")}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-[#F59626] underline-offset-4 hover:underline"
              >
                <span>Book walkthrough</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-4">
              <div className="hidden items-center gap-3 text-[12px] text-[#9E9790] lg:flex">
                <span>Role-Based Access</span>
                <span className="text-white/25" aria-hidden="true">·</span>
                <span>Full Audit Trail</span>
                <span className="text-white/25" aria-hidden="true">·</span>
                <span>6 Currencies</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAnnouncement(false)}
                aria-label="Dismiss onboarding announcement"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#9E9790] transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Primary Corporate Sticky Header — Aligned to Live NineCube & Business Policy */}
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-[#DFDBD3] bg-[#F4F2ED]/95 backdrop-blur-md"
      >
        <div className="nc-container nc-header-row nc-gutter flex items-center justify-between gap-3 sm:gap-5">
          {/* Brand Lockup */}
          <a
            href="#top"
            onClick={() => setOpenMenu(null)}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5"
          >
            <CubeMark size={26} />
            <span className="font-display text-[14.5px] font-semibold tracking-[-0.02em] text-[#141213] sm:text-[15.5px]">
              NineCube Digital
            </span>
          </a>

          {/* Business-Aligned Navigation: Solutions, Manage, Merchant Club, Plans, How it works */}
          <nav aria-label="Primary" className="hidden items-center gap-4 lg:flex xl:gap-7">
            {/* Solutions Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "solutions"}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((m) => (m === "solutions" ? null : "solutions"))}
                className={`nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap border-b-2 font-medium ${
                  isSolutionsActive || openMenu === "solutions"
                    ? "border-[#F59626] text-[#141213]"
                    : "border-transparent text-[#504C4A] hover:text-[#141213]"
                }`}
              >
                <span>Solutions</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    openMenu === "solutions" ? "rotate-180 text-[#9E5700]" : "text-[#6E6966]"
                  }`}
                />
              </button>

              {openMenu === "solutions" && (
                <div
                  role="menu"
                  className="nc-neu-card absolute left-0 top-[calc(100%+10px)] z-50 w-[min(340px,calc(100vw-2rem))] rounded-2xl p-2.5"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectSolutionTab("saas");
                      navigateToSection("solutions");
                    }}
                    className="nc-transition flex w-full flex-col rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <span className="nc-text-sm font-semibold text-[#141213]">Commerce Software</span>
                    <span className="nc-text-xs mt-0.5 text-[#504C4A]">
                      8 ready-made modules from online shop &amp; inventory to executive reporting
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectSolutionTab("custom");
                      navigateToSection("solutions");
                    }}
                    className="nc-transition flex w-full flex-col rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <span className="nc-text-sm font-semibold text-[#141213]">Enablement Services</span>
                    <span className="nc-text-xs mt-0.5 text-[#504C4A]">
                      14 scoped services covering brand, integrations, ERP &amp; team training
                    </span>
                  </button>

                  <div className="mt-1.5 border-t border-[#DFDBD3] pt-1.5">
                    <a
                      href="/shop/dhaka-thread"
                      target="_blank"
                      rel="noreferrer"
                      role="menuitem"
                      onClick={() => setOpenMenu(null)}
                      className="nc-transition nc-text-xs flex items-center justify-between rounded-xl px-3.5 py-2 font-semibold text-[#9E5700] hover:bg-[#EAE6DF]/70"
                    >
                      <span>Open live demo storefront</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Manage Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "manage"}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((m) => (m === "manage" ? null : "manage"))}
                className={`nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap border-b-2 font-medium ${
                  isManageActive || openMenu === "manage"
                    ? "border-[#F59626] text-[#141213]"
                    : "border-transparent text-[#504C4A] hover:text-[#141213]"
                }`}
              >
                <span>Manage</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    openMenu === "manage" ? "rotate-180 text-[#9E5700]" : "text-[#6E6966]"
                  }`}
                />
              </button>

              {openMenu === "manage" && (
                <div
                  role="menu"
                  className="nc-neu-card absolute left-0 top-[calc(100%+10px)] z-50 w-[min(350px,calc(100vw-2rem))] rounded-2xl p-2.5"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectPlatformLayer("l1");
                      navigateToSection("platform");
                    }}
                    className="nc-transition flex w-full items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#9E5700]" />
                    <div>
                      <div className="nc-text-sm font-semibold text-[#141213]">Operations, Stock &amp; Billing</div>
                      <div className="nc-text-xs mt-0.5 text-[#504C4A]">
                        Storefronts, live stock tracking, hosted invoices &amp; team workflows
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectPlatformLayer("l3");
                      navigateToSection("platform");
                    }}
                    className="nc-transition flex w-full items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9E5700]" />
                    <div>
                      <div className="nc-text-sm font-semibold text-[#141213]">Channel &amp; Payment Connectors</div>
                      <div className="nc-text-xs mt-0.5 text-[#504C4A]">
                        Sync WooCommerce, Shopify, payment gateways &amp; delivery couriers
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectPlatformLayer("l4");
                      navigateToSection("platform");
                    }}
                    className="nc-transition flex w-full items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" />
                    <div>
                      <div className="nc-text-sm font-semibold text-[#141213]">Executive Dashboard (CMP)</div>
                      <div className="nc-text-xs mt-0.5 text-[#504C4A]">
                        Owner-only performance overview, settlement checks &amp; alerts
                      </div>
                    </div>
                  </button>

                  <div className="mt-1.5 border-t border-[#DFDBD3] pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => navigateToSection("governance")}
                      className="nc-transition nc-text-xs flex w-full items-center justify-between rounded-xl px-3.5 py-2 font-semibold text-[#141213] hover:bg-[#EAE6DF]/70"
                    >
                      <span>Governance &amp; Trust Policy</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#9E5700]" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <a
              href="#club"
              onClick={() => setOpenMenu(null)}
              className={`nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center whitespace-nowrap border-b-2 font-medium ${
                activeSection === "club"
                  ? "border-[#F59626] text-[#141213]"
                  : "border-transparent text-[#504C4A] hover:text-[#141213]"
              }`}
            >
              Merchant Club
            </a>

            <a
              href="#plans"
              onClick={() => setOpenMenu(null)}
              className={`nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center whitespace-nowrap border-b-2 font-medium ${
                activeSection === "plans"
                  ? "border-[#F59626] text-[#141213]"
                  : "border-transparent text-[#504C4A] hover:text-[#141213]"
              }`}
            >
              Plans
            </a>

            <a
              href="#how-it-works"
              onClick={() => setOpenMenu(null)}
              className={`nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center whitespace-nowrap border-b-2 font-medium ${
                isHowItWorksActive
                  ? "border-[#F59626] text-[#141213]"
                  : "border-transparent text-[#504C4A] hover:text-[#141213]"
              }`}
            >
              How it works
            </a>
          </nav>

          {/* Right Action Group — Currency, Login & Primary Corporate CTA */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <label className="sr-only" htmlFor="nav-currency-select">Display currency</label>
            <select
              id="nav-currency-select"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              aria-label="Display currency"
              className="nc-neu-input font-mono-num nc-text-xs hidden min-h-9 shrink-0 rounded-lg px-2.5 font-medium text-[#141213] sm:inline-flex"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={onGoLogin}
              className="nc-transition nc-text-sm inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 font-medium text-[#504C4A] hover:bg-[#EAE6DF]/70 hover:text-[#141213] sm:px-3"
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => onBookWalkthrough()}
              className="nc-transition nc-btn-press nc-text-sm hidden min-h-10 shrink-0 items-center whitespace-nowrap rounded-xl bg-[#141213] px-4 font-semibold text-[#F8F5F0] shadow-[4px_4px_12px_rgba(20,18,19,0.16)] hover:bg-[#272224] sm:inline-flex"
            >
              Talk to NineCube
            </button>

            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              aria-label={mobileMenu ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileMenu}
              className="nc-neu-btn inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#141213] sm:h-11 sm:w-11 lg:hidden"
            >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Drawer */}
        {mobileMenu && (
          <div className="nc-gutter max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-[#CFC9BE] bg-[#E7E3DC] py-4 lg:hidden">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  onSelectSolutionTab("saas");
                  navigateToSection("solutions");
                }}
                className="nc-body flex min-h-11 items-center justify-between rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                <span>Solutions</span>
                <ArrowRight className="h-4 w-4 text-[#6E6966]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectPlatformLayer("l4");
                  navigateToSection("platform");
                }}
                className="nc-body flex min-h-11 items-center justify-between rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                <span>Manage (4-Layer Platform)</span>
                <ArrowRight className="h-4 w-4 text-[#6E6966]" />
              </button>
              <button
                type="button"
                onClick={() => navigateToSection("club")}
                className="nc-body flex min-h-11 items-center rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                Merchant Club
              </button>
              <button
                type="button"
                onClick={() => navigateToSection("plans")}
                className="nc-body flex min-h-11 items-center rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                Plans
              </button>
              <button
                type="button"
                onClick={() => navigateToSection("how-it-works")}
                className="nc-body flex min-h-11 items-center rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                How it works
              </button>
              <button
                type="button"
                onClick={() => navigateToSection("governance")}
                className="nc-body flex min-h-11 items-center rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                Governance &amp; Trust
              </button>

              <div className="my-2 flex items-center justify-between rounded-xl border border-[#CFC9BE] bg-[#DFDAD1] px-3 py-2">
                <span className="nc-text-xs font-medium text-[#6E6966]">Display currency</span>
                <select
                  value={currency}
                  onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                  aria-label="Mobile display currency"
                  className="nc-neu-input font-mono-num nc-text-xs min-h-9 rounded-lg px-2.5 font-medium text-[#141213]"
                >
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                    <option key={code} value={code}>{code}</option>
                  ))}
                </select>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenu(false);
                    onGoLogin();
                  }}
                  className="nc-neu-btn nc-text-sm flex min-h-11 items-center justify-center rounded-xl font-semibold text-[#141213]"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenu(false);
                    onTrySandbox();
                  }}
                  className="nc-neu-accent nc-text-sm flex min-h-11 items-center justify-center rounded-xl font-semibold text-[#141213]"
                >
                  24h Sandbox
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onBookWalkthrough();
                }}
                className="nc-text-sm mt-2 flex min-h-11 items-center justify-center rounded-xl bg-[#141213] font-semibold text-[#F8F5F0]"
              >
                Talk to NineCube
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
