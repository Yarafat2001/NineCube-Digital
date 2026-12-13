import React from "react";
import { CurrencyCode } from "../lib/api";
import { PublicPageId } from "./CorporateNavbar";
import { CubeMark } from "./CubeMark";

interface PublicFooterProps {
  onNavigatePage: (page: PublicPageId) => void;
  onSelectCatalogTab?: (tab: "saas" | "custom") => void;
  onSelectPlatformLayer?: (layer: "l1" | "l2" | "l3" | "l4") => void;
  onOpenPolicy?: (doc: "terms" | "privacy" | "rbac" | "ledger") => void;
  onEnlist?: (planTier?: string, note?: string, prefillEmail?: string) => void;
  onGoLogin: () => void;
  onGoSignUp?: () => void;
  onTrySandbox?: () => void;
  currency?: CurrencyCode;
  setCurrency?: (code: CurrencyCode) => void;
}

export function PublicFooter({
  onNavigatePage,
  onGoLogin
}: PublicFooterProps) {
  function go(page: PublicPageId) {
    return (e: React.MouseEvent) => {
      e.preventDefault();
      onNavigatePage(page);
    };
  }

  return (
    <footer aria-label="Site footer" className="bg-[#20211d] pb-6 pt-[58px] text-[#eeeeee]">
      <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 gap-9 pb-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <button
              type="button"
              onClick={() => onNavigatePage("home")}
              className="nc-cube-brand inline-flex items-center gap-2.5 text-left"
            >
              <CubeMark size={26} darkPanel />
              <span className="font-display text-[20px] font-bold tracking-[-0.03em] text-white">
                NINECUBE
                <span className="ml-1.5 font-normal tracking-[-0.01em] text-[#a9aaa1]">DIGITAL</span>
              </span>
            </button>
            <p className="mt-4 max-w-[260px] text-xs leading-relaxed text-[#a9aaa1]">
              Digital business enablement through technology, commerce management and connected operations.
            </p>
            <p className="mt-3 text-xs font-medium text-[#e8aa36]">
              Turning Complexity into Clarity.
            </p>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#a9aaa1]">
              Explore
            </h4>
            <div className="mt-3 space-y-2.5 text-xs text-[#eeeeee]">
              <a href="#enablement" onClick={go("enablement")} className="block hover:text-[#f59e0b]">
                Enablement
              </a>
              <a href="#platform" onClick={go("platform")} className="block hover:text-[#f59e0b]">
                Platform
              </a>
              <a href="#plans" onClick={go("plans")} className="block hover:text-[#f59e0b]">
                Plans
              </a>
              <a href="#how" onClick={go("how")} className="block hover:text-[#f59e0b]">
                How It Works
              </a>
              <a href="#insights" onClick={go("insights")} className="block hover:text-[#f59e0b]">
                Insights
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#a9aaa1]">
              Company
            </h4>
            <div className="mt-3 space-y-2.5 text-xs text-[#eeeeee]">
              <a href="#about" onClick={go("about")} className="block hover:text-[#f59e0b]">
                About
              </a>
              <a href="#contact" onClick={go("contact")} className="block hover:text-[#f59e0b]">
                Contact
              </a>
              <button
                type="button"
                onClick={onGoLogin}
                className="block text-left text-xs text-[#a9aaa1] hover:text-[#f59e0b]"
              >
                Merchant Workspace Login
              </button>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#a9aaa1]">
              Start a conversation
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-[#a9aaa1]">
              Have a business challenge or an idea to explore?
            </p>
            <a
              href="#contact"
              onClick={go("contact")}
              className="mt-3 inline-block text-xs font-semibold text-[#eeeeee] hover:text-[#f59e0b]"
            >
              Let&apos;s talk ↗
            </a>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-[#45463f] pt-[18px] text-[10.5px] text-[#999a91] sm:flex-row sm:items-center">
          <span>© 2026 NineCube Digital.</span>
          <span>Bangladesh · Building for what comes next</span>
        </div>
      </div>
    </footer>
  );
}
