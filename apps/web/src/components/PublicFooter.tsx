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
    <footer aria-label="Site footer" className="bg-[#20211d] pb-24 pt-[48px] font-sans text-[#eeeeee] sm:pt-[58px] md:pb-6">
      <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 gap-9 pb-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <button
              type="button"
              onClick={() => onNavigatePage("home")}
              className="nc-cube-brand inline-flex items-center gap-2.5 text-left"
            >
              <CubeMark size={26} darkPanel />
              <span className="font-sans text-[21px] font-[850] tracking-[-0.06em] text-white">
                NineCube
                <span className="ml-1 font-[450] tracking-[-0.04em] text-[#a9aaa1]">Digital</span>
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

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NineCube Digital on Facebook"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/5 text-[#a9aaa1] transition hover:bg-white/10 hover:text-white"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22 12.06C22 6.504 17.523 2 12 2S2 6.504 2 12.06c0 5.022 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.522 1.492-3.915 3.777-3.915 1.094 0 2.238.196 2.238.196v2.476h-1.26c-1.243 0-1.63.775-1.63 1.57v1.888h2.773l-.443 2.91h-2.33V22c4.78-.756 8.437-4.918 8.437-9.94Z"/>
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NineCube Digital on Instagram"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/5 text-[#a9aaa1] transition hover:bg-white/10 hover:text-white"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.05 1.35a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"/>
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NineCube Digital on LinkedIn"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/5 text-[#a9aaa1] transition hover:bg-white/10 hover:text-white"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                </svg>
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NineCube Digital on Twitter"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/5 text-[#a9aaa1] transition hover:bg-white/10 hover:text-white"
              >
                <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a
                href="https://github.com/Yarafat2001/NineCube-Digital"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NineCube Digital GitHub Repository"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/5 text-[#a9aaa1] transition hover:bg-white/10 hover:text-white"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-[#45463f] pt-[18px] text-[10px] text-[#999a91] sm:flex-row sm:items-center">
          <span>© 2026 NineCube Digital.</span>
          <span>Bangladesh · Building for what comes next</span>
        </div>
      </div>
    </footer>
  );
}
