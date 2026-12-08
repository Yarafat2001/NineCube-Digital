import React, { useState } from "react";
import { ArrowUpRight, Globe2, Linkedin, Mail, Share2, Youtube } from "lucide-react";
import { PublicPageId } from "./CorporateNavbar";
import { CubeMark } from "./CubeMark";
import { PolicyDocKey } from "./GovernancePolicySection";

interface PublicFooterProps {
  onNavigatePage: (page: PublicPageId) => void;
  onSelectCatalogTab: (tab: "saas" | "custom") => void;
  onSelectPlatformLayer: (layer: "l1" | "l2" | "l3" | "l4") => void;
  onOpenPolicy: (doc: Exclude<PolicyDocKey, null>) => void;
  onEnlist: (planTier?: string, note?: string, prefillEmail?: string) => void;
  onGoLogin: () => void;
  onGoSignUp: () => void;
  onTrySandbox: () => void;
}

const SOCIAL_CHANNELS = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/ninecube-digital",
    handle: "LinkedIn",
    icon: Linkedin
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@ninecubedigital",
    handle: "YouTube",
    icon: Youtube
  },
  {
    name: "South Asia Network",
    href: "https://ninecube.digital/club",
    handle: "Trade Hub",
    icon: Globe2
  },
  {
    name: "Updates & Briefs",
    href: "mailto:hello@ninecube.digital",
    handle: "Email",
    icon: Mail
  }
];

export function PublicFooter({
  onNavigatePage,
  onSelectCatalogTab,
  onSelectPlatformLayer,
  onOpenPolicy,
  onEnlist,
  onGoLogin,
  onGoSignUp,
  onTrySandbox
}: PublicFooterProps) {
  const [briefEmail, setBriefEmail] = useState("");

  function handleBriefSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = briefEmail.trim();
    if (!cleaned) return;
    setBriefEmail("");
    onEnlist(
      "Professional",
      "Requesting NineCube Digital overview brief and guided business onboarding.",
      cleaned
    );
  }

  return (
    <footer
      aria-label="Site footer"
      className="mt-16 border-t-4 border-[#CFC9BE] bg-[#141112] text-[#F3EFEA]"
    >
      <div className="nc-container nc-gutter py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand, Brief Request & Social Media */}
          <div className="sm:col-span-2 lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigatePage("home")}
              className="flex items-center gap-2.5 text-left"
            >
              <CubeMark size={28} darkPanel />
              <div>
                <div className="font-display nc-text-sm font-semibold tracking-[-0.02em] text-[#F3EFEA]">
                  NineCube Digital
                </div>
                <div className="nc-text-xs text-[#9E9790]">
                  Business Operations &amp; South Asia Trade
                </div>
              </div>
            </button>

            <p className="nc-text-sm mt-4 max-w-[38ch] leading-relaxed text-[#B5AEA7]">
              Practical software, hands-on services, and a verified South Asia B2B trade network built for growing businesses.
            </p>

            <form
              onSubmit={handleBriefSubmit}
              className="mt-5 flex max-w-[360px] flex-col gap-2 min-[380px]:flex-row"
            >
              <label htmlFor="footer-brief-email" className="sr-only">
                Work email for executive brief
              </label>
              <input
                id="footer-brief-email"
                type="email"
                required
                value={briefEmail}
                onChange={(e) => setBriefEmail(e.target.value)}
                placeholder="Work email for business brief"
                className="nc-neu-dark-inset nc-text-xs min-h-10 flex-1 rounded-xl px-3 text-[#F3EFEA] placeholder:text-[#8E8780]"
              />
              <button
                type="submit"
                className="nc-neu-accent nc-transition nc-text-xs min-h-10 shrink-0 whitespace-nowrap rounded-xl px-4 font-semibold text-[#141112]"
              >
                Send brief
              </button>
            </form>

            {/* Social Media Row */}
            <div className="mt-6">
              <div className="nc-text-xs font-medium text-[#8E8780]">Connect with us</div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {SOCIAL_CHANNELS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target={social.href.startsWith("http") ? "_blank" : undefined}
                      rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      aria-label={social.name}
                      className="nc-transition nc-text-xs inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-[#D8D2CA] hover:border-[#F59626]/60 hover:bg-white/10 hover:text-white"
                    >
                      <Icon className="h-3.5 w-3.5 text-[#F59626]" />
                      <span>{social.handle}</span>
                    </a>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    onEnlist(
                      "Professional",
                      "Connecting with NineCube Digital team via WhatsApp / Social Desk."
                    )
                  }
                  className="nc-transition nc-text-xs inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-[#D8D2CA] hover:border-[#F59626]/60 hover:bg-white/10 hover:text-white"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#F59626]" />
                  <span>WhatsApp Desk</span>
                </button>
              </div>
            </div>
          </div>

          {/* Manage & Workflows */}
          <div className="lg:col-span-2">
            <h3 className="nc-eyebrow text-[#8E8780]">Manage</h3>
            <ul className="nc-text-sm mt-4 space-y-2.5 text-[#B5AEA7]">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPlatformLayer("l1");
                    onNavigatePage("platform");
                  }}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Daily Sales &amp; Teams
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPlatformLayer("l2");
                    onNavigatePage("platform");
                  }}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Stock &amp; Fast Billing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPlatformLayer("l3");
                    onNavigatePage("platform");
                  }}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Store &amp; Courier Sync
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPlatformLayer("l4");
                    onNavigatePage("platform");
                  }}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Owner Profit View
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage("how-it-works")}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  How It Works Reels
                </button>
              </li>
            </ul>
          </div>

          {/* Solutions & Partner Programs */}
          <div className="lg:col-span-2">
            <h3 className="nc-eyebrow text-[#8E8780]">Partner Programs</h3>
            <ul className="nc-text-sm mt-4 space-y-2.5 text-[#B5AEA7]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage("club")}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  South Asia Merchant Club
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onEnlist(
                      "Enterprise",
                      "Partner Program Inquiry: Interested in becoming a NineCube Digital Implementation Partner."
                    )
                  }
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Implementation Partners
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onEnlist(
                      "Professional",
                      "Partner Program Inquiry: Agency & Courier Referral Partner onboarding."
                    )
                  }
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Agency &amp; Trade Referrals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCatalogTab("saas");
                    onNavigatePage("solutions");
                  }}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Software Modules (8)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCatalogTab("custom");
                    onNavigatePage("solutions");
                  }}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Scoped Services (14)
                </button>
              </li>
            </ul>
          </div>

          {/* Legal Documents */}
          <div className="lg:col-span-2">
            <h3 className="nc-eyebrow text-[#8E8780]">Legal Docs</h3>
            <ul className="nc-text-sm mt-4 space-y-2.5 text-[#B5AEA7]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("terms")}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("privacy")}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Privacy &amp; Data Ownership
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("rbac")}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Staff Roles &amp; Access
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("ledger")}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Accounting &amp; Records Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage("governance")}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Governance Center
                </button>
              </li>
            </ul>
          </div>

          {/* Plans & Client Access */}
          <div className="lg:col-span-2">
            <h3 className="nc-eyebrow text-[#8E8780]">Get Started</h3>
            <ul className="nc-text-sm mt-4 space-y-2.5 text-[#B5AEA7]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage("plans")}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Plans &amp; Fit Selector
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onTrySandbox}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Start Free Trial
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onEnlist("Professional", "Enlisting our business on NineCube Digital.")}
                  className="nc-transition inline-flex items-center gap-1 text-left font-medium text-[#F59626] hover:underline"
                >
                  <span>Enlist your business</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onGoSignUp}
                  className="nc-transition text-left hover:text-[#F3EFEA]"
                >
                  Create Account
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Currency Strip */}
        <div className="nc-text-xs mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-[#8E8780] sm:flex-row sm:items-center">
          <div>
            © {new Date().getFullYear()} NineCube Digital · Business Enablement &amp; South Asia Trade Platform.
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[#B5AEA7]">
            <button
              type="button"
              onClick={() => onOpenPolicy("privacy")}
              className="hover:text-white"
            >
              Privacy
            </button>
            <span aria-hidden="true" className="text-white/25">·</span>
            <button
              type="button"
              onClick={() => onOpenPolicy("terms")}
              className="hover:text-white"
            >
              Terms
            </button>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span className="font-mono-num">BDT · USD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
