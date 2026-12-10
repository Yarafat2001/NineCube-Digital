import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Globe2,
  Menu,
  Package,
  ShieldCheck,
  Store,
  X
} from "lucide-react";
import { CubeMark } from "./CubeMark";

const TRUST_TICKER_ITEMS = ["Role-Based Access", "Full History Trail", "BDT & USD"] as const;

export type PublicPageId =
  | "home"
  | "solutions"
  | "platform"
  | "manage-storefront"
  | "manage-inventory"
  | "manage-connectors"
  | "manage-executive"
  | "ecommerce-iq"
  | "plans"
  | "how-it-works"
  | "about"
  | "governance"
  | "contact";

interface CorporateNavbarProps {
  currentPublicPage: PublicPageId;
  onNavigatePublicPage: (page: PublicPageId) => void;
  onSelectSolutionTab: (tab: "saas" | "custom") => void;
  onSelectPlatformLayer: (layer: "l1" | "l2" | "l3" | "l4") => void;
  onGoLogin: () => void;
  onGoSignUp?: () => void;
  onBookWalkthrough: (planTier?: string, note?: string) => void;
}

export function CorporateNavbar({
  currentPublicPage,
  onNavigatePublicPage,
  onSelectSolutionTab,
  onSelectPlatformLayer,
  onGoLogin,
  onGoSignUp,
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

  const isSolutionsActive = currentPublicPage === "solutions";
  const isManageActive =
    currentPublicPage === "platform" ||
    currentPublicPage === "manage-storefront" ||
    currentPublicPage === "manage-inventory" ||
    currentPublicPage === "manage-connectors" ||
    currentPublicPage === "manage-executive" ||
    currentPublicPage === "governance";
  const isIqActive = currentPublicPage === "ecommerce-iq";
  const isPlansActive = currentPublicPage === "plans";
  const isHowItWorksActive = currentPublicPage === "how-it-works";
  const isAboutActive = currentPublicPage === "about";
  const isContactActive = currentPublicPage === "contact";

  function openManagePage(layer: "l1" | "l2" | "l3" | "l4", page: PublicPageId) {
    setOpenMenu(null);
    setMobileMenu(false);
    onSelectPlatformLayer(layer);
    onNavigatePublicPage(page);
  }

  return (
    <>
      {/* Dismissible corporate onboarding bar */}
      {showAnnouncement && (
        <div className="border-b border-white/10 bg-[#141112] text-[#F3EFEA]">
          <div className="nc-container nc-gutter flex flex-col gap-1 py-1.5 xl:flex-row xl:items-center xl:justify-between xl:gap-4">
            <div className="flex min-w-0 items-center gap-2 text-[11px] leading-tight">
              <span className="font-mono-num shrink-0 font-semibold text-[#F59626]">Onboarding</span>
              <span className="hidden text-white/30 sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="min-w-0 flex-1 truncate text-[#E6E0D8]">
                NineCube Digital business operations &amp; regional trade onboarding are open for growing companies.
              </span>
              <button
                type="button"
                onClick={() => {
                  onNavigatePublicPage("contact");
                  onBookWalkthrough("Professional", "Enlisting our business for NineCube Digital onboarding.");
                }}
                className="nc-transition inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-[#F59626] underline-offset-4 hover:underline"
              >
                <span className="hidden sm:inline">Enlist your business</span>
                <span className="sm:hidden">Enlist</span>
                <ArrowRight className="h-3 w-3" strokeWidth={2} />
              </button>
            </div>

            <div className="flex min-w-0 items-center gap-1.5 xl:shrink-0">
              <a
                href="#governance"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePublicPage("governance");
                }}
                aria-label="Role-based access, full history trail, and BDT & USD billing. Open the governance and trust policy."
                className="nc-ticker nc-transition flex min-w-0 flex-1 items-center rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#CFC8C0] hover:border-[#F59626]/60 hover:text-[#F3EFEA] xl:w-[290px] xl:flex-none"
              >
                <span className="nc-ticker-track">
                  {[0, 1].map((group) => (
                    <span key={group} className="nc-ticker-group" aria-hidden={group === 1 || undefined}>
                      {TRUST_TICKER_ITEMS.map((item) => (
                        <span key={`${group}-${item}`} className="inline-flex items-center">
                          <span>{item}</span>
                          <span className="mx-2 text-[#F59626]/80" aria-hidden="true">
                            ·
                          </span>
                        </span>
                      ))}
                    </span>
                  ))}
                </span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setShowAnnouncement(false);
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new Event("nc:announcement-change"));
                  }
                }}
                aria-label="Dismiss announcement"
                className="nc-transition inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[#9E9790] hover:bg-white/10 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Primary Corporate Sticky Header */}
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-[#DFDBD3] bg-[#F4F2ED]/95 backdrop-blur-md"
      >
        <div className="nc-container nc-header-row nc-gutter flex items-center justify-between gap-3 sm:gap-5">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onNavigatePublicPage("home");
            }}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap text-left"
          >
            <CubeMark size={22} />
            <span className="font-display text-[14.5px] font-semibold tracking-[-0.02em] text-[#141213] xl:text-[15px]">
              NineCube Digital
            </span>
          </button>

          {/* Clean Streamlined Corporate Navbar */}
          <nav aria-label="Primary" className="hidden items-center gap-3.5 lg:flex xl:gap-5">
            {/* Enablement Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "solutions"}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((m) => (m === "solutions" ? null : "solutions"))}
                className={`nc-transition inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap border-b-2 text-[12.5px] font-medium xl:text-[13px] ${
                  isSolutionsActive || openMenu === "solutions"
                    ? "border-[#F59626] text-[#141213]"
                    : "border-transparent text-[#504C4A] hover:text-[#141213]"
                }`}
              >
                <span>Enablement</span>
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
                      setOpenMenu(null);
                      onSelectSolutionTab("saas");
                      onNavigatePublicPage("solutions");
                    }}
                    className="nc-transition flex w-full flex-col rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <span className="nc-text-sm font-semibold text-[#141213]">Business Software</span>
                    <span className="nc-text-xs mt-0.5 text-[#504C4A]">
                      Sales, stock, billing, and team tools in one place.
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpenMenu(null);
                      onSelectSolutionTab("custom");
                      onNavigatePublicPage("solutions");
                    }}
                    className="nc-transition flex w-full flex-col rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <span className="nc-text-sm font-semibold text-[#141213]">Enablement Services</span>
                    <span className="nc-text-xs mt-0.5 text-[#504C4A]">
                      Setup, training, and tailored builds by our team.
                    </span>
                  </button>

                  <div className="mt-1.5 border-t border-[#DFDBD3] pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigatePublicPage("home");
                        window.setTimeout(() => {
                          document.getElementById("client-systems")?.scrollIntoView({ behavior: "smooth" });
                        }, 80);
                      }}
                      className="nc-transition nc-text-xs flex w-full items-center justify-between rounded-xl px-3.5 py-2 font-semibold text-[#9E5700] hover:bg-[#EAE6DF]/70"
                    >
                      <span>Website &amp; system prototypes</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Manage Dropdown — Each option routes to its own dedicated page */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "manage"}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((m) => (m === "manage" ? null : "manage"))}
                className={`nc-transition inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap border-b-2 text-[12.5px] font-medium xl:text-[13px] ${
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
                    onClick={() => openManagePage("l1", "manage-storefront")}
                    className="nc-transition flex w-full items-start gap-3 rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#9E5700]" />
                    <div>
                      <div className="nc-text-sm font-semibold text-[#141213]">
                        Storefront &amp; Teams
                      </div>
                      <div className="nc-text-xs mt-0.5 text-[#504C4A]">
                        Showroom, online shop, customer orders &amp; team roles
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openManagePage("l2", "manage-inventory")}
                    className="nc-transition flex w-full items-start gap-3 rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <Package className="mt-0.5 h-4 w-4 shrink-0 text-[#9E5700]" />
                    <div>
                      <div className="nc-text-sm font-semibold text-[#141213]">
                        Inventory &amp; Billing
                      </div>
                      <div className="nc-text-xs mt-0.5 text-[#504C4A]">
                        Live shelf counts, payment links &amp; full activity records
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openManagePage("l3", "manage-connectors")}
                    className="nc-transition flex w-full items-start gap-3 rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9E5700]" />
                    <div>
                      <div className="nc-text-sm font-semibold text-[#141213]">
                        Channel Connectors
                      </div>
                      <div className="nc-text-xs mt-0.5 text-[#504C4A]">
                        Sync your webshop, mobile payments &amp; delivery partners
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openManagePage("l4", "manage-executive")}
                    className="nc-transition flex w-full items-start gap-3 rounded-xl px-3.5 py-2.5 text-left hover:bg-[#EAE6DF]/70"
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8A5C]" />
                    <div>
                      <div className="nc-text-sm font-semibold text-[#141213]">
                        Executive Dashboard
                      </div>
                      <div className="nc-text-xs mt-0.5 text-[#504C4A]">
                        Owner-only net profit, cash matching &amp; team tasks
                      </div>
                    </div>
                  </button>

                  <div className="mt-1.5 border-t border-[#DFDBD3] pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpenMenu(null);
                        onNavigatePublicPage("governance");
                      }}
                      className="nc-transition nc-text-xs flex w-full items-center justify-between rounded-xl px-3.5 py-2 font-semibold text-[#141213] hover:bg-[#EAE6DF]/70"
                    >
                      <span>Governance &amp; Trust Policy</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#9E5700]" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigatePublicPage("plans");
              }}
              className={`nc-transition inline-flex min-h-9 shrink-0 items-center whitespace-nowrap border-b-2 text-[12.5px] font-medium xl:text-[13px] ${
                isPlansActive
                  ? "border-[#F59626] text-[#141213]"
                  : "border-transparent text-[#504C4A] hover:text-[#141213]"
              }`}
            >
              Plans
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigatePublicPage("how-it-works");
              }}
              className={`nc-transition inline-flex min-h-9 shrink-0 items-center whitespace-nowrap border-b-2 text-[12.5px] font-medium xl:text-[13px] ${
                isHowItWorksActive
                  ? "border-[#F59626] text-[#141213]"
                  : "border-transparent text-[#504C4A] hover:text-[#141213]"
              }`}
            >
              How it works
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigatePublicPage("about");
              }}
              className={`nc-transition inline-flex min-h-9 shrink-0 items-center whitespace-nowrap border-b-2 text-[12.5px] font-medium xl:text-[13px] ${
                isAboutActive
                  ? "border-[#F59626] text-[#141213]"
                  : "border-transparent text-[#504C4A] hover:text-[#141213]"
              }`}
            >
              About Us
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigatePublicPage("contact");
              }}
              className={`nc-transition inline-flex min-h-9 shrink-0 items-center whitespace-nowrap border-b-2 text-[12.5px] font-medium xl:text-[13px] ${
                isContactActive
                  ? "border-[#F59626] text-[#141213]"
                  : "border-transparent text-[#504C4A] hover:text-[#141213]"
              }`}
            >
              Contact
            </button>
          </nav>

          {/* Right Action Group with EcommerceIQ Lockup (aCommerce style divider + emblem) */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Vertical Divider + EcommerceIQ Branded Tab */}
            <div className="hidden items-center gap-2.5 lg:flex">
              <span className="h-5 w-px bg-[#D5CFC6]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  onNavigatePublicPage("ecommerce-iq");
                }}
                aria-current={isIqActive ? "page" : undefined}
                className={`nc-transition inline-flex min-h-9 items-center gap-0.5 whitespace-nowrap border-b-2 px-1 text-[12.5px] tracking-[0.06em] xl:text-[13px] ${
                  isIqActive
                    ? "border-[#1E8A5C] text-[#141213]"
                    : "border-transparent text-[#2B2627] hover:text-[#141213]"
                }`}
              >
                <span className="font-medium uppercase text-[#1E3A5F]">ECOMMERCE</span>
                <span className="font-display font-bold text-[#1E8A5C]">IQ</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onGoLogin}
              className="nc-transition inline-flex h-8.5 shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 text-[12.5px] font-medium text-[#504C4A] hover:bg-[#EAE6DF]/70 hover:text-[#141213] sm:px-3 xl:text-[13px]"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={onGoSignUp || onGoLogin}
              className="nc-neu-accent nc-transition nc-btn-press hidden h-8.5 shrink-0 items-center whitespace-nowrap rounded-lg px-3.5 text-[12.5px] font-semibold text-[#141213] shadow-[0_2px_8px_rgba(245,150,38,0.2)] hover:bg-[#DF7F0E] sm:inline-flex xl:text-[13px]"
            >
              Sign Up
            </button>

            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              aria-label={mobileMenu ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenu}
              className="nc-neu-btn inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#141213] lg:hidden"
            >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenu && (
          <div className="nc-gutter max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-[#CFC9BE] bg-[#E7E3DC] py-4 lg:hidden">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onNavigatePublicPage("home");
                }}
                className="nc-body flex min-h-11 items-center justify-between rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                <span>Home</span>
                <ArrowRight className="h-4 w-4 text-[#6E6966]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onNavigatePublicPage("solutions");
                }}
                className="nc-body flex min-h-11 items-center justify-between rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                <span>Enablement</span>
                <ArrowRight className="h-4 w-4 text-[#6E6966]" />
              </button>

              <div className="my-1 border-t border-[#CFC9BE] pt-1">
                <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#6E6966]">
                  Manage Pages
                </div>
                <button
                  type="button"
                  onClick={() => openManagePage("l1", "manage-storefront")}
                  className="nc-body flex min-h-10 w-full items-center rounded-xl px-3 text-left text-sm font-medium text-[#141213] hover:bg-[#EAE6DF]"
                >
                  Storefront &amp; Teams
                </button>
                <button
                  type="button"
                  onClick={() => openManagePage("l2", "manage-inventory")}
                  className="nc-body flex min-h-10 w-full items-center rounded-xl px-3 text-left text-sm font-medium text-[#141213] hover:bg-[#EAE6DF]"
                >
                  Inventory &amp; Billing
                </button>
                <button
                  type="button"
                  onClick={() => openManagePage("l3", "manage-connectors")}
                  className="nc-body flex min-h-10 w-full items-center rounded-xl px-3 text-left text-sm font-medium text-[#141213] hover:bg-[#EAE6DF]"
                >
                  Channel Connectors
                </button>
                <button
                  type="button"
                  onClick={() => openManagePage("l4", "manage-executive")}
                  className="nc-body flex min-h-10 w-full items-center rounded-xl px-3 text-left text-sm font-medium text-[#141213] hover:bg-[#EAE6DF]"
                >
                  Executive Dashboard
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onNavigatePublicPage("ecommerce-iq");
                }}
                className="nc-body flex min-h-11 items-center justify-between rounded-xl px-3 text-left font-semibold text-[#1E3A5F] hover:bg-[#EAE6DF]"
              >
                <span>
                  ECOMMERCE <span className="text-[#1E8A5C]">IQ</span>
                </span>
                <ArrowRight className="h-4 w-4 text-[#1E8A5C]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onNavigatePublicPage("plans");
                }}
                className="nc-body flex min-h-11 items-center rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                Plans &amp; Fit Selector
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onNavigatePublicPage("how-it-works");
                }}
                className="nc-body flex min-h-11 items-center rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                How it works
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onNavigatePublicPage("about");
                }}
                className="nc-body flex min-h-11 items-center rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onNavigatePublicPage("governance");
                }}
                className="nc-body flex min-h-11 items-center rounded-xl px-3 text-left font-medium text-[#141213] hover:bg-[#EAE6DF]"
              >
                Governance &amp; Trust Policy
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onNavigatePublicPage("contact");
                }}
                className="nc-body flex min-h-11 items-center rounded-xl px-3 text-left font-medium text-[#9E5700] hover:bg-[#EAE6DF]"
              >
                Contact &amp; Onboarding Desk
              </button>

              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#CFC9BE] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenu(false);
                    onGoLogin();
                  }}
                  className="nc-neu-btn nc-text-sm flex min-h-11 items-center justify-center rounded-xl font-semibold text-[#141213]"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenu(false);
                    if (onGoSignUp) onGoSignUp();
                    else onGoLogin();
                  }}
                  className="nc-neu-accent nc-text-sm flex min-h-11 items-center justify-center rounded-xl font-semibold text-[#141213]"
                >
                  Sign Up
                </button>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
