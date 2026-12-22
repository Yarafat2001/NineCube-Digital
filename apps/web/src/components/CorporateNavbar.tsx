import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { CubeMark } from "./CubeMark";

export type PublicPageId =
  | "home"
  | "enablement"
  | "platform"
  | "plans"
  | "how"
  | "insights"
  | "about"
  | "contact";

interface CorporateNavbarProps {
  currentPublicPage: PublicPageId;
  onNavigatePublicPage: (page: PublicPageId) => void;
  onSelectSolutionTab?: (tab: "saas" | "custom") => void;
  onSelectPlatformLayer?: (layer: "l1" | "l2" | "l3" | "l4") => void;
  onGoLogin: () => void;
  onGoSignUp: () => void;
  onBookWalkthrough?: (planTier?: string, note?: string) => void;
}

const NAV_LINKS: { id: PublicPageId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "enablement", label: "Enablement" },
  { id: "platform", label: "Platform" },
  { id: "plans", label: "Plans" },
  { id: "how", label: "How It Works" },
  { id: "insights", label: "Insights" },
  { id: "about", label: "About" }
];

export function CorporateNavbar({
  currentPublicPage,
  onNavigatePublicPage,
  onGoLogin,
  onGoSignUp
}: CorporateNavbarProps) {
  const [mobileMenu, setMobileMenu] = useState(false);

  function go(page: PublicPageId) {
    setMobileMenu(false);
    onNavigatePublicPage(page);
  }

  return (
    <header className="sticky top-0 z-40 h-[66px] border-b border-[#dedbd2]/90 bg-[#f4f1e9]/92 backdrop-blur-md shadow-[0_4px_20px_-4px_rgba(34,35,31,0.06),inset_0_-1px_0_rgba(255,255,255,0.75)] md:h-[74px] xl:h-[76px]">
      <div className="mx-auto flex h-full w-full max-w-[1840px] items-center justify-between gap-4 px-4 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:px-10 xl:px-14 2xl:px-16">
        {/* Brand Lockup aligned to current CubeMark geometric logo behavior */}
        <button
          type="button"
          onClick={() => go("home")}
          className="nc-cube-brand inline-flex shrink-0 items-center justify-self-start gap-2 whitespace-nowrap text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f59e0b] sm:gap-2.5"
        >
          <CubeMark
            size={30}
            className="h-[24px] w-[24px] sm:h-7 sm:w-7 xl:h-[30px] xl:w-[30px]"
          />
          <span className="font-sans text-[17px] font-[850] tracking-[-0.06em] text-[#22231f] sm:text-[20px] xl:text-[22px]">
            NineCube
            <span className="ml-1 font-[450] tracking-[-0.04em] text-[#77786f]">Digital</span>
          </span>
        </button>

        {/* Prototype Top Navigation + Plans centered in navbar */}
        <nav aria-label="Primary" className="hidden items-center justify-self-center gap-5 lg:flex lg:gap-6 xl:gap-7">
          {NAV_LINKS.map((item) => {
            const active = currentPublicPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`nc-transition relative whitespace-nowrap py-1 text-[13px] font-medium xl:text-[13.5px] 2xl:text-[14px] ${
                  active ? "text-[#22231f]" : "text-[#4f504a] hover:text-[#22231f]"
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#f59e0b] transition-transform duration-200 ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right Auth Actions */}
        <div className="hidden items-center justify-self-end gap-5 lg:flex lg:gap-6 xl:gap-7">
          <button
            type="button"
            onClick={onGoLogin}
            className="nc-transition whitespace-nowrap py-1 font-sans text-[13px] font-semibold text-[#4f504a] hover:text-[#22231f] xl:text-[13.5px] 2xl:text-[14px]"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={onGoSignUp}
            className="nc-neu-accent nc-transition nc-btn-press inline-flex shrink-0 items-center whitespace-nowrap rounded-xl px-4 py-2 font-sans text-[13px] font-semibold text-[#141213] xl:px-[18px] xl:text-[13.5px] 2xl:text-[14px]"
          >
            Sign up
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenu((v) => !v)}
          aria-label={mobileMenu ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#dedbd2] bg-[#fffefa] text-[#22231f] lg:hidden"
        >
          {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenu && (
        <div className="max-h-[calc(100dvh-66px)] overflow-y-auto border-b border-[#dedbd2] bg-[#f4f1e9] px-4 py-5 shadow-lg sm:px-5 lg:hidden">
          <div className="mx-auto flex max-w-[600px] flex-col gap-3">
            {NAV_LINKS.map((item) => {
              const active = currentPublicPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className={`flex min-h-10 items-center justify-between border-b border-[#dedbd2]/60 pb-2 text-left text-sm ${
                    active ? "font-semibold text-[#22231f]" : "text-[#4f504a]"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />}
                </button>
              );
            })}
            <div className="mt-2 flex gap-3 border-t border-[#dedbd2] pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onGoLogin();
                }}
                className="nc-transition inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-[#d6d0c4] bg-[#fffefa] px-4 text-sm font-semibold text-[#22231f] hover:border-[#a66b09]"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  onGoSignUp();
                }}
                className="nc-neu-accent nc-transition nc-btn-press inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-4 text-sm font-semibold text-[#141213]"
              >
                Sign up
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
